"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Brain, Activity, Shield, Zap, ChevronRight, CheckCircle } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-[#F7FAFC] to-[#F7FAFC] dark:from-blue-900/20 dark:via-[#0D1117] dark:to-[#0D1117]" />
      
      {/* Header */}
      <header className="absolute top-0 w-full p-6 flex justify-between items-center z-50">
        <div className="flex items-center space-x-2">
          <Brain className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold tracking-tight">NeuroScan</span>
        </div>
        <nav className="hidden md:flex space-x-6 text-sm font-medium">
          <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
          <Link href="#technology" className="hover:text-primary transition-colors">Technology</Link>
          <Link href="#faq" className="hover:text-primary transition-colors">FAQ</Link>
        </nav>
        <Link href="/dashboard">
          <button className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
            Launch App
          </button>
        </Link>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-16 md:pt-48 md:pb-32 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8"
        >
          <Activity className="w-4 h-4 mr-2" />
          Next-Generation AI Diagnostics
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl"
        >
          Uncover the unseen with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">NeuroScan AI</span>.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-gray-500 dark:text-gray-400 mb-10 max-w-2xl"
        >
          Professional brain tumor classification and segmentation. Powered by state-of-the-art deep learning models to provide explainable and rapid medical insights.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4"
        >
          <Link href="/dashboard">
            <button className="h-12 px-8 bg-primary text-white rounded-md text-base font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25 flex items-center">
              Start Analysis <ChevronRight className="w-4 h-4 ml-2" />
            </button>
          </Link>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            <button className="h-12 px-8 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-md text-base font-medium hover:bg-gray-50 dark:hover:bg-white/10 transition-colors">
              View on GitHub
            </button>
          </a>
        </motion.div>
      </main>

      {/* Features */}
      <section id="features" className="py-24 bg-white dark:bg-[#151b23]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Precision meets speed.</h2>
            <p className="text-gray-500 dark:text-gray-400">Everything you need to analyze MRI scans securely and efficiently.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Brain, title: "Advanced Classification", desc: "EfficientNet-B0 architecture distinguishes between Glioma, Meningioma, Pituitary, and healthy tissue with high accuracy." },
              { icon: Zap, title: "Instant Explainability", desc: "Grad-CAM integration highlights the exact regions that influenced the model's decision for complete transparency." },
              { icon: Shield, title: "Precise Segmentation", desc: "U-Net technology creates pixel-perfect tumor boundaries to calculate exact area and dimensions." }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-6 rounded-2xl bg-[#F7FAFC] dark:bg-[#0D1117] border border-gray-100 dark:border-white/5"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 text-primary">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-200 dark:border-white/10 text-center text-sm text-gray-500">
        <p>© 2026 NeuroScan AI. Intended for educational and research purposes only.</p>
      </footer>
    </div>
  );
}
