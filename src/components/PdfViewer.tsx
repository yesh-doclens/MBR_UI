"use client";

import React, { useState, useEffect } from "react";
import { Loader2, AlertCircle, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { api } from "@/lib/api";

export default function PdfViewer({ 
  file, 
  page = 1, 
  geometry = null,
  isBatch = false 
}: { 
  file: File | null; 
  page?: number; 
  geometry?: any;
  isBatch?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [highlightedImg, setHighlightedImg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"image" | "pdf">("image");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setBlobUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  useEffect(() => {
    // Prevent body scroll when maximized
    if (isMaximized) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMaximized]);

  useEffect(() => {
    const loadHighlight = async () => {
      if (!file) return;
      setLoading(true);
      setError(null);
      try {
        const response = await api.highlightPdf(file, page, geometry);
        setHighlightedImg(response.image);
      } catch (err) {
        console.error("Failed to load PDF highlight:", err);
        setError("Failed to render PDF page with highlights.");
      } finally {
        setLoading(false);
      }
    };

    if (file && (geometry || page !== 1 || isBatch)) {
      loadHighlight();
    }
  }, [file, page, geometry, isBatch]);

  if (!file) {
    return (
      <div className="premium-card h-[600px] flex flex-col items-center justify-center text-slate-400 bg-slate-50 border-2 border-dashed">
        <AlertCircle size={48} className="mb-4 opacity-20" />
        <p className="font-medium">No document selected</p>
      </div>
    );
  }

  const ViewerContent = (
    <div className={`flex flex-col !p-0 overflow-hidden relative ${isMaximized ? "w-screen h-screen" : "h-full"}`}>
      {/* Toolbar */}
      <div className="bg-slate-900 text-white p-3 flex items-center justify-between z-20">
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">PDF Viewer</span>
          <div className="h-4 w-[1px] bg-slate-700" />
          <span className="text-xs font-bold">{viewMode === "image" ? `Page ${page}` : "Full Document"}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setViewMode("image")}
            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-colors ${
              viewMode === "image" ? "bg-blue-600 shadow-lg shadow-blue-500/20" : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            PREVIEW
          </button>
          <button 
            onClick={() => setViewMode("pdf")}
            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-colors ${
              viewMode === "pdf" ? "bg-blue-600 shadow-lg shadow-blue-500/20" : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            FULL VIEW
          </button>
          
          {isMaximized && (
             <button 
                onClick={() => setIsMaximized(false)}
                className="ml-2 p-1 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white"
             >
                <AlertCircle size={20} className="rotate-45" /> {/* Using AlertCircle as a close icon for now if X isn't available, but I'll use simple text X or look for X icon */}
             </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative bg-slate-800 flex items-center justify-center overflow-hidden">
        {loading && viewMode === "image" && (
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="animate-spin text-blue-400" size={32} />
          </div>
        )}

        {viewMode === "image" ? (
          <div className="w-full h-full overflow-auto flex items-start justify-center p-4">
            {highlightedImg ? (
              <img 
                src={`data:image/png;base64,${highlightedImg}`} 
                className={`${isMaximized ? "max-h-[95vh]" : "max-w-full"} shadow-2xl rounded`}
                alt="PDF Page Preview"
              />
            ) : (
              <div className="text-slate-500 text-sm font-medium mt-20">Rendering page preview...</div>
            )}
          </div>
        ) : (
          blobUrl && (
            <iframe 
              src={`${blobUrl}#page=${page}`} 
              className="w-full h-full border-none"
              title="Full PDF View"
            />
          )
        )}

        {error && (
          <div className="absolute bottom-4 left-4 right-4 bg-red-900/90 backdrop-blur-md text-red-100 p-3 rounded-lg text-xs font-bold flex items-center gap-2 shadow-xl border border-red-700 z-30">
            <AlertCircle size={14} />
            {error}
          </div>
        )}
      </div>

      {/* Zoom/Page Overlay (Only in Image Mode or if not Maximized) */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-20">
        {viewMode === "image" && (
          <>
            <button className="w-10 h-10 bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all shadow-lg border border-white/10">
              <ZoomIn size={20} />
            </button>
            <button className="w-10 h-10 bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all shadow-lg border border-white/10">
              <ZoomOut size={20} />
            </button>
          </>
        )}
        <button 
          onClick={() => setIsMaximized(!isMaximized)}
          className={`w-10 h-10 ${isMaximized ? "bg-blue-600" : "bg-slate-900/80"} hover:bg-blue-700 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-all shadow-lg border border-white/10`}
        >
          <Maximize2 size={20} />
        </button>
      </div>
    </div>
  );

  if (isMaximized) {
    return (
      <div className="fixed inset-0 z-[9999] bg-black">
        {ViewerContent}
      </div>
    );
  }

  return (
    <div className="premium-card h-full flex flex-col !p-0 overflow-hidden relative">
      {ViewerContent}
    </div>
  );
}
