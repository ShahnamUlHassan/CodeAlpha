/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AgeForm } from "./components/AgeForm";
import { AgeResults } from "./components/AgeResults";
import { calculateExactAge, getFunStats, getNextBirthdayInfo } from "./utils/dateCalc";
import { AgeResult, FunStats, NextBirthdayInfo } from "./types";
import { Hourglass, LayoutDashboard } from "lucide-react";

export default function App() {
  const [isCalculated, setIsCalculated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Calculated date entities
  const [selectedBirthDate, setSelectedBirthDate] = useState<Date | null>(null);
  const [ageResult, setAgeResult] = useState<AgeResult | null>(null);
  const [funStats, setFunStats] = useState<FunStats | null>(null);
  const [nextBirthday, setNextBirthday] = useState<NextBirthdayInfo | null>(null);

  const handleCalculate = (
    day: string,
    month: string,
    year: string,
    baseDateStr?: string
  ) => {
    setIsLoading(true);

    // Precise calculation timeout simulating active progression engine search
    setTimeout(() => {
      const bDay = parseInt(day, 10);
      const bMonth = parseInt(month, 10) - 1;
      const bYear = parseInt(year, 10);

      const birthDateObj = new Date(bYear, bMonth, bDay);

      let targetDate: Date;
      if (baseDateStr) {
        const [tYear, tMonth, tDay] = baseDateStr.split("-").map(Number);
        targetDate = new Date(tYear, tMonth - 1, tDay);
      } else {
        targetDate = new Date();
      }

      const results = calculateExactAge(birthDateObj, targetDate);
      const stats = getFunStats(birthDateObj, targetDate);
      const targetBday = getNextBirthdayInfo(birthDateObj, targetDate);

      setSelectedBirthDate(birthDateObj);
      setAgeResult(results);
      setFunStats(stats);
      setNextBirthday(targetBday);
      setIsCalculated(true);
      setIsLoading(false);
    }, 400);
  };

  const handleReset = () => {
    setIsCalculated(false);
    setSelectedBirthDate(null);
    setAgeResult(null);
    setFunStats(null);
    setNextBirthday(null);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 font-sans flex flex-col justify-between text-slate-900">
      {/* Sleek Theme Top Header */}
      <header className="h-20 px-6 md:px-12 flex items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 w-full mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold font-display">
            C
          </div>
          <span className="font-bold tracking-tight text-xl uppercase font-display text-slate-900">
            Chronos
          </span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-slate-500">
          <span className="hidden sm:inline">Temporal Progress</span>
          <span className="text-xs text-slate-400 bg-slate-100 rounded-full px-3 py-1">
            Precision Engine v2.4
          </span>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-12 w-full max-w-7xl mx-auto">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Left Column: Temporal calculations input controllers */}
          <div className="w-full lg:w-2/5 p-8 md:p-10 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col justify-between bg-slate-50/30 min-h-[480px]">
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2 font-display">
                  Temporal Calculator
                </h1>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Enter your date of birth to calculate your exact chronological progression.
                </p>
              </div>

              {/* Mounted calculation form fields */}
              <AgeForm onCalculate={handleCalculate} isLoading={isLoading} />
            </div>
          </div>

          {/* Right Column: Calculations Outputs or Empty State */}
          <div className="w-full lg:w-3/5 p-8 md:p-12 flex flex-col justify-center bg-white min-h-[480px]">
            <AnimatePresence mode="wait">
              {isCalculated && ageResult && funStats && nextBirthday && selectedBirthDate ? (
                <div key="results" className="space-y-8">
                  <AgeResults
                    ageResult={ageResult}
                    funStats={funStats}
                    nextBirthday={nextBirthday}
                    birthDate={selectedBirthDate}
                  />

                  {/* Back/Reset Trigger Action Link */}
                  <div className="flex justify-start pt-2">
                    <button
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400 hover:text-indigo-600 transition-colors py-1.5 px-3 rounded-lg border border-dashed border-slate-200 hover:border-indigo-100 cursor-pointer focus:outline-none"
                    >
                      ← Calculate New DOB
                    </button>
                  </div>
                </div>
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="text-center py-16 flex flex-col items-center justify-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-505">
                    <Hourglass className="w-7 h-7 text-indigo-500 animate-spin-slow" />
                  </div>
                  <div className="max-w-xs space-y-2">
                    <h3 className="text-base font-display font-extrabold text-slate-800">
                      Progression Uncalculated
                    </h3>
                    <p className="text-xs text-slate-405 text-slate-400 leading-relaxed">
                      Please enter your day, month, and year of birth inside the temporal engine controller to begin.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
        </div>
      </main>

      {/* Sleek Theme Footer */}
      <footer className="h-16 px-6 md:px-12 flex items-center justify-between border-t border-slate-200 bg-white text-[10px] uppercase tracking-[0.15em] sm:tracking-[0.2em] font-bold text-slate-400 mt-auto w-full">
        <span className="hidden sm:inline">Precision: High-Accuracy UTC Comparison</span>
        <span>ISO 8601 Compliant Data Objects</span>
        <span>© 2026 Chronos Engine</span>
      </footer>
    </div>
  );
}
