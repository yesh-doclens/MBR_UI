"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import PdfViewer from "@/components/PdfViewer";
import { 
  Upload, 
  FileUp, 
  Database, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Search,
  Layers,
  FileSearch,
  Table as TableIcon,
  Settings2,
  MessageSquare,
  FileText,
  Filter,
  Save,
  Play
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import BillSummary from "@/components/BillSummary";

const MetricCard = ({ label, value, highlight, color }: { label: string, value: any, highlight?: boolean, color?: string }) => (
  <div className={`premium-card p-5 ${highlight ? "bg-blue-600 text-white shadow-xl shadow-blue-200" : "bg-white"}`}>
    <p className={`${highlight ? "text-blue-100" : "text-slate-400"} text-[10px] font-black uppercase tracking-widest mb-1`}>{label}</p>
    <h4 className={`text-2xl font-black ${highlight ? "text-white" : color || "text-slate-800"}`}>{value}</h4>
  </div>
);

const ProcessingStatus = ({ isUploading, count, total }: { isUploading: boolean, count: number, total: number }) => (
  <div className="flex flex-col items-center gap-4">
    <div className="relative">
      <div className="w-20 h-20 border-4 border-blue-100 rounded-full animate-pulse" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    </div>
    <div className="text-center">
      <h3 className="text-lg font-bold text-slate-800">Processing Documents</h3>
      <p className="text-slate-500 text-sm">
        Extracted {count} of {total} files...
      </p>
    </div>
  </div>
);

const BatchPdfView = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Threshold States
  const [mThresholdInput, setMThresholdInput] = useState("2.0");
  const [dThresholdInput, setDThresholdInput] = useState("10.0");
  const [appliedMThreshold, setAppliedMThreshold] = useState(2.0);
  const [appliedDThreshold, setAppliedDThreshold] = useState(10.0);
  const [multiplierEnabled, setMultiplierEnabled] = useState(true);
  const [diffEnabled, setDiffEnabled] = useState(true);
  const [appliedMEnabled, setAppliedMEnabled] = useState(true);
  const [appliedDEnabled, setAppliedDEnabled] = useState(true);

  // User Editing States
  const [dataMode, setDataMode] = useState<"ai" | "user">("ai");
  const [userResults, setUserResults] = useState<any[]>([]);
  const [contentHash, setContentHash] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Split View States
  const [leftWidth, setLeftWidth] = useState(55); // percentage
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const startResizing = useCallback(() => {
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing && containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      if (newWidth > 15 && newWidth < 85) {
        setLeftWidth(newWidth);
      }
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
    } else {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const applyFilters = () => {
    setAppliedMThreshold(parseFloat(mThresholdInput) || 0);
    setAppliedDThreshold(parseFloat(dThresholdInput) || 0);
    setAppliedMEnabled(multiplierEnabled);
    setAppliedDEnabled(diffEnabled);
  };

  const handleProcess = async () => {
    if (!pdfFile || !csvFile || !jsonFile) return;
    setIsProcessing(true);
    setError(null);
    try {
      const response = await api.extractBatchPdf(pdfFile, csvFile, jsonFile);
      setResults(response.data);
      setUserResults(response.user_data || response.data);
      setContentHash(response.metadata.content_hash);
      setDataMode(response.user_data ? "user" : "ai");
      
      // Sync filters
      setAppliedMThreshold(parseFloat(mThresholdInput) || 0);
      setAppliedDThreshold(parseFloat(dThresholdInput) || 0);
      setAppliedMEnabled(multiplierEnabled);
      setAppliedDEnabled(diffEnabled);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during batch processing");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadDemo = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      console.log("Fetching demo data...");
      const response = await api.loadDemoData();
      console.log("Demo data received. Processing PDF...");
      
      // Convert base64 PDF to File object using fetch (faster and non-blocking)
      const base64Response = await fetch(`data:application/pdf;base64,${response.files.pdf}`);
      const pdfBlob = await base64Response.blob();
      const demoPdfFile = new File([pdfBlob], response.files.pdf_name, { type: "application/pdf" });
      
      console.log("PDF Processed. Updating state...");
      setPdfFile(demoPdfFile);
      // We don't need actual CSV/JSON files for the viewer/logic if we have the results,
      // but setting them to dummy files keeps the UI consistent if needed.
      // However, since we jump straight to results, it might be fine.
      
      setResults(response.data);
      setUserResults(response.user_data || response.data);
      setContentHash(response.metadata.content_hash);
      setDataMode(response.user_data ? "user" : "ai");
      
      // Sync filters
      setAppliedMThreshold(parseFloat(mThresholdInput) || 0);
      setAppliedDThreshold(parseFloat(dThresholdInput) || 0);
      setAppliedMEnabled(multiplierEnabled);
      setAppliedDEnabled(diffEnabled);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load demo data");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadCSV = () => {
    const activeData = dataMode === "ai" ? results : userResults;
    if (activeData.length === 0) return;
    const headers = Object.keys(activeData[0]).join(",");
    const rows = activeData.map(row => 
      Object.values(row).map(val => `"${val}"`).join(",")
    ).join("\n");
    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `batch_results_${dataMode}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = results.length > 0 
    ? Object.keys(results[0]).filter(k => k !== "Highlight Geometry" && k !== "Extraction Confidence") 
    : [];

  const activeData = dataMode === "ai" ? results : userResults;

  return (
    <div className="space-y-6">
      {/* Upload Configuration */}
      {!results.length && (
        <div className="bg-white border border-slate-200 rounded-lg p-12 shadow-sm flex flex-col items-center max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black text-slate-800">Batch Document Analysis</h3>
            <p className="text-sm text-slate-500 font-medium">Configure PDF, Classification, and Textract files for deep analysis</p>
          </div>

          <div className="w-full space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400">1. Medical Record (PDF)</label>
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <FileText className="text-blue-600" size={20} />
                <input type="file" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} className="flex-1 text-sm outline-none font-medium" accept=".pdf" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400">2. Page Classification (CSV)</label>
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <Database className="text-blue-600" size={20} />
                <input type="file" onChange={(e) => setCsvFile(e.target.files?.[0] || null)} className="flex-1 text-sm outline-none font-medium" accept=".csv" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400">3. Textract Blocks (JSON)</label>
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <Search className="text-blue-600" size={20} />
                <input type="file" onChange={(e) => setJsonFile(e.target.files?.[0] || null)} className="flex-1 text-sm outline-none font-medium" accept=".json" />
              </div>
            </div>
          </div>

          <button 
            disabled={!pdfFile || !csvFile || !jsonFile || isProcessing}
            onClick={handleProcess}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-black shadow-xl shadow-blue-900/10 disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all hover:scale-[1.01]"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <Layers size={20} />}
            {isProcessing ? "Processing Batch..." : "Run Deep Batch Analysis"}
          </button>

          <div className="relative w-full text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <span className="relative bg-white px-2 text-xs text-slate-400 font-bold uppercase">OR</span>
          </div>

          <button 
            disabled={isProcessing}
            onClick={handleLoadDemo}
            className="w-full bg-slate-100 text-slate-600 py-3 rounded-xl font-bold border border-slate-200 hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
          >
            <Play size={18} className="fill-slate-600" />
            Load Demo Document
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-6">
          {/* Top Action Bar */}
          <div className="flex justify-between items-center bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Layers className="text-blue-600" size={20} />
                DocLens MBR
              </h2>
            </div>
            
            {/* Mode Switcher */}
            <div className="flex items-center gap-3 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button 
                onClick={() => setDataMode("ai")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${dataMode === "ai" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                AI GENERATED
              </button>
              <button 
                onClick={() => setDataMode("user")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${dataMode === "user" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                USER EDITED
              </button>
            </div>

            <button 
              onClick={() => {
                setResults([]);
                setUserResults([]);
                setPdfFile(null);
                setCsvFile(null);
                setJsonFile(null);
                setContentHash(null);
                setDataMode("ai");
              }}
              className="px-4 py-2 bg-blue-100 text-blue-700 rounded font-bold text-sm flex items-center gap-2 hover:bg-blue-200 transition-colors"
            >
              <FileUp size={16} />
                New Document
            </button>
          </div>

          {/* Viewer & Results Grid (Resizable) */}
          <div ref={containerRef} className="flex gap-0 items-start select-none">
            {/* Left Panel: PDF Viewer */}
            <div 
              style={{ width: `${leftWidth}%` }}
              className="bg-slate-100 border border-slate-300 rounded-lg overflow-hidden h-[calc(100vh-16rem)] min-h-[600px] flex flex-col shadow-sm"
            >
              <div className="p-2 bg-white border-b border-slate-200 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-600 flex items-center gap-2 uppercase tracking-wide">
                  <FileText size={12} /> Document View
                </span>
                {pdfFile && <span className="text-[10px] text-slate-400 font-mono italic">{pdfFile.name}</span>}
              </div>
              <div className="flex-1 bg-slate-200 relative">
                <PdfViewer 
                  file={pdfFile} 
                  page={selectedRow ? parseInt(selectedRow.Page) || 1 : 1} 
                  geometry={selectedRow?.["Highlight Geometry"] ? JSON.parse(selectedRow["Highlight Geometry"]) : null}
                  isBatch={true}
                />
              </div>
            </div>

            {/* Draggable Divider */}
            <div 
              onMouseDown={startResizing}
              className={`w-1.5 h-[calc(100vh-16rem)] min-h-[600px] cursor-col-resize flex items-center justify-center group transition-colors hover:bg-blue-400 ${isResizing ? "bg-blue-600" : "bg-transparent"}`}
            >
              <div className="w-0.5 h-8 bg-slate-300 rounded-full group-hover:bg-blue-200 transition-colors" />
            </div>

            {/* Right Panel: Results Table */}
            <div 
              style={{ width: `${100 - leftWidth}%` }}
              className="space-y-4 flex flex-col h-[calc(100vh-16rem)] min-h-[600px] overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-3 border border-slate-200 rounded-lg shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <label className="text-[9px] font-black uppercase text-slate-400">Multiplier</label>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={multiplierEnabled} onChange={(e) => setMultiplierEnabled(e.target.checked)} className="w-3.5 h-3.5 rounded" />
                      <input type="number" step="0.1" value={mThresholdInput} onChange={(e) => setMThresholdInput(e.target.value)} disabled={!multiplierEnabled} className="w-16 px-1.5 py-0.5 text-xs border rounded" />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[9px] font-black uppercase text-slate-400">Diff ($)</label>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={diffEnabled} onChange={(e) => setDiffEnabled(e.target.checked)} className="w-3.5 h-3.5 rounded" />
                      <input type="number" step="1" value={dThresholdInput} onChange={(e) => setDThresholdInput(e.target.value)} disabled={!diffEnabled} className="w-16 px-1.5 py-0.5 text-xs border rounded" />
                    </div>
                  </div>
                  <button onClick={applyFilters} className="px-3 py-1 bg-blue-600 text-white text-[10px] font-bold rounded shadow-sm hover:bg-blue-700 mt-auto mb-0.5">Apply</button>
                </div>

                <div className="ml-auto flex items-center gap-2">
                  {dataMode === "user" && (
                    <button 
                      onClick={async () => {
                        if (!contentHash) return;
                        setIsSaving(true);
                        try {
                          await api.saveUserEdits(contentHash, userResults);
                          alert("User edits saved successfully!");
                        } catch (err) {
                          alert("Failed to save edits.");
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      disabled={isSaving}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded font-bold text-xs flex items-center gap-2 hover:bg-blue-700 shadow-sm disabled:opacity-50"
                    >
                      {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                      Save Edits
                    </button>
                  )}
                  <button onClick={downloadCSV} className="px-3 py-1.5 bg-slate-800 text-white rounded font-bold text-xs flex items-center gap-2 hover:bg-slate-900 shadow-sm">
                    <Download size={12} /> Export CSV
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto border border-slate-300 rounded shadow-sm bg-white">
                <table className="w-full border-collapse text-[10px]">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-300">
                      <th className="p-1.5 border-r border-slate-300 text-center w-6 bg-slate-100 text-slate-400">#</th>
                      {columns.map(col => (
                        <th key={col} className={`p-1.5 border-r border-slate-300 text-left whitespace-nowrap bg-slate-100 ${col === "Date" ? "min-w-[100px]" : ""}`}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeData.map((row, idx) => {
                      const mExceeded = appliedMEnabled && row["Threshold Multiplier"] > appliedMThreshold;
                      const dExceeded = appliedDEnabled && row["Price Difference"] > appliedDThreshold;
                      const isHighlighted = (mExceeded || dExceeded) && row["Unit Price Threshold"] > 0;
                      
                      return (
                        <tr 
                          key={idx} 
                          onClick={() => setSelectedRow(row)}
                          className={`cursor-pointer transition-colors ${selectedRow === row ? "bg-blue-100 ring-1 ring-inset ring-blue-300" : (isHighlighted ? "bg-red-50 hover:bg-red-100" : (idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-slate-50 hover:bg-blue-50"))}`}
                        >
                          <td className="p-1.5 border-r border-b border-slate-200 text-center text-slate-400 font-medium">{idx + 1}</td>
                          {columns.map(col => {
                            const value = row[col];
                            const isNumeric = col.includes("Price") || col.includes("Multiplier") || col.includes("Difference") || col.includes("Quantity");
                            const isEditable = dataMode === "user" && !["Document Name", "Highlight Geometry", "Unit Price Threshold", "No. of Medicare Units", "Total Threshold Price", "Threshold Multiplier", "Price Difference"].includes(col);
                            
                            return (
                              <td key={col} className={`p-1.5 border-r border-b border-slate-200 ${isNumeric ? "text-right font-mono" : "text-left"} ${isHighlighted ? "text-red-950 font-semibold" : "text-slate-800"}`}>
                                {isEditable ? (
                                  <input 
                                    type={isNumeric ? "number" : "text"}
                                    value={value || ""}
                                    onChange={(e) => {
                                      const newResults = [...userResults];
                                      const newVal = isNumeric ? parseFloat(e.target.value) || 0 : e.target.value;
                                      newResults[idx] = { ...newResults[idx], [col]: newVal };
                                      setUserResults(newResults);
                                    }}
                                    className="w-full bg-transparent border-none focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
                                  />
                                ) : (
                                  typeof value === "number" ? (
                                    col.includes("Multiplier") 
                                      ? value.toFixed(2) 
                                      : (col.includes("Price") || col.includes("Difference") ? "$" : "") + value.toLocaleString(undefined, { minimumFractionDigits: (col.includes("Price") || col.includes("Difference")) ? 2 : 0 })
                                  ) : (value?.toString() || "")
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Bottom Summary */}
          <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-sm overflow-auto">
            <BillSummary data={activeData} />
          </div>
        </div>
      )}

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-medium">{error}</div>}
    </div>
  );
};

const StandardView = ({ tab }: { tab: string }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  // Threshold States
  const [mThresholdInput, setMThresholdInput] = useState("2.0");
  const [dThresholdInput, setDThresholdInput] = useState("10.0");
  const [appliedMThreshold, setAppliedMThreshold] = useState(2.0);
  const [appliedDThreshold, setAppliedDThreshold] = useState(10.0);
  const [multiplierEnabled, setMultiplierEnabled] = useState(true);
  const [diffEnabled, setDiffEnabled] = useState(true);
  const [appliedMEnabled, setAppliedMEnabled] = useState(true);
  const [appliedDEnabled, setAppliedDEnabled] = useState(true);

  const applyFilters = () => {
    setAppliedMThreshold(parseFloat(mThresholdInput) || 0);
    setAppliedDThreshold(parseFloat(dThresholdInput) || 0);
    setAppliedMEnabled(multiplierEnabled);
    setAppliedDEnabled(diffEnabled);
  };

  const onDrop = async (acceptedFiles: File[]) => {
    setIsUploading(true);
    setError(null);
    
    // Clear old previews
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    
    // Create new previews
    const newUrls = acceptedFiles.map(file => URL.createObjectURL(file));
    setUploadedFiles(acceptedFiles);
    setPreviewUrls(newUrls);
    setActivePreviewIndex(0);

    try {
      let response;
      if (tab === "single") {
        response = await api.extractBill(acceptedFiles[0]);
      } else {
        response = await api.extractMultiple(acceptedFiles);
      }
      setResults(response.data);
      setMetadata(response.metadata);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during extraction");
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    multiple: tab === "multiple"
  });

  const downloadCSV = () => {
    if (results.length === 0) return;
    const headers = Object.keys(results[0]).join(",");
    const rows = results.map(row => 
      Object.values(row).map(val => `"${val}"`).join(",")
    ).join("\n");
    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medical_bill_data_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Exclude Highlight Geometry and Extraction Confidence as requested
  const columns = results.length > 0 
    ? Object.keys(results[0]).filter(k => k !== "Highlight Geometry" && k !== "Extraction Confidence") 
    : [];

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      {!results.length && (
        <div 
          {...getRootProps()} 
          className={`p-12 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
            isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-white hover:bg-slate-50"
          }`}
        >
          <input {...getInputProps()} />
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-blue-600" size={32} />
              <p className="font-medium text-slate-600">Extracting data from bill...</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-center text-slate-400">
                <Upload size={48} />
              </div>
              <p className="text-xl font-bold text-slate-700">
                Upload {tab === "single" ? "Medical Bill" : "Multiple Bills"}
              </p>
              <p className="text-sm text-slate-500 font-medium">Drag & drop or click to select files (PDF, JPG, PNG)</p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-medium flex items-center gap-2"
          >
            <AlertCircle size={18} />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {results.length > 0 && (
        <div className="space-y-6">
          {/* Top Action Bar (New Upload Only) */}
          <div className="flex justify-between items-center bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold text-slate-800">
              {tab === "single" ? "Extraction Results" : `Batch Results (${uploadedFiles.length} Bills)`}
            </h2>
            <button 
              onClick={() => {
                setResults([]);
                setUploadedFiles([]);
                setMetadata(null);
                setSelectedRow(null);
                previewUrls.forEach(url => URL.revokeObjectURL(url));
                setPreviewUrls([]);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded font-bold text-sm flex items-center gap-2 hover:bg-blue-700 transition-colors"
            >
              <Upload size={16} />
              New Upload
            </button>
          </div>

          {/* Top Row: Preview & Summary */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            {/* Bill Image/PDF Preview */}
            <div className="bg-slate-100 border border-slate-300 rounded-lg overflow-hidden h-[800px] flex flex-col">
              <div className="p-2 bg-white border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold text-slate-600 flex items-center gap-2 uppercase tracking-wide">
                    <FileText size={12} /> Document Preview
                  </span>
                  {tab === "multiple" && uploadedFiles.length > 1 && (
                    <select 
                      value={activePreviewIndex}
                      onChange={(e) => setActivePreviewIndex(parseInt(e.target.value))}
                      className="text-[10px] bg-slate-50 border border-slate-200 rounded px-2 py-0.5 font-bold text-blue-600 outline-none"
                    >
                      {uploadedFiles.map((f, i) => (
                        <option key={i} value={i}>Bill {i + 1}: {f.name}</option>
                      ))}
                    </select>
                  )}
                </div>
                {uploadedFiles[activePreviewIndex] && (
                  <span className="text-[10px] text-slate-400 font-mono italic">
                    {uploadedFiles[activePreviewIndex].name}
                  </span>
                )}
              </div>
              <div className="flex-1 relative bg-slate-200 overflow-hidden">
                <PdfViewer 
                  file={uploadedFiles[activePreviewIndex]} 
                  page={selectedRow ? parseInt(selectedRow.Page) || 1 : 1} 
                  geometry={selectedRow?.["Highlight Geometry"] ? JSON.parse(selectedRow["Highlight Geometry"]) : null}
                />
              </div>
            </div>

            {/* Bill Summary */}
            <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-sm h-[500px] overflow-auto">
              <BillSummary data={results} />
            </div>
          </div>

          {/* Bottom Row: Excel Table Container */}
          <div className="space-y-4">
            {/* Table Control Bar (Relocated) */}
            <div className="flex flex-wrap items-center gap-6 bg-slate-50 p-4 border border-slate-200 rounded-lg shadow-sm">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="mThresholdEnable" className="text-[10px] font-black uppercase text-slate-400">Multiplier Threshold</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="mThresholdEnable"
                        checked={multiplierEnabled}
                        onChange={(e) => setMultiplierEnabled(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <input 
                        type="number" step="0.1" 
                        value={mThresholdInput}
                        onChange={(e) => setMThresholdInput(e.target.value)}
                        disabled={!multiplierEnabled}
                        className="w-24 px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono disabled:bg-slate-100 disabled:text-slate-400"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="dThresholdEnable" className="text-[10px] font-black uppercase text-slate-400">Diff Threshold ($)</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="dThresholdEnable"
                        checked={diffEnabled}
                        onChange={(e) => setDiffEnabled(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <input 
                        type="number" step="1" 
                        value={dThresholdInput}
                        onChange={(e) => setDThresholdInput(e.target.value)}
                        disabled={!diffEnabled}
                        className="w-24 px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono disabled:bg-slate-100 disabled:text-slate-400"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={applyFilters}
                  className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
                >
                  <Filter size={14} />
                  Apply Filters
                </button>
              </div>

              <div className="ml-auto flex items-center gap-4">
                <div className="flex gap-4 text-xs">
                  <div className="flex flex-col">
                    <span className="text-slate-400 font-bold uppercase text-[9px]">Items</span>
                    <span className="font-black text-slate-900">{results.length}</span>
                  </div>
                </div>
                <button 
                  onClick={downloadCSV}
                  className="px-4 py-2 bg-slate-800 text-white rounded font-bold text-sm flex items-center gap-2 hover:bg-slate-900 transition-colors shadow-sm"
                >
                  <Download size={16} />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Full-width Excel Table */}
            <div className="overflow-auto border border-slate-300 rounded shadow-sm bg-white max-h-[600px]">
              <table className="w-full border-collapse text-[11px]">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-300">
                    <th className="p-2 border-r border-slate-300 text-center w-8 bg-slate-100">#</th>
                    {columns.map(col => (
                      <th key={col} className="p-2 border-r border-slate-300 text-left min-w-[100px] whitespace-nowrap bg-slate-100">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, idx) => {
                    const mExceeded = appliedMEnabled && row["Threshold Multiplier"] > appliedMThreshold;
                    const dExceeded = appliedDEnabled && row["Price Difference"] > appliedDThreshold;
                    const isHighlighted = (mExceeded || dExceeded) && row["Unit Price Threshold"] > 0;
                    
                    return (
                      <tr 
                        key={idx} 
                        onClick={() => setSelectedRow(row)}
                        className={`cursor-pointer transition-colors ${selectedRow === row ? "bg-blue-100 ring-1 ring-inset ring-blue-300" : (isHighlighted ? "bg-red-50 hover:bg-red-100" : (idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-slate-50 hover:bg-blue-50"))}`}
                      >
                        <td className="p-2 border-r border-b border-slate-200 text-center text-slate-400 font-medium">
                          {idx + 1}
                        </td>
                        {columns.map(col => {
                          const value = row[col];
                          const isNumeric = col.includes("Price") || col.includes("Multiplier") || col.includes("Difference") || col.includes("Quantity");
                          
                          return (
                            <td 
                              key={col} 
                              className={`p-2 border-r border-b border-slate-200 ${isNumeric ? "text-right font-mono" : "text-left"} ${isHighlighted ? "text-red-950 font-semibold" : "text-slate-800"}`}
                            >
                              {typeof value === "number" ? (
                                col.includes("Multiplier") 
                                  ? value.toFixed(2) 
                                  : (col.includes("Price") || col.includes("Difference") ? "$" : "") + value.toLocaleString(undefined, { minimumFractionDigits: (col.includes("Price") || col.includes("Difference")) ? 2 : 0 })
                              ) : (
                                value?.toString() || ""
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function Home() {
  const [currentTab, setCurrentTab] = useState("single");

  return (
    <DashboardLayout currentTab={currentTab} onTabChange={setCurrentTab}>
      <div className="relative">
        <div className={currentTab === "single" ? "block" : "hidden"}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <StandardView tab="single" />
          </motion.div>
        </div>

        <div className={currentTab === "multiple" ? "block" : "hidden"}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <StandardView tab="multiple" />
          </motion.div>
        </div>

        <div className={currentTab === "pdf" ? "block" : "hidden"}>
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <BatchPdfView />
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
