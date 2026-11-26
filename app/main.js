// Router and wiring: hash routing, nav state, and every control's behaviour.
// Views render the HTML; this file makes it all actually work.

import { CATEGORIES } from "./data.js";
import { getState, addTransaction, updateTransaction, deleteTransaction, toggleBillPaid, addToGoal, addToSinkingFund, setBudget, resetDemoData } from "./store.js";
import { ROUTES, renderNotFound } from "./views.js";

const app = document.getElementById("app");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));

// Transaction filters live across re-renders of the transactions page.
const txnFilters = { category: "all", search: "", month: "2026-11" };
// Which page of the transactions table is showing (8 rows per page).
let txnPage = 1;

function resetTxnPage() {
  txnPage = 1;
}

function currentRoute() {
  const hash = window.location.hash || "#/dashboard";
  const route = hash.replace(/^#\/?/, "").split("?")[0].split("/")[0];
  return route || "dashboard";
}

function render() {
  const route = currentRoute();
  const renderer = ROUTES[route] || null;
  if (renderer === renderNotFound || !renderer) {
    app.innerHTML = renderNotFound(route);
  } else if (route === "transactions") {
    app.innerHTML = renderer(txnFilters, txnPage);
  } else {
    app.innerHTML = renderer();
  }
  for (const link of navLinks) {
    const target = link.getAttribute("data-route");
    const active = target === route || (route === "" && target === "dashboard");
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const heading = app.querySelector("h1");
  if (heading) document.title = heading.textContent + " — Alvarez Household Budget";
  window.scrollTo(0, 0);
}

function formValues(form) {
  const data = new FormData(form);
  const out = {};
  for (const [key, value] of data.entries()) out[key] = value;
  return out;
}

// ---- delegated clicks -------------------------------------------------
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.getAttribute("data-action");

  if (action === "toggle-bill") {
    toggleBillPaid(target.getAttribute("data-id"));
    render();
  }

  if (action === "txn-prev" || action === "txn-next") {
    const wanted = Number(target.getAttribute("data-page") || "1");
    if (Number.isFinite(wanted) && wanted >= 1) {
      txnPage = wanted;
      render();
    }
  }

  if (action === "delete-txn") {
    const row = getState().transactions.find((t) => t.id === target.getAttribute("data-id"));
    const label = row ? row.description : "this transaction";
    if (window.confirm("Delete \"" + label + "\"?")) {
      deleteTransaction(target.getAttribute("data-id"));
      render();
    }
  }

  if (action === "edit-txn") {
    const row = getState().transactions.find((t) => t.id === target.getAttribute("data-id"));
    if (!row) return;
    const card = document.getElementById("edit-txn-card");
    if (!card) return;
    document.getElementById("edit-txn-id").value = row.id;
    document.getElementById("edit-txn-date").value = row.date;
    document.getElementById("edit-txn-description").value = row.description;
    document.getElementById("edit-txn-category").value = row.category;
    document.getElementById("edit-txn-amount").value = row.amount;
    card.hidden = false;
    card.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("edit-txn-description").focus();
  }

  if (action === "cancel-edit") {
    const card = document.getElementById("edit-txn-card");
    if (card) card.hidden = true;
  }

  if (action === "save-budget") {
    const category = target.getAttribute("data-category");
    const input = document.querySelector(`[data-budget-input="${CSS.escape(category)}"]`);
    if (!input) return;
    const ok = setBudget(category, input.value);
    if (ok) {
      target.textContent = "Saved ✓";
      window.setTimeout(() => render(), 500);
    }
  }

  if (action === "clear-filters") {
    txnFilters.category = "all";
    txnFilters.search = "";
    txnFilters.month = "2026-11";
    resetTxnPage();
    render();
  }

  if (action === "reset-demo") {
    if (window.confirm("Reset all demo data back to the original November figures? Your edits will be lost.")) {
      resetDemoData();
      txnFilters.category = "all";
      txnFilters.search = "";
      txnFilters.month = "2026-11";
      resetTxnPage();
      render();
    }
  }
});

// ---- delegated form submits and filter input --------------------------
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === "add-txn-form") {
    const values = formValues(form);
    if (!CATEGORIES.includes(values.category)) values.category = "Other";
    addTransaction(values);
    resetTxnPage(); // the new row is the newest, so it lands on page 1
    document.getElementById("add-txn-note").textContent =
      "Added \"" + values.description + "\" — " + values.category + ", $" + Number(values.amount).toFixed(2) + ". Totals updated everywhere.";
    form.reset();
    const dateInput = form.querySelector('input[name="date"]');
    if (dateInput) dateInput.value = "2026-11-26";
    render();
    const note = document.getElementById("add-txn-note");
    if (note) note.textContent = "Added — totals updated everywhere.";
    window.scrollTo(0, 0);
  }

  if (form.id === "edit-txn-form") {
    const values = formValues(form);
    updateTransaction(values.id, values);
    render();
    window.scrollTo(0, 0);
  }

  const goalId = form.getAttribute("data-goal-form");
  if (goalId) {
    const values = formValues(form);
    addToGoal(goalId, values.amount);
    render();
    const done = document.querySelector(`[data-goal-done="${CSS.escape(goalId)}"]`);
    if (done) done.hidden = false;
  }

  const fundId = form.getAttribute("data-sinking-form");
  if (fundId) {
    const values = formValues(form);
    addToSinkingFund(fundId, values.amount);
    render();
    const done = document.querySelector(`[data-sinking-done="${CSS.escape(fundId)}"]`);
    if (done) done.hidden = false;
  }
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (target.id === "filter-category") {
    txnFilters.category = target.value;
    resetTxnPage();
    render();
    const back = document.getElementById("filter-category");
    if (back) back.focus();
  }
  if (target.id === "filter-month") {
    txnFilters.month = target.value;
    resetTxnPage();
    render();
  }
  if (target.id === "filter-search") {
    txnFilters.search = target.value;
    resetTxnPage();
    // Re-render the table only, so the search box keeps focus and the caret.
    const route = currentRoute();
    if (route !== "transactions") return;
    const keep = target.value;
    const keepPos = target.selectionStart;
    render();
    const back = document.getElementById("filter-search");
    if (back) {
      back.focus();
      back.setSelectionRange(keepPos, keepPos);
      back.value = keep;
    }
  }
});

window.addEventListener("hashchange", render);

render();
