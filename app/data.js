// Seed data for the Alvarez household budget.
// A fictional family of four: Maya (teacher), Daniel (electrician), Sofia (11) and Leo (8).
// All figures are in US dollars and belong to November 2026 unless noted.

export const HOUSEHOLD = {
  name: "The Alvarez Household",
  members: [
    { name: "Maya", role: "Teacher", income: 3450 },
    { name: "Daniel", role: "Electrician", income: 4100 },
    { name: "Sofia", role: "Daughter, 11", income: 0 },
    { name: "Leo", role: "Son, 8", income: 0 },
  ],
  monthLabel: "November 2026",
  monthKey: "2026-11",
  currency: "USD",
};

// The demo's fictional "today": late in November, so most bills are already
// settled and the ones still unpaid are the ones to chase.
export const FICTION_TODAY = { year: 2026, month: 11, day: 26 };

// Bank balances at the end of 26 November 2026. These are the balances the
// family actually holds; the savings goals on the Goals page are the
// earmarked slices of the Savings account, not extra money.
export const ACCOUNTS = [
  { id: "acc-checking", name: "Checking", balance: 6214, note: "Day-to-day spending" },
  { id: "acc-savings", name: "Savings", balance: 18940, note: "Goals live here" },
  { id: "acc-emergency", name: "Emergency fund", balance: 9500, note: "2.4 months of essentials" },
];

// Long-term debts. The mortgage is the family's housing cost: $1,450 a
// month, which is also the Housing budget's biggest line. The car loan is
// $342 a month, inside Transport.
export const DEBTS = [
  { id: "debt-mortgage", name: "Mortgage — Maple Street house", original: 260000, remaining: 212400, monthly: 1450 },
  { id: "debt-car", name: "Car loan — Honda CR-V", original: 24500, remaining: 8084, monthly: 342 },
];

// Monthly income, one row per earner.
export const INCOME = [
  { id: "inc-maya", source: "Maya — teaching salary", amount: 3450, day: 1 },
  { id: "inc-daniel", source: "Daniel — electrician pay", amount: 4100, day: 15 },
  { id: "inc-side", source: "Daniel — weekend wiring jobs", amount: 420, day: 22 },
  { id: "inc-refund", source: "Utility refund (overpaid)", amount: 86, day: 9 },
];

// Monthly budget per spending category.
export const BUDGETS = [
  { id: "b-housing", category: "Housing", budget: 1650, color: "#2f6b4f" },
  { id: "b-groceries", category: "Groceries", budget: 1050, color: "#c98a2e" },
  { id: "b-utilities", category: "Utilities", budget: 380, color: "#4a7fa5" },
  { id: "b-transport", category: "Transport", budget: 720, color: "#7a5c9e" },
  { id: "b-dining", category: "Dining out", budget: 240, color: "#b4552d" },
  { id: "b-kids", category: "Kids & school", budget: 300, color: "#3d8a7a" },
  { id: "b-fun", category: "Fun & outings", budget: 180, color: "#a34d6e" },
  { id: "b-subs", category: "Subscriptions", budget: 95, color: "#5b6b7a" },
  { id: "b-health", category: "Health", budget: 220, color: "#8a6d3b" },
  { id: "b-other", category: "Other", budget: 150, color: "#6b7f5e" },
];

// Recurring bills with their usual due day of the month.
export const BILLS = [
  { id: "bill-mortgage", name: "Mortgage — Maple Street house", amount: 1450, dueDay: 1, category: "Housing", paid: true },
  { id: "bill-electric", name: "City electric", amount: 128, dueDay: 12, category: "Utilities", paid: true },
  { id: "bill-water", name: "Water & sewer", amount: 64, dueDay: 12, category: "Utilities", paid: true },
  { id: "bill-internet", name: "Internet — 300 Mbps", amount: 59, dueDay: 18, category: "Utilities", paid: false },
  { id: "bill-phone", name: "Family mobile plan (4 lines)", amount: 112, dueDay: 20, category: "Utilities", paid: false },
  { id: "bill-car", name: "Car loan — Honda CR-V", amount: 342, dueDay: 5, category: "Transport", paid: true },
  { id: "bill-insurance", name: "Car insurance", amount: 148, dueDay: 9, category: "Transport", paid: true },
  { id: "bill-gym", name: "Community gym (family)", amount: 45, dueDay: 15, category: "Health", paid: false },
  { id: "bill-stream", name: "Streaming bundle", amount: 32, dueDay: 24, category: "Subscriptions", paid: false },
  { id: "bill-piano", name: "Sofia — piano lessons", amount: 120, dueDay: 7, category: "Kids & school", paid: true },
];

// Savings goals.
export const GOALS = [
  { id: "goal-vacation", name: "Summer beach trip", target: 2400, saved: 1480, note: "A week at the coast in July — flights, a small rental, ice cream money." },
  { id: "goal-car", name: "New-to-us family car fund", target: 6000, saved: 2210, note: "Trading the CR-V in 2027; saving the down payment first." },
  { id: "goal-rainy", name: "Rainy-day fund", target: 3000, saved: 2750, note: "Three months of essentials, kept separate so it is never spent by accident." },
];

// Sinking funds: small pots saved monthly for bills that arrive in a lump
// sum, so they never land as a surprise. Same add-money control as goals.
// targetDate is when the money has to be ready by.
export const SINKING_FUNDS = [
  { id: "fund-insurance", name: "Car insurance", target: 888, saved: 592, targetDate: "2027-05-09", note: "The next 6-month premium ($148 × 6), saved a little each month. The premium renews 9 May 2027." },
  { id: "fund-home", name: "Home maintenance", target: 1200, saved: 340, targetDate: "2027-06-30", note: "Roof, pipes and the washing machine — something always needs fixing. Target: a full pot by mid-2027." },
  { id: "fund-gifts", name: "Holiday gifts", target: 600, saved: 410, targetDate: "2026-12-20", note: "December gifts for the kids, grandparents and the neighbours. Ready by 20 December." },
];

// Income vs spending for the last six months (used by the trend charts).
export const MONTHLY_HISTORY = [
  { key: "2026-06", label: "Jun", income: 7420, spending: 6180 },
  { key: "2026-07", label: "Jul", income: 7580, spending: 6905 },
  { key: "2026-08", label: "Aug", income: 7510, spending: 6450 },
  { key: "2026-09", label: "Sep", income: 7690, spending: 6120 },
  { key: "2026-10", label: "Oct", income: 7755, spending: 6395 },
  { key: "2026-11", label: "Nov", income: 8056, spending: 0 }, // Nov spending is computed from transactions
];

// Seeded transactions for November 2026. Amounts are spending (positive numbers).
// id, date (YYYY-MM-DD), description, category, amount.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", description: "Mortgage — Maple Street house", category: "Housing", amount: 1450 },
  { id: "t02", date: "2026-11-01", description: "Weekly shop — GreenMart", category: "Groceries", amount: 164.2 },
  { id: "t03", date: "2026-11-02", description: "Gas — Shell, 12.4 gal", category: "Transport", amount: 41.8 },
  { id: "t04", date: "2026-11-03", description: "School lunches — Sofia & Leo", category: "Kids & school", amount: 48 },
  { id: "t05", date: "2026-11-03", description: "Pharmacy — Leo's inhaler refill", category: "Health", amount: 28.5 },
  { id: "t06", date: "2026-11-04", description: "Pizza night — Tony's", category: "Dining out", amount: 38.75 },
  { id: "t07", date: "2026-11-05", description: "Car loan — Honda CR-V", category: "Transport", amount: 342 },
  { id: "t08", date: "2026-11-06", description: "Weekly shop — GreenMart", category: "Groceries", amount: 142.6 },
  { id: "t09", date: "2026-11-07", description: "Sofia — piano lessons", category: "Kids & school", amount: 120 },
  { id: "t10", date: "2026-11-08", description: "Cinema — family movie night", category: "Fun & outings", amount: 46 },
  { id: "t11", date: "2026-11-09", description: "Car insurance — monthly", category: "Transport", amount: 148 },
  { id: "t12", date: "2026-11-10", description: "Coffee & pastries — Corner Bakery", category: "Dining out", amount: 22.4 },
  { id: "t13", date: "2026-11-11", description: "Weekly shop — GreenMart", category: "Groceries", amount: 158.9 },
  { id: "t14", date: "2026-11-12", description: "City electric bill", category: "Utilities", amount: 128 },
  { id: "t15", date: "2026-11-12", description: "Water & sewer bill", category: "Utilities", amount: 64 },
  { id: "t16", date: "2026-11-13", description: "Leo — soccer cleats", category: "Kids & school", amount: 54.99 },
  { id: "t17", date: "2026-11-14", description: "Dinner out — Casa Verde", category: "Dining out", amount: 67.3 },
  { id: "t18", date: "2026-11-15", description: "Gas — Shell, 11.8 gal", category: "Transport", amount: 39.6 },
  { id: "t19", date: "2026-11-16", description: "Weekly shop — GreenMart", category: "Groceries", amount: 171.35 },
  { id: "t20", date: "2026-11-17", description: "Dentist — Maya check-up", category: "Health", amount: 85 },
  { id: "t21", date: "2026-11-18", description: "Internet — 300 Mbps", category: "Utilities", amount: 59 },
  { id: "t22", date: "2026-11-19", description: "Sofia — school art supplies", category: "Kids & school", amount: 32.5 },
  { id: "t23", date: "2026-11-20", description: "Family mobile plan (4 lines)", category: "Utilities", amount: 112 },
  { id: "t24", date: "2026-11-20", description: "Streaming bundle", category: "Subscriptions", amount: 32 },
  { id: "t25", date: "2026-11-21", description: "Weekly shop — GreenMart", category: "Groceries", amount: 149.75 },
  { id: "t26", date: "2026-11-21", description: "Board games — Leo's birthday gift", category: "Fun & outings", amount: 29.99 },
  { id: "t27", date: "2026-11-22", description: "Brunch — Sunny Side Cafe", category: "Dining out", amount: 44.1 },
  { id: "t28", date: "2026-11-23", description: "Gas — Shell, 13.1 gal", category: "Transport", amount: 44.2 },
  { id: "t29", date: "2026-11-24", description: "Music app — family plan", category: "Subscriptions", amount: 16.99 },
  { id: "t30", date: "2026-11-24", description: "Weekly shop — GreenMart", category: "Groceries", amount: 133.4 },
  { id: "t31", date: "2026-11-25", description: "Community gym — family", category: "Health", amount: 45 },
  { id: "t32", date: "2026-11-25", description: "Takeaway — Thai Garden", category: "Dining out", amount: 41.25 },
  { id: "t33", date: "2026-11-26", description: "Hardware store — faucet washers", category: "Other", amount: 18.6 },
  { id: "t34", date: "2026-11-26", description: "Library fine — overdue book", category: "Other", amount: 4.5 },
  { id: "t35", date: "2026-11-02", description: "Bus passes — Maya & Daniel", category: "Transport", amount: 56 },
  { id: "t36", date: "2026-11-07", description: "Cloud storage — family photos", category: "Subscriptions", amount: 9.99 },
  { id: "t37", date: "2026-11-15", description: "Sofia — new backpack", category: "Kids & school", amount: 39.95 },
  { id: "t38", date: "2026-11-18", description: "Haircuts — Daniel & Leo", category: "Health", amount: 52 },
  { id: "t39", date: "2026-11-23", description: "Zoo tickets — Sunday outing", category: "Fun & outings", amount: 58 },
  { id: "t40", date: "2026-11-10", description: "Farmers market — vegetables", category: "Groceries", amount: 36.8 },
  { id: "t41", date: "2026-11-26", description: "Groceries — corner store top-up", category: "Groceries", amount: 27.45 },
  { id: "t42", date: "2026-11-05", description: "Laundry detergent & cleaning", category: "Other", amount: 24.3 },
];

export const CATEGORIES = BUDGETS.map((b) => b.category);

export const CATEGORY_COLORS = Object.fromEntries(BUDGETS.map((b) => [b.category, b.color]));
