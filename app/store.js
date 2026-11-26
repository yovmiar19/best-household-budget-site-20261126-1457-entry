// store.js — the site's state: transactions, bills and goals, plus every
// number the pages derive from them. Nothing here is hardcoded twice:
// totals are computed from data.js so the pages can never disagree.

import {
  ACCOUNTS,
  BILLS,
  BUDGETS,
  EMERGENCY_TARGET_MONTHS,
  ESSENTIALS_MONTHLY,
  INCOME,
  MORTGAGE,
  SINKING_FUNDS,
  TRANSACTIONS,
  TREND,
} from './data.js';

/** Money with two decimals, rounded the way a bank rounds it. */
export function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** "$1,234.56" — always two decimals, always a dollar sign. */
export function money(n) {
  return '$' + round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "$8,056" — whole dollars, for KPI cards. */
export function moneyWhole(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export const state = {
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  bills: BILLS.map((b) => ({ ...b })),
  funds: SINKING_FUNDS.map((f) => ({ ...f })),
  budgets: BUDGETS.map((b) => ({ ...b })),
  page: 1,
  pageSize: 8,
  filter: '',
};

export function totalIncome() {
  return INCOME.mayaSalary + INCOME.danielSalary + INCOME.sideJobs + INCOME.refund;
}

export function totalSpent() {
  return round2(state.transactions.reduce((sum, t) => sum + t.amount, 0));
}

export function totalBudget() {
  return round2(state.budgets.reduce((sum, b) => sum + b.budget, 0));
}

export function netCashFlow() {
  return round2(totalIncome() - totalSpent());
}

export function savingsRate() {
  return round2((netCashFlow() / totalIncome()) * 100);
}

export function emergencyMonths() {
  const emergency = ACCOUNTS.find((a) => a.name === 'Emergency').balance;
  return round2(emergency / ESSENTIALS_MONTHLY);
}

export function emergencyTarget() {
  return ESSENTIALS_MONTHLY * EMERGENCY_TARGET_MONTHS;
}

export function emergencyShortfall() {
  const emergency = ACCOUNTS.find((a) => a.name === 'Emergency').balance;
  return round2(Math.max(0, emergencyTarget() - emergency));
}

export function spentByCategory(category) {
  return round2(
    state.transactions.filter((t) => t.category === category).reduce((sum, t) => sum + t.amount, 0),
  );
}

/** Actual spend per category, as one object: { Housing: 1450, ... }. */
export function categoryActuals() {
  const out = {};
  for (const b of state.budgets) out[b.category] = spentByCategory(b.category);
  return out;
}

export function budgetRows() {
  const actuals = categoryActuals();
  return state.budgets.map((b) => {
    const actual = actuals[b.category];
    const pct = b.budget === 0 ? 0 : round2((actual / b.budget) * 100);
    const status = pct >= 100 ? 'Over budget' : pct >= 80 ? 'Close to limit' : 'On track';
    return { category: b.category, budget: b.budget, actual, remaining: round2(b.budget - actual), pct, status };
  });
}

export function biggestCategory() {
  const rows = budgetRows();
  return rows.reduce((a, b) => (b.actual > a.actual ? b : a), rows[0]);
}

export function closestToLimit() {
  const rows = budgetRows().filter((r) => r.pct < 100);
  return rows.reduce((a, b) => (b.pct > a.pct ? b : a), rows[0]);
}

export function unpaidBills() {
  return state.bills.filter((b) => !b.paid);
}

export function unpaidTotal() {
  return round2(unpaidBills().reduce((sum, b) => sum + b.amount, 0));
}

export function paidBillsCount() {
  return state.bills.filter((b) => b.paid).length;
}

export function filteredTransactions() {
  const q = state.filter.trim().toLowerCase();
  const rows = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!q) return rows;
  return rows.filter(
    (t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q),
  );
}

export function pageCount() {
  return Math.max(1, Math.ceil(filteredTransactions().length / state.pageSize));
}

export function pageRows() {
  const rows = filteredTransactions();
  const start = (state.page - 1) * state.pageSize;
  return rows.slice(start, start + state.pageSize);
}

export function pageTotal() {
  return round2(pageRows().reduce((sum, t) => sum + t.amount, 0));
}

export function addTransaction(date, description, category, amount) {
  state.transactions.push({ date, description, category, amount: round2(amount) });
}

export function toggleBill(name) {
  const bill = state.bills.find((b) => b.name === name);
  if (bill) bill.paid = !bill.paid;
}

export function addToFund(name, amount) {
  const fund = state.funds.find((f) => f.name === name);
  if (fund) fund.saved = round2(fund.saved + amount);
}

export function setBudget(category, amount) {
  const row = state.budgets.find((b) => b.category === category);
  if (row) row.budget = round2(amount);
}

export function fundPct(fund) {
  return round2((fund.saved / fund.target) * 100);
}

export function mortgagePaidPct() {
  return round2(((MORTGAGE.original - MORTGAGE.left) / MORTGAGE.original) * 100);
}

export function trendMonths() {
  return TREND;
}

export function incomeBreakdown() {
  return [
    { label: "Maya's salary", amount: INCOME.mayaSalary },
    { label: "Daniel's salary", amount: INCOME.danielSalary },
    { label: 'Side jobs', amount: INCOME.sideJobs },
    { label: 'Refund', amount: INCOME.refund },
  ];
}
