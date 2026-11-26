// data.js — every hardcoded number the site shows lives here and nowhere else.
// Household: Maya & Daniel, November 2026. All money in US dollars.

export const HOUSEHOLD = {
  name: 'Maya & Daniel',
  month: 'November 2026',
};

export const INCOME = {
  mayaSalary: 3450,
  danielSalary: 4100,
  sideJobs: 420,
  refund: 86,
};

export const ACCOUNTS = [
  { name: 'Checking', balance: 6214, note: 'everyday spending' },
  { name: 'Savings', balance: 18940, note: 'long-term savings' },
  { name: 'Emergency', balance: 9500, note: 'rainy-day fund' },
];

export const MORTGAGE = { left: 212400, original: 260000 };

export const BUDGETS = [
  { category: 'Housing', budget: 1650 },
  { category: 'Groceries', budget: 1050 },
  { category: 'Utilities', budget: 380 },
  { category: 'Transport', budget: 720 },
  { category: 'Dining out', budget: 240 },
  { category: 'Kids & school', budget: 300 },
  { category: 'Fun & outings', budget: 180 },
  { category: 'Subscriptions', budget: 95 },
  { category: 'Health', budget: 220 },
  { category: 'Other', budget: 150 },
];

// 42 November transactions. Each category's rows sum EXACTLY to its actual spend:
// Housing 1450.00 · Groceries 984.45 · Utilities 363.00 · Transport 671.60 ·
// Dining out 213.80 · Kids & school 295.44 · Fun & outings 133.99 ·
// Subscriptions 58.98 · Health 210.50 · Other 47.40 — total $4,429.16.
// EXPECTED_TOTALS mirrors those sums so a check script can verify the
// rows above instead of trusting them by eye.
export const EXPECTED_TOTALS = {
  Housing: 1450.0,
  Groceries: 984.45,
  Utilities: 363.0,
  Transport: 671.6,
  'Dining out': 213.8,
  'Kids & school': 295.44,
  'Fun & outings': 133.99,
  Subscriptions: 58.98,
  Health: 210.5,
  Other: 47.4,
};
export const TRANSACTIONS = [
  { date: '2026-11-01', description: 'Mortgage payment', category: 'Housing', amount: 1450.0 },
  { date: '2026-11-02', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 128.4 },
  { date: '2026-11-05', description: 'GreenMart top-up', category: 'Groceries', amount: 96.75 },
  { date: '2026-11-09', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 142.1 },
  { date: '2026-11-12', description: 'Bakery & deli', category: 'Groceries', amount: 87.3 },
  { date: '2026-11-16', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 154.6 },
  { date: '2026-11-19', description: 'Corner market', category: 'Groceries', amount: 118.25 },
  { date: '2026-11-23', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 132.9 },
  { date: '2026-11-27', description: 'Thanksgiving groceries', category: 'Groceries', amount: 124.15 },
  { date: '2026-11-03', description: 'Electric bill — City Power', category: 'Utilities', amount: 142.0 },
  { date: '2026-11-08', description: 'Water bill', category: 'Utilities', amount: 68.5 },
  { date: '2026-11-10', description: 'Internet — FiberHome', category: 'Utilities', amount: 89.0 },
  { date: '2026-11-14', description: 'Gas bill', category: 'Utilities', amount: 63.5 },
  { date: '2026-11-01', description: 'Car payment', category: 'Transport', amount: 245.0 },
  { date: '2026-11-04', description: 'Fuel — Shell', category: 'Transport', amount: 58.4 },
  { date: '2026-11-11', description: 'Fuel — Shell', category: 'Transport', amount: 72.15 },
  { date: '2026-11-18', description: 'Fuel — Shell', category: 'Transport', amount: 48.6 },
  { date: '2026-11-20', description: 'Car insurance (monthly)', category: 'Transport', amount: 187.45 },
  { date: '2026-11-25', description: 'Parking & transit pass', category: 'Transport', amount: 60.0 },
  { date: '2026-11-06', description: "Pizza night — Luigi's", category: 'Dining out', amount: 42.6 },
  { date: '2026-11-13', description: 'Sushi with friends', category: 'Dining out', amount: 56.9 },
  { date: '2026-11-15', description: 'Sunday brunch', category: 'Dining out', amount: 38.25 },
  { date: '2026-11-21', description: 'Tacos — food truck', category: 'Dining out', amount: 31.45 },
  { date: '2026-11-28', description: 'Takeaway Thai', category: 'Dining out', amount: 44.6 },
  { date: '2026-11-02', description: 'School lunches (week)', category: 'Kids & school', amount: 85.0 },
  { date: '2026-11-07', description: 'Books & supplies', category: 'Kids & school', amount: 62.44 },
  { date: '2026-11-10', description: 'After-school art club', category: 'Kids & school', amount: 45.0 },
  { date: '2026-11-17', description: 'School trip — science museum', category: 'Kids & school', amount: 68.0 },
  { date: '2026-11-24', description: 'Craft supplies', category: 'Kids & school', amount: 35.0 },
  { date: '2026-11-08', description: 'Cinema — family film', category: 'Fun & outings', amount: 48.0 },
  { date: '2026-11-14', description: 'Mini golf', category: 'Fun & outings', amount: 36.5 },
  { date: '2026-11-22', description: 'Board game — new release', category: 'Fun & outings', amount: 29.49 },
  { date: '2026-11-29', description: 'Ice cream outing', category: 'Fun & outings', amount: 20.0 },
  { date: '2026-11-01', description: 'Music streaming', category: 'Subscriptions', amount: 15.49 },
  { date: '2026-11-05', description: 'Video streaming', category: 'Subscriptions', amount: 12.99 },
  { date: '2026-11-09', description: 'Cloud storage', category: 'Subscriptions', amount: 9.99 },
  { date: '2026-11-12', description: 'News app', category: 'Subscriptions', amount: 20.51 },
  { date: '2026-11-06', description: 'Dentist check-up', category: 'Health', amount: 95.0 },
  { date: '2026-11-16', description: 'Pharmacy', category: 'Health', amount: 78.5 },
  { date: '2026-11-26', description: 'Eye test', category: 'Health', amount: 37.0 },
  { date: '2026-11-18', description: 'Household bits', category: 'Other', amount: 28.9 },
  { date: '2026-11-30', description: 'Gift wrap & postage', category: 'Other', amount: 18.5 },
];

export const BILLS = [
  { name: 'Mortgage', amount: 1450, due: '2026-11-01', paid: true },
  { name: 'Electric — City Power', amount: 142, due: '2026-11-12', paid: true },
  { name: 'Internet — FiberHome', amount: 89, due: '2026-11-15', paid: true },
  { name: 'Water', amount: 68.5, due: '2026-11-20', paid: true },
  { name: 'Gas', amount: 63.5, due: '2026-11-28', paid: false },
];

export const SINKING_FUNDS = [
  { name: 'Car insurance', saved: 592, target: 888, due: '2027-05-09' },
  { name: 'Home maintenance', saved: 340, target: 1200, due: '2027-06-30' },
  { name: 'Holiday gifts', saved: 410, target: 600, due: '2026-12-20' },
];

// Six months of income vs spend (Jun–Nov 2026) for the trend chart.
export const TREND = [
  { month: 'Jun', income: 7812, spend: 4120 },
  { month: 'Jul', income: 7945, spend: 4385 },
  { month: 'Aug', income: 8020, spend: 4502 },
  { month: 'Sep', income: 7890, spend: 4298 },
  { month: 'Oct', income: 8110, spend: 4610 },
  { month: 'Nov', income: 8056, spend: 4429.16 },
];

export const ESSENTIALS_MONTHLY = 4020; // Housing 1650 + Groceries 1050 + Utilities 380 + Transport 720 + Health 220
export const EMERGENCY_TARGET_MONTHS = 3;
