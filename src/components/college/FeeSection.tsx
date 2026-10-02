"use client";

import { useState } from "react";
import { IndianRupee, ShieldCheck } from "lucide-react";
import { INSTITUTE_FEES, HOSTEL_FEES, FEE_WAIVERS } from "@/data/college/general";

export default function FeeSection() {
  const [activeTab, setActiveTab] = useState<"institute" | "hostel" | "waivers">("institute");

  return (
    <section id="fees" className="scroll-mt-24 space-y-3.5">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-1">
          <IndianRupee className="w-3 h-3" />
          Academic Fee Structure
        </div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
          NIT Hamirpur Fee Structure & Waivers
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex items-center p-1 bg-slate-100 rounded-xl w-full sm:w-fit overflow-x-auto hide-scrollbar">
        <button
          onClick={() => setActiveTab("institute")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all flex-1 sm:flex-initial ${
            activeTab === "institute"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Institute Fee
        </button>
        <button
          onClick={() => setActiveTab("hostel")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all flex-1 sm:flex-initial ${
            activeTab === "hostel"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Hostel & Mess
        </button>
        <button
          onClick={() => setActiveTab("waivers")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all flex-1 sm:flex-initial ${
            activeTab === "waivers"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Fee Waivers
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "institute" && (
        <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
          <div className="p-3 sm:px-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">
              Semester 1 Institute Fees
            </span>
            <span className="font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
              Total: ₹90,100
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs sm:text-sm">
            {INSTITUTE_FEES.map((fee, idx) => {
              const isTotal = fee.particular.toLowerCase().includes("total");
              return (
                <div
                  key={idx}
                  className={`p-3 sm:px-4 flex items-center justify-between ${
                    isTotal ? "bg-slate-50 font-bold text-slate-900" : "text-slate-700 font-medium"
                  }`}
                >
                  <span className={isTotal ? "text-accent" : ""}>{fee.particular}</span>
                  <span className={`font-mono ${isTotal ? "font-bold text-slate-900" : ""}`}>
                    {fee.amount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "hostel" && (
        <div className="card rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs">
          <div className="p-3 sm:px-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">
              Hostel Rent & Mess Advances
            </span>
            <span className="font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
              Total: ₹46,000
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs sm:text-sm">
            {HOSTEL_FEES.map((fee, idx) => {
              const isTotal = fee.particular.toLowerCase().includes("total");
              return (
                <div
                  key={idx}
                  className={`p-3 sm:px-4 flex items-center justify-between ${
                    isTotal ? "bg-slate-50 font-bold text-slate-900" : "text-slate-700 font-medium"
                  }`}
                >
                  <span className={isTotal ? "text-accent" : ""}>{fee.particular}</span>
                  <span className={`font-mono ${isTotal ? "font-bold text-slate-900" : ""}`}>
                    {fee.amount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "waivers" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FEE_WAIVERS.map((item, idx) => (
            <div key={idx} className="card rounded-2xl p-4 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <h3 className="font-bold text-xs sm:text-sm text-slate-900">{item.category}</h3>
              </div>
              <div className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                {item.waiver}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-relaxed">
                {item.details}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
