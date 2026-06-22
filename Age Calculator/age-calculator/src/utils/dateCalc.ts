import { AgeResult, FunStats, NextBirthdayInfo, DateValidationError } from "../types";

export function calculateExactAge(birthDate: Date, today: Date = new Date()): AgeResult {
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  // If birth day is greater than today's day, adjust
  if (days < 0) {
    months--;
    // Get last day of previous month
    const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += previousMonth.getDate();
  }

  // If birth month is greater than today's month, adjust
  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days };
}

export function validateBirthDate(
  dayStr: string,
  monthStr: string,
  yearStr: string,
  today: Date = new Date()
): DateValidationError {
  const errors: DateValidationError = {};

  const day = parseInt(dayStr, 10);
  const month = parseInt(monthStr, 10);
  const year = parseInt(yearStr, 10);

  if (!dayStr.trim()) {
    errors.day = "Day required";
  } else if (isNaN(day) || day < 1 || day > 31) {
    errors.day = "Must be 1-31";
  }

  if (!monthStr.trim()) {
    errors.month = "Month required";
  } else if (isNaN(month) || month < 1 || month > 12) {
    errors.month = "Must be 1-12";
  }

  const currentYear = today.getFullYear();
  if (!yearStr.trim()) {
    errors.year = "Year required";
  } else if (isNaN(year) || year < 1850) {
    errors.year = "Must be after 1850";
  } else if (year > currentYear) {
    errors.year = "Must be in the past";
  }

  // If no initial field errors, check combination validity (e.g., Nov 31 or Feb 29 on non-leap year)
  if (!errors.day && !errors.month && !errors.year) {
    const testDate = new Date(year, month - 1, day);

    // If JS rollover shifted the date, it is invalid
    if (
      testDate.getFullYear() !== year ||
      testDate.getMonth() !== month - 1 ||
      testDate.getDate() !== day
    ) {
      errors.day = "Invalid calendar date";
    } else {
      // Check if candidate date is in the future
      if (testDate > today) {
        errors.general = "Date of birth cannot be in the future";
      }
    }
  }

  return errors;
}

export function getFunStats(birthDate: Date, today: Date = new Date()): FunStats {
  const diffMs = today.getTime() - birthDate.getTime();
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const totalMinutes = Math.max(0, Math.floor(totalSeconds / 60));
  const totalHours = Math.max(0, Math.floor(totalMinutes / 60));
  const totalDays = Math.max(0, Math.floor(totalHours / 24));
  const totalWeeks = Math.max(0, Math.floor(totalDays / 7));

  // Count months fully
  const age = calculateExactAge(birthDate, today);
  const totalMonths = Math.max(0, age.years * 12 + age.months);

  return {
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
  };
}

export function getNextBirthdayInfo(birthDate: Date, today: Date = new Date()): NextBirthdayInfo {
  const currentYear = today.getFullYear();
  // Attempt with current year
  let nextBDay = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());

  // If the birthday is actually today, next design might mark it as 0 days remaining,
  // but if it has passed this year, it must be the next year.
  // Note: Reset times to midnight to avoid subtle offset gaps.
  const todayReset = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const nextBDayReset = new Date(nextBDay.getFullYear(), nextBDay.getMonth(), nextBDay.getDate());

  if (nextBDayReset < todayReset) {
    nextBDay.setFullYear(currentYear + 1);
  }

  // Physical ms difference
  const nextBDayMidnight = new Date(nextBDay.getFullYear(), nextBDay.getMonth(), nextBDay.getDate());
  const diffMs = nextBDayMidnight.getTime() - todayReset.getTime();
  const totalDaysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  // Relative months/days remaining
  let monthsRemaining = nextBDayMidnight.getMonth() - todayReset.getMonth();
  let daysRemaining = nextBDayMidnight.getDate() - todayReset.getDate();

  if (daysRemaining < 0) {
    monthsRemaining--;
    const prevMonth = new Date(nextBDayMidnight.getFullYear(), nextBDayMidnight.getMonth(), 0);
    daysRemaining += prevMonth.getDate();
  }
  if (monthsRemaining < 0) {
    monthsRemaining += 12;
  }

  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const weekday = weekdays[nextBDayMidnight.getDay()];

  return {
    monthsRemaining,
    daysRemaining,
    totalDaysRemaining,
    weekday,
  };
}

export function getZodiacSign(
  day: number,
  month: number
): { name: string; symbol: string; color: string; dates: string } {
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    return { name: "Capricorn", symbol: "🐐", color: "from-slate-600 to-zinc-800", dates: "Dec 22 - Jan 19" };
  }
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    return { name: "Aquarius", symbol: "🏺", color: "from-sky-500 to-indigo-500", dates: "Jan 20 - Feb 18" };
  }
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) {
    return { name: "Pisces", symbol: "🐟", color: "from-teal-400 to-cyan-500", dates: "Feb 19 - Mar 20" };
  }
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    return { name: "Aries", symbol: "🐏", color: "from-red-500 to-orange-500", dates: "Mar 21 - Apr 19" };
  }
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    return { name: "Taurus", symbol: "🐂", color: "from-emerald-500 to-teal-600", dates: "Apr 20 - May 20" };
  }
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    return { name: "Gemini", symbol: "♊", color: "from-yellow-500 to-amber-500", dates: "May 21 - Jun 20" };
  }
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    return { name: "Cancer", symbol: "🦀", color: "from-blue-500 to-indigo-600", dates: "Jun 21 - Jul 22" };
  }
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    return { name: "Leo", symbol: "🦁", color: "from-orange-500 to-rose-500", dates: "Jul 23 - Aug 22" };
  }
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    return { name: "Virgo", symbol: "♍", color: "from-amber-600 to-orange-700", dates: "Aug 23 - Sep 22" };
  }
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    return { name: "Libra", symbol: "♎", color: "from-pink-500 to-purple-500", dates: "Sep 23 - Oct 22" };
  }
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    return { name: "Scorpio", symbol: "🦂", color: "from-purple-600 to-rose-700", dates: "Oct 23 - Nov 21" };
  }
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    return { name: "Sagittarius", symbol: "🏹", color: "from-indigo-500 to-violet-600", dates: "Nov 22 - Dec 21" };
  }
  return { name: "Capricorn", symbol: "🐐", color: "from-slate-600 to-zinc-800", dates: "Dec 18 - Jan 15" };
}

export function getDayOfWeekBorn(birthDate: Date): string {
  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  return weekdays[birthDate.getDay()];
}
