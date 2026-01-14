"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Calculator, 
  Settings, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  TrendingUp,
  Activity,
  Users,
  BookOpen,
  ChevronDown,
  ChevronRight,
  RefreshCcw,
  DollarSign,
  BriefcaseMedical,
  Scale,
  Smile
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Utility for Tailwind class merging */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface Patient {
  id: string;
  age: number;
  prob: number; // 0.0 to 1.0
  desc: string;
}

interface SimulationParams {
  capacityK: number;
  
  // False Negative (FN) Costs
  fnBaseTreatmentCost: number; // Treating advanced cancer
  fnLegalPenaltyCost: number;  // Malpractice/Liability risk
  fnAgeSensitivity: number;    // Life-years lost value
  
  // False Positive (FP) Costs
  fpLabCost: number;           // Kit & Lab fee
  fpStaffCost: number;         // Doctor/Nurse time
  fpAestheticCost: number;     // Scarring/Anxiety factor (Age dependent)
}

interface CalculatedPatient extends Patient {
  dynamicCFN: number; // Calculated FN Cost for this patient
  dynamicCFP: number; // Calculated FP Cost for this patient
  costIfMissed: number; // Risk No Action
  costIfBiopsied: number; // Risk Action
  referralBenefit: number;
  rank: number;
  isReferred: boolean;
}

// --- Initial Data ---

const INITIAL_PATIENTS: Patient[] = [
  { id: "P-001", age: 25, prob: 0.85, desc: "High Risk Young" },
  { id: "P-002", age: 70, prob: 0.85, desc: "High Risk Elderly" },
  { id: "P-003", age: 40, prob: 0.45, desc: "Moderate Risk" },
  { id: "P-004", age: 30, prob: 0.10, desc: "Low Risk" },
  { id: "P-005", age: 55, prob: 0.40, desc: "Borderline Case" },
];

const INITIAL_PARAMS: SimulationParams = {
  capacityK: 3,
  
  // FN Defaults
  fnBaseTreatmentCost: 8000,
  fnLegalPenaltyCost: 2000,
  fnAgeSensitivity: 100, // $100 per life-year
  
  // FP Defaults
  fpLabCost: 150,
  fpStaffCost: 50,
  fpAestheticCost: 5,   // $5 per year of "scar duration" (younger = more)
};

// --- Components ---

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50", className)}>
      {children}
    </div>
  );
}

function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "destructive" | "outline" | "success" }) {
  const variants = {
    default: "border-transparent bg-zinc-900 text-zinc-50 hover:bg-zinc-900/80 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/80",
    destructive: "border-transparent bg-red-500 text-zinc-50 hover:bg-red-500/80 dark:bg-red-900 dark:text-zinc-50 dark:hover:bg-red-900/80",
    success: "border-transparent bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-900 dark:text-emerald-100",
    outline: "text-zinc-950 dark:text-zinc-50",
  };
  
  return (
    <div className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2 dark:focus:ring-zinc-300", variants[variant])}>
      {children}
    </div>
  );
}

function MathVar({ children }: { children: React.ReactNode }) {
  return <span className="font-serif italic font-bold text-blue-700 dark:text-blue-300 mx-0.5">{children}</span>;
}

function Sub({ children }: { children: React.ReactNode }) {
  return <sub className="text-[0.7em] font-normal not-italic">{children}</sub>;
}

// Accordion Component
function AccordionItem({ title, isOpen, onToggle, children }: { title: React.ReactNode, isOpen: boolean, onToggle: () => void, children: React.ReactNode }) {
  return (
    <div className="border-b border-zinc-100 dark:border-zinc-800 last:border-0">
      <button 
        onClick={onToggle}
        className="flex w-full items-center justify-between py-2 text-left text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 focus:outline-none"
      >
        <span>{title}</span>
        {isOpen ? <ChevronDown className="h-4 w-4 text-zinc-400" /> : <ChevronRight className="h-4 w-4 text-zinc-400" />}
      </button>
      {isOpen && (
        <div className="pb-3 pt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {children}
        </div>
      )}
    </div>
  );
}

// --- Main Page Component ---

export default function MelanoRiskDashboard() {
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [params, setParams] = useState<SimulationParams>(INITIAL_PARAMS);
  const [patientCount, setPatientCount] = useState<number>(INITIAL_PATIENTS.length);
  
  // Accordion State (All open by default)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    capacity: true,
    cfn: true,
    cfp: true
  });

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // --- Helpers ---
  
  const generateRandomPatients = (count: number) => {
    const newPatients: Patient[] = [];
    for (let i = 0; i < count; i++) {
      const age = Math.floor(Math.random() * 70) + 20; // 20-90
      const prob = parseFloat(Math.random().toFixed(2));
      let desc = "Random Case";
      if (prob > 0.8) desc = "High Risk";
      else if (prob > 0.5) desc = "Moderate Risk";
      else if (prob < 0.2) desc = "Low Risk";
      
      newPatients.push({
        id: `P-${(i + 1).toString().padStart(3, "0")}`,
        age,
        prob,
        desc
      });
    }
    return newPatients;
  };

  const handlePopulationChange = (newCount: number) => {
    setPatientCount(newCount);
    setPatients(generateRandomPatients(newCount));
  };

  // --- Calculations ---

  const calculatedData = useMemo(() => {
    // 1. Calculate metrics for each patient
    const calculated = patients.map((p) => {
      // Step 2: Recalculate Dynamic C_FN
      // C_FN = BaseTreatment + LegalPenalty + (AgeFactor * (80 - Age))
      const fnAgeImpact = params.fnAgeSensitivity * (80 - p.age);
      const rawDynamicCFN = params.fnBaseTreatmentCost + params.fnLegalPenaltyCost + fnAgeImpact;
      const dynamicCFN = Math.max(0, rawDynamicCFN);

      // Step 2.5: Recalculate Dynamic C_FP (New!)
      // C_FP = LabCost + StaffCost + (AestheticFactor * (80 - Age))
      // Younger patients pay higher "Aesthetic" price (scars)
      const fpAgeImpact = params.fpAestheticCost * (80 - p.age);
      const rawDynamicCFP = params.fpLabCost + params.fpStaffCost + fpAgeImpact;
      const dynamicCFP = Math.max(0, rawDynamicCFP);

      // Step 3: Risk_No_Action = prob * Dynamic_C_FN
      const costIfMissed = p.prob * dynamicCFN;

      // Step 4: Risk_Action = (1 - prob) * Dynamic_C_FP
      const costIfBiopsied = (1 - p.prob) * dynamicCFP;

      // Step 5: Benefit = Risk_No_Action - Risk_Action
      const referralBenefit = costIfMissed - costIfBiopsied;

      return {
        ...p,
        dynamicCFN,
        dynamicCFP,
        costIfMissed,
        costIfBiopsied,
        referralBenefit,
      };
    });

    // Step 6: Sort by Benefit DESC
    const sorted = [...calculated].sort((a, b) => b.referralBenefit - a.referralBenefit);

    // Step 7: Mark top K
    return sorted.map((p, index) => ({
      ...p,
      rank: index + 1,
      isReferred: index < params.capacityK,
    }));
  }, [patients, params]);

  // --- Summary Metrics ---
  
  const totalExpectedRiskReduction = calculatedData
    .filter(p => p.isReferred)
    .reduce((sum, p) => sum + p.referralBenefit, 0);

  const highRiskMissed = calculatedData
    .filter(p => !p.isReferred && p.prob > 0.5).length;

  // --- Handlers ---

  const updatePatient = (id: string, field: keyof Patient, value: number) => {
    setPatients(prev => prev.map(p => {
      if (p.id !== id) return p;
      return { ...p, [field]: value };
    }));
  };

  const updateParam = (field: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 p-6 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              MelanoRisk
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400">
              Interactive White-Box Decision Simulator
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              href="/guide"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80"
            >
              <BookOpen className="h-4 w-4" />
              Educational Guide
            </Link>
            <Badge variant="outline">
              <Activity className="mr-1 h-3 w-3" /> Model 1: Capacity-Constrained
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          
          {/* Left Sidebar: Controls */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* 1. Global Parameters (Accordion) */}
            <Card className="p-4 shadow-sm">
              <div className="mb-4 flex items-center gap-2 border-b border-zinc-100 pb-2 dark:border-zinc-800">
                <Settings className="h-4 w-4 text-zinc-500" />
                <h3 className="font-semibold">Global Parameters</h3>
              </div>
              
              <div className="space-y-1">
                {/* Capacity */}
                <AccordionItem 
                  title="Resource Capacity (K)" 
                  isOpen={openSections["capacity"]} 
                  onToggle={() => toggleSection("capacity")}
                >
                  <div className="space-y-2">
                     <p className="text-[10px] text-zinc-400 mb-1">Max biopsies per day.</p>
                     <input
                      type="number"
                      min="1"
                      max={patients.length}
                      value={params.capacityK}
                      onChange={(e) => updateParam("capacityK", parseInt(e.target.value) || 0)}
                      className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                    />
                  </div>
                </AccordionItem>

                {/* False Negative Cost */}
                <AccordionItem 
                  title={<span>Cost of False Neg (<MathVar>C</MathVar><Sub>FN</Sub>)</span>} 
                  isOpen={openSections["cfn"]} 
                  onToggle={() => toggleSection("cfn")}
                >
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500 flex items-center gap-1">
                        <BriefcaseMedical className="h-3 w-3" /> Treatment Cost ($)
                      </label>
                      <input
                        type="number"
                        value={params.fnBaseTreatmentCost}
                        onChange={(e) => updateParam("fnBaseTreatmentCost", parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500 flex items-center gap-1">
                        <Scale className="h-3 w-3" /> Legal/Liability ($)
                      </label>
                      <input
                        type="number"
                        value={params.fnLegalPenaltyCost}
                        onChange={(e) => updateParam("fnLegalPenaltyCost", parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Life-Years Value ($/yr)</label>
                      <input
                        type="number"
                        step="10"
                        value={params.fnAgeSensitivity}
                        onChange={(e) => updateParam("fnAgeSensitivity", parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                      />
                      <p className="text-[10px] text-zinc-400">Impact: (80 - Age) × Value</p>
                    </div>
                  </div>
                </AccordionItem>

                {/* False Positive Cost */}
                <AccordionItem 
                  title={<span>Cost of False Pos (<MathVar>C</MathVar><Sub>FP</Sub>)</span>} 
                  isOpen={openSections["cfp"]} 
                  onToggle={() => toggleSection("cfp")}
                >
                   <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500 flex items-center gap-1">
                         <DollarSign className="h-3 w-3" /> Lab & Kit Fee ($)
                      </label>
                      <input
                        type="number"
                        value={params.fpLabCost}
                        onChange={(e) => updateParam("fpLabCost", parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500 flex items-center gap-1">
                         <Users className="h-3 w-3" /> Staff Time ($)
                      </label>
                      <input
                        type="number"
                        value={params.fpStaffCost}
                        onChange={(e) => updateParam("fpStaffCost", parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500 flex items-center gap-1">
                         <Smile className="h-3 w-3" /> Aesthetic/Scar ($/yr)
                      </label>
                      <input
                        type="number"
                        step="1"
                        value={params.fpAestheticCost}
                        onChange={(e) => updateParam("fpAestheticCost", parseFloat(e.target.value) || 0)}
                        className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                      />
                      <p className="text-[10px] text-zinc-400">Impact: (80 - Age) × Value</p>
                    </div>
                  </div>
                </AccordionItem>
              </div>
            </Card>

            {/* 2. Scenario Generator */}
            <Card className="p-4 shadow-sm">
               <div className="mb-4 flex items-center gap-2 border-b border-zinc-100 pb-2 dark:border-zinc-800">
                <RefreshCcw className="h-4 w-4 text-zinc-500" />
                <h3 className="font-semibold">Scenario Generator</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500">
                    Total Patients (N)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      value={patientCount}
                      onChange={(e) => setPatientCount(parseInt(e.target.value) || 0)}
                      className="w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1.5 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-zinc-800"
                    />
                    <button 
                      onClick={() => handlePopulationChange(patientCount)}
                      className="whitespace-nowrap rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                    >
                      Set & Reset
                    </button>
                  </div>
                   <p className="text-[10px] text-zinc-400">
                    Generates random patients (N={patientCount}).
                  </p>
                </div>
              </div>
            </Card>

             <Card className="p-4 shadow-sm bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900">
               <div className="flex items-start gap-2">
                 <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                 <div className="text-xs text-blue-700 dark:text-blue-300">
                   <p className="font-semibold mb-1">How it works</p>
                   Patients are ranked by <strong>Referral Benefit</strong>. The top <strong>{params.capacityK}</strong> patients are selected for biopsy.
                 </div>
               </div>
            </Card>

          </div>

          {/* Main Content */}
          <div className="space-y-6 lg:col-span-3">
            
            {/* Model Explanation */}
            <Card className="overflow-hidden">
              <div className="bg-zinc-50/50 border-b border-zinc-100 px-4 py-3 dark:bg-zinc-900/50 dark:border-zinc-800">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Decision Logic
                </h2>
              </div>
              <div className="p-4 text-sm grid gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-900">
                  <div className="font-mono text-xs text-zinc-500">Benefit Formula</div>
                  <div className="font-medium">
                    Benefit = (<MathVar>p</MathVar> × <MathVar>C</MathVar><Sub>FN</Sub>) - ((1-<MathVar>p</MathVar>) × <MathVar>C</MathVar><Sub>FP</Sub>)
                  </div>
                  <div className="text-xs text-zinc-500">
                    We refer if the <em>Expected Cost of Missing ($)</em> {'>'} <em>Expected Cost of False Alarm ($)</em>.
                  </div>
                </div>
                <div className="space-y-2 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-900">
                  <div className="font-mono text-xs text-zinc-500">Dynamic Costs (Age Integrated)</div>
                  <div className="font-medium">
                    <MathVar>C</MathVar><Sub>FN</Sub> includes Life-Years Lost
                    <br/>
                    <MathVar>C</MathVar><Sub>FP</Sub> includes Aesthetic/Scar Impact
                  </div>
                  <div className="text-xs text-zinc-500">
                    Both costs now vary by age. Young patients have higher "Life Lost" risks AND higher "Scarring" anxiety.
                  </div>
                </div>
              </div>
            </Card>

            {/* Main Table */}
            <Card className="overflow-hidden">
              <div className="bg-zinc-50/50 border-b border-zinc-100 px-4 py-3 dark:bg-zinc-900/50 dark:border-zinc-800 flex justify-between items-center">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Patient Queue & Simulation
                </h2>
                <div className="text-xs text-zinc-500">
                  Sorted by Benefit (Desc)
                </div>
              </div>
              <div className="max-h-[600px] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-sm relative">
                  <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900/50 dark:text-zinc-400 sticky top-0 z-10 shadow-sm">
                    <tr>
                      <th className="px-4 py-3 font-medium bg-zinc-50 dark:bg-zinc-900">Rank</th>
                      <th className="px-4 py-3 font-medium bg-zinc-50 dark:bg-zinc-900">Patient</th>
                      <th className="px-4 py-3 font-medium bg-zinc-50 dark:bg-zinc-900">Age</th>
                      <th className="px-4 py-3 font-medium bg-zinc-50 dark:bg-zinc-900">Prob (<MathVar>p</MathVar>)</th>
                      <th className="px-4 py-3 font-medium bg-blue-50/90 dark:bg-blue-900/90 backdrop-blur">
                        <MathVar>C</MathVar><Sub>FN</Sub> ($)
                      </th>
                       <th className="px-4 py-3 font-medium bg-orange-50/90 dark:bg-orange-900/90 backdrop-blur">
                        <MathVar>C</MathVar><Sub>FP</Sub> ($)
                      </th>
                      <th className="px-4 py-3 font-medium bg-zinc-50 dark:bg-zinc-900">
                        Risk (Miss)
                      </th>
                      <th className="px-4 py-3 font-medium bg-zinc-50 dark:bg-zinc-900">
                        Risk (FP)
                      </th>
                      <th className="px-4 py-3 font-bold text-zinc-900 dark:text-zinc-50 bg-yellow-50/90 dark:bg-yellow-900/90 backdrop-blur border-l border-zinc-100 dark:border-zinc-800">
                        Benefit
                      </th>
                      <th className="px-4 py-3 font-medium text-right bg-zinc-50 dark:bg-zinc-900">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {calculatedData.map((p) => (
                      <tr 
                        key={p.id} 
                        className={cn(
                          "transition-colors hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50",
                          p.isReferred ? "bg-emerald-50/30 dark:bg-emerald-900/10" : ""
                        )}
                      >
                        <td className="px-4 py-3 font-mono text-zinc-500">#{p.rank}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-zinc-900 dark:text-zinc-50">{p.id}</div>
                          <div className="text-xs text-zinc-500">{p.desc}</div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={p.age}
                            onChange={(e) => updatePatient(p.id, "age", parseInt(e.target.value) || 0)}
                            className="w-16 rounded border border-zinc-200 px-2 py-1 text-center focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            step="0.05"
                            min="0"
                            max="1"
                            value={p.prob}
                            onChange={(e) => updatePatient(p.id, "prob", parseFloat(e.target.value) || 0)}
                            className="w-16 rounded border border-zinc-200 px-2 py-1 text-center focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                          />
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                          {p.dynamicCFN.toFixed(0)}
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                          {p.dynamicCFP.toFixed(0)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-red-600 dark:text-red-400">
                          {p.costIfMissed.toFixed(0)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-orange-600 dark:text-orange-400">
                          {p.costIfBiopsied.toFixed(0)}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-zinc-900 dark:text-zinc-50 bg-yellow-50/50 dark:bg-yellow-900/10 border-l border-zinc-100 dark:border-zinc-800">
                          {p.referralBenefit.toFixed(0)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {p.isReferred ? (
                            <Badge variant="success">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Biopsy
                            </Badge>
                          ) : (
                            <span className="text-xs text-zinc-400 font-medium">Dismiss</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Summary Metrics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card className="p-4 flex items-center gap-4 border-l-4 border-l-emerald-500 relative group">
                <div className="absolute top-2 right-2 cursor-help text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                  <Info className="h-4 w-4" />
                  {/* Tooltip */}
                  <div className="absolute right-0 top-6 w-64 rounded-lg border border-zinc-200 bg-white p-3 text-xs text-zinc-600 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    <p className="font-semibold mb-1">What does this mean?</p>
                    This value represents the total "Benefit" collected from the patients we chose to biopsy.
                    <br/><br/>
                    It sums up the difference between the <em>Cost of Missing Cancer</em> and the <em>Cost of the Biopsy</em> for every referred patient.
                    <br/><br/>
                    A higher number means we are effectively catching high-risk/high-cost cases while minimizing waste.
                  </div>
                </div>

                <div className="rounded-full bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-zinc-500">Total Expected Risk Reduction</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                    ${totalExpectedRiskReduction.toFixed(2)} <span className="text-sm font-normal text-zinc-400">saved</span>
                  </div>
                </div>
              </Card>

              <Card className="p-4 flex items-center gap-4 border-l-4 border-l-red-500">
                 <div className="rounded-full bg-red-100 p-2 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-zinc-500">High Risk Patients Missed</div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                    {highRiskMissed} <span className="text-sm font-normal text-zinc-400">patients</span>
                  </div>
                  <p className="text-xs text-zinc-400">Prob {'>'} 0.50 but not in top {params.capacityK}</p>
                </div>
              </Card>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
