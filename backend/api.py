import io
import os
import base64
import tempfile
import numpy as np
import torch
from pathlib import Path
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import albumentations as A
from albumentations.pytorch import ToTensorV2

from utils.download_models import ensure_models_exist
import classifier.config
from classifier.dataset import get_transforms
from classifier.gradcam import GradCAMGenerator
from classifier.model import create_model
from classifier.utils import load_checkpoint

import segmentation.config as seg_config
from segmentation.model import create_model as create_unet
from segmentation.train import load_model as load_unet_model

from pdf_report import create_pdf_report

app = FastAPI(title="NeuroScan API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global models
classifier_model = None
seg_model = None
gradcam = None
transform = None
segmentation_transform = None

@app.on_event("startup")
def load_models():
    global classifier_model, seg_model, gradcam, transform, segmentation_transform
    print("Ensuring models exist...")
    ensure_models_exist()
    
    print("Loading classification model...")
    classifier_model = create_model()
    classifier_model = load_checkpoint(
        classifier_model,
        classifier.config.MODEL_SAVE_DIR / classifier.config.BEST_MODEL_NAME,
    )
    classifier_model.eval()
    for param in classifier_model.features[-1].parameters():
        param.requires_grad = True

    print("Loading segmentation model...")
    seg_model = create_unet()
    seg_model = load_unet_model(
        seg_model,
        seg_config.MODEL_SAVE_DIR / seg_config.BEST_MODEL_NAME
    )
    seg_model.eval()
    
    gradcam = GradCAMGenerator(classifier_model)
    transform = get_transforms()
    segmentation_transform = A.Compose([
        A.Resize(seg_config.IMAGE_SIZE, seg_config.IMAGE_SIZE),
        A.Normalize(mean=seg_config.MEAN, std=seg_config.STD),
        ToTensorV2()
    ])
    print("Models loaded successfully.")

def encode_image(img_arr: np.ndarray) -> str:
    """Encode numpy array (RGB) to base64 string"""
    img = Image.fromarray(img_arr)
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode()

@app.post("/api/predict")
async def predict(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a JPEG or PNG.")

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read image file.")

    # 1. Classification
    input_tensor = transform(image).unsqueeze(0).to(classifier.config.DEVICE)
    image_np = np.array(image.resize((224, 224))).astype(np.float32) / 255.0

    with torch.no_grad():
        outputs = classifier_model(input_tensor)
        probabilities = torch.softmax(outputs, dim=1)
        confidence, prediction = torch.max(probabilities, dim=1)
        
    prediction_index = prediction.item()
    prediction_name = classifier.config.CLASS_NAMES[prediction_index]
    confidence_score = float(confidence.item())
    
    probs_dict = {
        name.title(): float(prob) * 100 
        for name, prob in zip(classifier.config.CLASS_NAMES, probabilities.squeeze().cpu().numpy())
    }

    # 2. Grad-CAM
    alpha = 0.5
    heatmap = gradcam.generate(
        input_tensor=input_tensor,
        original_image=image_np,
        target_class=prediction_index,
        alpha=alpha
    )

    # 3. Segmentation
    segmented = segmentation_transform(image=np.array(image))
    segmentation_input = segmented["image"].unsqueeze(0).to(seg_config.DEVICE)

    with torch.no_grad():
        segmentation_output = seg_model(segmentation_input)
        segmentation_output = torch.sigmoid(segmentation_output)
        predicted_mask = (segmentation_output > 0.5).float()

    predicted_mask = predicted_mask.squeeze().cpu().numpy()
    predicted_mask_uint8 = (predicted_mask * 255).astype(np.uint8)

    tumor_pixels = int(np.count_nonzero(predicted_mask))
    total_pixels = int(predicted_mask.size)
    tumor_percentage = float((tumor_pixels / total_pixels) * 100)

    # Overlay
    overlay_image = np.array(
        image.resize((seg_config.IMAGE_SIZE, seg_config.IMAGE_SIZE))
    ).astype(np.float32) / 255.0

    mask_bool = predicted_mask > 0
    overlay = overlay_image.copy()
    red_mask = np.zeros_like(overlay)
    red_mask[:, :, 0] = 1.0

    overlay[mask_bool] = (1 - alpha) * overlay[mask_bool] + alpha * red_mask[mask_bool]
    overlay = np.clip(overlay, 0, 1)
    overlay_uint8 = (overlay * 255).astype(np.uint8)

    # Convert to base64
    heatmap_b64 = f"data:image/png;base64,{encode_image(heatmap)}"
    mask_b64 = f"data:image/png;base64,{encode_image(predicted_mask_uint8)}"
    overlay_b64 = f"data:image/png;base64,{encode_image(overlay_uint8)}"
    
    # Base64 for original image
    original_b64 = f"data:image/png;base64,{encode_image(np.array(image))}"

    # Generate PDF Report
    temp_dir = Path(tempfile.gettempdir()) / "neuroscan"
    temp_dir.mkdir(exist_ok=True)
    original_path = temp_dir / "original.png"
    gradcam_path = temp_dir / "gradcam.png"
    mask_path = temp_dir / "mask.png"
    overlay_path = temp_dir / "overlay.png"

    image.save(original_path)
    Image.fromarray(heatmap).save(gradcam_path)
    Image.fromarray(predicted_mask_uint8).save(mask_path)
    Image.fromarray(overlay_uint8).save(overlay_path)
    logo_path = os.path.join(os.path.dirname(__file__), "assets", "logo.png")

    try:
        pdf_buffer = create_pdf_report(
            prediction_name=prediction_name,
            confidence=confidence_score,
            tumor_percentage=tumor_percentage,
            tumor_pixels=tumor_pixels,
            total_pixels=total_pixels,
            original_image_path=str(original_path),
            gradcam_path=str(gradcam_path),
            mask_path=str(mask_path),
            overlay_path=str(overlay_path),
            logo_path=logo_path
        )
        pdf_b64 = base64.b64encode(pdf_buffer.read()).decode()
    except Exception as e:
        print(f"Error generating PDF: {e}")
        pdf_b64 = None

    return {
        "prediction": prediction_name.title(),
        "confidence": confidence_score,
        "probabilities": probs_dict,
        "gradcam": heatmap_b64,
        "mask": mask_b64,
        "overlay": overlay_b64,
        "original": original_b64,
        "tumor_pixels": tumor_pixels,
        "total_pixels": total_pixels,
        "tumor_percentage": tumor_percentage,
        "report_pdf": pdf_b64
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)
