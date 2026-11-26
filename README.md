# Alvarez Household Budget

[![Make the best household budget site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/yovmiar19/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/yovmiar19/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget website for a fictional family of four — Maya, Daniel, Sofia and Leo Alvarez — tracking November 2026 in US dollars. No build step, no network requests, no framework: plain HTML, CSS and JavaScript under `app/`, with charts drawn as inline SVG by the site's own code.

## What it does

- **Dashboard** (`#/dashboard`) — month overview: monthly take-home $8,056, November spending, net cash flow ($8,056 − spending = surplus) and savings rate; data-driven alert cards that name their trigger; accounts and debts; a donut of spending by category; income-vs-spending bars for the last six months; upcoming bills; savings-goal progress; a Budget Guide with six computed, personalised tips.
- **Transactions** (`#/transactions`) — 42 seeded November transactions with a working category filter, search box and month filter, plus an add-transaction form. Every row can be edited or deleted. Pagination shows the row range, the page subtotal and the filtered total.
- **Budgets** (`#/budgets`) — per-category monthly budgets with spent-vs-planned progress bars and a control to adjust any budget amount.
- **Bills** (`#/bills`) — recurring bills in due-date order, with a working paid/unpaid toggle.
- **Goals** (`#/goals`) — three savings goals with progress bars and a working "add money" control, plus three sinking funds, each with its target amount, target date and percent funded.
- **Reports** (`#/reports`) — six-month trend bars, top spending categories, and insights computed from the data (biggest category, month-over-month change, savings rate).

Every edit is saved in the browser's localStorage, so it survives a reload. A **Reset demo data** link in the footer restores the original November figures.

## How to run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
node serve.ts
# then open http://localhost:8080
```

or

```sh
cd app && python3 -m http.server 8080
```

It works on desktop and on a phone (responsive layout, 390px wide included).

## Files

| File | Job |
| --- | --- |
| `app/index.html` | Page shell, navigation, footer |
| `app/style.css` | The whole look — deep green, cream, amber |
| `app/data.js` | Seed data: income, budgets, bills, goals, sinking funds with target dates, 42 transactions, 6 months of history |
| `app/store.js` | State, localStorage, totals and edits |
| `app/charts.js` | Hand-drawn SVG donut and bar charts |
| `app/budget.js` | One renderer per page, plus the Budget Guide |
| `app/router.js` | Hash router and all control wiring |
| `main.ts` | Entry program — copies `app/` and `screenshots/` to the output and writes `dossier.json` |
| `serve.ts` | Tiny static server for local testing |

## Entry

Built for the make.fun bounty [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457). To hand it in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
