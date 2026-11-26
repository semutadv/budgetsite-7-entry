// SakuRumah store: the visitor's own budget lives in localStorage under one
// key, so a reload keeps their numbers. Everything degrades gracefully when
// storage is unavailable (private mode, hosted sandbox): the site keeps
// working in memory for the session.

const STORE_KEY = 'sakurumah-v1';

function defaultState() {
  return {
    income: HOUSEHOLD.income,
    plans: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.plan])),
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return defaultState();
    const base = defaultState();
    return {
      income: typeof parsed.income === 'number' && parsed.income > 0 ? parsed.income : base.income,
      plans: { ...base.plans, ...(parsed.plans || {}) },
      transactions: parsed.transactions,
      goals: parsed.goals,
    };
  } catch {
    return defaultState();
  }
}

function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function resetState() {
  try {
    window.localStorage.removeItem(STORE_KEY);
  } catch {
    // storage unavailable: nothing to clear
  }
  return defaultState();
}

let state = loadState();

function totals() {
  let income = 0;
  let spent = 0;
  const byGroup = { needs: 0, wants: 0, savings: 0 };
  const byCat = {};
  for (const t of state.transactions) {
    if (t.cat === 'income') {
      income += t.amount;
      continue;
    }
    const amt = Math.abs(t.amount);
    spent += amt;
    byCat[t.cat] = (byCat[t.cat] || 0) + amt;
    const cat = categoryById(t.cat);
    if (cat) byGroup[cat.group] += amt;
  }
  return { income, spent, left: income - spent, byGroup, byCat };
}

function plannedTotal() {
  return Object.values(state.plans).reduce((a, b) => a + b, 0);
}

function plannedByGroup() {
  const out = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) out[c.group] += state.plans[c.id] || 0;
  return out;
}

function addTransaction(tx) {
  const id = 't' + Date.now().toString(36);
  state.transactions.push({ ...tx, id });
  saveState(state);
  return id;
}

function removeTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

function setPlan(catId, amount) {
  state.plans[catId] = Math.max(0, Math.round(amount) || 0);
  saveState(state);
}

function setIncome(amount) {
  state.income = Math.max(0, Math.round(amount) || 0);
  saveState(state);
}

function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount) || 0));
  saveState(state);
}

function addGoal(name, target) {
  const id = 'g' + Date.now().toString(36);
  state.goals.push({ id, name, target: Math.max(1, Math.round(target) || 1), saved: 0, note: 'Tujuan baru' });
  saveState(state);
  return id;
}
