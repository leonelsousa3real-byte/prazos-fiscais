import { addDays, daysInMonth, iso, weekday } from "./dates.js";
import { CalendarOptions, getHoliday } from "./holidays.js";

/** Dia útil = não é sábado/domingo nem dia sem trabalho. */
export function isBusinessDay(date: string, options: CalendarOptions = {}): boolean {
  const wd = weekday(date);
  if (wd === 0 || wd === 6) return false;
  return getHoliday(date, options) === undefined;
}

export function nextBusinessDay(date: string, options: CalendarOptions = {}): string {
  let d = date;
  while (!isBusinessDay(d, options)) d = addDays(d, 1);
  return d;
}

export function previousBusinessDay(date: string, options: CalendarOptions = {}): string {
  let d = date;
  while (!isBusinessDay(d, options)) d = addDays(d, -1);
  return d;
}

/** Último dia útil do mês (month: 1-12). */
export function lastBusinessDayOfMonth(year: number, month: number, options: CalendarOptions = {}): string {
  return previousBusinessDay(iso(year, month, daysInMonth(year, month)), options);
}
