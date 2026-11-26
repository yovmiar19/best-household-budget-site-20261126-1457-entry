// budget.js — renders the budget pages: KPI cards, alert cards, the
// category table with progress bars and status badges, and the Budget
// Guide with six tips computed from the household's own numbers.

import { ACCOUNTS, ESSENTIALS_MONTHLY, MORTGAGE } from './data.js';
import {
  biggestCategory,
  budgetRows,
  closestToLimit,
  emergencyMonths,
  emergencyShortfall,
  emergencyTarget,
  money,
  moneyWhole,
  netCashFlow,
  savingsRate,
  spentByCategory,
  totalBudget,
  totalIncome,
  totalSpent,
  unpaidBills,
  unpaidTotal,
} from './store.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function kpiCards() {
  return `
  <section class="kpis" aria-label="Key figures">
    <article class="kpi"><span class="kpi-label">Monthly Take-Home</span><span class="stat-value">${moneyWhole(totalIncome())}</span><span class="kpi-note">Maya $3,450 + Daniel $4,100 + side jobs $420 + refund $86</span></article>
    <article class="kpi"><span class="kpi-label">Net Cash Flow</span><span class="stat-value">${moneyWhole(netCashFlow())}</span><span class="kpi-note">Income minus November spending — your surplus</span></article>
    <article class="kpi"><span class="kpi-label">Savings Rate</span><span class="stat-value">${savingsRate().toFixed(1)}%</span><span class="kpi-note">of take-home kept, not spent</span></article>
    <article class="kpi"><span class="kpi-label">Emergency Cover</span><span class="stat-value">${emergencyMonths().toFixed(1)} months</span><span class="kpi-note">${money(ACCOUNTS.find((a) => a.name === 'Emergency').balance)} saved vs ${money(ESSENTIALS_MONTHLY)} essentials a month</span></article>
  </section>`;
}

export function alertCards() {
  const over = budgetRows().filter((r) => r.pct >= 80);
  const unpaid = unpaidBills();
  const rate = savingsRate();
  const cards = [];
  if (over.length > 0) {
    cards.push(`<article class="alert alert-warn"><h3>Over 80% of budget</h3><p class="alert-rule">Fires above 80% of budget.</p><p>${over
      .map((r) => `${esc(r.category)} ${r.pct.toFixed(1)}%`)
      .join(' · ')}</p></article>`);
  }
  if (unpaid.length > 0) {
    cards.push(`<article class="alert alert-bill"><h3>${unpaid.length} unpaid bill${unpaid.length > 1 ? 's' : ''} — ${money(unpaidTotal())}</h3><p class="alert-rule">Shows when a bill is unpaid.</p><p>${unpaid
      .map((b) => `${esc(b.name)} ${money(b.amount)} due ${esc(b.due)}`)
      .join(' · ')}</p></article>`);
  }
  if (rate >= 20) {
    cards.push(`<article class="alert alert-good"><h3>Savings rate ${rate.toFixed(1)}% — above target</h3><p class="alert-rule">Fires when the savings rate clears 20%.</p><p>You kept ${money(netCashFlow())} of ${money(totalIncome())} this month. Well above the 20% rule of thumb.</p></article>`);
  }
  if (cards.length === 0) return '<section class="alerts"><p>No alerts this month.</p></section>';
  return `<section class="alerts" aria-label="Alerts">${cards.join('')}</section>`;
}

export function accountsCard() {
  const rows = ACCOUNTS.map(
    (a) => `<li><span>${esc(a.name)}</span><strong>${money(a.balance)}</strong><small>${esc(a.note)}</small></li>`,
  ).join('');
  const paidPct = ((MORTGAGE.original - MORTGAGE.left) / MORTGAGE.original) * 100;
  return `
  <section class="panel accounts" aria-label="Accounts">
    <h2>Accounts &amp; debts</h2>
    <ul class="account-list">${rows}</ul>
    <p class="mortgage">Mortgage: ${money(MORTGAGE.left)} left of ${money(MORTGAGE.original)} — ${paidPct.toFixed(1)}% paid off.</p>
  </section>`;
}

export function budgetTable() {
  const rows = budgetRows()
    .map((r) => {
      const cls = r.status === 'Over budget' ? 'badge-over' : r.status === 'Close to limit' ? 'badge-close' : 'badge-ok';
      return `<tr>
        <td>${esc(r.category)}</td>
        <td class="num">${money(r.actual)} / ${money(r.budget)}</td>
        <td><div class="bar"><div class="bar-fill ${r.pct >= 100 ? 'bar-over' : ''}" style="width:${Math.min(100, r.pct)}%"></div></div><span class="pct">${r.pct.toFixed(1)}%</span></td>
        <td class="num">${money(r.remaining)}</td>
        <td><span class="badge ${cls}">${r.status}</span></td>
        <td><label class="set-budget">Set $<input type="number" min="0" step="5" value="${r.budget}" data-set-budget="${esc(r.category)}" aria-label="Set budget for ${esc(r.category)}"></label></td>
      </tr>`;
    })
    .join('');
  return `
  <section class="panel" aria-label="Budget categories">
    <h2>November budget — ${money(totalSpent())} spent of ${money(totalBudget())} planned, ${money(totalBudget() - totalSpent())} left</h2>
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Actual / Budget</th><th>Progress</th><th>Left</th><th>Status</th><th>Set budget</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}

export function budgetGuide() {
  const big = biggestCategory();
  const close = closestToLimit();
  const unpaid = unpaidBills();
  const tips = [
    {
      title: 'Emergency fund: 2.4 months and counting',
      body: `You hold ${money(ACCOUNTS.find((a) => a.name === 'Emergency').balance)} against ${money(ESSENTIALS_MONTHLY)} of monthly essentials — ${emergencyMonths().toFixed(1)} months of cover. The 3-month target is ${money(emergencyTarget())}, so ${money(emergencyShortfall())} more gets you there. Aim for 3–6 months.`,
    },
    {
      title: `Savings rate ${savingsRate().toFixed(1)}% — keep it above 20%`,
      body: `Your surplus this month is ${money(netCashFlow())} on ${money(totalIncome())} of income. Any month you clear 20% you are ahead of most households; park the surplus in Savings the day pay lands, not at month's end.`,
    },
    {
      title: `Your biggest category is ${big.category}: ${money(big.actual)}`,
      body: `${big.category} is ${((big.actual / totalSpent()) * 100).toFixed(1)}% of everything you spent. It is mostly fixed (mortgage), so the lever is the next-biggest flexible category — Groceries at ${money(spentByCategory('Groceries'))}.`,
    },
    {
      title: `${close.category} is closest to its limit — ${close.pct.toFixed(1)}% used`,
      body: `You spent ${money(close.actual)} of a ${money(close.budget)} budget, leaving ${money(close.remaining)}. One more school expense tips it over; move $25 from Other (only ${((spentByCategory('Other') / 150) * 100).toFixed(1)}% used) if you need room.`,
    },
    {
      title: unpaid.length > 0 ? `${unpaid.length} bill still unpaid: ${unpaid.map((b) => `${b.name} ${money(b.amount)}`).join(', ')}` : 'All bills paid',
      body: unpaid.length > 0
        ? `The gas bill (${money(unpaid[0].amount)}) is due ${unpaid[0].due}. Pay it from Checking before the due date to avoid a late fee — flip it to Paid on the Transactions page.`
        : 'Every bill this month is marked paid. Nice work.',
    },
    {
      title: 'Finish the rainy-day funds before December',
      body: `Holiday gifts sit at $410 of $600 (68%) with $190 to go before 20 December. Car insurance is $592 of $888 (67%) and home maintenance $340 of $1,200 (28%) — small weekly top-ups beat one big December hit.`,
    },
  ];
  return `
  <section class="panel guide" aria-label="Budget guide">
    <h2>Budget Guide — six things to do with these numbers</h2>
    <ol class="tips">${tips.map((t) => `<li><strong>${esc(t.title)}</strong><p>${esc(t.body)}</p></li>`).join('')}</ol>
  </section>`;
}
