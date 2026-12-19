/**
 * Ajustes oficiais por ano: tolerâncias de ponto e dias decretados pelo Executivo
 * que NÃO se calculam por regra. Contribuições são bem-vindas (ver CONTRIBUTING.md):
 * cada entrada deve indicar a fonte oficial (Diário da República / decreto).
 */
export interface Adjustment {
  date: string; // AAAA-MM-DD
  name: string;
  source: string; // referência oficial
}
export interface YearAdjustments {
  /** Dias adicionais sem trabalho (ex.: tolerância de ponto decretada). */
  extraDays?: Adjustment[];
  /** Dias que, excepcionalmente, NÃO são de folga apesar da regra geral. */
  workingDays?: Adjustment[];
}

export const OFFICIAL_ADJUSTMENTS: Record<number, YearAdjustments> = {
  // Exemplo (comentado, não é um dado real):
  // 2026: { extraDays: [{ date: "2026-12-24", name: "Tolerância de ponto", source: "Decreto Presidencial n.º X/26" }] },
};
