// Hearth Ledger — views. One renderer per page, each returning HTML.
// They read from the shared state (income, expenses, goals) and from
// data.js for the fixed reference figures. Nothing here fetches anything.

import { CATEGORIES, HOUSEHOLD, BILLS, GUIDE, BALANCE_MONTHS, BALANCE_START } from "./data.js";
import { money, pct, donutChart, lineChart, barRows, progressBar } from "./charts.js";

// ---- shared sums, used by every page -------------------------------------

export function totals(state) {
  const income = state.income.reduce((s, r) => s + r.amount, 0);
  const spent = state.expenses.reduce((s, r) => s + r.amount, 0);
  const saved = state.goals.reduce((s, g) => s + g.monthly, 0);
  const left = income - spent - saved;
  const needs = state.expenses.filter((r) => r.kind === "need").reduce((s, r) => s + r.amount, 0);
  const wants = spent - needs;
  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    total: state.expenses.filter((r) => r.category === c.id).reduce((s, r) => s + r.amount, 0),
    count: state.expenses.filter((r) => r.category === c.id).length,
  }));
  return { income, spent, saved, left, needs, wants, byCategory };
}

export function monthsToFinish(goal) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return { months: 0, label: "Done — goal reached" };
  if (goal.monthly <= 0) return { months: Infinity, label: "Add a monthly amount to see a finish date" };
  const months = Math.ceil(remaining / goal.monthly);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const start = new Date(2026, 10, 1); // November 2026
  const finish = new Date(start.getFullYear(), start.getMonth() + months, 1);
  return { months, label: `${months} month${months === 1 ? "" : "s"} — done ${names[finish.getMonth()]} ${finish.getFullYear()}` };
}

function scale(amount, annual) {
  return annual ? amount * 12 : amount;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

// ---- Dashboard ------------------------------------------------------------

export function renderDashboard(state) {
  const t = totals(state);
  const segments = t.byCategory.filter((c) => c.total > 0).map((c) => ({ label: c.name, value: c.total, color: c.color }));
  const running = [];
  let bal = BALANCE_START;
  BALANCE_MONTHS.forEach((m) => {
    bal += m.net;
    running.push({ label: m.label, value: bal });
  });
  const legend = t.byCategory
    .filter((c) => c.total > 0)
    .map(
      (c) =>
        `<li><span class="dot" style="background:${c.color}"></span><span class="leg-name">${c.name}</span>` +
        `<span class="leg-amt">${money(scale(c.total, state.annual))} · ${pct(c.total, t.spent)}%</span></li>`,
    )
    .join("");
  const bills = BILLS.map(
    (b) =>
      `<li class="bill ${b.status}"><span class="bill-day">${b.day}</span>` +
      `<span class="bill-name">${b.name}</span><span class="bill-amt">${money(scale(b.amount, state.annual))}</span>` +
      `<span class="bill-status">${b.status}</span></li>`,
  ).join("");
  const goals = state.goals
    .map(
      (g) =>
        `<div class="mini-goal"><div class="mini-goal-head"><span>${g.name}</span><span>${pct(g.saved, g.target)}%</span></div>` +
        progressBar(g.saved, g.target) + `</div>`,
    )
    .join("");
  const topCats = [...t.byCategory].sort((a, b) => b.total - a.total).slice(0, 5);

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.month} · ${esc(HOUSEHOLD.members)}</p>
      <h1>November, on one page.</h1>
      <p class="lede">Take-home pay, every planned expense, and the savings already
      spoken for — for ${esc(HOUSEHOLD.name)}. ${esc(HOUSEHOLD.note)}</p>
    </div>
    <div class="hero-card">
      <span class="hero-label">Left to give a job</span>
      <strong class="hero-left" data-bind="left">${money(t.left)}</strong>
      <span class="hero-sub">of <span data-bind="income">${money(t.income)}</span> take-home pay</span>
      <a class="btn" href="#/planner">Open the planner →</a>
    </div>
  </section>

  <section class="kpis">
    <div class="kpi"><span>Take-home pay</span><strong data-bind="income">${money(scale(t.income, state.annual))}</strong><em>2 salaries, after tax</em></div>
    <div class="kpi"><span>Planned spending</span><strong data-bind="spent">${money(scale(t.spent, state.annual))}</strong><em>${t.byCategory.filter((c) => c.total > 0).length} categories · ${state.expenses.length} lines</em></div>
    <div class="kpi"><span>Planned saving</span><strong data-bind="saved">${money(scale(t.saved, state.annual))}</strong><em>${state.goals.length} goals funded</em></div>
    <div class="kpi ${t.left < 0 ? "bad" : "good"}"><span>Left to give a job</span><strong data-bind="left">${money(scale(t.left, state.annual))}</strong><em>${t.left < 0 ? "Over budget — trim a want" : t.left === 0 ? "Every dollar has a job" : "Still needs a job"}</em></div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Where November goes</h2>
      <p class="card-sub">Spending by category, as a share of the month's outgoings.</p>
      <div class="donut-wrap"><div id="donut-box">${donutChart(segments)}</div>
      <ul class="legend" id="donut-legend">${legend}</ul></div>
    </div>
    <div class="card">
      <h2>Balance over twelve months</h2>
      <p class="card-sub">Running household balance, Dec 2025 – Nov 2026. Two tight months
      (Feb, Aug) show as dips; the line still climbs $1,393 across the year.</p>
      <div id="line-box">${lineChart(running)}</div>
      <p class="fine">Balance = what's left after income, spending and planned saving,
      carried forward from a $2,400 start. Edit any figure in the Planner and this line moves.</p>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Biggest slices</h2>
      <p class="card-sub">The five categories that take the most, against the month's spending.</p>
      ${barRows(topCats.map((c) => ({ label: c.name, value: c.total, color: c.color, note: pct(c.total, t.spent) + "%" })))}
      <p class="fine">Housing takes ${pct(t.byCategory.find((c) => c.id === "housing").total, t.spent)}% of spending — under the
      common 30%-of-income rent yardstick at ${pct(t.byCategory.find((c) => c.id === "housing").total, t.income)}% of take-home pay.</p>
    </div>
    <div class="card">
      <h2>Bills landing this month</h2>
      <p class="card-sub">In day order. Five are already paid; three fall due this week.</p>
      <ul class="bills">${bills}</ul>
    </div>
  </section>

  <section class="card goals-strip">
    <div class="strip-head"><h2>Savings goals</h2><a href="#/goals">All goals →</a></div>
    <div class="mini-goals" id="goals-strip">${goals}</div>
  </section>`;
}

// ---- Planner ---------------------------------------------------------------

export function renderPlanner(state) {
  const t = totals(state);
  const s = state.annual ? 12 : 1;
  const period = state.annual ? "a year" : "a month";
  const incomeRows = state.income
    .map(
      (r) => `<tr><td>${r.source}</td><td class="amt"><span class="cur">$</span>` +
        `<input type="number" min="0" step="1" value="${r.amount * s}" data-field="income" data-id="${r.id}" aria-label="${esc(r.source)}"></td></tr>`,
    )
    .join("");
  const expenseGroups = CATEGORIES.map((c) => {
    const rows = state.expenses
      .filter((r) => r.category === c.id)
      .map((r) => {
        const nameCell = r.id.startsWith("ex-custom-")
          ? `<input type="text" class="name-input" value="${esc(r.item)}" data-field="expense-name" data-id="${r.id}" aria-label="Name of this expense line">`
          : `${r.item}<span class="kind ${r.kind}">${r.kind}</span>`;
        return `<tr><td>${nameCell}</td><td class="amt"><span class="cur">$</span>` +
          `<input type="number" min="0" step="1" value="${r.amount * s}" data-field="expense" data-id="${r.id}" aria-label="${esc(r.item)}"></td>` +
          `<td class="row-del"><button type="button" data-del="${r.id}" title="Remove this line">×</button></td></tr>`;
      })
      .join("");
    const cat = t.byCategory.find((x) => x.id === c.id);
    return `<tbody class="cat-group" data-cat="${c.id}">
      <tr class="cat-head"><th colspan="2"><span class="dot" style="background:${c.color}"></span>${c.name}</th>
      <th class="amt" data-cat-total="${c.id}">${money(scale(cat.total, state.annual))}</th></tr>
      ${rows}
      <tr class="add-row"><td colspan="3"><button type="button" data-add="${c.id}">+ Add a line to ${c.name}</button></td></tr>
    </tbody>`;
  }).join("");
  const goalLines = state.goals
    .map((g) => `<li><span>${g.name}</span><span>${money(scale(g.monthly, state.annual))} / ${period === "a month" ? "month" : "year"}</span></li>`)
    .join("");

  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Planner · ${HOUSEHOLD.month}</p>
      <h1>The budget calculator</h1>
      <p class="lede">Change any number — income, a bill, a goal — and every total,
      chart and finish date on the site updates at once. Amounts are shown per
      <strong>${period}</strong>.</p>
    </div>
    <div class="toggle" role="group" aria-label="Show amounts per month or per year">
      <button type="button" data-period="month" class="${state.annual ? "" : "on"}">Monthly</button>
      <button type="button" data-period="year" class="${state.annual ? "on" : ""}">Annual</button>
    </div>
  </section>

  <section class="planner-grid">
    <div class="planner-tables">
      <div class="card">
        <h2>Money coming in</h2>
        <table class="money-table"><tbody>${incomeRows}</tbody>
        <tfoot><tr><th>Total take-home</th><th class="amt" data-bind="income">${money(scale(t.income, state.annual))}</th></tr></tfoot></table>
      </div>
      <div class="card">
        <h2>Money going out</h2>
        <p class="card-sub">Each line is tagged <span class="kind need">need</span> or
        <span class="kind want">want</span> — the Guide scores the split against the 50 / 30 / 20 rule.</p>
        <table class="money-table">${expenseGroups}</table>
        <p class="fine">New lines start at $0 and count in every total the moment you type.
        Remove a line with the × on its row.</p>
      </div>
    </div>

    <aside class="card summary" id="planner-summary">
      <h2>Does it add up?</h2>
      <dl class="sum-list">
        <div><dt>Take-home pay</dt><dd data-bind="income">${money(scale(t.income, state.annual))}</dd></div>
        <div><dt>Planned spending</dt><dd data-bind="spent">− ${money(scale(t.spent, state.annual))}</dd></div>
        <div><dt>Planned saving</dt><dd data-bind="saved">− ${money(scale(t.saved, state.annual))}</dd></div>
        <div class="sum-total"><dt>Left to give a job</dt><dd data-bind="left">${money(scale(t.left, state.annual))}</dd></div>
      </dl>
      <p class="sum-check" id="sum-check">${t.left < 0
        ? `Over budget by ${money(-t.left)} ${period} — trim a want, or move a goal's date.`
        : t.left === 0
          ? "Perfect balance — every dollar has a job."
          : `${money(t.left)} ${period} is unassigned. Give it a job: more saving, or a sinking fund.`}</p>
      <h3>Needs vs wants</h3>
      <div class="split-bar"><div class="split-needs" style="width:${pct(t.needs, t.income)}%"></div><div class="split-wants" style="width:${pct(t.wants, t.income)}%"></div></div>
      <p class="fine"><span class="dot" style="background:#1f4d3a"></span> Needs ${money(t.needs)} (${pct(t.needs, t.income)}%) &nbsp;
      <span class="dot" style="background:#c65a2e"></span> Wants ${money(t.wants)} (${pct(t.wants, t.income)}%)</p>
      <h3>Saving this month</h3>
      <ul class="goal-lines">${goalLines}</ul>
      <div class="summary-actions">
        <a class="btn" href="#/goals">Adjust the goals →</a>
        <button type="button" class="btn ghost" id="reset-example">Reset the example</button>
      </div>
    </aside>
  </section>`;
}

// ---- Categories ------------------------------------------------------------

export function renderCategories(state) {
  const t = totals(state);
  const rows = [...t.byCategory].sort((a, b) => b.total - a.total);
  const cards = rows
    .map((c) => {
      const items = state.expenses.filter((r) => r.category === c.id);
      const top = [...items].sort((a, b) => b.amount - a.amount)[0];
      return `<article class="card cat-card">
        <h2><span class="dot" style="background:${c.color}"></span>${c.name}</h2>
        <p class="cat-total">${money(scale(c.total, state.annual))} <span>${state.annual ? "a year" : "a month"} · ${pct(c.total, t.spent)}% of spending</span></p>
        <p class="cat-blurb">${c.blurb}</p>
        <p class="fine">${items.length} line${items.length === 1 ? "" : "s"}${top ? ` · biggest: ${top.item} ${money(top.amount)}` : ""}</p>
        ${barRows([{ label: c.name, value: c.total, color: c.color }], t.spent)}
      </article>`;
    })
    .join("");
  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Categories · ${HOUSEHOLD.month}</p>
      <h1>Eight buckets, one month</h1>
      <p class="lede">Every dollar of the ${money(t.spent)} going out this month sits in one
      of eight buckets. Housing leads, as it does for most households — the Guide
      shows how this split compares with the national average.</p>
    </div>
  </section>
  <section class="cat-grid">${cards}</section>`;
}

// ---- Goals -----------------------------------------------------------------

export function renderGoals(state) {
  const t = totals(state);
  const cards = state.goals
    .map((g) => {
      const fin = monthsToFinish(g);
      return `<article class="card goal-card">
        <h2>${g.name}</h2>
        <p class="goal-figures"><strong>${money(g.saved)}</strong> saved of <strong>${money(g.target)}</strong></p>
        <div id="goal-progress-${g.id}">${progressBar(g.saved, g.target)}</div>
        <p class="goal-when" id="goal-months-${g.id}">${fin.label}</p>
        <p class="fine">${g.note}</p>
        <div class="goal-edit">
          <label>Target $<input type="number" min="0" step="50" value="${g.target}" data-field="goal-target" data-id="${g.id}"></label>
          <label>Saved $<input type="number" min="0" step="50" value="${g.saved}" data-field="goal-saved" data-id="${g.id}"></label>
          <label>Monthly $<input type="number" min="0" step="10" value="${g.monthly}" data-field="goal-monthly" data-id="${g.id}"></label>
        </div>
      </article>`;
    })
    .join("");
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Goals · ${HOUSEHOLD.month}</p>
      <h1>Three goals, funded every month</h1>
      <p class="lede">Together the goals hold <strong>${money(totalSaved)}</strong> of
      <strong>${money(totalTarget)}</strong>, and <strong>${money(t.saved)}</strong> a month
      flows into them. Change a target, what's saved, or the monthly amount and the
      finish date moves with it.</p>
    </div>
  </section>
  <section class="goal-grid">${cards}</section>
  <section class="card">
    <h2>How the finish date is worked out</h2>
    <p>Months to go = (target − saved so far) ÷ monthly amount, rounded up to a
    whole month. A goal already reached shows as done; a goal with no monthly
    amount has no finish date until you fund it. The emergency fund is the one
    to finish first — it is the only goal that protects the other two.</p>
  </section>`;
}

// ---- Guide -----------------------------------------------------------------

export function renderGuide(state) {
  const t = totals(state);
  const rule = GUIDE.rule503020;
  const ours = [
    { label: "Needs", ours: pct(t.needs, t.income), target: rule.needs, color: "#1f4d3a" },
    { label: "Wants", ours: pct(t.wants, t.income), target: rule.wants, color: "#c65a2e" },
    { label: "Saving", ours: pct(t.saved + Math.max(t.left, 0), t.income), target: rule.savings, color: "#2f6f8f" },
  ];
  const split = ours
    .map(
      (r) => `<div class="rule-row"><span class="rule-name">${r.label}</span>
        <div class="rule-bars"><div class="rule-bar ours" style="width:${Math.min(100, r.ours)}%;background:${r.color}"></div>
        <div class="rule-bar target" style="width:${r.target}%"></div></div>
        <span class="rule-nums">This household ${r.ours}% · rule ${r.target}%</span></div>`,
    )
    .join("");
  const bls = GUIDE.blsShares
    .map((b) => `<tr><td>${b.name}</td><td class="amt">${b.share}%</td></tr>`)
    .join("");
  const tips = GUIDE.tips
    .map((tip) => `<article class="card tip"><h3>${tip.title}</h3><p>${tip.body}</p></article>`)
    .join("");
  return `
  <section class="page-head">
    <div>
      <p class="eyebrow">Guide</p>
      <h1>Budgeting that actually works</h1>
      <p class="lede">No jargon, no guilt. The rules that hold up, how this household
      measures against them, and what the average household spends — so you can
      tell a real problem from a normal month.</p>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>The 50 / 30 / 20 rule</h2>
      <p class="card-sub">Split take-home pay into needs (50%), wants (30%) and saving (20%).
      The solid bar is this household; the outline bar is the rule.</p>
      ${split}
      <p class="fine">This household's needs run ${pct(t.needs, t.income)}% — high, but honest:
      childcare alone is ${money(480)} a month. The rule is a compass, not a pass/fail test:
      if needs run high, the fix is usually a smaller want, not a smaller rent.</p>
      <p class="fine">${rule.source}</p>
    </div>
    <div class="card">
      <h2>Where the average household's money goes</h2>
      <p class="card-sub">Shares of annual spending, rounded — a yardstick for your own split.</p>
      <table class="money-table"><tbody>${bls}</tbody></table>
      <p class="fine">${GUIDE.blsSource}</p>
    </div>
  </section>

  <section>
    <h2 class="section-title">Six habits that keep a budget alive</h2>
    <div class="tip-grid">${tips}</div>
  </section>`;
}
