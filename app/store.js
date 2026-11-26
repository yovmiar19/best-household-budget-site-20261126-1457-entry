// State store: loads the seed data, keeps edits in localStorage, and offers
// small helpers the views use to read totals. Nothing here touches the network.

import { HOUSEHOLD, INCOME, BUDGETS, BILLS, GOALS, SINKING_FUNDS, MONTHLY_HISTORY, TRANSACTIONS } from "./data.js";

const STORAGE_KEY = "alvarez-budget-v1";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function defaultState() {
  return {
    income: clone(INCOME),
    budgets: clone(BUDGETS),
    bills: clone(BILLS),
    goals: clone(GOALS),
    sinkingFunds: clone(SINKING_FUNDS),
    transactions: clone(TRANSACTIONS),
    monthlyHistory: clone(MONTHLY_HISTORY),
  };
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) return null;
    return parsed;
  } catch (_err) {
    return null;
  }
}

let state = loadStored() || defaultState();
// A state saved before sinking funds existed has no sinkingFunds array;
// fill it from the seed data instead of crashing the Goals page.
if (!Array.isArray(state.sinkingFunds)) state.sinkingFunds = clone(SINKING_FUNDS);

function save() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_err) {
    // Storage full or unavailable (private mode): the page still works in memory.
  }
}

export function getState() {
  return state;
}

export function resetDemoData() {
  state = defaultState();
  save();
  return state;
}

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + Number(row.amount || 0), 0);
}

export function totalSpending(txns) {
  const list = txns || state.transactions;
  return list.reduce((sum, row) => sum + Number(row.amount || 0), 0);
}

export function spendingByCategory(txns) {
  const list = txns || state.transactions;
  const totals = {};
  for (const row of list) {
    totals[row.category] = (totals[row.category] || 0) + Number(row.amount || 0);
  }
  return totals;
}

export function spentForCategory(category) {
  return state.transactions
    .filter((row) => row.category === category)
    .reduce((sum, row) => sum + Number(row.amount || 0), 0);
}

export function remaining() {
  return totalIncome() - totalSpending();
}

export function savingsRate() {
  const income = totalIncome();
  if (income <= 0) return 0;
  return Math.max(0, (remaining() / income) * 100);
}

export function budgetFor(category) {
  const found = state.budgets.find((b) => b.category === category);
  return found ? Number(found.budget) : 0;
}

export function setBudget(category, amount) {
  const found = state.budgets.find((b) => b.category === category);
  if (!found) return false;
  const value = Math.max(0, Math.round(Number(amount) || 0));
  found.budget = value;
  save();
  return true;
}

export function addTransaction({ date, description, category, amount }) {
  const clean = {
    id: "t" + Date.now().toString(36) + Math.floor(Math.random() * 1000),
    date: date || HOUSEHOLD.monthKey + "-26",
    description: String(description || "Untitled expense").trim() || "Untitled expense",
    category: category || "Other",
    amount: Math.max(0, Math.round(Number(amount || 0) * 100) / 100),
  };
  state.transactions.push(clean);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  save();
  return clean;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((row) => row.id !== id);
  if (state.transactions.length !== before) save();
  return state.transactions.length !== before;
}

export function updateTransaction(id, patch) {
  const row = state.transactions.find((t) => t.id === id);
  if (!row) return false;
  if (patch.description !== undefined) row.description = String(patch.description).trim() || row.description;
  if (patch.category !== undefined) row.category = patch.category;
  if (patch.amount !== undefined) row.amount = Math.max(0, Math.round(Number(patch.amount || 0) * 100) / 100);
  if (patch.date !== undefined) row.date = patch.date;
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  save();
  return true;
}

export function toggleBillPaid(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  save();
  return true;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  const value = Math.max(0, Math.round(Number(amount || 0) * 100) / 100);
  goal.saved = Math.min(goal.target, Math.round((goal.saved + value) * 100) / 100);
  save();
  return true;
}

// Same rule as goals: money added to a sinking fund can never pass its target.
export function addToSinkingFund(id, amount) {
  const fund = state.sinkingFunds.find((f) => f.id === id);
  if (!fund) return false;
  const value = Math.max(0, Math.round(Number(amount || 0) * 100) / 100);
  fund.saved = Math.min(fund.target, Math.round((fund.saved + value) * 100) / 100);
  save();
  return true;
}

export function upcomingBills() {
  return [...state.bills].sort((a, b) => {
    if (a.paid !== b.paid) return a.paid ? 1 : -1;
    return a.dueDay - b.dueDay;
  });
}

export function money(n) {
  return "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(n) {
  return "$" + Math.round(Number(n || 0)).toLocaleString("en-US");
}

export function prettyDate(iso) {
  const parts = String(iso).split("-");
  if (parts.length !== 3) return iso;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[Number(parts[1]) - 1] + " " + Number(parts[2]);
}
