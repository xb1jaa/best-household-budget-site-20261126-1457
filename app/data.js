// Hearth Ledger — example figures for one fictional household, November 2026.
// Every number on the site comes from here and is editable in the Planner:
// change a figure and every total, chart and goal updates at once.
// Amounts are monthly US dollars, take-home pay unless a line says otherwise.

export const HOUSEHOLD = {
  name: "The Alvarez household",
  members: "Maya & Tom, Leo (9), and Biscuit the dog",
  month: "November 2026",
  note: "Example figures — replace them with your own in the Planner.",
};

export const CATEGORIES = [
  { id: "housing", name: "Housing & utilities", color: "#1f4d3a", blurb: "Rent, power, water, internet and phones — the roof over the month." },
  { id: "food", name: "Food", color: "#c65a2e", blurb: "Groceries first, eating out second. Groceries are a need; takeaway is a want." },
  { id: "transport", name: "Transport", color: "#2f6f8f", blurb: "The car payment, fuel, insurance and the bus when the car stays home." },
  { id: "health", name: "Health", color: "#7a4a8f", blurb: "Insurance and the pharmacy. Skipped check-ups cost more later." },
  { id: "home", name: "Home & clothing", color: "#8a6d3b", blurb: "Cleaning, repairs and what the family wears." },
  { id: "fun", name: "Fun & subscriptions", color: "#c2456d", blurb: "Streaming, games and nights out — the part of the budget that keeps life fun." },
  { id: "family", name: "Family & care", color: "#4a7c59", blurb: "After-school care and the dog. Non-negotiable, so it gets its own line." },
  { id: "giving", name: "Giving & misc", color: "#6b7280", blurb: "Gifts, charity and the small things nobody plans for." },
];

export const INCOME = [
  { id: "inc-maya", source: "Maya's salary — nursing, after tax", amount: 3400 },
  { id: "inc-tom", source: "Tom's salary — teaching, after tax", amount: 2450 },
];

// kind: "need" or "want" — used by the Guide to score this household
// against the 50 / 30 / 20 rule. due: the day of the month the bill lands.
export const EXPENSES = [
  { id: "ex-rent", category: "housing", item: "Rent — two-bed flat", amount: 1650, kind: "need", due: 1 },
  { id: "ex-electric", category: "housing", item: "Electricity", amount: 118, kind: "need", due: 15 },
  { id: "ex-water", category: "housing", item: "Water", amount: 46, kind: "need", due: 22 },
  { id: "ex-internet", category: "housing", item: "Internet — fibre", amount: 65, kind: "need", due: 5 },
  { id: "ex-phone", category: "housing", item: "Phones — two lines", amount: 96, kind: "need", due: 18 },
  { id: "ex-groceries", category: "food", item: "Groceries — weekly shop", amount: 720, kind: "need", due: null },
  { id: "ex-dining", category: "food", item: "Eating out & takeaway", amount: 180, kind: "want", due: null },
  { id: "ex-car", category: "transport", item: "Car payment", amount: 310, kind: "need", due: 10 },
  { id: "ex-fuel", category: "transport", item: "Fuel", amount: 165, kind: "need", due: null },
  { id: "ex-carins", category: "transport", item: "Car insurance", amount: 132, kind: "need", due: 12 },
  { id: "ex-transit", category: "transport", item: "Bus & parking", amount: 48, kind: "need", due: null },
  { id: "ex-healthins", category: "health", item: "Health insurance", amount: 210, kind: "need", due: 3 },
  { id: "ex-pharmacy", category: "health", item: "Pharmacy", amount: 58, kind: "need", due: null },
  { id: "ex-cleaning", category: "home", item: "Cleaning & household goods", amount: 85, kind: "need", due: null },
  { id: "ex-clothing", category: "home", item: "Clothing", amount: 120, kind: "want", due: null },
  { id: "ex-subs", category: "fun", item: "Streaming & apps", amount: 64, kind: "want", due: 28 },
  { id: "ex-fun", category: "fun", item: "Cinema, games & days out", amount: 150, kind: "want", due: null },
  { id: "ex-childcare", category: "family", item: "After-school care — Leo", amount: 480, kind: "need", due: 1 },
  { id: "ex-dog", category: "family", item: "Biscuit — food & vet fund", amount: 75, kind: "want", due: null },
  { id: "ex-gifts", category: "giving", item: "Gifts & giving", amount: 60, kind: "want", due: null },
  { id: "ex-misc", category: "giving", item: "Miscellaneous", amount: 95, kind: "want", due: null },
];

export const SAVINGS_GOALS = [
  {
    id: "goal-rainy",
    name: "Emergency fund",
    target: 12000,
    saved: 7850,
    monthly: 400,
    note: "Three to six months of essentials is the usual aim. This household's essentials run about $3,900 a month, so $12,000 is three months.",
  },
  {
    id: "goal-holiday",
    name: "Summer holiday — Florida",
    target: 2400,
    saved: 1150,
    monthly: 200,
    note: "A sinking fund: a little each month, so July needs no credit card.",
  },
  {
    id: "goal-car",
    name: "Next car deposit",
    target: 6000,
    saved: 2300,
    monthly: 250,
    note: "The current car is eleven years old. Deposit first, loan second.",
  },
];

// Money left after income, spending and planned saving, month by month.
// December 2025 to November 2026. The dashboard draws the running balance
// from these, starting at BALANCE_START.
export const BALANCE_START = 2400;
export const BALANCE_MONTHS = [
  { label: "Dec", net: 120 },
  { label: "Jan", net: 85 },
  { label: "Feb", net: -40 },
  { label: "Mar", net: 210 },
  { label: "Apr", net: 160 },
  { label: "May", net: 95 },
  { label: "Jun", net: 275 },
  { label: "Jul", net: 140 },
  { label: "Aug", net: -65 },
  { label: "Sep", net: 230 },
  { label: "Oct", net: 110 },
  { label: "Nov", net: 73 },
];

// Bills landing this month, in day order. status: paid, due, scheduled.
export const BILLS = [
  { name: "Rent", day: 1, amount: 1650, status: "paid" },
  { name: "After-school care", day: 1, amount: 480, status: "paid" },
  { name: "Health insurance", day: 3, amount: 210, status: "paid" },
  { name: "Internet", day: 5, amount: 65, status: "paid" },
  { name: "Car payment", day: 10, amount: 310, status: "paid" },
  { name: "Car insurance", day: 12, amount: 132, status: "due" },
  { name: "Electricity", day: 15, amount: 118, status: "due" },
  { name: "Phones", day: 18, amount: 96, status: "due" },
  { name: "Water", day: 22, amount: 46, status: "scheduled" },
  { name: "Streaming & apps", day: 28, amount: 64, status: "scheduled" },
];

// Reference numbers for the Guide. Shares are rounded averages, labelled
// with their source on the page — they are a yardstick, not a verdict.
export const GUIDE = {
  rule503020: {
    needs: 50,
    wants: 30,
    savings: 20,
    source: "The 50 / 30 / 20 rule, from Elizabeth Warren and Amelia Warren Tyagi's book All Your Worth (2005).",
  },
  blsShares: [
    { name: "Housing", share: 33 },
    { name: "Transportation", share: 17 },
    { name: "Food", share: 13 },
    { name: "Insurance & pensions", share: 12 },
    { name: "Healthcare", share: 8 },
    { name: "Entertainment", share: 5 },
    { name: "Clothing", share: 3 },
    { name: "Everything else", share: 9 },
  ],
  blsSource: "U.S. Bureau of Labor Statistics, Consumer Expenditure Survey 2023 — shares of average annual household spending, rounded.",
  tips: [
    { title: "Pay yourself first", body: "Move the savings out on payday, before the month spends it. A standing transfer on the 1st beats willpower on the 20th." },
    { title: "Give every dollar a job", body: "Income minus spending minus saving should be zero. Money with no job drifts into takeaway." },
    { title: "Sinking funds beat surprises", body: "Christmas, car repairs and birthdays arrive every year. A small monthly line for each turns a crisis into a transfer." },
    { title: "Track wants weekly, needs monthly", body: "Needs barely move. Wants are where a budget leaks — a five-minute check each Sunday catches it." },
    { title: "One change at a time", body: "Cutting everything at once fails by Friday. Pick the biggest want, trim it 20%, live with it a month." },
    { title: "Review on the 1st", body: "Ten minutes, once a month: what went over, what went under, and one fix for next month." },
  ],
};
