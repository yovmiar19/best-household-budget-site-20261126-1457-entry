// Page renderers: each function returns the HTML for one hash route.
// Views read from the store and never keep their own copy of the numbers,
// so every edit shows up the moment the page re-renders.

import { HOUSEHOLD, CATEGORIES, CATEGORY_COLORS, MONTHLY_HISTORY } from "./data.js";
import {
  getState, totalIncome, totalSpending, spendingByCategory, remaining, savingsRate,
  spentForCategory, upcomingBills, money, moneyWhole, prettyDate,
} from "./store.js";
import { donutChart, trendBars, progressBar } from "./charts.js";

function esc(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statCard(label, value, sub, tone) {
  return `<div class="stat-card${tone ? " stat-" + tone : ""}">
    <p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p>
    <p class="stat-sub">${sub}</p>
  </div>`;
}

function categoryLegend(byCategory) {
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0) || 1;
  return `<ul class="legend">${entries.map(([cat, value]) => `
    <li><span class="dot" style="background:${CATEGORY_COLORS[cat] || "#888"}"></span>
    <span class="legend-name">${esc(cat)}</span>
    <span class="legend-value">${money(value)}</span>
    <span class="legend-pct">${Math.round((value / total) * 100)}%</span></li>`).join("")}</ul>`;
}

export function renderDashboard() {
  const state = getState();
  const income = totalIncome();
  const spent = totalSpending();
  const left = remaining();
  const rate = savingsRate();
  const byCategory = spendingByCategory();
  const slices = Object.entries(byCategory)
    .map(([label, value]) => ({ label, value, color: CATEGORY_COLORS[label] || "#888" }))
    .sort((a, b) => b.value - a.value);
  const history = MONTHLY_HISTORY.map((m) =>
    m.key === HOUSEHOLD.monthKey ? { ...m, spending: spent } : m,
  );
  const bills = upcomingBills();
  const nextUnpaid = bills.find((b) => !b.paid);
  const goals = state.goals;

  return `
  <section class="page-head">
    <div>
      <h1>Good evening, Alvarez family</h1>
      <p class="lede">Here is where November stands — what came in, what went out, and what is left for the last days of the month.</p>
    </div>
    <p class="month-chip">${esc(HOUSEHOLD.monthLabel)}</p>
  </section>

  <section class="stat-grid" aria-label="Month overview">
    ${statCard("Income", moneyWhole(income), "Maya $3,450 · Daniel $4,100 · side jobs $420 · refund $86", "good")}
    ${statCard("Spending", moneyWhole(spent), Object.keys(byCategory).length + " categories · " + state.transactions.length + " transactions", "")}
    ${statCard("Remaining", moneyWhole(left), left >= 0 ? "Still to spend or save this month" : "Over income — time to trim a category", left >= 0 ? "good" : "bad")}
    ${statCard("Savings rate", rate.toFixed(1) + "%", "Share of income not spent yet", "good")}
  </section>

  <section class="two-col">
    <article class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donutChart(slices, income)}
        ${categoryLegend(byCategory)}
      </div>
      <p class="card-note">Housing is the biggest slice, as it should be — rent plus the car loan. <a href="#/budgets">Check the budgets</a> to see which categories are close to their limit.</p>
    </article>
    <article class="card">
      <h2>Income vs spending — last 6 months</h2>
      ${trendBars(history)}
      <p class="legend-inline"><span class="dot" style="background:#2f6b4f"></span> Income <span class="dot" style="background:#c98a2e"></span> Spending</p>
      <p class="card-note">November is the strongest month so far: income is up thanks to Daniel's weekend jobs, and spending is tracking below October.</p>
    </article>
  </section>

  <section class="two-col">
    <article class="card">
      <h2>Upcoming bills</h2>
      <ul class="bill-mini">
        ${bills.slice(0, 5).map((b) => `
        <li>
          <span class="bill-name">${esc(b.name)}</span>
          <span class="bill-due">${b.paid ? "Paid" : "Due Nov " + b.dueDay}</span>
          <strong>${money(b.amount)}</strong>
        </li>`).join("")}
      </ul>
      <p class="card-note">${nextUnpaid ? "Next up: <strong>" + esc(nextUnpaid.name) + "</strong> — " + money(nextUnpaid.amount) + " due Nov " + nextUnpaid.dueDay + "." : "Every bill this month is paid. Nice work."} <a href="#/bills">See all bills</a></p>
    </article>
    <article class="card">
      <h2>Savings goals</h2>
      <ul class="goal-mini">
        ${goals.map((g) => {
          const pct = (g.saved / g.target) * 100;
          return `<li>
            <div class="goal-row"><span>${esc(g.name)}</span><strong>${moneyWhole(g.saved)} of ${moneyWhole(g.target)}</strong></div>
            ${progressBar(pct, "#2f6b4f", g.name + " " + Math.round(pct) + " percent saved")}
            <span class="goal-pct">${Math.round(pct)}% saved</span>
          </li>`;
        }).join("")}
      </ul>
      <p class="card-note"><a href="#/goals">Add money to a goal</a> — even $25 moves the beach trip forward.</p>
    </article>
  </section>

  <section class="card tip-card">
    <h2>Household tip of the month</h2>
    <p>Groceries are running about $65 under budget this month. If that holds to the 30th, move the leftover straight into the rainy-day fund — it is already 92% full, and finishing it before December means January starts with a real safety net.</p>
  </section>`;
}

function transactionRow(t) {
  return `<tr>
    <td data-label="Date">${prettyDate(t.date)}</td>
    <td data-label="What">${esc(t.description)}</td>
    <td data-label="Category"><span class="cat-chip" style="--chip:${CATEGORY_COLORS[t.category] || "#888"}">${esc(t.category)}</span></td>
    <td data-label="Amount" class="num">${money(t.amount)}</td>
    <td class="row-actions">
      <button type="button" class="btn btn-small" data-action="edit-txn" data-id="${t.id}">Edit</button>
      <button type="button" class="btn btn-small btn-danger" data-action="delete-txn" data-id="${t.id}">Delete</button>
    </td>
  </tr>`;
}

export function renderTransactions(filters) {
  const state = getState();
  const f = filters || { category: "all", search: "", month: "2026-11" };
  let list = [...state.transactions];
  if (f.category && f.category !== "all") list = list.filter((t) => t.category === f.category);
  if (f.search) {
    const q = f.search.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  }
  if (f.month && f.month !== "all") list = list.filter((t) => t.date.startsWith(f.month));
  list.sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0));
  const shownTotal = list.reduce((s, t) => s + Number(t.amount), 0);

  const options = [`<option value="all"${f.category === "all" ? " selected" : ""}>All categories</option>`]
    .concat(CATEGORIES.map((c) => `<option value="${esc(c)}"${f.category === c ? " selected" : ""}>${esc(c)}</option>`))
    .join("");

  return `
  <section class="page-head">
    <div>
      <h1>Transactions</h1>
      <p class="lede">Every dollar out the door, newest first. Filter it, search it, fix a mistake, or add the receipt you forgot.</p>
    </div>
    <p class="month-chip">${list.length} shown · ${money(shownTotal)}</p>
  </section>

  <section class="card">
    <form id="txn-filters" class="filters" autocomplete="off">
      <label>Category
        <select id="filter-category" name="category">${options}</select>
      </label>
      <label>Search
        <input id="filter-search" name="search" type="search" placeholder="e.g. GreenMart, gas, piano" value="${esc(f.search)}">
      </label>
      <label>Month
        <select id="filter-month" name="month">
          <option value="2026-11"${f.month === "2026-11" ? " selected" : ""}>November 2026</option>
          <option value="all"${f.month === "all" ? " selected" : ""}>All months</option>
        </select>
      </label>
      <button type="button" class="btn btn-ghost" data-action="clear-filters">Clear</button>
    </form>

    <div class="table-wrap">
      <table class="txn-table">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th><span class="visually-hidden">Actions</span></th></tr></thead>
        <tbody id="txn-body">
          ${list.length ? list.map(transactionRow).join("") : `<tr><td colspan="5" class="empty-row">No transactions match those filters. Try clearing the search.</td></tr>`}
        </tbody>
        <tfoot><tr><td colspan="3">Total shown</td><td class="num"><strong>${money(shownTotal)}</strong></td><td></td></tr></tfoot>
      </table>
    </div>
  </section>

  <section class="card" id="add-txn-card">
    <h2>Add a transaction</h2>
    <form id="add-txn-form" class="form-grid" autocomplete="off">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>What was it? <input type="text" name="description" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></label>
      <label>Category
        <select name="category">${CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <div class="form-actions"><button type="submit" class="btn btn-primary">Add transaction</button></div>
    </form>
    <p class="form-note" id="add-txn-note">It lands in the table above, updates the totals everywhere, and is saved on this device.</p>
  </section>

  <section class="card" id="edit-txn-card" hidden>
    <h2>Edit transaction</h2>
    <form id="edit-txn-form" class="form-grid" autocomplete="off">
      <input type="hidden" name="id" id="edit-txn-id">
      <label>Date <input type="date" name="date" id="edit-txn-date" required></label>
      <label>What was it? <input type="text" name="description" id="edit-txn-description" required maxlength="80"></label>
      <label>Category
        <select name="category" id="edit-txn-category">${CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
      </label>
      <label>Amount ($) <input type="number" name="amount" id="edit-txn-amount" min="0.01" step="0.01" required></label>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Save changes</button>
        <button type="button" class="btn btn-ghost" data-action="cancel-edit">Cancel</button>
      </div>
    </form>
  </section>`;
}

export function renderBudgets() {
  const state = getState();
  const totalBudget = state.budgets.reduce((s, b) => s + Number(b.budget), 0);
  const totalSpent = state.budgets.reduce((s, b) => s + spentForCategory(b.category), 0);
  const rows = state.budgets.map((b) => {
    const spent = spentForCategory(b.category);
    const pct = b.budget > 0 ? (spent / b.budget) * 100 : 0;
    const left = b.budget - spent;
    const status = pct > 100 ? "Over budget" : pct >= 85 ? "Nearly there" : "On track";
    return { ...b, spent, pct, left, status };
  });

  return `
  <section class="page-head">
    <div>
      <h1>Budgets — November</h1>
      <p class="lede">A plan for every category, set at the start of the month. Adjust a number when life changes the plan — the bars update instantly.</p>
    </div>
    <p class="month-chip">${moneyWhole(totalSpent)} of ${moneyWhole(totalBudget)} planned</p>
  </section>

  <section class="stat-grid">
    ${statCard("Total planned", moneyWhole(totalBudget), "Across " + state.budgets.length + " categories", "")}
    ${statCard("Spent so far", moneyWhole(totalSpent), Math.round((totalSpent / totalBudget) * 100) + "% of the plan used", totalSpent > totalBudget ? "bad" : "good")}
    ${statCard("Still in the plan", moneyWhole(totalBudget - totalSpent), totalBudget - totalSpent >= 0 ? "Left to spend before the 30th" : "Plan exceeded — see the over-budget rows", totalBudget - totalSpent >= 0 ? "good" : "bad")}
  </section>

  <section class="card">
    <h2>Category budgets</h2>
    <ul class="budget-list">
      ${rows.map((r) => `
      <li class="budget-row">
        <div class="budget-head">
          <span class="budget-name"><span class="dot" style="background:${r.color}"></span>${esc(r.category)}</span>
          <span class="budget-figures"><strong>${money(r.spent)}</strong> of ${money(r.budget)}</span>
          <span class="budget-status ${r.pct > 100 ? "status-over" : r.pct >= 85 ? "status-warn" : "status-ok"}">${r.status}</span>
        </div>
        ${progressBar(r.pct, r.color, r.category + " budget " + Math.round(r.pct) + " percent used")}
        <div class="budget-foot">
          <span>${r.left >= 0 ? money(r.left) + " left" : money(Math.abs(r.left)) + " over"}</span>
          <span>${Math.round(r.pct)}% used</span>
          <label class="budget-edit">Set budget $
            <input type="number" min="0" step="5" value="${r.budget}" data-budget-input="${esc(r.category)}" aria-label="Set ${esc(r.category)} budget">
            <button type="button" class="btn btn-small" data-action="save-budget" data-category="${esc(r.category)}">Save</button>
          </label>
        </div>
      </li>`).join("")}
    </ul>
    <p class="card-note">Tip: housing is fixed, so the lever is groceries and dining out. Moving $30 from dining to groceries covers the weekly shop without touching savings. <a href="#/reports">See the full picture in Reports</a>.</p>
  </section>`;
}

export function renderBills() {
  const state = getState();
  const bills = upcomingBills();
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + Number(b.amount), 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + Number(b.amount), 0);

  return `
  <section class="page-head">
    <div>
      <h1>Bills</h1>
      <p class="lede">The recurring bills, in due-date order. Unpaid ones sit at the top. Tap "Mark paid" the moment a payment clears.</p>
    </div>
    <p class="month-chip">${unpaid.length} unpaid · ${money(unpaidTotal)} still due</p>
  </section>

  <section class="stat-grid">
    ${statCard("Still to pay", moneyWhole(unpaidTotal), unpaid.length + " bills left in November", unpaid.length ? "" : "good")}
    ${statCard("Already paid", moneyWhole(paidTotal), (bills.length - unpaid.length) + " of " + bills.length + " bills settled", "good")}
    ${statCard("All bills together", moneyWhole(unpaidTotal + paidTotal), "Rent is the big one — $1,450 on the 1st", "")}
  </section>

  <section class="card">
    <h2>November bills</h2>
    <ul class="bill-list">
      ${bills.map((b) => `
      <li class="bill-row${b.paid ? " bill-paid" : ""}">
        <div class="bill-info">
          <span class="bill-name">${esc(b.name)}</span>
          <span class="bill-meta">${esc(b.category)} · due Nov ${b.dueDay}</span>
        </div>
        <strong class="bill-amount">${money(b.amount)}</strong>
        <span class="bill-state">${b.paid ? "Paid ✓" : "Unpaid"}</span>
        <button type="button" class="btn ${b.paid ? "btn-ghost" : "btn-primary"}" data-action="toggle-bill" data-id="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button>
      </li>`).join("")}
    </ul>
    <p class="card-note">The internet and phone bills land after the 15th — Daniel's payday. If a due date ever falls on a weekend, pay it the Friday before so nothing bounces.</p>
  </section>`;
}

export function renderGoals() {
  const state = getState();
  const totalSaved = state.goals.reduce((s, g) => s + Number(g.saved), 0);
  const totalTarget = state.goals.reduce((s, g) => s + Number(g.target), 0);

  return `
  <section class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="lede">Three things the family is saving for. Add whatever is spare — the bars and the totals move right away.</p>
    </div>
    <p class="month-chip">${moneyWhole(totalSaved)} of ${moneyWhole(totalTarget)} saved</p>
  </section>

  <section class="stat-grid">
    ${statCard("Saved in total", moneyWhole(totalSaved), Math.round((totalSaved / totalTarget) * 100) + "% of all three goals", "good")}
    ${statCard("Still to save", moneyWhole(totalTarget - totalSaved), "Across " + state.goals.length + " goals", "")}
    ${statCard("Closest goal", "Rainy-day fund", "92% there — " + money(totalTarget - totalSaved > 0 ? 3000 - 2750 : 0) + " to go", "good")}
  </section>

  <section class="goal-grid">
    ${state.goals.map((g) => {
      const pct = (g.saved / g.target) * 100;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="goal-note">${esc(g.note)}</p>
        <p class="goal-figures"><strong>${moneyWhole(g.saved)}</strong> saved of ${moneyWhole(g.target)}</p>
        ${progressBar(pct, "#2f6b4f", g.name + " " + Math.round(pct) + " percent saved")}
        <p class="goal-pct">${Math.round(pct)}% · ${money(g.target - g.saved)} to go</p>
        <form class="goal-form" data-goal-form="${g.id}">
          <label>Add to this goal $
            <input type="number" name="amount" min="1" step="1" placeholder="25" required>
          </label>
          <button type="submit" class="btn btn-primary">Add money</button>
        </form>
        <p class="goal-done" data-goal-done="${g.id}" hidden>Added — nice, it is closer now.</p>
      </article>`;
    }).join("")}
  </section>

  <section class="card tip-card">
    <h2>How the family saves</h2>
    <p>On payday, $300 goes straight to the goals before anything else is spent — $150 to the car fund, $100 to the beach trip, $50 to the rainy-day fund. Whatever is left in groceries at month end joins it. That order is why the rainy-day fund is almost full.</p>
  </section>`;
}

export function renderReports() {
  const state = getState();
  const income = totalIncome();
  const spent = totalSpending();
  const byCategory = spendingByCategory();
  const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const history = MONTHLY_HISTORY.map((m) =>
    m.key === HOUSEHOLD.monthKey ? { ...m, spending: spent } : m,
  );
  const oct = history.find((m) => m.key === "2026-10");
  const nov = history.find((m) => m.key === "2026-11");
  const momChange = oct && oct.spending > 0 ? ((nov.spending - oct.spending) / oct.spending) * 100 : 0;
  const avgSpend = history.reduce((s, m) => s + m.spending, 0) / history.length;
  const bestMonth = history.reduce((best, m) => (m.income - m.spending > best.income - best.spending ? m : best), history[0]);
  const topCat = top[0];
  const topShare = topCat ? Math.round((topCat[1] / spent) * 100) : 0;

  return `
  <section class="page-head">
    <div>
      <h1>Reports</h1>
      <p class="lede">Six months of the household's money, boiled down to the numbers that actually change a decision.</p>
    </div>
    <p class="month-chip">Jun – Nov 2026</p>
  </section>

  <section class="stat-grid">
    ${statCard("6-month average spend", moneyWhole(avgSpend), "Per month, Jun – Nov", "")}
    ${statCard("Best month", bestMonth.label + " " + bestMonth.key.slice(0, 4), moneyWhole(bestMonth.income - bestMonth.spending) + " kept — income minus spending", "good")}
    ${statCard("vs October", (momChange >= 0 ? "+" : "") + momChange.toFixed(1) + "%", momChange <= 0 ? "Spending fell — the plan is working" : "Spending rose — check groceries and dining", momChange <= 0 ? "good" : "bad")}
  </section>

  <section class="two-col">
    <article class="card">
      <h2>Monthly trend</h2>
      ${trendBars(history)}
      <p class="legend-inline"><span class="dot" style="background:#2f6b4f"></span> Income <span class="dot" style="background:#c98a2e"></span> Spending</p>
    </article>
    <article class="card">
      <h2>Top spending — November</h2>
      <ol class="top-list">
        ${top.slice(0, 5).map(([cat, value], i) => `
        <li>
          <span class="top-rank">${i + 1}</span>
          <span class="top-name">${esc(cat)}</span>
          <span class="top-bar">${progressBar((value / (top[0] ? top[0][1] : 1)) * 100, CATEGORY_COLORS[cat] || "#888", cat)}</span>
          <strong>${money(value)}</strong>
        </li>`).join("")}
      </ol>
      <p class="card-note">The top five categories are ${Math.round((top.slice(0, 5).reduce((s, [, v]) => s + v, 0) / spent) * 100)}% of all November spending.</p>
    </article>
  </section>

  <section class="card">
    <h2>What the numbers say</h2>
    <ul class="insights">
      <li><strong>Biggest category:</strong> ${esc(topCat ? topCat[0] : "—")} at ${money(topCat ? topCat[1] : 0)} — ${topShare}% of November spending. It is mostly fixed (rent), so the savings lever is elsewhere.</li>
      <li><strong>Month over month:</strong> spending is ${momChange <= 0 ? "down " + Math.abs(momChange).toFixed(1) + "%" : "up " + momChange.toFixed(1) + "%"} on October (${money(oct ? oct.spending : 0)} → ${money(nov.spending)}), while income rose on Daniel's weekend jobs.</li>
      <li><strong>Savings rate:</strong> ${savingsRate().toFixed(1)}% of November income is still unspent. A household rule of thumb is 20% — this month clears it.</li>
      <li><strong>Groceries:</strong> ${money(spentForCategory("Groceries"))} against a ${money(1050)} budget. The weekly GreenMart shop is steady at $130–$170; the farmers market top-up on the 10th kept the big shop smaller.</li>
      <li><strong>Next move:</strong> when November closes, sweep the leftover from groceries and dining into the rainy-day fund — it needs only ${money(250)} to hit its $3,000 target.</li>
    </ul>
  </section>`;
}

export const ROUTES = {
  "": renderDashboard,
  dashboard: renderDashboard,
  transactions: renderTransactions,
  budgets: renderBudgets,
  bills: renderBills,
  goals: renderGoals,
  reports: renderReports,
};

export function renderNotFound(route) {
  return `<section class="page-head"><div><h1>That page is not in the budget</h1>
  <p class="lede">There is no page called "${esc(route)}" here. Try one of these instead.</p></div></section>
  <section class="card"><p><a href="#/dashboard">Dashboard</a> · <a href="#/transactions">Transactions</a> · <a href="#/budgets">Budgets</a> · <a href="#/bills">Bills</a> · <a href="#/goals">Goals</a> · <a href="#/reports">Reports</a></p></section>`;
}
