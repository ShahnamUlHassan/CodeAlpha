import React, { useState } from "react";
import { DateValidationError } from "../types";
import { validateBirthDate } from "../utils/dateCalc";
import { Calendar, HelpCircle } from "lucide-react";

interface AgeFormProps {
  onCalculate: (day: string, month: string, year: string, baseDate?: string) => void;
  isLoading: boolean;
}

export const AgeForm: React.FC<AgeFormProps> = ({ onCalculate, isLoading }) => {
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  
  // Custom comparison date (optional toggle)
  const [useCustomBase, setUseCustomBase] = useState(false);
  const [baseDay, setBaseDay] = useState("");
  const [baseMonth, setBaseMonth] = useState("");
  const [baseYear, setBaseYear] = useState("");

  const [errors, setErrors] = useState<DateValidationError>({});
  const [baseErrors, setBaseErrors] = useState<DateValidationError>({});

  const formatToday = () => {
    const d = new Date();
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    // Reset errors
    setErrors({});
    setBaseErrors({});

    // Validate DOB
    const dobErrors = validateBirthDate(day, month, year);
    
    // Validate target date if custom base is toggled
    let targetErrors: DateValidationError = {};
    if (useCustomBase) {
      targetErrors = validateBirthDate(baseDay, baseMonth, baseYear);
    }

    const hasDobErrors = Object.keys(dobErrors).length > 0;
    const hasTargetErrors = Object.keys(targetErrors).length > 0;

    if (hasDobErrors || hasTargetErrors) {
      setErrors(dobErrors);
      setBaseErrors(targetErrors);
      return;
    }

    // Additional cross-validation: is DOB before Target Date?
    const dobDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
    const targetDate = useCustomBase 
      ? new Date(parseInt(baseYear, 10), parseInt(baseMonth, 10) - 1, parseInt(baseDay, 10))
      : new Date();

    if (dobDate > targetDate) {
      setErrors({
        general: useCustomBase 
          ? "Date of birth must be before the calculation target date" 
          : "Date of birth cannot be in the future",
      });
      return;
    }

    // Format optional base date string as YYYY-MM-DD
    const baseDateStr = useCustomBase 
      ? `${baseYear}-${baseMonth.padStart(2, "0")}-${baseDay.padStart(2, "0")}`
      : undefined;

    onCalculate(day, month, year, baseDateStr);
  };

  const handleNumberInput = (
    val: string,
    setter: (v: string) => void,
    maxLength: number
  ) => {
    const cleaned = val.replace(/\D/g, "");
    if (cleaned.length <= maxLength) {
      setter(cleaned);
    }
  };

  const quickFillSample = () => {
    // Fill a beautiful default birthdate of 1998-05-15
    setDay("15");
    setMonth("05");
    setYear("1998");
    setErrors({});
  };

  return (
    <div className="space-y-8 flex flex-col justify-between h-full">
      <form onSubmit={handleCalculate} className="space-y-6">
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mb-2.5 block font-mono">
            Date of Birth
          </label>
          <div className="grid grid-cols-3 gap-3">
            {/* Day */}
            <div>
              <label htmlFor="birth-day" className="text-[9px] uppercase tracking-widest font-bold text-slate-405 text-slate-400 mb-1 block">
                Day
              </label>
              <input
                id="birth-day"
                type="text"
                value={day}
                onChange={(e) => handleNumberInput(e.target.value, setDay, 2)}
                placeholder="DD"
                className={`w-full bg-white border rounded-xl px-3 py-3 focus:outline-none focus:ring-2 transition-all font-mono text-lg text-center ${
                  errors.day
                    ? "border-rose-300 text-rose-500 focus:ring-rose-500/10"
                    : "border-slate-200 text-slate-800 focus:ring-indigo-500/20 focus:border-indigo-600"
                }`}
              />
              {errors.day && (
                <p className="text-[11px] text-rose-500 mt-1 font-sans">
                  {errors.day}
                </p>
              )}
            </div>

            {/* Month */}
            <div>
              <label htmlFor="birth-month" className="text-[9px] uppercase tracking-widest font-bold text-slate-405 text-slate-400 mb-1 block">
                Month
              </label>
              <input
                id="birth-month"
                type="text"
                value={month}
                onChange={(e) => handleNumberInput(e.target.value, setMonth, 2)}
                placeholder="MM"
                className={`w-full bg-white border rounded-xl px-3 py-3 focus:outline-none focus:ring-2 transition-all font-mono text-lg text-center ${
                  errors.month
                    ? "border-rose-300 text-rose-500 focus:ring-rose-500/10"
                    : "border-slate-200 text-slate-800 focus:ring-indigo-500/20 focus:border-indigo-600"
                }`}
              />
              {errors.month && (
                <p className="text-[11px] text-rose-500 mt-1 font-sans">
                  {errors.month}
                </p>
              )}
            </div>

            {/* Year */}
            <div>
              <label htmlFor="birth-year" className="text-[9px] uppercase tracking-widest font-bold text-slate-405 text-slate-400 mb-1 block">
                Year
              </label>
              <input
                id="birth-year"
                type="text"
                value={year}
                onChange={(e) => handleNumberInput(e.target.value, setYear, 4)}
                placeholder="YYYY"
                className={`w-full bg-white border rounded-xl px-3 py-3 focus:outline-none focus:ring-2 transition-all font-mono text-lg text-center ${
                  errors.year
                    ? "border-rose-300 text-rose-500 focus:ring-rose-500/10"
                    : "border-slate-200 text-slate-800 focus:ring-indigo-500/20 focus:border-indigo-600"
                }`}
              />
              {errors.year && (
                <p className="text-[11px] text-rose-500 mt-1 font-sans">
                  {errors.year}
                </p>
              )}
            </div>
          </div>

          {errors.general && (
            <div className="mt-3 p-3 bg-rose-50 border border-rose-100 rounded-xl">
              <p className="text-xs text-rose-600 font-medium">
                {errors.general}
              </p>
            </div>
          )}
        </div>

        {/* Custom Target Date Toggle */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setUseCustomBase(!useCustomBase)}
            className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors focus:outline-none group"
          >
            <Calendar className={`w-3.5 h-3.5 transition-transform ${useCustomBase ? "text-indigo-500 scale-110" : ""}`} />
            <span className="underline decoration-dotted group-hover:decoration-solid">
              {useCustomBase ? "Using Custom Target Date" : "Add Target Date?"}
            </span>
          </button>

          {useCustomBase && (
            <div className="mt-4 p-4 bg-white/80 border border-slate-100 rounded-xl animate-fadeIn space-y-3 shadow-inner">
              <p className="text-[9px] font-mono uppercase tracking-wider text-indigo-500 font-bold">
                Target Calculation Date
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <input
                    id="base-day"
                    type="text"
                    value={baseDay}
                    onChange={(e) => handleNumberInput(e.target.value, setBaseDay, 2)}
                    placeholder="Day"
                    className={`w-full text-center py-2 px-2 rounded-lg border text-sm font-mono transition-all focus:outline-none focus:ring-2 ${
                      baseErrors.day
                        ? "border-rose-200 text-rose-500 focus:ring-rose-100"
                        : "border-slate-200 bg-white text-slate-705 focus:ring-indigo-500/10 focus:border-indigo-500"
                    }`}
                  />
                  {baseErrors.day && (
                    <p className="text-[10px] text-rose-500 mt-0.5">
                      {baseErrors.day}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    id="base-month"
                    type="text"
                    value={baseMonth}
                    onChange={(e) => handleNumberInput(e.target.value, setBaseMonth, 2)}
                    placeholder="Month"
                    className={`w-full text-center py-2 px-2 rounded-lg border text-sm font-mono transition-all focus:outline-none focus:ring-2 ${
                      baseErrors.month
                        ? "border-rose-200 text-rose-500 bg-rose-50/10 focus:ring-rose-100"
                        : "border-slate-200 bg-white text-slate-705 focus:ring-indigo-500/10 focus:border-indigo-500"
                    }`}
                  />
                  {baseErrors.month && (
                    <p className="text-[10px] text-rose-500 mt-0.5">
                      {baseErrors.month}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    id="base-year"
                    type="text"
                    value={baseYear}
                    onChange={(e) => handleNumberInput(e.target.value, setBaseYear, 4)}
                    placeholder="Year"
                    className={`w-full text-center py-2 px-2 rounded-lg border text-sm font-mono transition-all focus:outline-none focus:ring-2 ${
                      baseErrors.year
                        ? "border-rose-200 text-rose-500 bg-rose-50/10 focus:ring-rose-100"
                        : "border-slate-200 bg-white text-slate-705 focus:ring-indigo-500/10 focus:border-indigo-500"
                    }`}
                  />
                  {baseErrors.year && (
                    <p className="text-[10px] text-rose-500 mt-0.5">
                      {baseErrors.year}
                    </p>
                  )}
                </div>
              </div>
              {baseErrors.general && (
                <p className="text-xs text-rose-500">{baseErrors.general}</p>
              )}
            </div>
          )}
        </div>

        {/* Action button and shortcuts */}
        <div className="space-y-3 pt-2">
          <button
            id="calculate-btn"
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200/50 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Run Calculation"
            )}
          </button>

          <button
            type="button"
            onClick={quickFillSample}
            className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-350 transition-colors font-medium text-xs flex items-center justify-center gap-1.5 focus:outline-none bg-white hover:bg-slate-50"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            Quick Demo (1998-05-15)
          </button>
        </div>
      </form>

      {/* Validation Activation Badge */}
      <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100 mt-6 lg:mt-auto">
        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
        <p className="text-xs text-amber-800 font-medium">Validation Engine: Active & Verified</p>
      </div>
    </div>
  );
};
