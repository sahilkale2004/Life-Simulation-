// On-field match engine, tour pitch conditions, equipment craft, technical slumps, Olympics & commentary
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const ERAS = {
  era1990: { id: "era1990", label: "1990s Classic Era", startYear: 1992, leagueMult: 0.25, testPrestige: 1.4, t20UnlockedYear: 2008 },
  era2008: { id: "era2008", label: "2008 IPL Boom", startYear: 2008, leagueMult: 0.72, testPrestige: 1.15, t20UnlockedYear: 2008 },
  era2026: { id: "era2026", label: "2026+ Global T20 Era", startYear: 2026, leagueMult: 1.0, testPrestige: 1.0, t20UnlockedYear: 2008 },
};

export const TOUR_CONDITIONS = [
  { id: "chennai_turner", venue: "Chennai (Chepauk)", pitch: "Dusty Rank Turner", batMod: -4, bowlMod: 6, spinBias: 1.35, injuryMod: 0 },
  { id: "lords_green", venue: "Lord's, London", pitch: "Seaming Green-Top", batMod: -6, bowlMod: 7, spinBias: 0.7, injuryMod: 1 },
  { id: "perth_bounce", venue: "Perth (Optus)", pitch: "Steep Bouncy Track", batMod: -3, bowlMod: 5, spinBias: 0.75, injuryMod: 2 },
  { id: "dubai_dew", venue: "Dubai International", pitch: "Dew-Heavy Night Deck", batMod: 5, bowlMod: -4, spinBias: 0.85, injuryMod: 0 },
  { id: "mumbai_belter", venue: "Wankhede, Mumbai", pitch: "True Red-Soil Belter", batMod: 7, bowlMod: -5, spinBias: 0.9, injuryMod: 0 },
];

export const BAT_SPONSORS = [
  { id: "mrf", name: "MRF Genius", annualUsd: 180000, minFame: 45, formBonus: 2 },
  { id: "ss", name: "SS Ton Reserve", annualUsd: 75000, minFame: 20, formBonus: 1 },
  { id: "sg", name: "SG Sunny Gold", annualUsd: 95000, minFame: 25, formBonus: 1 },
  { id: "kookaburra", name: "Kookaburra Kahuna", annualUsd: 140000, minFame: 35, formBonus: 2 },
  { id: "graynic", name: "Gray-Nicolls Legend", annualUsd: 130000, minFame: 30, formBonus: 2 },
];

export const WILLOW_GRADES = [
  { id: "kashmir", name: "Kashmir Willow", costUsd: 120, batBonus: 0 },
  { id: "english_a", name: "Grade-A English Willow", costUsd: 950, batBonus: 2 },
  { id: "pro_bespoke", name: "Pro Player Reserve Willow", costUsd: 3200, batBonus: 4 },
];

export const SUPERSTITIONS = [
  "Left pad strapped first",
  "Red handkerchief in pocket",
  "Tap crease 3 times before facing",
  "Lucky #18 / #45 wristband",
  "No-haircut winning streak",
];

export const COMMENTARY_NETWORKS = [
  { id: "star", name: "Star Sports Global", salaryUsd: 260000, minFame: 40 },
  { id: "sky", name: "Sky Cricket UK", salaryUsd: 310000, minFame: 55 },
  { id: "fox", name: "Fox Cricket Australia", salaryUsd: 280000, minFame: 50 },
  { id: "jio", name: "JioDigital Streaming", salaryUsd: 240000, minFame: 35 },
];

export function ensureMatchEngineFields(state) {
  if (!state.v12) state.v12 = {};
  const v = state.v12;
  if (!v.eraId) v.eraId = "era2026";
  if (!v.gear) {
    v.gear = {
      willow: "kashmir",
      weightOz: "2.9",
      batSponsor: null,
      superstition: SUPERSTITIONS[0],
    };
  }
  if (!v.technicalSlump) v.technicalSlump = null; // e.g. "Outside-Off Nicking"
  if (!v.dualRole) v.dualRole = null; // "T20 Finisher" | "Part-Time Spin" | "Backup Keeper"
  if (!Array.isArray(v.trophyCabinet)) v.trophyCabinet = [];
  if (!v.olympicMedals) v.olympicMedals = { gold: 0, silver: 0, bronze: 0 };
  if (!v.commentary) v.commentary = { network: null, salaryUsd: 0, hotTakes: 0, fired: false };
  if (!v.lastTour) v.lastTour = TOUR_CONDITIONS[0];
  return v;
}

export function pickSeasonTour(state) {
  const v = ensureMatchEngineFields(state);
  const tour = pickRandom(TOUR_CONDITIONS);
  v.lastTour = tour;
  return tour;
}

export function buildClutchMatchScenario(state) {
  const v = ensureMatchEngineFields(state);
  const tour = v.lastTour || pickRandom(TOUR_CONDITIONS);
  const isBowler = state.player.role === "fast_bowler" || state.player.role === "spinner";
  const stageName = state.career.internationalCap
    ? pickRandom(["World Cup Semi-Final", "Border-Gavaskar Test Day 5", "Champions Trophy Final", "T20 World Cup Super Over"])
    : "Franchise Qualifier";

  if (isBowler) {
    return {
      mode: "bowl",
      title: `${stageName} — Final Over`,
      venue: `${tour.venue} (${tour.pitch})`,
      targetRuns: randInt(9, 15),
      ballsLeft: 6,
      runsConceded: 0,
      wicketsTaken: 0,
      log: [`Defend ${randInt(9, 15)} runs in the final over on a ${tour.pitch}.`],
      finished: false,
      won: false,
    };
  }
  const target = randInt(12, 18);
  return {
    mode: "bat",
    title: `${stageName} — Last Over Chase`,
    venue: `${tour.venue} (${tour.pitch})`,
    targetRuns: target,
    ballsLeft: 6,
    runsScored: 0,
    wicketsLost: 0,
    log: [`Need ${target} runs off 6 balls at ${tour.venue} (${tour.pitch}).`],
    finished: false,
    won: false,
  };
}

export function playClutchDelivery(state, scenario, tactic) {
  const p = state.player;
  const s = state.player.skills;
  const v = ensureMatchEngineFields(state);
  const willowBonus = (WILLOW_GRADES.find((w) => w.id === v.gear.willow)?.batBonus || 0);
  const skill = scenario.mode === "bat" ? s.batting + willowBonus : s.bowling;
  const tourMod = scenario.mode === "bat" ? (v.lastTour?.batMod || 0) : (v.lastTour?.bowlMod || 0);
  const edge = (skill + s.temperament * 0.35 + p.form * 0.25 + tourMod) / 140;

  let line = "";
  if (scenario.mode === "bat") {
    let runs = 0;
    let out = false;
    if (tactic === "lofted") {
      const hit = Math.random() < clamp(0.44 + edge * 0.22, 0.25, 0.78);
      if (hit) {
        runs = Math.random() < 0.55 ? 6 : 4;
        line = runs === 6 ? "💥 CRACK! Towering SIX over long-on!" : "🔥 Whipped through extra cover for FOUR!";
      } else if (Math.random() < 0.32) {
        out = true;
        line = "💔 Caught at deep mid-wicket! Huge blow.";
      } else {
        runs = 1;
        line = "Sliced into the deep — just a single.";
      }
    } else if (tactic === "rotate") {
      runs = Math.random() < clamp(0.7 + edge * 0.15, 0.5, 0.92) ? (Math.random() < 0.35 ? 2 : 1) : 0;
      line = runs ? `Sharp running between the wickets for ${runs}.` : "Beaten outside off — dot ball.";
    } else {
      // defend / place
      runs = Math.random() < 0.45 ? 1 : 0;
      line = runs ? "Soft hands into the gap for a quick single." : "Solidly defended down the pitch.";
    }
    scenario.runsScored += runs;
    if (out) scenario.wicketsLost += 1;
    scenario.ballsLeft -= 1;
    scenario.log.push(`Ball ${6 - scenario.ballsLeft}: ${line}`);
    if (scenario.runsScored >= scenario.targetRuns || scenario.ballsLeft <= 0 || scenario.wicketsLost >= 2) {
      scenario.finished = true;
      scenario.won = scenario.runsScored >= scenario.targetRuns;
    }
  } else {
    let runs = 0;
    let wkt = false;
    if (tactic === "yorker") {
      if (Math.random() < clamp(0.38 + edge * 0.25, 0.25, 0.75)) {
        wkt = Math.random() < 0.45;
        runs = wkt ? 0 : 1;
        line = wkt ? "🎯 TIMBER! Toe-crushing yorker cleans him up!" : "Pinpoint yorker — dug out for 1.";
      } else {
        runs = Math.random() < 0.5 ? 4 : 6;
        line = `Full toss punished! Dispatched for ${runs}!`;
      }
    } else if (tactic === "bouncer") {
      if (Math.random() < clamp(0.48 + edge * 0.2, 0.25, 0.75)) {
        wkt = Math.random() < 0.35;
        runs = 0;
        line = wkt ? "🔥 Top-edged hook — CAUGHT at fine leg!" : "Searing bouncer! Swings and misses — DOT!";
      } else {
        runs = 4;
        line = "Hooked effortlessly over fine leg for FOUR.";
      }
    } else {
      // slower
      runs = Math.random() < clamp(0.55 + edge * 0.15, 0.35, 0.8) ? 1 : 4;
      line = runs === 1 ? "Deceptive slower ball — mistimed for 1." : "Picked the slower one — slammed for FOUR.";
    }
    scenario.runsConceded += runs;
    if (wkt) scenario.wicketsTaken += 1;
    scenario.ballsLeft -= 1;
    scenario.log.push(`Ball ${6 - scenario.ballsLeft}: ${line}`);
    if (scenario.runsConceded >= scenario.targetRuns || scenario.ballsLeft <= 0) {
      scenario.finished = true;
      scenario.won = scenario.runsConceded < scenario.targetRuns;
    }
  }

  if (scenario.finished) {
    if (scenario.won) {
      p.fame = clamp(p.fame + 4);
      p.form = clamp(p.form + 7);
      p.happiness = clamp(p.happiness + 8);
      v.trophyCabinet.unshift({
        year: state.year,
        item: `${scenario.title} — Signed Match Ball / MoTM Plaque`,
        venue: scenario.venue,
      });
      if (v.trophyCabinet.length > 40) v.trophyCabinet.pop();
    } else {
      p.form = clamp(p.form - 4);
      p.happiness = clamp(p.happiness - 5);
    }
  }
  return scenario;
}

export function runOlympicCampaign(state) {
  const v = ensureMatchEngineFields(state);
  if (state.year < 2028 || state.year % 4 !== 0 || !state.career.internationalCap || state.retired) return null;
  const ovr = (state.player.skills.batting + state.player.skills.bowling + state.player.skills.temperament) / 3;
  const roll = Math.random() + (ovr - 65) / 150;
  if (roll > 0.78) {
    v.olympicMedals.gold += 1;
    state.player.fame = clamp(state.player.fame + 10);
    v.trophyCabinet.unshift({ year: state.year, item: "🏅 Olympic Gold Medal (Cricket)", venue: "Olympic Stadium" });
    return "🏅 OLYMPIC GOLD! You led your nation to historic Olympic Gold in Cricket!";
  } else if (roll > 0.52) {
    v.olympicMedals.silver += 1;
    state.player.fame = clamp(state.player.fame + 5);
    return "🥈 OLYMPIC SILVER! Heartbreaking final loss, but an iconic podium finish.";
  } else if (roll > 0.3) {
    v.olympicMedals.bronze += 1;
    state.player.fame = clamp(state.player.fame + 3);
    return "🥉 OLYMPIC BRONZE! Won the 3rd-place playoff for an Olympic medal.";
  }
  return null;
}

export function fixTechnicalSlump(state, method) {
  const v = ensureMatchEngineFields(state);
  if (!v.technicalSlump) return { ok: false, msg: "No technical flaw active." };
  if (method === "mentor") {
    const cost = 25000;
    if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost)} for specialist mentor.` };
    state.player.cashUsd -= cost;
    v.technicalSlump = null;
    state.player.form = clamp(state.player.form + 10);
    state.player.skills.batting = clamp(state.player.skills.batting + 2);
    return { ok: true, msg: `Specialist mentor fixed your ${v.technicalSlump || "technical flaw"}! Form +10.` };
  }
  // domestic grind
  v.technicalSlump = null;
  state.player.form = clamp(state.player.form + 6);
  state.player.skills.temperament = clamp(state.player.skills.temperament + 2);
  return { ok: true, msg: "Spent off-season grinding red-ball domestic cricket — technique restored!" };
}

export function evolveDualRole(state, newRole) {
  const v = ensureMatchEngineFields(state);
  v.dualRole = newRole;
  if (newRole === "T20 Finisher") state.player.skills.batting = clamp(state.player.skills.batting + 2);
  if (newRole === "Part-Time Spin") state.player.skills.bowling = clamp(state.player.skills.bowling + 3);
  if (newRole === "Backup Keeper") state.player.skills.fielding = clamp(state.player.skills.fielding + 4);
  return `Reinvented your game as a ${newRole}!`;
}
