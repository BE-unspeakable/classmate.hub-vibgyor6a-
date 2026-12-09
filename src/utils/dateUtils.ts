// Live dynamic date utilities for Vibgyor Gurugram 6A
// Automatically updates every day at midnight and provides live canteen & holiday calculations

import { useState, useEffect } from 'react';
import { DayOfWeek } from '../data/gurugramCanteenMenu';

/**
 * Returns formatted date string in YYYY-MM-DD format based on local time
 */
export const formatDateToYYYYMMDD = (d: Date = new Date()): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/**
 * Returns today's date string in YYYY-MM-DD
 */
export const getTodayDateString = (): string => {
  return formatDateToYYYYMMDD(new Date());
};

/**
 * Returns tomorrow's date string in YYYY-MM-DD
 */
export const getTomorrowDateString = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDateToYYYYMMDD(tomorrow);
};

/**
 * Formats YYYY-MM-DD into readable English date, e.g. "Tuesday, 13 Oct 2026"
 */
export const formatDisplayDate = (dateStr: string): string => {
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
  } catch {}
  return dateStr;
};

/**
 * Calculates academic canteen cycle week (Cycle 1 - 5) and day of week for a given date
 */
export const getCanteenDateInfoForDate = (targetDate: Date = new Date()): {
  week: number;
  day: DayOfWeek;
  isWeekend: boolean;
  dateStr: string;
} => {
  const dayIndex = targetDate.getDay(); // 0 is Sun, 1 is Mon, 6 is Sat

  let day: DayOfWeek = 'Monday';
  let isWeekend = false;

  if (dayIndex === 1) day = 'Monday';
  else if (dayIndex === 2) day = 'Tuesday';
  else if (dayIndex === 3) day = 'Wednesday';
  else if (dayIndex === 4) day = 'Thursday';
  else if (dayIndex === 5) day = 'Friday';
  else {
    isWeekend = true;
    day = 'Monday'; // default to Monday preview for weekends
  }

  // Calculate cycle week (1 to 5) based on day of year
  const startOfYear = new Date(targetDate.getFullYear(), 0, 1);
  const diffDays = Math.floor((targetDate.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const weekNumber = Math.ceil((diffDays + startOfYear.getDay() + 1) / 7);
  const cycleWeek = ((weekNumber - 1) % 5) + 1;

  return {
    week: cycleWeek,
    day,
    isWeekend,
    dateStr: formatDateToYYYYMMDD(targetDate)
  };
};

/**
 * React hook that provides live todayStr & tomorrowStr and auto-updates every day
 */
export const useLiveDate = () => {
  const [todayStr, setTodayStr] = useState<string>(getTodayDateString);
  const [tomorrowStr, setTomorrowStr] = useState<string>(getTomorrowDateString);

  useEffect(() => {
    // Check every 30 seconds if date has rolled over past midnight
    const interval = setInterval(() => {
      const currentToday = getTodayDateString();
      if (currentToday !== todayStr) {
        setTodayStr(currentToday);
        setTomorrowStr(getTomorrowDateString());
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [todayStr]);

  return {
    todayStr,
    tomorrowStr,
    todayDisplay: formatDisplayDate(todayStr),
    tomorrowDisplay: formatDisplayDate(tomorrowStr)
  };
};
