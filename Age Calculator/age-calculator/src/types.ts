export interface AgeResult {
  years: number;
  months: number;
  days: number;
}

export interface FunStats {
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
}

export interface NextBirthdayInfo {
  monthsRemaining: number;
  daysRemaining: number;
  totalDaysRemaining: number;
  weekday: string;
}

export interface DateValidationError {
  day?: string;
  month?: string;
  year?: string;
  general?: string;
}
