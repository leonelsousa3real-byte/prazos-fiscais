# Como contribuir / Contributing

Obrigado por ajudar! / Thanks for helping!

## Ajustes oficiais (a contribuição mais útil)
Quando o Executivo decretar uma tolerância de ponto ou outro dia, acrescente-o em `src/adjustments.ts`:

```ts
2026: { extraDays: [{ date: "2026-12-24", name: "Tolerância de ponto", source: "Decreto Presidencial n.º X/26 (link)" }] }
```

Regras:
1. **Fonte oficial obrigatória** (Diário da República, decreto, comunicado oficial). Sites de calendário não contam como fonte.
2. Acrescente um teste em `test/`.
3. Corra `npm test` antes de abrir o pull request.

## Correcções de regras
Se uma regra de prazo ou de feriado estiver errada, abra um *issue* com a referência legal.

## Desenvolvimento
```bash
npm install
npm test
npm run build
```
