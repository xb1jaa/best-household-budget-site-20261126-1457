// Hearth Ledger — main. Owns the state, the hash router and every
// interaction: editing a figure, switching month/year, adding or removing
// a line, and resetting the example. Editing never reloads the page and
// never loses the field you are typing in: only the totals, charts and
// finish dates are redrawn.

import { INCOME, EXPENSES, SAVINGS_GOALS, BALANCE_MONTHS, BALANCE_START } from "./data.js";
import { money, pct, donutChart, lineChart, progressBar } from "./charts.js";
import {
  totals,
  monthsToFinish,
  renderDashboard,
  renderPlanner,
  renderCategories,
  renderGoals,
  renderGuide,
} from "./views.js";

const view = document.getElementById("view");
const pillLeft = document.getElementById("pill-left");

// The state is a fresh copy of the example figures, so "Reset the example"
// can always bring them back. Amounts are stored monthly; the planner's
// annual switch only changes how they are shown.
const state = {
  income: INCOME.map((r) => ({ ...r })),
  expenses: EXPENSES.map((r) => ({ ...r })),
  goals: SAVINGS_GOALS.map((g) => ({ ...g })),
  annual: false,
};

const ROUTES = {
  "": renderDashboard,
  "/": renderDashboard,
  "/planner": renderPlanner,
  "/categories": renderCategories,
  "/goals": renderGoals,
  "/guide": renderGuide,
};

const TITLES = {
  "": "Dashboard",
  "/": "Dashboard",
  "/planner": "Planner",
  "/categories": "Categories",
  "/goals": "Goals",
  "/guide": "Guide",
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  return ROUTES[hash] ? hash : "/";
}

function render() {
  const route = currentRoute();
  view.innerHTML = ROUTES[route](state);
  document.querySelectorAll(".topnav a").forEach((a) => {
    a.classList.toggle("on", a.getAttribute("href") === "#" + route);
    if (a.getAttribute("href") === "#" + route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title = `Hearth Ledger — ${TITLES[route]} · household budget planner`;
  updateDerived();
  window.scrollTo(0, 0);
}

// Redraw everything that is computed from the state, without touching the
// input a person is typing in: totals, the donut and its legend, the
// balance line, the goals strip, the planner summary and the goal cards.
function updateDerived() {
  const t = totals(state);
  const s = state.annual ? 12 : 1;

  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (key === "income") el.textContent = money(t.income * s);
    if (key === "spent") el.textContent = money(t.spent * s);
    if (key === "saved") el.textContent = money(t.saved * s);
    if (key === "left") el.textContent = money(t.left * s);
  });
  if (pillLeft) pillLeft.textContent = money(t.left);

  document.querySelectorAll("[data-cat-total]").forEach((el) => {
    const cat = t.byCategory.find((c) => c.id === el.getAttribute("data-cat-total"));
    if (cat) el.textContent = money(cat.total * s);
  });

  const donutBox = document.getElementById("donut-box");
  const legend = document.getElementById("donut-legend");
  if (donutBox) {
    const segments = t.byCategory.filter((c) => c.total > 0).map((c) => ({ label: c.name, value: c.total, color: c.color }));
    donutBox.innerHTML = donutChart(segments);
    if (legend) {
      legend.innerHTML = t.byCategory
        .filter((c) => c.total > 0)
        .map(
          (c) =>
            `<li><span class="dot" style="background:${c.color}"></span><span class="leg-name">${c.name}</span>` +
            `<span class="leg-amt">${money(c.total * s)} · ${pct(c.total, t.spent)}%</span></li>`,
        )
        .join("");
    }
  }

  const lineBox = document.getElementById("line-box");
  if (lineBox) {
    const running = [];
    let bal = BALANCE_START;
    BALANCE_MONTHS.forEach((m) => {
      bal += m.net;
      running.push({ label: m.label, value: bal });
    });
    lineBox.innerHTML = lineChart(running);
  }

  const strip = document.getElementById("goals-strip");
  if (strip) {
    strip.innerHTML = state.goals
      .map(
        (g) =>
          `<div class="mini-goal"><div class="mini-goal-head"><span>${g.name}</span><span>${pct(g.saved, g.target)}%</span></div>` +
          progressBar(g.saved, g.target) +
          `</div>`,
      )
      .join("");
  }

  state.goals.forEach((g) => {
    const prog = document.getElementById(`goal-progress-${g.id}`);
    if (prog) prog.innerHTML = progressBar(g.saved, g.target);
    const when = document.getElementById(`goal-months-${g.id}`);
    if (when) when.textContent = monthsToFinish(g).label;
  });

  const check = document.getElementById("sum-check");
  if (check) {
    const period = state.annual ? "a year" : "a month";
    check.textContent =
      t.left < 0
        ? `Over budget by ${money(-t.left)} ${period} — trim a want, or move a goal's date.`
        : t.left === 0
          ? "Perfect balance — every dollar has a job."
          : `${money(t.left)} ${period} is unassigned. Give it a job: more saving, or a sinking fund.`;
  }
}

function readNumber(input) {
  const n = Number(input.value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}

// One delegated listener for every number on the site. The annual switch
// shows amounts times twelve, so an edited annual figure is divided back
// to its monthly value before it is stored.
document.addEventListener("input", (event) => {
  const input = event.target.closest("input[data-field]");
  if (!input) return;
  const field = input.getAttribute("data-field");
  const id = input.getAttribute("data-id");
  if (field === "expense-name") {
    const row = state.expenses.find((r) => r.id === id);
    if (row) row.item = input.value;
    return;
  }
  const value = readNumber(input);
  const monthly = state.annual ? value / 12 : value;
  if (field === "income") {
    const row = state.income.find((r) => r.id === id);
    if (row) row.amount = monthly;
  } else if (field === "expense") {
    const row = state.expenses.find((r) => r.id === id);
    if (row) row.amount = monthly;
  } else if (field === "goal-target" || field === "goal-saved" || field === "goal-monthly") {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    if (field === "goal-target") goal.target = value;
    if (field === "goal-saved") goal.saved = value;
    if (field === "goal-monthly") goal.monthly = value;
  }
  updateDerived();
});

let lineCounter = 100;

document.addEventListener("click", (event) => {
  const periodBtn = event.target.closest("[data-period]");
  if (periodBtn) {
    state.annual = periodBtn.getAttribute("data-period") === "year";
    render();
    return;
  }
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    const category = addBtn.getAttribute("data-add");
    lineCounter += 1;
    state.expenses.push({
      id: `ex-custom-${lineCounter}`,
      category,
      item: "New line",
      amount: 0,
      kind: "want",
      due: null,
    });
    render();
    return;
  }
  const delBtn = event.target.closest("[data-del]");
  if (delBtn) {
    const id = delBtn.getAttribute("data-del");
    state.expenses = state.expenses.filter((r) => r.id !== id);
    render();
    return;
  }
  if (event.target.closest("#reset-example")) {
    state.income = INCOME.map((r) => ({ ...r }));
    state.expenses = EXPENSES.map((r) => ({ ...r }));
    state.goals = SAVINGS_GOALS.map((g) => ({ ...g }));
    state.annual = false;
    render();
  }
});

window.addEventListener("hashchange", render);
render();
