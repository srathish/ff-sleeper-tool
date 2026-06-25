/* Sleeper Lab — draft engine + UI.
 * The Sleeper Score blends value-over-ADP, opportunity, upside and a risk penalty.
 * Weights are user-tunable; everything recomputes live. Drafted players persist
 * in localStorage so a refresh mid-draft never loses your board. */

const STORE_KEY = "sleeperlab.drafted.v1";
const WEIGHTS_KEY = "sleeperlab.weights.v1";

const DEFAULT_WEIGHTS = { value: 40, opp: 25, up: 20, risk: 15 };

let state = {
  search: "",
  pos: "ALL",
  sort: "score",
  hideDrafted: false,
  drafted: loadDrafted(),
  weights: loadWeights(),
};

/* ---------- persistence ---------- */
function loadDrafted() {
  try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY)) || []); }
  catch { return new Set(); }
}
function saveDrafted() {
  localStorage.setItem(STORE_KEY, JSON.stringify([...state.drafted]));
}
function loadWeights() {
  try { return { ...DEFAULT_WEIGHTS, ...(JSON.parse(localStorage.getItem(WEIGHTS_KEY)) || {}) }; }
  catch { return { ...DEFAULT_WEIGHTS }; }
}
function saveWeights() {
  localStorage.setItem(WEIGHTS_KEY, JSON.stringify(state.weights));
}

/* ---------- the model ----------
 * A sleeper = a genuinely good player going LATER than their quality warrants.
 * So we measure value as the gap between intrinsic quality and what the player's
 * ADP "pays for", not raw lateness (which would just rank the cheapest junk first).
 *
 *   quality      = fixed blend of the four talent/role signals (0-100)
 *   expected(ADP)= the quality the market is paying for at that ADP (early=high)
 *   valueGap     = quality - expected   (positive = underpriced = sleeper fuel)
 *
 * The value term feeds in as (50 + valueGap), so being underpriced lifts the score
 * and being a reach drags it down. Opportunity and upside contribute directly. */
function intrinsicQuality(p) {
  return 0.30 * p.opportunity + 0.30 * p.upside + 0.20 * p.talent + 0.20 * p.situation;
}

// What the market pays for at a given ADP. Early picks imply ~95, late picks ~45.
function expectedFromAdp(adp) {
  return Math.max(40, Math.min(95, 95 - (adp - 20) * 0.30));
}

// Exposed for the "Value" bar: 0-100 view of how underpriced a player is.
function valueFromAdp(p) {
  const gap = intrinsicQuality(p) - expectedFromAdp(p.adp);
  return Math.max(0, Math.min(100, Math.round(50 + gap * 1.6)));
}

function computeSleeperScore(p, w) {
  const gap = intrinsicQuality(p) - expectedFromAdp(p.adp);
  const valueTerm = Math.max(0, Math.min(100, 50 + gap * 1.6));

  const positives = w.value * valueTerm + w.opp * p.opportunity + w.up * p.upside;
  const totalPos = w.value + w.opp + w.up;
  let base = totalPos ? positives / totalPos : 0;

  // Risk penalty scaled by its weight (0 weight => no penalty).
  const penalty = (w.risk / 100) * (p.risk * 0.45);

  return Math.max(0, Math.round(base - penalty));
}

function tierFor(score) {
  if (score >= 78) return { cls: "tier-elite", label: "Elite sleeper" };
  if (score >= 70) return { cls: "tier-strong", label: "Strong value" };
  if (score >= 62) return { cls: "tier-watch", label: "Watch" };
  return { cls: "tier-deep", label: "Deep flier" };
}

/* ---------- rendering ---------- */
const board = document.getElementById("board");
const emptyMsg = document.getElementById("empty");

function visiblePlayers() {
  const w = state.weights;
  let list = PLAYERS.map(p => ({ ...p, score: computeSleeperScore(p, w) }));

  if (state.pos !== "ALL") list = list.filter(p => p.pos === state.pos);
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q));
  }
  if (state.hideDrafted) list = list.filter(p => !state.drafted.has(p.name));

  const key = state.sort;
  list.sort((a, b) => {
    if (key === "adp") return a.adp - b.adp;
    if (key === "upside") return b.upside - a.upside;
    if (key === "opportunity") return b.opportunity - a.opportunity;
    return b.score - a.score;
  });
  return list;
}

function bar(label, val, isRisk = false) {
  return `<div class="bar-row">
    <span class="bar-label">${label}</span>
    <span class="bar-track"><span class="bar-fill ${isRisk ? "risk" : ""}" style="width:${val}%"></span></span>
    <span class="bar-num">${val}</span>
  </div>`;
}

function cardHtml(p) {
  const drafted = state.drafted.has(p.name);
  const tier = tierFor(p.score);
  const scoreColor = p.score >= 78 ? "var(--gold)" : p.score >= 70 ? "var(--accent)" : p.score >= 62 ? "var(--accent-2)" : "var(--muted)";
  return `<article class="card ${drafted ? "drafted" : ""}">
    <span class="tier ${tier.cls}">${tier.label}</span>
    <div class="card-top">
      <div class="player-id">
        <span class="pos-badge pos-${p.pos}">${p.pos}</span>
        <div>
          <p class="pname">${p.name}</p>
          <p class="pmeta">${p.team} · ADP ${p.adp} · Bye ${p.bye}</p>
        </div>
      </div>
      <div class="score-ring">
        <span class="score-val" style="color:${scoreColor}">${p.score}</span>
        <span class="score-cap">sleeper</span>
      </div>
    </div>
    <p class="note">${p.note}</p>
    <div class="bars">
      ${bar("Value", valueFromAdp(p))}
      ${bar("Opportunity", p.opportunity)}
      ${bar("Upside", p.upside)}
      ${bar("Risk", p.risk, true)}
    </div>
    <div class="card-actions">
      <button class="btn ${drafted ? "undo" : "draft"}" data-name="${p.name.replace(/"/g, "&quot;")}">
        ${drafted ? "Undo pick" : "Mark drafted"}
      </button>
    </div>
  </article>`;
}

function render() {
  const list = visiblePlayers();
  board.innerHTML = list.map(cardHtml).join("");
  emptyMsg.hidden = list.length > 0;

  // header stats
  document.getElementById("statCount").textContent = PLAYERS.length;
  document.getElementById("statDrafted").textContent = state.drafted.size;
  const top = PLAYERS.map(p => ({ ...p, score: computeSleeperScore(p, state.weights) }))
    .filter(p => !state.drafted.has(p.name))
    .sort((a, b) => b.score - a.score)[0];
  document.getElementById("statTop").textContent = top ? top.name.split(" ").slice(-1)[0] : "—";

  // wire draft buttons
  board.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", () => toggleDraft(btn.dataset.name));
  });
}

function toggleDraft(name) {
  if (state.drafted.has(name)) state.drafted.delete(name);
  else state.drafted.add(name);
  saveDrafted();
  render();
}

/* ---------- controls ---------- */
document.getElementById("search").addEventListener("input", e => {
  state.search = e.target.value.trim();
  render();
});

document.getElementById("posFilters").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  state.pos = chip.dataset.pos;
  render();
});

document.getElementById("hideDrafted").addEventListener("change", e => {
  state.hideDrafted = e.target.checked;
  render();
});

document.getElementById("sortBy").addEventListener("change", e => {
  state.sort = e.target.value;
  render();
});

/* sliders */
const sliderMap = [
  ["wValue", "wValueV", "value"],
  ["wOpp", "wOppV", "opp"],
  ["wUp", "wUpV", "up"],
  ["wRisk", "wRiskV", "risk"],
];
function syncSliders() {
  sliderMap.forEach(([id, vid, key]) => {
    document.getElementById(id).value = state.weights[key];
    document.getElementById(vid).textContent = state.weights[key];
  });
}
sliderMap.forEach(([id, vid, key]) => {
  document.getElementById(id).addEventListener("input", e => {
    state.weights[key] = +e.target.value;
    document.getElementById(vid).textContent = e.target.value;
    saveWeights();
    render();
  });
});
document.getElementById("resetWeights").addEventListener("click", () => {
  state.weights = { ...DEFAULT_WEIGHTS };
  saveWeights();
  syncSliders();
  render();
});

/* ---------- boot ---------- */
syncSliders();
render();
