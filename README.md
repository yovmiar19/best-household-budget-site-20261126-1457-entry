# HomeLedger — Maya & Daniel's Household Budget

[![Household budget site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yovmiar19/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yovmiar19/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site for Maya & Daniel, November 2026 — plain static files under `app/`, no build step, no network requests. Serve `app/` with any static HTTP server (for example `node serve.ts`, then open http://localhost:8080) and it works on desktop and on a phone.

## What it does

- **Dashboard** — Monthly Take-Home $8,056, Net Cash Flow $3,626.84, savings rate 45.0%, emergency cover 2.4 months; alert cards that each name their trigger condition; accounts & debts; a six-month income-vs-spend SVG chart; the full budget table and the Budget Guide.
- **Transactions** — all 42 November transactions ($4,429.16), searchable, paginated 8 per page with a visible page total; an add-transaction form that updates every total; bill toggles that update paid/unpaid counts and amounts.
- **Budgets** — every category's budgeted vs actual spend with a progress bar, a status badge and a "Set budget" box that moves the bars.
- **Goals** — sinking funds with target, due date and % funded, plus an add-to-goal control; the emergency fund against its 3-month target.

## Layout

- `app/index.html` — the shell and navigation
- `app/data.js` — every hardcoded number (income, accounts, 42 transactions, bills, funds, 6-month trend)
- `app/store.js` — state and every derived total (cash flow, savings rate, category sums, paging)
- `app/budget.js` — KPI cards, alert cards, the category table and the Budget Guide
- `app/charts.js` — the six-month inline SVG trend chart
- `app/router.js` — hash routing (`#/dashboard`, `#/transactions`, `#/budgets`, `#/goals`) and control wiring
- `app/style.css` — all styles

`main.ts` copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-frontend.ts` dossier library.

## Verify the numbers

Every category's transactions sum exactly to its budget actual — check it with Node from the repository root:

```sh
node --input-type=module -e "
import('./app/data.js').then(({ TRANSACTIONS, EXPECTED_TOTALS }) => {
  const sums = {};
  for (const t of TRANSACTIONS) sums[t.category] = (sums[t.category] ?? 0) + t.amount;
  for (const [cat, want] of Object.entries(EXPECTED_TOTALS)) {
    const got = Math.round((sums[cat] ?? 0) * 100) / 100;
    console.log(cat, got === want ? 'OK' : 'MISMATCH ' + got + ' != ' + want);
  }
  console.log('transactions:', TRANSACTIONS.length);
});"
```

Expected output: every category `OK`, 42 transactions, $4,429.16 in total.

## License

MIT — see `LICENSE`.
