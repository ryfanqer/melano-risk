"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, Calculator, Activity, AlertCircle, RefreshCcw, Settings, ChevronDown, DollarSign } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function MathVar({ children }: { children: React.ReactNode }) {
  return <span className="font-serif italic font-bold text-blue-700 dark:text-blue-300 mx-0.5">{children}</span>;
}

function Sub({ children }: { children: React.ReactNode }) {
  return <sub className="text-[0.7em] font-normal not-italic">{children}</sub>;
}

export default function GuidePage() {
  return (
    <div className="min-h-screen bg-zinc-50/50 p-6 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-4xl space-y-12">
        
        {/* Header */}
        <div className="space-y-4">
          <Link 
            href="/"
            className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Simulator
          </Link>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            MelanoRisk: Educational Guide
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl">
            A comprehensive guide to understanding the Capacity-Constrained Triage Model, the cost parameters, and how to use the simulation tools.
          </p>
        </div>

        {/* Section 1: The Core Concept */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Activity className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-semibold">1. The Core Concept: Triage under Constraints</h2>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
            <p className="leading-relaxed text-zinc-700 dark:text-zinc-300">
              In real-world healthcare, resources are finite. We cannot biopsy everyone. This simulation models a scenario where we have a fixed capacity (<MathVar>K</MathVar>) of biopsy slots per day.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">The Challenge</h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  We have <MathVar>N</MathVar> patients, but only <MathVar>K</MathVar> slots. Who gets chosen?
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">The Solution</h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  We calculate the "Benefit of Referral" for each patient and pick the top <MathVar>K</MathVar>.
                </p>
              </div>
            </div>
             <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/10 border border-red-100 dark:border-red-900">
                <h3 className="font-semibold text-red-900 dark:text-red-200">The Financial Risk of Missing Cancer</h3>
                <p className="mt-2 text-sm text-red-800 dark:text-red-300">
                  If we send a sick patient home, the cancer might progress to a later stage. This leads to significantly higher treatment costs (immunotherapy, surgery, hospitalization). We model this as <strong>Cost of False Negative ($)</strong>.
                </p>
              </div>
              <div className="rounded-lg bg-orange-50 p-4 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900">
                <h3 className="font-semibold text-orange-900 dark:text-orange-200">The Cost of Testing</h3>
                <p className="mt-2 text-sm text-orange-800 dark:text-orange-300">
                  Each biopsy consumes lab resources, pathology kits, and staff time. We assign a monetary value to this: <strong>Cost of False Positive ($)</strong>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Scenario Generator */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-purple-100 p-2 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
              <RefreshCcw className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-semibold">2. Scenario Generator</h2>
          </div>
          
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="mb-4 text-zinc-700 dark:text-zinc-300">
              The dashboard includes a <strong>Scenario Generator</strong> tool in the sidebar. This allows you to simulate large-scale populations instantly.
            </p>
            
            <div className="space-y-4">
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 border-b border-zinc-100 pb-2 dark:border-zinc-800">How to use it</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <li>Locate the "Scenario Generator" card in the left sidebar.</li>
                <li>Enter the number of patients you want to simulate (e.g., 50, 100).</li>
                <li>Click the <strong>Set & Reset</strong> button.</li>
                <li>The system will generate random patients with varying ages (20-90) and probabilities (0.0-1.0).</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Section 3: Detailed Cost Breakdown */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <Settings className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-semibold">3. Cost Sensitivity (Accordion Controls)</h2>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="mb-6 text-zinc-700 dark:text-zinc-300">
              We've implemented an <strong>Accordion-style</strong> control panel for "Global Parameters" to allow for granular ("kalem kalem") adjustments without cluttering the interface. All costs are in <strong>USD ($)</strong>.
            </p>

            <div className="space-y-6">
              
              {/* Cost of FN */}
              <div className="flex gap-4 items-start">
                 <div className="mt-1 flex-none">
                   <div className="flex h-6 w-6 items-center justify-center rounded bg-red-100 text-xs font-bold text-red-700 dark:bg-red-900/30 dark:text-red-300">
                     <ChevronDown className="h-4 w-4" />
                   </div>
                 </div>
                 <div>
                   <h3 className="font-semibold text-lg">Cost of False Negative (<MathVar>C</MathVar><Sub>FN</Sub>)</h3>
                   <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                     Opened via the accordion, this section controls the "penalty" for missing a cancer case.
                   </p>
                   <ul className="space-y-2 text-sm">
                     <li className="flex gap-2">
                       <span className="font-bold text-zinc-900 dark:text-zinc-100">Base Medical Cost ($):</span>
                       <span className="text-zinc-600 dark:text-zinc-400">The estimated future treatment cost (e.g., $10,000) if the cancer is missed today and diagnosed later at a more advanced stage.</span>
                     </li>
                     <li className="flex gap-2">
                       <span className="font-bold text-zinc-900 dark:text-zinc-100">Age Sensitivity Factor ($):</span>
                       <span className="text-zinc-600 dark:text-zinc-400">
                         This adds a "Social Cost" value.
                         <br />
                         <code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-xs">Formula: Added Cost = Factor × (80 - Age)</code>
                         <br />
                         We monetize "years of life lost". A younger patient has more potential economic contribution and life years, so missing their cancer is modeled as "more expensive" to society.
                       </span>
                     </li>
                   </ul>
                 </div>
              </div>

              {/* Cost of FP */}
              <div className="flex gap-4 items-start">
                 <div className="mt-1 flex-none">
                   <div className="flex h-6 w-6 items-center justify-center rounded bg-orange-100 text-xs font-bold text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                     <ChevronDown className="h-4 w-4" />
                   </div>
                 </div>
                 <div>
                   <h3 className="font-semibold text-lg">Cost of False Positive (<MathVar>C</MathVar><Sub>FP</Sub>)</h3>
                   <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                     Controls the "penalty" for unnecessary biopsies.
                   </p>
                   <ul className="space-y-2 text-sm">
                     <li className="flex gap-2">
                       <span className="font-bold text-zinc-900 dark:text-zinc-100">Procedure Cost ($):</span>
                       <span className="text-zinc-600 dark:text-zinc-400">The direct invoice cost of the biopsy procedure, including the pathology kit, lab technician time, and overhead.</span>
                     </li>
                   </ul>
                 </div>
              </div>

            </div>
          </div>
        </section>

        {/* Section 4: The Formula Recap */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-zinc-100 p-2 text-zinc-600 dark:bg-zinc-900/30 dark:text-zinc-400">
              <Calculator className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-semibold">4. The Mathematical Model (Recap)</h2>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 text-center">
            <div className="text-2xl md:text-3xl font-serif leading-relaxed text-zinc-900 dark:text-zinc-100">
              Benefit = (<MathVar>p</MathVar> × <MathVar>C</MathVar><Sub>FN</Sub>) - ((1 - <MathVar>p</MathVar>) × <MathVar>C</MathVar><Sub>FP</Sub>)
            </div>
            <p className="mt-4 text-zinc-500 text-sm">
              The model calculates this value for every patient, sorts the entire list, and draws a line after the <MathVar>K</MathVar>-th patient.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
