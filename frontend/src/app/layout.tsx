import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/QueryProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NeuroScan | AI-Powered Brain Tumor Classification",
  description: "Brain tumor classification using EfficientNet-B0 and U-Net",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <body className={`${inter.className} min-h-screen bg-[#F7FAFC] text-gray-900 dark:bg-[#0D1117] dark:text-gray-100`}>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
