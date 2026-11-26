// router.js — hash routing and wiring: dashboard, transactions,
// budgets and goals pages, and every control on them.

import { ACCOUNTS } from './data.js';
import { accountsCard, alertCards, budgetGuide, budgetTable, kpiCards } from './budget.js';
import { trendChart } from './charts.js';
import {
  addToFund,
  addTransaction,
  emergencyMonths,
  emergencyShortfall,
  emergencyTarget,
  fundPct,
  money,
  moneyWhole,
  netCashFlow,
  pageCount,
  pageRows,
  pageTotal,
  paidBillsCount,
  round2,
  setBudget,
  state,
  toggleBill,
  totalIncome,
  totalSpent,
  unpaidTotal,
} from './store.js';

const app = document.getElementById('app');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function nav(active) {
  const link = (hash, label) => `<a href="#/${hash}" class="${active === hash ? 'active' : ''}">${label}</a>`;
  return `<nav class="main-nav" aria-label="Main navigation">
    ${link('dashboard', 'Dashboard')} ${link('transactions', 'Transactions')} ${link('budgets', 'Budgets')} ${link('goals', 'Goals')}
  </nav>`;
}

function dashboardPage() {
  return `
  <h1>November budget — ${esc('Maya & Daniel')}</h1>
  <p class="lede">One household, one month, every dollar accounted for. Take-home ${moneyWhole(totalIncome())} · spent ${money(totalSpent())} · surplus ${money(netCashFlow())}.</p>
  ${kpiCards()}
  ${alertCards()}
  <div class="two-col">
    ${accountsCard()}
    ${trendChart()}
  </div>
  ${budgetTable()}
  ${budgetGuide()}`;
}

function transactionsPage() {
  const rows = pageRows();
  const start = (state.page - 1) * state.pageSize + 1;
  const end = start + rows.length - 1;
  const total = filteredCount();
  const body = rows
    .map(
      (t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.description)}</td><td>${esc(t.category)}</td><td class="num">${money(t.amount)}</td></tr>`,
    )
    .join('');
  const cats = [...new Set(state.transactions.map((t) => t.category))].sort();
  const options = cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  return `
  <h1>Transactions</h1>
  <p class="lede">${total} transactions in November, ${money(totalSpent())} in total.</p>
  <div class="two-col">
    <section class="panel">
      <h2>Find a transaction</h2>
      <label>Search <input id="tx-filter" type="search" placeholder="e.g. groceries, Shell, dentist" value="${esc(state.filter)}"></label>
      <table class="tx-table">
        <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead>
        <tbody>${body || '<tr><td colspan="4">No transactions match that search.</td></tr>'}</tbody>
      </table>
      <p class="pager-line">Showing ${rows.length === 0 ? 0 : start}–${rows.length === 0 ? 0 : end} of ${total} · ${money(pageTotal())} on this page · ${money(totalSpent())} in total</p>
      <p class="pager">Page ${state.page} of ${pageCount()}
        <button id="prev-page" ${state.page <= 1 ? 'disabled' : ''}>← Prev</button>
        <button id="next-page" ${state.page >= pageCount() ? 'disabled' : ''}>Next →</button>
      </p>
    </section>
    <div>
      <section class="panel">
        <h2>Add a transaction</h2>
        <form id="add-tx">
          <label>Date <input name="date" type="date" value="2026-11-30" required></label>
          <label>Description <input name="description" type="text" placeholder="What was it?" required></label>
          <label>Category <select name="category">${options}</select></label>
          <label>Amount $ <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
          <button type="submit">Add transaction</button>
        </form>
        <p class="form-note">Adding a transaction updates the totals, the budget bars and the KPI cards at once.</p>
      </section>
      <section class="panel">
        <h2>Bills — ${paidBillsCount()} of ${state.bills.length} paid</h2>
        <ul class="bill-list">
          ${state.bills
            .map(
              (b) => `<li><span>${esc(b.name)} — ${money(b.amount)} due ${esc(b.due)}</span>
                <button data-bill="${esc(b.name)}" class="${b.paid ? 'paid' : 'unpaid'}">${b.paid ? 'Paid ✓' : 'Mark paid'}</button></li>`,
            )
            .join('')}
        </ul>
        <p>Unpaid total: <strong>${money(unpaidTotal())}</strong></p>
      </section>
    </div>
  </div>`;
}

function filteredCount() {
  const q = state.filter.trim().toLowerCase();
  if (!q) return state.transactions.length;
  return state.transactions.filter(
    (t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q),
  ).length;
}

function budgetsPage() {
  return `
  <h1>Budgets</h1>
  <p class="lede">Every category's plan against what actually happened — change a budget with the "Set" box and the bars move.</p>
  ${budgetTable()}
  ${budgetGuide()}`;
}

function goalsPage() {
  const emergency = ACCOUNTS.find((a) => a.name === 'Emergency').balance;
  const emergencyPct = (emergency / emergencyTarget()) * 100;
  const funds = state.funds
    .map((f) => {
      const pct = fundPct(f);
      return `<article class="fund">
        <h3>${esc(f.name)}</h3>
        <p class="fund-line">${money(f.saved)} of ${money(f.target)} — ${pct.toFixed(0)}% funded · due ${esc(f.due)}</p>
        <div class="bar"><div class="bar-fill bar-goal" style="width:${Math.min(100, pct)}%"></div></div>
        <label>Add to goal $ <input type="number" min="1" step="1" value="25" data-fund-amount="${esc(f.name)}"></label>
        <button data-fund-add="${esc(f.name)}">Add to goal</button>
      </article>`;
    })
    .join('');
  return `
  <h1>Goals</h1>
  <p class="lede">Sinking funds and the rainy-day target — every fund shows its target, its date and how far along it is.</p>
  <section class="panel" id="sinking-funds">
    <h2>Sinking funds</h2>
    <div class="funds">${funds}</div>
  </section>
  <section class="panel">
    <h2>Emergency fund</h2>
    <p>${money(emergency)} saved. Monthly essentials are $4,020, so that is ${emergencyMonths().toFixed(1)} months of cover. The 3-month target is ${money(emergencyTarget())} — ${money(emergencyShortfall())} to go.</p>
    <div class="bar"><div class="bar-fill bar-goal" style="width:${emergencyPct.toFixed(1)}%"></div></div>
    <p class="fund-line">${money(emergency)} of ${money(emergencyTarget())} — ${emergencyPct.toFixed(0)}% funded.</p>
  </section>`;
}

const pages = {
  dashboard: dashboardPage,
  transactions: transactionsPage,
  budgets: budgetsPage,
  goals: goalsPage,
};

export function render() {
  const hash = (window.location.hash || '#/dashboard').replace(/^#\//, '');
  const page = pages[hash] ? hash : 'dashboard';
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#/${page}`);
  });
  app.innerHTML = nav(page) + pages[page]();
  wire(page);
}

function wire(page) {
  if (page === 'transactions') {
    const filter = document.getElementById('tx-filter');
    filter.addEventListener('input', () => {
      state.filter = filter.value;
      state.page = 1;
      render();
      const again = document.getElementById('tx-filter');
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    });
    document.getElementById('prev-page')?.addEventListener('click', () => {
      if (state.page > 1) {
        state.page -= 1;
        render();
      }
    });
    document.getElementById('next-page')?.addEventListener('click', () => {
      if (state.page < pageCount()) {
        state.page += 1;
        render();
      }
    });
    document.getElementById('add-tx')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      addTransaction(
        String(form.get('date')),
        String(form.get('description')),
        String(form.get('category')),
        Number(form.get('amount')),
      );
      state.page = 1;
      render();
    });
    document.querySelectorAll('[data-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleBill(btn.getAttribute('data-bill'));
        render();
      });
    });
  }
  if (page === 'budgets' || page === 'dashboard') {
    document.querySelectorAll('[data-set-budget]').forEach((input) => {
      input.addEventListener('change', () => {
        const value = Number(input.value);
        if (Number.isFinite(value) && value >= 0) {
          setBudget(input.getAttribute('data-set-budget'), round2(value));
          render();
        }
      });
    });
  }
  if (page === 'goals') {
    document.querySelectorAll('[data-fund-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-fund-add');
        const input = document.querySelector(`[data-fund-amount="${CSS.escape(name)}"]`);
        const value = Number(input?.value);
        if (Number.isFinite(value) && value > 0) {
          addToFund(name, round2(value));
          render();
        }
      });
    });
  }
}

window.addEventListener('hashchange', render);
render();
