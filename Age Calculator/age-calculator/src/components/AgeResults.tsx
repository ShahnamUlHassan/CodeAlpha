import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AgeResult, FunStats, NextBirthdayInfo } from "../types";
import { getZodiacSign, getDayOfWeekBorn } from "../utils/dateCalc";
import { Star, Flame, Calendar, Clock, ChevronDown, ChevronUp } from "lucide-react";

interface AgeResultsProps {
  ageResult: AgeResult;
  funStats: FunStats;
  nextBirthday: NextBirthdayInfo;
  birthDate: Date;
}

export const AgeResults: React.FC<AgeResultsProps> = ({
  ageResult,
  funStats,
  nextBirthday,
  birthDate,
}) => {
  const zodiac = getZodiacSign(birthDate.getDate(), birthDate.getMonth() + 1);
  const birthWeekday = getDayOfWeekBorn(birthDate);
  const [showExtra, setShowExtra] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-12"
    >
      {/* Sleek Primary Progression Results Area */}
      <motion.div variants={itemVariants} className="space-y-10">
        <div className="flex items-baseline gap-4 border-b border-slate-100 pb-3">
          <span className="text-[90px] sm:text-[110px] lg:text-[120px] font-black leading-none tracking-tighter text-indigo-600">
            {ageResult.years}
          </span>
          <span className="text-xl sm:text-2xl font-bold text-slate-400 uppercase tracking-widest italic font-display">
            Years
          </span>
        </div>

        <div className="flex gap-16">
          <div className="flex flex-col">
            <span className="text-4xl sm:text-5xl font-bold text-slate-900 leading-none">
              {String(ageResult.months).padStart(2, "0")}
            </span>
            <span className="text-xs uppercase tracking-widest font-bold text-slate-400 mt-2.5 italic">
              Months
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-4xl sm:text-5xl font-bold text-slate-900 leading-none">
              {String(ageResult.days).padStart(2, "0")}
            </span>
            <span className="text-xs uppercase tracking-widest font-bold text-slate-400 mt-2.5 italic">
              Days
            </span>
          </div>
        </div>
      </motion.div>

      {/* Primary Born On & Countdown Split Columns (Strict design layout match) */}
      <motion.div
        variants={itemVariants}
        className="pt-8 border-t border-slate-100 grid grid-cols-2 gap-8"
      >
        <div className="space-y-1">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
            Born On
          </p>
          <p className="text-lg font-semibold text-slate-800 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400 shrink-0" />
            {birthWeekday}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
            Next Birthday In
          </p>
          <p className="text-lg font-semibold text-slate-800 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-pink-500 shrink-0" />
            {nextBirthday.totalDaysRemaining === 0 ? "Today! 🎉" : `${nextBirthday.totalDaysRemaining} Days`}
          </p>
        </div>
      </motion.div>

      {/* Interactive Expandable Cosmic & Milestone Tracking panel */}
      <motion.div variants={itemVariants} className="pt-2 border-t border-slate-100">
        <button
          onClick={() => setShowExtra(!showExtra)}
          className="w-full flex items-center justify-between text-xs font-mono font-bold text-indigo-600 uppercase tracking-wider hover:text-indigo-800 transition-colors py-3 focus:outline-none focus:ring-1 focus:ring-indigo-100 rounded-lg cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            {showExtra ? "Collapse Expanded Stats" : "View Cosmic & Historical Milestones"}
          </span>
          {showExtra ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <AnimatePresence>
          {showExtra && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1, transition: { duration: 0.3 } }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-4 space-y-6"
            >
              {/* Zodiac Profile Card */}
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-4">
                <span className="text-4xl bg-white w-14 h-14 rounded-xl flex items-center justify-center shadow-sm">
                  {zodiac.symbol}
                </span>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
                    Zodiac Alignment
                  </p>
                  <h4 className="text-base font-bold text-slate-800">
                    {zodiac.name} <span className="text-xs font-normal text-slate-500">({zodiac.dates})</span>
                  </h4>
                </div>
              </div>

              {/* Total Milestones Counters */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">
                  Cumulative Lifetime Elapsed Metrics
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">Months</span>
                    <strong className="text-sm font-semibold text-slate-700 font-mono">
                      {funStats.totalMonths.toLocaleString()}
                    </strong>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">Weeks</span>
                    <strong className="text-sm font-semibold text-slate-700 font-mono">
                      {funStats.totalWeeks.toLocaleString()}
                    </strong>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">Days</span>
                    <strong className="text-sm font-semibold text-slate-700 font-mono">
                      {funStats.totalDays.toLocaleString()}
                    </strong>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">Hours</span>
                    <strong className="text-sm font-semibold text-slate-700 font-mono">
                      {funStats.totalHours.toLocaleString()}
                    </strong>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 col-span-1">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">Minutes</span>
                    <strong className="text-xs font-semibold text-slate-700 font-mono truncate block">
                      {funStats.totalMinutes.toLocaleString()}
                    </strong>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 col-span-1">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 font-mono">Seconds</span>
                    <strong className="text-xs font-semibold text-slate-700 font-mono truncate block">
                      {funStats.totalSeconds.toLocaleString()}
                    </strong>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};
