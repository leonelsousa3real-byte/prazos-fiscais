import { describe, it, expect } from "vitest";
import { easterSunday, getHolidays, isBusinessDay, lastBusinessDayOfMonth, nextBusinessDay, monthlyDeadlines } from "../src/index";

describe("Páscoa", () => {
  it("datas conhecidas", () => {
    expect(easterSunday(2024)).toBe("2024-03-31");
    expect(easterSunday(2025)).toBe("2025-04-20");
    expect(easterSunday(2026)).toBe("2026-04-05");
    expect(easterSunday(2027)).toBe("2027-03-28");
  });
});

describe("feriados 2026", () => {
  const h = getHolidays(2026);
  const dates = h.map((x) => x.date);
  it("tem os 12 feriados base", () => {
    for (const d of ["2026-01-01","2026-02-04","2026-02-17","2026-03-08","2026-03-23","2026-04-03","2026-04-04","2026-05-01","2026-09-17","2026-11-02","2026-11-11","2026-12-25"])
      expect(dates).toContain(d);
  });
  it("Domingo 8 de Março passa a Segunda 9", () => expect(dates).toContain("2026-03-09"));
  it("Pontes: Ter 17 Fev -> Seg 16; Qui 1 Jan -> Sex 2; Qui 17 Set -> Sex 18", () => {
    expect(dates).toContain("2026-02-16");
    expect(dates).toContain("2026-01-02");
    expect(dates).toContain("2026-09-18");
  });
  it("sem pontes só ficam os base", () => {
    expect(getHolidays(2026, { applyBridges: false }).length).toBe(12);
  });
});

describe("feriados 2027 (fontes externas coincidem)", () => {
  const dates = getHolidays(2027).map((x) => x.date);
  it("Seg 8 Mar; ponte Seg 22 para Ter 23 Mar; Seg 1 Nov para Ter 2 Nov; Qui 11 Nov -> Sex 12", () => {
    expect(dates).toContain("2027-03-08");
    expect(dates).toContain("2027-03-22");
    expect(dates).toContain("2027-11-01");
    expect(dates).toContain("2027-11-12");
  });
});

describe("ponte atravessa o ano", () => {
  it("1 Jan de 2030 é terça -> segunda 31 Dez 2029 é dia sem trabalho", () => {
    expect(isBusinessDay("2029-12-31")).toBe(false);
  });
});

describe("dias úteis", () => {
  it("fim de semana e feriado não são úteis", () => {
    expect(isBusinessDay("2026-03-14")).toBe(false);
    expect(isBusinessDay("2026-11-02")).toBe(false);
    expect(isBusinessDay("2026-11-03")).toBe(true);
  });
  it("próximo dia útil salta o fim de semana", () => {
    expect(nextBusinessDay("2026-12-26")).toBe("2026-12-28");
  });
  it("opções: dia extra e dia de trabalho", () => {
    expect(isBusinessDay("2026-06-10", { extraDays: ["2026-06-10"] })).toBe(false);
    expect(isBusinessDay("2026-11-02", { workingDays: ["2026-11-02"] })).toBe(true);
  });
  it("ano antes de 2019 dá erro", () => {
    expect(() => getHolidays(2015)).toThrow(RangeError);
  });
});

describe("prazos mensais", () => {
  it("IVA de Outubro/2026 -> último dia útil de Novembro/2026 (30 Nov, segunda)", () => {
    const iva = monthlyDeadlines(2026, 10).find((d) => d.obligation.id === "iva")!;
    expect(iva.due).toBe("2026-11-30");
  });
  it("último dia útil de Dezembro/2026 é 31 (quinta)", () => {
    expect(lastBusinessDayOfMonth(2026, 12)).toBe("2026-12-31");
  });
  it("INSS dia 10 sábado passa a segunda (Out/2026 -> 10 Nov, terça = útil)", () => {
    const inss = monthlyDeadlines(2026, 10).find((d) => d.obligation.id === "inss")!;
    expect(inss.due).toBe("2026-11-10");
  });
  it("INSS de Dezembro/2026: 10 Jan 2027 é domingo -> segunda 11", () => {
    const inss = monthlyDeadlines(2026, 12).find((d) => d.obligation.id === "inss")!;
    expect(inss.due).toBe("2027-01-11");
  });
  it("mês de referência Dezembro cai em Janeiro do ano seguinte", () => {
    const iva = monthlyDeadlines(2026, 12).find((d) => d.obligation.id === "iva")!;
    expect(iva.due.startsWith("2027-01")).toBe(true);
  });
  it("sinaliza quando o prazo depende das pontes", () => {
    // 1 Jan 2030 é terça -> 31 Dez 2029 (segunda) é ponte. Com ponte: 28 Dez; sem ponte: 31 Dez.
    const iva = monthlyDeadlines(2029, 11).find((d) => d.obligation.id === "iva")!;
    expect(iva.due).toBe("2029-12-28");
    expect(iva.dependsOnBridge).toBe(true);
    expect(monthlyDeadlines(2029, 11, { applyBridges: false }).find((d) => d.obligation.id === "iva")!.due).toBe("2029-12-31");
  });
});
