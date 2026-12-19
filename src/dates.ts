/** Datas como texto ISO "AAAA-MM-DD" (UTC), para evitar problemas de fuso horário. */
const pad = (n: number) => String(n).padStart(2, "0");

export const iso = (y: number, m: number, d: number): string => `${y}-${pad(m)}-${pad(d)}`;

const toDate = (s: string): Date => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const fromDate = (dt: Date): string =>
  iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());

export const addDays = (s: string, n: number): string => {
  const dt = toDate(s);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromDate(dt);
};

/** 0 = domingo ... 6 = sábado */
export const weekday = (s: string): number => toDate(s).getUTCDay();

export const daysInMonth = (y: number, m: number): number => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Domingo de Páscoa (algoritmo gregoriano anónimo). */
export function easterSunday(year: number): string {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(year, month, day);
}
