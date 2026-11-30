"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileImage, Loader2, ArrowRight, Download } from "lucide-react";
import axios from "axios";
import ResultsCards from "@/components/ResultsCards";

export default function DashboardPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [stage, setStage] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResults(null);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResults(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setStage(1); // Uploading

    const formData = new FormData();
    formData.append("file", file);

    try {
      // Simulate stages
      setTimeout(() => setStage(2), 1000); // Preprocessing
      setTimeout(() => setStage(3), 2000); // Classification
      setTimeout(() => setStage(4), 3500); // Grad-CAM & Segmentation
      
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/predict`, 
        formData, 
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setStage(5); // Complete
      setTimeout(() => {
        setResults(response.data);
        setIsAnalyzing(false);
        setStage(0);
      }, 1000);

    } catch (error) {
      console.error("Analysis failed", error);
      setIsAnalyzing(false);
      setStage(0);
      alert("Failed to analyze image. Please try again.");
    }
  };

  const stages = [
    "Ready",
    "Uploading MRI...",
    "Preprocessing...",
    "Running Classifier...",
    "Generating Segmentation & Heatmaps...",
    "Complete!"
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 max-w-7xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold mb-2">Analysis Dashboard</h1>
        <p className="text-gray-500">Upload an MRI scan to begin AI-powered diagnosis.</p>
      </div>

      {!results && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto"
        >
          <div 
            className="border-2 border-dashed border-gray-300 dark:border-white/20 rounded-2xl p-12 text-center hover:border-primary transition-colors cursor-pointer bg-white dark:bg-[#151b23]"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/png, image/jpeg, image/jpg" 
              onChange={handleFileChange}
            />
            
            {preview ? (
              <div className="flex flex-col items-center">
                <img src={preview} alt="Preview" className="h-48 rounded-lg mb-4 object-cover shadow-sm" />
                <p className="font-medium flex items-center"><FileImage className="w-4 h-4 mr-2" /> {file?.name}</p>
                <p className="text-sm text-gray-500 mt-1">{(file!.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-gray-500">
                <UploadCloud className="w-12 h-12 mb-4 text-primary opacity-80" />
                <p className="font-medium text-lg text-gray-900 dark:text-gray-100">Click to upload or drag and drop</p>
                <p className="text-sm mt-2">PNG, JPG or JPEG (max. 10MB)</p>
              </div>
            )}
          </div>

          <AnimatePresence>
            {file && !isAnalyzing && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-8 flex justify-center"
              >
                <button 
                  onClick={handleAnalyze}
                  className="px-8 py-3 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center shadow-lg shadow-primary/25"
                >
                  Analyze Image <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </motion.div>
            )}

            {isAnalyzing && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-8 bg-white dark:bg-[#151b23] p-6 rounded-xl border border-gray-100 dark:border-white/5 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-medium text-primary flex items-center">
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {stages[stage]}
                  </span>
                  <span className="text-sm font-mono text-gray-500">{stage * 20}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                  <motion.div 
                    className="bg-primary h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${stage * 20}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {results && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex justify-between items-center mb-8">
            <button 
              onClick={() => { setResults(null); setFile(null); setPreview(null); }}
              className="text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm font-medium"
            >
              ← Upload New Image
            </button>
            {results.report_pdf && (
              <a 
                href={`data:application/pdf;base64,${results.report_pdf}`}
                download="NeuroScan_Report.pdf"
              >
                <button className="px-4 py-2 bg-white dark:bg-[#151b23] border border-gray-200 dark:border-white/10 text-primary rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-center shadow-sm">
                  <Download className="w-4 h-4 mr-2" /> Download PDF Report
                </button>
              </a>
            )}
          </div>
          <ResultsCards results={results} originalPreview={preview!} />
        </motion.div>
      )}
    </div>
  );
}
