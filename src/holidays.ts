import { addDays, easterSunday, iso, weekday } from "./dates.js";
import { OFFICIAL_ADJUSTMENTS } from "./adjustments.js";

export type HolidayKind = "national" | "transfer" | "bridge" | "decreed";

export interface Holiday {
  date: string;
  name: string;
  kind: HolidayKind;
}

export interface CalendarOptions {
  /** Aplicar transferência de domingo e "pontes" (Lei 11/18, art. 6.º). Por omissão: true. */
  applyBridges?: boolean;
  /** Dias adicionais sem trabalho (ex.: tolerância de ponto decretada). */
  extraDays?: string[];
  /** Dias que, por decisão oficial, são de trabalho apesar da regra geral. */
  workingDays?: string[];
  /** Ignorar a lista interna de ajustes oficiais. */
  ignoreBuiltInAdjustments?: boolean;
}

export const FIRST_SUPPORTED_YEAR = 2019;

function nationalHolidays(year: number): Holiday[] {
  const easter = easterSunday(year);
  const n = (date: string, name: string): Holiday => ({ date, name, kind: "national" });
  return [
    n(iso(year, 1, 1), "Dia do Ano Novo"),
    n(iso(year, 2, 4), "Dia do Início da Luta Armada de Libertação Nacional"),
    n(addDays(easter, -47), "Carnaval"),
    n(iso(year, 3, 8), "Dia Internacional da Mulher"),
    n(iso(year, 3, 23), "Dia da Libertação da África Austral"),
    n(addDays(easter, -2), "Sexta-Feira Santa"),
    n(iso(year, 4, 4), "Dia da Paz e Reconciliação Nacional"),
    n(iso(year, 5, 1), "Dia do Trabalhador"),
    n(iso(year, 9, 17), "Dia do Fundador da Nação e do Herói Nacional"),
    n(iso(year, 11, 2), "Dia de Finados"),
    n(iso(year, 11, 11), "Dia da Independência Nacional"),
    n(iso(year, 12, 25), "Dia de Natal"),
  ];
}

/** Regras base + (opcional) transferência de domingo e pontes. Pode "vazar" para o ano vizinho. */
function compute(year: number, applyBridges: boolean): Holiday[] {
  const base = nationalHolidays(year);
  if (!applyBridges) return base;

  const taken = new Set(base.map((h) => h.date));
  const out: Holiday[] = [...base];

  const add = (h: Holiday) => {
    if (!taken.has(h.date)) {
      taken.add(h.date);
      out.push(h);
    }
  };

  for (const h of base) {
    const wd = weekday(h.date);
    if (wd === 0) {
      // Domingo -> transfere-se para o dia útil imediatamente a seguir
      let d = addDays(h.date, 1);
      while (taken.has(d) || weekday(d) === 6 || weekday(d) === 0) d = addDays(d, 1);
      add({ date: d, name: `${h.name} (transferido de domingo)`, kind: "transfer" });
    } else if (wd === 2) {
      // Terça -> suspensão no dia anterior (segunda)
      add({ date: addDays(h.date, -1), name: `Ponte: ${h.name}`, kind: "bridge" });
    } else if (wd === 4) {
      // Quinta -> suspensão no dia seguinte (sexta)
      add({ date: addDays(h.date, 1), name: `Ponte: ${h.name}`, kind: "bridge" });
    }
  }
  return out;
}

function decreed(year: number, ignore: boolean) {
  if (ignore) return { extra: [] as Holiday[], working: [] as string[] };
  const adj = OFFICIAL_ADJUSTMENTS[year] ?? {};
  return {
    extra: (adj.extraDays ?? []).map((a) => ({ date: a.date, name: a.name, kind: "decreed" as const })),
    working: (adj.workingDays ?? []).map((a) => a.date),
  };
}

/** Todos os dias sem trabalho "legais" do ano, ordenados (feriados, transferências, pontes, decretados). */
export function getHolidays(year: number, options: CalendarOptions = {}): Holiday[] {
  if (!Number.isInteger(year) || year < FIRST_SUPPORTED_YEAR) {
    throw new RangeError(`Ano não suportado: ${year}. Suportado a partir de ${FIRST_SUPPORTED_YEAR} (Lei 11/18).`);
  }
  const bridges = options.applyBridges ?? true;
  const prefix = `${year}-`;
  const merged = [...compute(year, bridges), ...compute(year + 1, bridges)].filter((h) => h.date.startsWith(prefix));
  const seen = new Set<string>();
  const result: Holiday[] = [];
  for (const h of merged) {
    if (!seen.has(h.date)) {
      seen.add(h.date);
      result.push(h);
    }
  }
  const d = decreed(year, !!options.ignoreBuiltInAdjustments);
  for (const h of d.extra) if (!seen.has(h.date)) { seen.add(h.date); result.push(h); }
  for (const e of options.extraDays ?? []) {
    if (e.startsWith(prefix) && !seen.has(e)) { seen.add(e); result.push({ date: e, name: "Dia adicional", kind: "decreed" }); }
  }
  const working = new Set([...d.working, ...(options.workingDays ?? [])]);
  return result.filter((h) => !working.has(h.date)).sort((a, b) => a.date.localeCompare(b.date));
}

export function getHoliday(date: string, options: CalendarOptions = {}): Holiday | undefined {
  const year = Number(date.slice(0, 4));
  return getHolidays(year, options).find((h) => h.date === date);
}
