import React from "react";
import { 
  FileText, 
  Download, 
  Activity, 
  Pill, 
  DollarSign, 
  CreditCard 
} from "lucide-react";
import { motion } from "framer-motion";

interface BillSummaryProps {
  data: any[];
}

const BillSummary: React.FC<BillSummaryProps> = ({ data }) => {
  if (!data || data.length === 0) return null;

  const foundCpts = data.filter(r => r["CPT Code Source"] === "extracted").length;
  const inferredCpts = data.filter(r => r["CPT Code Source"] === "inferred").length;
  
  const drugs = data.filter(r => r["Entity Type"] === "drug");
  const procedures = data.filter(r => r["Entity Type"] === "procedure");

  const totalDrugCost = drugs.reduce((acc, curr) => acc + (curr["Total Price"] || 0), 0);
  const totalProcCost = procedures.reduce((acc, curr) => acc + (curr["Total Price"] || 0), 0);

  const totalDrugQty = drugs.reduce((acc, curr) => acc + (curr["Quantity"] || 0), 0);
  const totalProcQty = procedures.reduce((acc, curr) => acc + (curr["Quantity"] || 0), 0);

  const totalBillCost = totalDrugCost + totalProcCost;

  const summaryText = `MEDICAL BILL SUMMARY
====================
- Total Price: $${totalBillCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- No. of CPT codes found: ${foundCpts}
- No. of CPT codes inferred: ${inferredCpts}
- No. of drugs: ${drugs.length}
- No. of procedures: ${procedures.length}
- Total cost of drugs: $${totalDrugCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Total cost of procedures: $${totalProcCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Total quantity of all drugs: ${totalDrugQty}
- Total quantity of all procedures: ${totalProcQty}
`;

  const downloadSummary = () => {
    const blob = new Blob([summaryText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medical_bill_summary_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <FileText size={20} className="text-slate-600" />
          Bill Summary
        </h3>
        <button 
          onClick={downloadSummary}
          className="text-blue-600 hover:text-blue-800 text-sm font-bold flex items-center gap-1.5"
        >
          <Download size={14} />
          Download Summary (.txt)
        </button>
      </div>

      <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-blue-400 leading-tight">Total Bill Price</p>
            <p className="text-2xl font-black text-blue-900 tracking-tight">
              ${totalBillCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase text-blue-400">Items Extracted</p>
          <p className="text-xl font-black text-blue-900">{data.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
        <div className="space-y-2">
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">CPT Codes Extracted:</span>
            <span className="font-bold text-slate-800">{foundCpts}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">CPT Codes Inferred:</span>
            <span className="font-bold text-slate-800">{inferredCpts}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">Drug Quantity Total:</span>
            <span className="font-bold text-slate-800">{totalDrugQty}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">Procedure Quantity Total:</span>
            <span className="font-bold text-slate-800">{totalProcQty}</span>
          </p>
        </div>
        <div className="space-y-2">
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">Total Drug Cost:</span>
            <span className="font-bold text-slate-800">${totalDrugCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">Total Procedure Cost:</span>
            <span className="font-bold text-slate-800">${totalProcCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">Total Drugs Count:</span>
            <span className="font-bold text-slate-800">{drugs.length}</span>
          </p>
          <p className="flex justify-between border-b border-slate-100 py-1">
            <span className="text-slate-500 font-medium italic">Total Procedures Count:</span>
            <span className="font-bold text-slate-800">{procedures.length}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 bg-slate-50 p-4 rounded border border-slate-200">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Raw Summary Text</label>
        <pre className="text-xs font-mono text-slate-600 leading-relaxed overflow-auto max-h-[150px]">
          {summaryText}
        </pre>
      </div>
    </div>
  );
};

export default BillSummary;
