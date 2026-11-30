"use client";

import { useState } from "react";
import { Maximize2, Download, ShieldCheck, AlertTriangle } from "lucide-react";

export default function ResultsCards({ results, originalPreview }: { results: any; originalPreview: string }) {
  const { prediction, confidence, probabilities, gradcam, mask, overlay, tumor_percentage, tumor_pixels, total_pixels } = results;
  const [opacity, setOpacity] = useState(0.5);

  const isTumor = prediction.toLowerCase() !== "no tumor";

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Card 1: Original MRI */}
      <div className="bg-white dark:bg-[#151b23] rounded-2xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Original MRI</h3>
          <button className="text-gray-400 hover:text-primary transition-colors"><Maximize2 className="w-4 h-4" /></button>
        </div>
        <div className="p-6 flex-1 flex flex-col justify-center items-center bg-black/5 dark:bg-black/20">
          <img src={originalPreview} alt="Original MRI" className="max-h-64 object-contain rounded-lg shadow-md" />
        </div>
      </div>

      {/* Card 2: Classification */}
      <div className="bg-white dark:bg-[#151b23] rounded-2xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Classification Results</h3>
        </div>
        <div className="p-6 flex flex-col gap-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Predicted Class</p>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{prediction}</h2>
            </div>
            <div className={`px-3 py-1 rounded-full flex items-center text-sm font-medium ${isTumor ? 'bg-red-50 text-red-600 dark:bg-red-500/10' : 'bg-green-50 text-green-600 dark:bg-green-500/10'}`}>
              {isTumor ? <AlertTriangle className="w-4 h-4 mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
              {isTumor ? 'Anomaly Detected' : 'Healthy Scan'}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Confidence Score</span>
              <span className="font-bold text-primary">{(confidence * 100).toFixed(2)}%</span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2">
              <div className="bg-primary h-2 rounded-full transition-all duration-1000" style={{ width: `${confidence * 100}%` }} />
            </div>
          </div>

          <div className="space-y-3 mt-2 pt-6 border-t border-gray-100 dark:border-white/5">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Probability Distribution</p>
            {Object.entries(probabilities).map(([name, prob]: [string, any]) => (
              <div key={name} className="flex items-center text-sm">
                <span className="w-24 text-gray-500">{name}</span>
                <div className="flex-1 mx-3 bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                  <div className="bg-gray-400 dark:bg-gray-500 h-1.5 rounded-full" style={{ width: `${prob}%` }} />
                </div>
                <span className="w-12 text-right font-mono text-gray-400">{prob.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Card 3: Grad-CAM Explainability */}
      <div className="bg-white dark:bg-[#151b23] rounded-2xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm flex flex-col md:col-span-2 lg:col-span-1">
        <div className="p-4 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Grad-CAM Explainability</h3>
            <p className="text-xs text-gray-500 mt-0.5">Why did the AI make this prediction?</p>
          </div>
        </div>
        <div className="p-6 flex flex-col">
          <div className="flex justify-center items-center bg-black/5 dark:bg-black/20 rounded-lg p-4 mb-6">
            <img src={gradcam} alt="Grad-CAM" className="max-h-64 object-contain rounded shadow-sm" />
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/10 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300 border border-blue-100 dark:border-blue-900/30 mt-auto">
            <p>Highlighted regions (red/yellow) indicate the areas the classifier relied upon most strongly to reach its conclusion.</p>
          </div>
        </div>
      </div>

      {/* Card 4: Segmentation */}
      <div className="bg-white dark:bg-[#151b23] rounded-2xl border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm flex flex-col md:col-span-2 lg:col-span-1">
        <div className="p-4 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Tumor Segmentation</h3>
          <div className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-600 dark:text-gray-300">U-Net</div>
        </div>
        <div className="p-6 flex flex-col gap-6">
          <div className="flex justify-center items-center bg-black/5 dark:bg-black/20 rounded-lg p-4 relative overflow-hidden group">
            <img src={originalPreview} alt="Original" className="max-h-64 object-contain rounded" />
            <img src={overlay} alt="Overlay" className="max-h-64 object-contain rounded absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ opacity }} />
          </div>
          
          <div>
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Overlay Opacity</span>
              <span>{Math.round(opacity * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0" max="1" step="0.01" 
              value={opacity} 
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-auto">
            <div className="bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Tumor Area</p>
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{tumor_percentage.toFixed(2)}%</p>
            </div>
            <div className="bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Pixel Count</p>
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{tumor_pixels.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
