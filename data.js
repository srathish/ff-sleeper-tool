// Fantasy Football Sleeper Pool — 2025 season draft candidates
// Each player carries the raw signals the Sleeper Score is built from (0-100 scales
// unless noted). Edit these freely — the score recomputes live in the browser.
//
//   adp        : average draft position (overall). Higher = cheaper = more sleeper upside.
//   opportunity: projected volume / role security (snaps, targets, touches trend)
//   talent     : efficiency + underlying skill independent of situation
//   situation  : offense quality, vacated targets, scheme fit, QB play
//   upside     : ceiling / league-winner potential if things break right
//   risk       : injury + age + committee/competition risk (HIGHER = worse)
//
// Sleeper Score rewards cheap players (high ADP) with strong opportunity/upside and
// penalizes risk. See app.js -> computeSleeperScore().

const PLAYERS = [
  { name: "Jordan Addison",      team: "MIN", pos: "WR", bye: 6,  adp: 78,  opportunity: 80, talent: 82, situation: 78, upside: 84, risk: 38, note: "Year-3 leap candidate; clear WR2 role with vacated targets." },
  { name: "Jaylen Warren",       team: "PIT", pos: "RB", bye: 5,  adp: 88,  opportunity: 72, talent: 80, situation: 70, upside: 78, risk: 42, note: "Pass-game back trending toward a heavier early-down share." },
  { name: "Jauan Jennings",      team: "SF",  pos: "WR", bye: 14, adp: 110, opportunity: 74, talent: 76, situation: 80, upside: 82, risk: 40, note: "Sticky role in a high-volume offense when teammates miss time." },
  { name: "Tyjae Spears",        team: "TEN", pos: "RB", bye: 10, adp: 102, opportunity: 68, talent: 81, situation: 64, upside: 80, risk: 55, note: "Explosive change-of-pace; one injury from a featured role." },
  { name: "Rome Odunze",        team: "CHI", pos: "WR", bye: 5,  adp: 70,  opportunity: 78, talent: 85, situation: 76, upside: 88, risk: 36, note: "Top draft pedigree; improved QB + scheme = breakout window." },
  { name: "Jonathon Brooks",     team: "CAR", pos: "RB", bye: 14, adp: 120, opportunity: 70, talent: 79, situation: 60, upside: 83, risk: 60, note: "Talented back returning from injury; cheap lottery ticket." },
  { name: "Jordan Mason",        team: "MIN", pos: "RB", bye: 6,  adp: 130, opportunity: 60, talent: 80, situation: 72, upside: 79, risk: 50, note: "Elite efficiency in limited work; handcuff with standalone value." },
  { name: "Keon Coleman",        team: "BUF", pos: "WR", bye: 7,  adp: 115, opportunity: 70, talent: 78, situation: 82, upside: 84, risk: 44, note: "Red-zone size in a top offense; cheap TD upside." },
  { name: "Quentin Johnston",    team: "LAC", pos: "WR", bye: 12, adp: 140, opportunity: 66, talent: 72, situation: 70, upside: 78, risk: 52, note: "Second-half surge; downfield role in a vertical scheme." },
  { name: "Cade Otton",          team: "TB",  pos: "TE", bye: 9,  adp: 135, opportunity: 72, talent: 70, situation: 74, upside: 74, risk: 40, note: "Quietly heavy target share at a thin position." },
  { name: "Dalton Kincaid",      team: "BUF", pos: "TE", bye: 7,  adp: 95,  opportunity: 76, talent: 82, situation: 82, upside: 85, risk: 42, note: "Bounce-back TE1 upside if target share consolidates." },
  { name: "Isaiah Likely",       team: "BAL", pos: "TE", bye: 7,  adp: 145, opportunity: 64, talent: 80, situation: 80, upside: 82, risk: 46, note: "Big-play TE behind a star; weekly spike potential." },
  { name: "Ricky Pearsall",      team: "SF",  pos: "WR", bye: 14, adp: 125, opportunity: 70, talent: 78, situation: 80, upside: 83, risk: 48, note: "Ascending role late last year in a premium offense." },
  { name: "Tank Bigsby",         team: "JAX", pos: "RB", bye: 8,  adp: 118, opportunity: 66, talent: 76, situation: 66, upside: 79, risk: 50, note: "Earned trust as a runner; goal-line equity." },
  { name: "Jayden Reed",         team: "GB",  pos: "WR", bye: 5,  adp: 72,  opportunity: 78, talent: 83, situation: 78, upside: 85, risk: 40, note: "Big-play target with rushing usage; cheap WR2 ceiling." },
  { name: "Brian Thomas Jr.",    team: "JAX", pos: "WR", bye: 8,  adp: 55,  opportunity: 84, talent: 88, situation: 74, upside: 92, risk: 34, note: "Smash rookie season; entrenched alpha role going forward." },
  { name: "Trey Benson",         team: "ARI", pos: "RB", bye: 8,  adp: 108, opportunity: 64, talent: 82, situation: 74, upside: 84, risk: 48, note: "League-winning handcuff with standalone flex value." },
  { name: "Bucky Irving",        team: "TB",  pos: "RB", bye: 9,  adp: 48,  opportunity: 82, talent: 86, situation: 78, upside: 88, risk: 36, note: "Efficient dual-threat who seized the backfield; rising ADP." },
  { name: "Jameson Williams",    team: "DET", pos: "WR", bye: 8,  adp: 60,  opportunity: 76, talent: 88, situation: 86, upside: 91, risk: 46, note: "Field-stretcher in an elite offense; explosive ceiling." },
  { name: "Wan'Dale Robinson",   team: "NYG", pos: "WR", bye: 14, adp: 132, opportunity: 78, talent: 72, situation: 62, upside: 74, risk: 38, note: "PPR volume machine; safe floor at a cheap cost." },
  { name: "Tyler Allgeier",      team: "ATL", pos: "RB", bye: 5,  adp: 150, opportunity: 56, talent: 76, situation: 70, upside: 76, risk: 48, note: "Top-tier handcuff to a workhorse; immediate RB1 if needed." },
  { name: "Khalil Shakir",       team: "BUF", pos: "WR", bye: 7,  adp: 85,  opportunity: 80, talent: 80, situation: 82, upside: 80, risk: 34, note: "Quarterback's favorite target; rock-steady PPR floor." },
  { name: "Jalen McMillan",      team: "TB",  pos: "WR", bye: 9,  adp: 155, opportunity: 62, talent: 76, situation: 78, upside: 80, risk: 50, note: "Late-season TD binge hints at a real role." },
  { name: "Tucker Kraft",        team: "GB",  pos: "TE", bye: 5,  adp: 128, opportunity: 70, talent: 82, situation: 78, upside: 83, risk: 40, note: "YAC monster trending into the TE1 conversation." },
  { name: "Roman Wilson",        team: "PIT", pos: "WR", bye: 5,  adp: 165, opportunity: 58, talent: 78, situation: 70, upside: 80, risk: 54, note: "Healthy second-year leap as a slot option; deep sleeper." },
  { name: "Audric Estime",       team: "DEN", pos: "RB", bye: 12, adp: 160, opportunity: 54, talent: 78, situation: 72, upside: 78, risk: 52, note: "Powerful runner who could win the goal-line job." },
  { name: "Adonai Mitchell",     team: "IND", pos: "WR", bye: 11, adp: 158, opportunity: 60, talent: 80, situation: 66, upside: 84, risk: 56, note: "Tools-y boom/bust flier; one camp away from relevance." },
  { name: "Dontayvion Wicks",    team: "GB",  pos: "WR", bye: 5,  adp: 175, opportunity: 56, talent: 74, situation: 78, upside: 76, risk: 50, note: "Spike-week WR in a crowded but explosive room." },
  { name: "Will Shipley",        team: "PHI", pos: "RB", bye: 9,  adp: 170, opportunity: 50, talent: 78, situation: 80, upside: 82, risk: 50, note: "Handcuff to a workhorse on an elite offense — pure upside." },
  { name: "Michael Penix Jr.",   team: "ATL", pos: "QB", bye: 5,  adp: 145, opportunity: 72, talent: 80, situation: 80, upside: 84, risk: 48, note: "Strong-armed starter with weapons; cheap upside QB2." },
  { name: "Drake Maye",          team: "NE",  pos: "QB", bye: 14, adp: 120, opportunity: 76, talent: 82, situation: 64, upside: 86, risk: 46, note: "Rushing floor + improving cast; konami-code QB ceiling." },
  { name: "Bo Nix",              team: "DEN", pos: "QB", bye: 12, adp: 95,  opportunity: 80, talent: 80, situation: 76, upside: 85, risk: 38, note: "Late-season QB1 run; legs add a safe weekly floor." },
  { name: "Cam Ward",            team: "TEN", pos: "QB", bye: 10, adp: 175, opportunity: 70, talent: 80, situation: 60, upside: 84, risk: 55, note: "Gunslinger rookie with rushing juice; deep dynasty stash." },
  { name: "Marvin Mims Jr.",     team: "DEN", pos: "WR", bye: 12, adp: 138, opportunity: 64, talent: 80, situation: 76, upside: 82, risk: 44, note: "Explosive returner carving a bigger offensive role." },
  { name: "Ray Davis",           team: "BUF", pos: "RB", bye: 7,  adp: 152, opportunity: 56, talent: 78, situation: 80, upside: 80, risk: 46, note: "Shined when given snaps; premium-offense handcuff." },
  { name: "Brenton Strange",     team: "JAX", pos: "TE", bye: 8,  adp: 168, opportunity: 64, talent: 76, situation: 70, upside: 78, risk: 46, note: "Athletic ascending TE with a path to volume." },
];
