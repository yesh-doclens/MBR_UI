"use client";

import React, { useState } from "react";
import { 
  PlusCircle, 
  Files, 
  FileText, 
  Search, 
  Activity, 
  HelpCircle,
  Menu,
  X,
  User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NavItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: any; 
  label: string; 
  active?: boolean; 
  onClick: () => void 
}) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200",
      active 
        ? "bg-blue-600/10 text-blue-600 shadow-sm" 
        : "text-slate-500 hover:bg-slate-100"
    )}
  >
    <Icon size={20} className={active ? "text-blue-600" : "text-slate-400"} />
    <span className="font-medium text-sm">{label}</span>
    {active && (
      <motion.div
        layoutId="active-indicator"
        className="ml-auto w-1 h-5 bg-blue-600 rounded-full"
      />
    )}
  </button>
);

export default function DashboardLayout({
  children,
  currentTab,
  onTabChange
}: {
  children: React.ReactNode;
  currentTab: string;
  onTabChange: (tab: string) => void;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            className="w-72 bg-white border-r border-slate-200 flex flex-col z-50"
          >
            <div className="p-8 pb-4 flex flex-col items-center">
              <div className="w-56 h-24 bg-white rounded-xl flex items-center justify-center p-2">
                <img src="/Doclens_logo.png" alt="DocLens Logo" className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="flex-1 px-4 space-y-2 py-4">
              <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                Analysis Modes
              </p>
              <NavItem 
                icon={PlusCircle} 
                label="Single Bill" 
                active={currentTab === "single"}
                onClick={() => onTabChange("single")} 
              />
              <NavItem 
                icon={Files} 
                label="Multiple Bills" 
                active={currentTab === "multiple"}
                onClick={() => onTabChange("multiple")} 
              />
              <NavItem 
                icon={FileText} 
                label="PDF Bill Analysis" 
                active={currentTab === "pdf"}
                onClick={() => onTabChange("pdf")} 
              />
              <NavItem 
                icon={Search} 
                label="Universal Search" 
                active={currentTab === "search"}
                onClick={() => onTabChange("search")} 
              />

              <div className="pt-8 px-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                  Support
                </p>
                <NavItem 
                  icon={HelpCircle} 
                  label="Documentation" 
                  onClick={() => {}} 
                />
              </div>
            </div>

            <div className="p-6">
              <div className="bg-white p-4 rounded-2xl flex items-center gap-3 border border-slate-100 shadow-sm">
                <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 overflow-hidden border border-white shadow-sm">
                  <img 
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&h=200&auto=format&fit=crop" 
                    alt="Demo Profile" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">Demo Profile</p>
                  <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Medical Reviewer</p>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 lg:hidden"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {currentTab === "single" && "Single Bill Extraction"}
              {currentTab === "multiple" && "Batch Bill Processing"}
              {currentTab === "pdf" && "DocLens MBR"}
              {currentTab === "search" && "Global Records Search"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full text-[12px] font-semibold text-slate-600">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              API Status: Healthy
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-slate-50/50">
          <div className="w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
