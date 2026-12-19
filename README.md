# angola-prazos

**PT** · [EN below](#english)

Biblioteca TypeScript/JavaScript, sem dependências, para **feriados nacionais de Angola**, **dias úteis** e **prazos fiscais mensais** (AGT e INSS).

> ⚠️ **Aviso importante.** Esta biblioteca é **orientativa** e não substitui aconselhamento fiscal nem a consulta ao Diário da República, à AGT ou ao INSS. Feriados, pontes e tolerâncias de ponto podem ser decretados ou alterados ao longo do ano. **Confirme sempre as datas antes de as usar para cumprir uma obrigação.** O resultado vem com um campo `dependsOnBridge` que avisa quando o prazo muda conforme se aplicam ou não as "pontes".

## Instalação

```bash
npm install angola-prazos
```

## Uso

```ts
import { isBusinessDay, getHolidays, monthlyDeadlines, lastBusinessDayOfMonth } from "angola-prazos";

isBusinessDay("2026-11-02");          // false (Dia de Finados)
lastBusinessDayOfMonth(2026, 11);     // "2026-11-30"
getHolidays(2026);                    // inclui feriados, transferências de domingo e pontes

// Prazos do mês de REFERÊNCIA outubro/2026 (caem em novembro)
monthlyDeadlines(2026, 10).forEach(d =>
  console.log(d.obligation.name, d.due, d.dependsOnBridge));
// IVA 2026-11-30 false ... INSS 2026-11-10 false
```

## O que está incluído (v0.1)

- **12 feriados nacionais** (Lei n.º 10/11, alterada pela Lei n.º 11/18): Ano Novo, 4 Fev, Carnaval, 8 Mar, 23 Mar, Sexta-Feira Santa, 4 Abr, 1 Mai, 17 Set, 2 Nov, 11 Nov, Natal.
- **Regras do art. 6.º da Lei 11/18**: feriado ao domingo passa ao dia útil seguinte; feriado à terça → suspensão na segunda anterior; feriado à quinta → suspensão na sexta seguinte. Podem ser desligadas com `{ applyBridges: false }`.
- **Prazos mensais**: IVA, IRT, Imposto de Selo, SAF-T e Retenções (AGT) no último dia útil do mês seguinte; INSS no dia 10 do mês seguinte (se não for dia útil, passa ao dia útil seguinte).
- **Ajustes oficiais por ano** (`src/adjustments.ts`): tolerâncias de ponto e dias decretados, com fonte obrigatória.
- Opções `extraDays` e `workingDays` para aplicar decisões que ainda não estejam na biblioteca.

## O que NÃO está incluído (ainda)

- Obrigações **anuais** (precisam de fonte oficial verificada).
- Validação de NIF e cálculos de IVA/IRT.
- Feriados locais (municipais/provinciais).
- Anos anteriores a 2019.

## Como contribuir

Veja [CONTRIBUTING.md](./CONTRIBUTING.md). A contribuição mais valiosa: **ajustes oficiais de cada ano com a fonte** e **correcções de regras**.

## Licença

MIT

---

## English

Zero-dependency TypeScript/JavaScript library for **Angolan public holidays**, **business days** and **monthly tax deadlines** (AGT and INSS).

> ⚠️ **Disclaimer.** Informational only, not tax or legal advice. Holidays, bridge days and decreed days off can change during the year. **Always verify dates against official sources (Diário da República, AGT, INSS).** Each deadline carries a `dependsOnBridge` flag that warns when the date changes depending on whether bridge days apply.

```bash
npm install angola-prazos
```

```ts
import { isBusinessDay, monthlyDeadlines } from "angola-prazos";
isBusinessDay("2026-11-02");        // false
monthlyDeadlines(2026, 10);         // deadlines for reference month October 2026
```

Covers the 12 national holidays (Law 10/11 as amended by Law 11/18), Sunday transfer and Tuesday/Thursday bridge rules, and the monthly AGT/INSS deadlines. Not yet covered: annual obligations, NIF validation, local holidays, years before 2019. License: MIT.
