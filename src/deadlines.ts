import { iso } from "./dates.js";
import { CalendarOptions } from "./holidays.js";
import { lastBusinessDayOfMonth, nextBusinessDay } from "./business-days.js";

export interface Obligation {
  id: string;
  name: string;
  authority: "AGT" | "INSS";
  /** Regra do prazo, em texto. */
  rule: string;
}

/**
 * Obrigações mensais cobertas. Regras confirmadas pelo autor; ver aviso no README.
 * As obrigações anuais NÃO estão incluídas nesta versão (precisam de fonte verificada).
 */
export const MONTHLY_OBLIGATIONS: Obligation[] = [
  { id: "iva", name: "IVA", authority: "AGT", rule: "Último dia útil do mês seguinte" },
  { id: "irt", name: "IRT", authority: "AGT", rule: "Último dia útil do mês seguinte" },
  { id: "imposto-selo", name: "Imposto de Selo", authority: "AGT", rule: "Último dia útil do mês seguinte" },
  { id: "saft", name: "SAF-T", authority: "AGT", rule: "Último dia útil do mês seguinte" },
  { id: "retencoes-ii", name: "Retenções (Imposto Industrial)", authority: "AGT", rule: "Último dia útil do mês seguinte" },
  { id: "inss", name: "INSS", authority: "INSS", rule: "Dia 10 do mês seguinte (se não for dia útil, passa ao dia útil seguinte)" },
];

export interface Deadline {
  obligation: Obligation;
  /** Mês de referência (1-12) e ano. */
  referenceYear: number;
  referenceMonth: number;
  /** Data limite (AAAA-MM-DD). */
  due: string;
  /** true se o resultado muda conforme se aplicam ou não as "pontes" (Lei 11/18, art. 6.º): confirmar com a AGT/INSS. */
  dependsOnBridge: boolean;
}

function compute(ob: Obligation, refYear: number, refMonth: number, options: CalendarOptions): string {
  const dueMonth = refMonth === 12 ? 1 : refMonth + 1;
  const dueYear = refMonth === 12 ? refYear + 1 : refYear;
  if (ob.id === "inss") return nextBusinessDay(iso(dueYear, dueMonth, 10), options);
  return lastBusinessDayOfMonth(dueYear, dueMonth, options);
}

/** Prazos mensais para o mês de REFERÊNCIA (os prazos caem no mês seguinte). */
export function monthlyDeadlines(refYear: number, refMonth: number, options: CalendarOptions = {}): Deadline[] {
  if (refMonth < 1 || refMonth > 12) throw new RangeError("refMonth deve estar entre 1 e 12");
  return MONTHLY_OBLIGATIONS.map((ob) => {
    const withBridges = compute(ob, refYear, refMonth, { ...options, applyBridges: true });
    const without = compute(ob, refYear, refMonth, { ...options, applyBridges: false });
    const due = (options.applyBridges ?? true) ? withBridges : without;
    return { obligation: ob, referenceYear: refYear, referenceMonth: refMonth, due, dependsOnBridge: withBridges !== without };
  });
}
