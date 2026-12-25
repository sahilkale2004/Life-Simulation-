// On-field match engine, season simulator, auction engine, key-over moments, tour pitch conditions, equipment craft, technical slumps, Olympics & commentary
import {
  COUNTRIES,
  clamp,
  formatMoney,
  getCountry,
  getRole,
  pickRandom,
  randInt,
} from "./data.js";
import { addLog } from "./state.js";

function mergeBestBowling(st, wkts, runs) {
  if (wkts > st.bestWkts || (wkts === st.bestWkts && wkts > 0 && runs < st.bestRuns)) {
    st.bestWkts = wkts;
    st.bestRuns = runs;
  }
}

function simSingleInnings({ skillBat, skillBowl, form, format, role, isInjured }) {
  const r = getRole(role);
  const healthMod = isInjured ? 0.72 : 1;
  const formMod = 0.78 + (form / 100) * 0.44;
  const batPow = skillBat * (0.65 + r.batBias * 0.45) * formMod * healthMod;
  const bowlPow = skillBowl * (0.55 + r.bowlBias * 0.55) * formMod * healthMod;

  const isRedBall = format === "test" || format === "domestic";
  const maxBalls = isRedBall ? 210 : format === "odi" ? 115 : 54;
  const baseSR = isRedBall ? 52 : format === "odi" ? 86 : 132;
  const batExpected = (batPow / 100) * (isRedBall ? 48 : format === "odi" ? 42 : 28) * (r.batBias >= 0.9 ? 1.18 : 0.42);

  // Bat outcome (heavy right tail for realistic 50s/100s)
  const variance = Math.pow(Math.random(), 1.35) * 2.5;
  const runs = Math.max(0, Math.round(batExpected * variance + (Math.random() < 0.09 && r.batBias >= 0.85 ? randInt(12, 34) : 0)));
  const sr = Math.max(30, baseSR + (skillBat - 50) * 0.35 + randInt(-18, 28));
  const ballsFaced = Math.min(maxBalls, Math.max(runs > 0 ? 1 : randInt(1, 5), Math.round((runs / sr) * 100)));
  const notOut = runs >= 0 && (r.batBias < 0.5 ? Math.random() < 0.32 : Math.random() < (isRedBall ? 0.14 : 0.2));

  // Bowl outcome
  const bowlsThisMatch = r.bowlBias >= 0.45 || Math.random() < 0.12;
  let overs = 0;
  let wkts = 0;
  let conceded = 0;
  if (bowlsThisMatch) {
    overs = isRedBall ? randInt(10, 22) : format === "odi" ? randInt(6, 10) : randInt(2, 4);
    const wktChance = clamp((bowlPow / 100) * (isRedBall ? 0.13 : format === "odi" ? 0.16 : 0.24), 0.02, 0.42);
    for (let o = 0; o < overs; o++) {
      if (Math.random() < wktChance) wkts++;
      if (Math.random() < wktChance * 0.16) wkts++;
    }
    const baseEco = isRedBall ? 3.2 : format === "odi" ? 5.6 : 8.4;
    const eco = Math.max(2.1, baseEco - (bowlPow - 55) * 0.025 + (Math.random() - 0.5) * 2.1);
    conceded = Math.round(overs * eco);
  }

  const catches = Math.random() < (r.keepBias > 0.5 ? 0.72 : 0.38) ? randInt(1, r.keepBias > 0.5 ? 3 : 2) : 0;
  const stumpings = r.keepBias > 0.5 && Math.random() < 0.3 ? 1 : 0;

  return { runs, ballsFaced, notOut, overs, wkts, conceded, catches, stumpings };
}

function recordFormatSeason(state, formatKey, matches) {
  const st = state.stats[formatKey];
  const p = state.player;
  const s = p.skills;
  let runs = 0;
  let wkts = 0;
  let fifties = 0;
  let hundreds = 0;
  let fiveFors = 0;
  let motm = 0;

  for (let i = 0; i < matches; i++) {
    const inns = formatKey === "test" || formatKey === "domestic" ? 2 : 1;
    let mRuns = 0;
    let mWkts = 0;
    for (let k = 0; k < inns; k++) {
      const res = simSingleInnings({
        skillBat: s.batting,
        skillBowl: s.bowling,
        form: p.form,
        format: formatKey,
        role: p.role,
        isInjured: !!p.injury,
      });
      st.innings++;
      if (res.notOut) st.notOuts++;
      st.runs += res.runs;
      st.ballsFaced += res.ballsFaced;
      if (res.runs > st.highest) st.highest = res.runs;
      if (res.runs >= 200) st.doubleHundreds++;
      if (res.runs >= 100) {
        st.hundreds++;
        hundreds++;
      } else if (res.runs >= 50) {
        st.fifties++;
        fifties++;
      }
      st.wickets += res.wkts;
      st.runsConceded += res.conceded;
      st.oversBowled += res.overs;
      if (res.wkts >= 5) {
        st.fiveWkts++;
        fiveFors++;
      }
      mergeBestBowling(st, res.wkts, res.conceded);
      st.catches += res.catches;
      st.stumpings += res.stumpings;

      mRuns += res.runs;
      mWkts += res.wkts;
      runs += res.runs;
      wkts += res.wkts;
    }
    st.matches++;
    const impact = mRuns + mWkts * 28;
    const threshold = formatKey === "test" || formatKey === "domestic" ? 135 : formatKey === "odi" ? 95 : 68;
    if (impact >= threshold && Math.random() < 0.65) {
      st.motm++;
      motm++;
    }
  }

  return { matches, runs, wkts, fifties, hundreds, fiveFors, motm };
}

export function simulateFullSeason(state) {
  const c = getCountry(state.player.countryId);
  const p = state.player;
  const cr = state.career;
  const summary = {
    year: state.year,
    age: p.age,
    matches: 0,
    runs: 0,
    wickets: 0,
    hundreds: 0,
    fifties: 0,
    fiveFors: 0,
    motm: 0,
    highlights: [],
  };

  if (state.retired || p.suspensionYears > 0 || p.stage === "gully" || p.stage === "school" || p.stage === "academy") {
    return summary;
  }

  const injuryMatchFactor = p.injury ? (p.injury.severity >= 2 ? 0.35 : 0.65) : 1;

  // Youth U-19 narrative season
  if (p.stage === "u19") {
    const matches = randInt(8, 14);
    const estRuns = Math.round(matches * (p.skills.batting * 0.48) * (0.7 + Math.random() * 0.5));
    const estWkts = Math.round(matches * (p.skills.bowling * 0.022) * (0.6 + Math.random() * 0.7));
    summary.matches = matches;
    summary.runs = estRuns;
    summary.wickets = estWkts;
    addLog(
      state,
      `U-19 Season: Played <strong>${matches} matches</strong> for ${c.nationalTeam} U-19 — <strong>${estRuns} runs</strong> and <strong>${estWkts} wickets</strong>.`,
      "cricket",
      "U-19"
    );
    if (p.age === 18 && Math.random() < 0.42 && !cr.milestones.u19wc) {
      cr.milestones.u19wc = true;
      if (p.ovr >= 52 && Math.random() < 0.6) {
        cr.trophies.push({ year: state.year, name: "U-19 World Cup Champion", tier: "gold" });
        p.fame = clamp(p.fame + 10);
        addLog(state, `🏆 You helped lift the <strong>U-19 World Cup</strong> for ${c.nationalTeam}! Scouts nationwide know your name.`, "gold", "Trophy");
      }
    }
    return summary;
  }

  // Domestic First-Class season
  if (cr.domesticTeam && !cr.formatsActive.test) {
    const m = Math.max(2, Math.round(randInt(6, 9) * injuryMatchFactor));
    const d = recordFormatSeason(state, "domestic", m);
    summary.matches += d.matches;
    summary.runs += d.runs;
    summary.wickets += d.wkts;
    summary.hundreds += d.hundreds;
    summary.fifties += d.fifties;
    summary.fiveFors += d.fiveFors;
    summary.motm += d.motm;
    cr.yearsInDomestic++;

    // Chance to win domestic title
    if (p.ovr >= 66 && Math.random() < 0.14) {
      cr.trophies.push({ year: state.year, name: `${c.domesticLeague} Winner`, tier: "domestic" });
      p.fame = clamp(p.fame + 5);
      addLog(state, `🏆 <strong>${cr.domesticTeam}</strong> won the <strong>${c.domesticLeague}</strong>!`, "gold", "Trophy");
    }
    addLog(
      state,
      `${c.domesticLeague} (${cr.domesticTeam}): <strong>${d.runs} runs</strong>${d.hundreds ? ` (${d.hundreds}×100)` : ""} &amp; <strong>${d.wkts} wkts</strong> in ${d.matches} games.`,
      d.hundreds >= 2 || d.fiveFors >= 1 ? "good" : "cricket",
      "Domestic"
    );
  }

  // Franchise T20 season
  if (cr.franchiseTeam) {
    const m = Math.max(4, Math.round(randInt(11, 15) * injuryMatchFactor));
    const f = recordFormatSeason(state, "franchise", m);
    summary.matches += f.matches;
    summary.runs += f.runs;
    summary.wickets += f.wkts;
    summary.hundreds += f.hundreds;
    summary.fifties += f.fifties;
    summary.fiveFors += f.fiveFors;
    summary.motm += f.motm;

    if (cr.franchiseYearsLeft > 0) cr.franchiseYearsLeft--;
    const titleChance = 0.08 + (p.ovr - 65) * 0.004;
    if (Math.random() < titleChance) {
      cr.trophies.push({ year: state.year, name: `${c.franchiseLeague} Champion`, tier: "franchise" });
      p.fame = clamp(p.fame + 8);
      p.cashUsd += 65000;
      p.careerEarningsUsd += 65000;
      addLog(state, `🏆 <strong>${cr.franchiseTeam}</strong> won the <strong>${c.franchiseLeague}</strong> Final! Trophy bonus banked.`, "gold", "Trophy");
    } else if (f.runs >= 500 || f.wkts >= 20) {
      const capAward = f.runs >= 500 ? `${c.franchiseLeague} Top Run-Scorer` : `${c.franchiseLeague} Top Wicket-Taker`;
      cr.awards.push({ year: state.year, name: capAward });
      p.fame = clamp(p.fame + 7);
      addLog(state, `⭐ Massive season! You won the <strong>${capAward}</strong> award!`, "gold", "Award");
    }
    addLog(
      state,
      `${c.franchiseLeague} (${cr.franchiseTeam}): <strong>${f.runs} runs</strong> &amp; <strong>${f.wkts} wkts</strong> in ${f.matches} T20s${f.motm ? ` · ${f.motm} MoM` : ""}.`,
      f.runs >= 450 || f.wkts >= 18 ? "good" : "cricket",
      c.franchiseLeague
    );
  }

  // International formats
  if (cr.nationalCap) {
    cr.yearsInInternational++;
    let intlNote = [];
    if (cr.formatsActive.test) {
      const m = Math.max(2, Math.round(randInt(5, 9) * injuryMatchFactor));
      const t = recordFormatSeason(state, "test", m);
      summary.matches += t.matches;
      summary.runs += t.runs;
      summary.wickets += t.wkts;
      summary.hundreds += t.hundreds;
      summary.fifties += t.fifties;
      summary.fiveFors += t.fiveFors;
      summary.motm += t.motm;
      intlNote.push(`Tests: ${t.runs}r/${t.wkts}w (${t.hundreds}×100)`);
    }
    if (cr.formatsActive.odi) {
      const m = Math.max(2, Math.round(randInt(7, 13) * injuryMatchFactor));
      const o = recordFormatSeason(state, "odi", m);
      summary.matches += o.matches;
      summary.runs += o.runs;
      summary.wickets += o.wkts;
      summary.hundreds += o.hundreds;
      summary.fifties += o.fifties;
      summary.fiveFors += o.fiveFors;
      summary.motm += o.motm;
      intlNote.push(`ODIs: ${o.runs}r/${o.wkts}w`);
    }
    if (cr.formatsActive.t20i) {
      const m = Math.max(3, Math.round(randInt(8, 15) * injuryMatchFactor));
      const t20 = recordFormatSeason(state, "t20i", m);
      summary.matches += t20.matches;
      summary.runs += t20.runs;
      summary.wickets += t20.wkts;
      summary.hundreds += t20.hundreds;
      summary.fifties += t20.fifties;
      summary.fiveFors += t20.fiveFors;
      summary.motm += t20.motm;
      intlNote.push(`T20Is: ${t20.runs}r/${t20.wkts}w`);
    }
    if (intlNote.length) {
      addLog(state, `${c.nationalTeam} International: <strong>${intlNote.join(" · ")}</strong>`, "cricket", "INTL");
    }

    // ICC World Cup / Major Tournaments on 2-year/4-year cycles
    const isOdiWcYear = state.year % 4 === 3;
    const isT20WcYear = state.year % 2 === 0;
    const isWtcYear = state.year % 2 === 1;
    if (isOdiWcYear && cr.formatsActive.odi && Math.random() < 0.22 + (p.ovr - 75) * 0.008) {
      cr.trophies.push({ year: state.year, name: "ICC ODI World Cup", tier: "world" });
      p.fame = clamp(p.fame + 20);
      p.happiness = clamp(p.happiness + 20);
      addLog(state, `🏆 HISTORY! <strong>${c.nationalTeam} won the ICC ODI World Cup!</strong> Parades flood the streets back home.`, "gold", "World Cup");
    } else if (isT20WcYear && cr.formatsActive.t20i && Math.random() < 0.18 + (p.ovr - 75) * 0.006) {
      cr.trophies.push({ year: state.year, name: "ICC T20 World Cup", tier: "world" });
      p.fame = clamp(p.fame + 14);
      addLog(state, `🏆 <strong>WORLD CHAMPIONS!</strong> You lifted the <strong>ICC T20 World Cup</strong> with ${c.nationalTeam}!`, "gold", "World Cup");
    } else if (isWtcYear && cr.formatsActive.test && Math.random() < 0.15 + (p.ovr - 78) * 0.006) {
      cr.trophies.push({ year: state.year, name: "ICC World Test Mace", tier: "world" });
      p.fame = clamp(p.fame + 15);
      addLog(state, `🏆 <strong>TEST IMMORTALITY!</strong> ${c.nationalTeam} lifted the <strong>World Test Championship Mace</strong> at Lord's!`, "gold", "WTC");
    }

    // ICC Rankings update
    updateIccRankings(state);

    // Annual ICC Player of the Year check
    if (summary.runs >= 1400 || summary.wickets >= 55) {
      cr.awards.push({ year: state.year, name: "ICC Cricketer of the Year" });
      p.fame = clamp(p.fame + 12);
      addLog(state, `🌟 You were crowned <strong>ICC Cricketer of the Year</strong>!`, "gold", "Award");
    } else if (summary.runs >= 1000 || summary.wickets >= 40) {
      if (Math.random() < 0.45) {
        cr.awards.push({ year: state.year, name: "ICC Team of the Year" });
        p.fame = clamp(p.fame + 6);
        addLog(state, `⭐ Named to the <strong>ICC Team of the Year</strong>!`, "gold", "Award");
      }
    }
  }

  // Career milestones
  const intlRuns = state.stats.test.runs + state.stats.odi.runs + state.stats.t20i.runs;
  const intlWkts = state.stats.test.wickets + state.stats.odi.wickets + state.stats.t20i.wickets;
  [1000, 5000, 10000, 15000, 20000].forEach((mark) => {
    if (intlRuns >= mark && !cr.milestones[`runs_${mark}`]) {
      cr.milestones[`runs_${mark}`] = true;
      p.fame = clamp(p.fame + 8);
      addLog(state, `🎉 Career Milestone: Passed <strong>${mark.toLocaleString()} International Runs</strong>!`, "gold", "Milestone");
    }
  });
  [50, 150, 300, 500, 600].forEach((mark) => {
    if (intlWkts >= mark && !cr.milestones[`wkts_${mark}`]) {
      cr.milestones[`wkts_${mark}`] = true;
      p.fame = clamp(p.fame + 8);
      addLog(state, `🎉 Career Milestone: Passed <strong>${mark} International Wickets</strong>!`, "gold", "Milestone");
    }
  });

  // Update form from season performance
  if (summary.runs >= 650 || summary.wickets >= 25 || summary.hundreds >= 2) {
    p.form = clamp(p.form + randInt(6, 14));
    p.fame = clamp(p.fame + randInt(2, 5));
    cr.consecutiveSlump = 0;
  } else if (summary.matches >= 6 && summary.runs < 180 && summary.wickets < 8) {
    p.form = clamp(p.form - randInt(5, 11));
    cr.consecutiveSlump++;
  } else {
    p.form = clamp(p.form + randInt(-3, 4));
    cr.consecutiveSlump = 0;
  }

  state.stats.seasons.push(summary);
  state.flags.lastSeasonSummary = summary;
  return summary;
}

export function updateIccRankings(state) {
  const s = state.player.skills;
  const form = state.player.form;
  const r = getRole(state.player.role);

  if (r.batBias >= 0.75) {
    const score = s.batting * 0.72 + form * 0.28 + randInt(-4, 4);
    state.career.iccRank.bat = clamp(Math.round(92 - score + 1), 1, 99);
  }
  if (r.bowlBias >= 0.75) {
    const score = s.bowling * 0.72 + form * 0.28 + randInt(-4, 4);
    state.career.iccRank.bowl = clamp(Math.round(92 - score + 1), 1, 99);
  }
  if (r.id === "allrounder") {
    const score = ((s.batting + s.bowling) / 2) * 0.72 + form * 0.28 + randInt(-4, 4);
    state.career.iccRank.all = clamp(Math.round(88 - score + 1), 1, 99);
  }
}

export function createAuctionOffer(state) {
  const c = getCountry(state.player.countryId);
  const p = state.player;
  const minUsd = (c.contracts && c.contracts.franchiseMinUsd) || 30000;
  const maxUsd = (c.contracts && c.contracts.franchiseMaxUsd) || 1200000;
  // Power curve from base price up to league marquee cap based on OVR & Fame
  const ratingNorm = clamp((p.ovr - 54) / 36, 0, 1);
  const fameNorm = clamp(p.fame / 100, 0, 1);
  const score = Math.pow(ratingNorm * 0.68 + fameNorm * 0.32, 1.55);
  const raw = minUsd + (maxUsd - minUsd) * score;
  const jitter = 0.85 + Math.random() * 0.32;
  const topBid = Math.max(minUsd, Math.min(maxUsd, Math.round((raw * jitter) / 1000) * 1000));

  const shuffled = [...c.franchiseTeams].sort(() => Math.random() - 0.5);
  const bidders = shuffled.slice(0, randInt(2, 4));
  const winner = bidders[0];
  const years = Math.random() < 0.55 ? 2 : 3;

  return {
    league: c.franchiseLeague,
    leagueFull: c.franchiseFull,
    board: c.board,
    winner,
    bidders,
    salaryUsd: topBid,
    years,
    altTeam: shuffled[1],
    altSalaryUsd: Math.max(minUsd, Math.round(topBid * 0.88)),
  };
}

// Create an interactive 1-over pressure scenario (batting or bowling)
export function createKeyOverMoment(state) {
  const c = getCountry(state.player.countryId);
  const opponents = COUNTRIES.filter((x) => x.id !== c.id);
  const opp = pickRandom(opponents);
  const r = getRole(state.player.role);
  const mode = r.bowlBias > r.batBias + 0.15 ? "bowl" : "bat";
  const isIntl = state.career.nationalCap;
  const isFranchise = !isIntl && !!state.career.franchiseTeam;

  const stageName = isIntl
    ? `${c.nationalTeam} vs ${opp.nationalTeam}`
    : isFranchise
    ? `${state.career.franchiseTeam} · ${c.franchiseLeague} Crunch Over`
    : `${state.career.currentTeam} · Crucial Trial Over`;

  const venue = pickRandom(c.venues);
  const targetRuns = mode === "bat" ? randInt(12, 18) : randInt(9, 15);
  const ballsLeft = 6;

  return {
    mode,
    stageName,
    venue,
    opponent: isIntl ? opp.nationalTeam : pickRandom(isFranchise ? c.franchiseTeams.filter((t) => t !== state.career.franchiseTeam) : c.domesticTeams),
    targetRuns,
    runsScored: 0,
    ballsLeft,
    wicketsLeft: mode === "bat" ? randInt(2, 4) : randInt(1, 2),
    ballsLog: [],
    finished: false,
    won: false,
    lastFeed:
      mode === "bat"
        ? `Packed crowd at ${venue}. You need ${targetRuns} runs off ${ballsLeft} balls. Take guard!`
        : `Final over at ${venue}. Defend ${targetRuns} runs in ${ballsLeft} balls!`,
  };
}

export function playKeyOverBall(state, moment, choiceId) {
  const p = state.player;
  const formBonus = (p.form - 50) * 0.0028;
  const tempBonus = (p.skills.temperament - 50) * 0.0025;
  const roll = Math.random();
  let label = "0";
  let feed = "";
  let runs = 0;
  let wkt = false;

  if (moment.mode === "bat") {
    const skill = (p.skills.batting - 50) * 0.0042 + formBonus + tempBonus;
    if (choiceId === "loft") {
      // Aggressive shot — high reward, wicket risk
      const sixP = clamp(0.24 + skill, 0.1, 0.5);
      const fourP = clamp(0.22 + skill * 0.5, 0.12, 0.35);
      const outP = clamp(0.24 - skill * 0.7, 0.08, 0.38);
      if (roll < sixP) { runs = 6; label = "6"; feed = "BOOM! Launched deep into the second tier for SIX!"; }
      else if (roll < sixP + fourP) { runs = 4; label = "4"; feed = "Cracked through extra cover — races away for FOUR!"; }
      else if (roll < sixP + fourP + outP) { wkt = true; label = "W"; feed = "Skied high under the lights... caught on the boundary!"; }
      else { runs = 2; label = "2"; feed = "Punched wide of long-on, sprinted back for two."; }
    } else if (choiceId === "gap") {
      // Balanced placement
      const fourP = clamp(0.28 + skill, 0.15, 0.48);
      const twoP = clamp(0.32, 0.2, 0.4);
      const outP = clamp(0.09 - skill * 0.4, 0.03, 0.16);
      if (roll < fourP) { runs = 4; label = "4"; feed = "Silky timing! Threaded straight past point for FOUR!"; }
      else if (roll < fourP + twoP) { runs = 2; label = "2"; feed = "Smart wrist work into the pocket for a brace."; }
      else if (roll < fourP + twoP + outP) { wkt = true; label = "W"; feed = "Slower ball fooled you! Edged behind to the keeper."; }
      else { runs = 1; label = "1"; feed = "Good running, rotated strike with a sharp single."; }
    } else {
      // Anchor / rotate strike
      const oneP = clamp(0.55 + skill * 0.3, 0.35, 0.72);
      const twoP = 0.2;
      if (roll < oneP) { runs = 1; label = "1"; feed = "Cool head — dropped into space for a quick single."; }
      else if (roll < oneP + twoP) { runs = 2; label = "2"; feed = "Soft hands, great hustle between the wickets for two."; }
      else { runs = 0; label = "0"; feed = "Sharp yorker dug out safely. Dot ball pressure builds."; }
    }
    moment.runsScored += runs;
    if (wkt) moment.wicketsLeft--;
  } else {
    // Bowling crunch over
    const skill = (p.skills.bowling - 50) * 0.0044 + formBonus + tempBonus;
    if (choiceId === "yorker") {
      const wktP = clamp(0.24 + skill, 0.1, 0.42);
      const dotP = clamp(0.36 + skill * 0.5, 0.2, 0.5);
      const missP = clamp(0.18 - skill * 0.6, 0.06, 0.3);
      if (roll < wktP) { wkt = true; label = "W"; feed = "PINPOINT YORKER! Off-stump cartwheels out of the ground!"; }
      else if (roll < wktP + dotP) { runs = 0; label = "0"; feed = "Right in the blockhole! Batter can only jam it down."; }
      else if (roll < wktP + dotP + missP) { runs = 4; label = "4"; feed = "Missed the length slightly — flicked away for FOUR!"; }
      else { runs = 1; label = "1"; feed = "Squeezed to deep cover for just one."; }
    } else if (choiceId === "slower") {
      const wktP = clamp(0.22 + skill * 0.8, 0.08, 0.38);
      const oneP = 0.35;
      const hitP = clamp(0.22 - skill * 0.6, 0.07, 0.34);
      if (roll < wktP) { wkt = true; label = "W"; feed = "Cutter grips the pitch! Mistimed straight to long-off — WICKET!"; }
      else if (roll < wktP + hitP) { runs = 6; label = "6"; feed = "Batter picked the slower one early — launched for SIX!"; }
      else if (roll < wktP + hitP + oneP) { runs = 1; label = "1"; feed = "Pulled into the deep for a single."; }
      else { runs = 0; label = "0"; feed = "Swing and a miss! Beaten by the change of pace!"; }
    } else {
      // Bouncer / hard length
      const dotP = clamp(0.4 + skill * 0.4, 0.22, 0.55);
      const wktP = clamp(0.16 + skill * 0.5, 0.06, 0.3);
      const fourP = clamp(0.2 - skill * 0.5, 0.08, 0.3);
      if (roll < wktP) { wkt = true; label = "W"; feed = "Top edge off the short ball! Keeper runs under it and takes the catch!"; }
      else if (roll < wktP + dotP) { runs = 0; label = "0"; feed = "Searing pace at the ribcage — dot ball!"; }
      else if (roll < wktP + dotP + fourP) { runs = 4; label = "4"; feed = "Hooked ruthlessly behind square for FOUR."; }
      else { runs = 2; label = "2"; feed = "Dropped safely in the outfield for two."; }
    }
    moment.runsScored += runs;
    if (wkt) moment.wicketsLeft--;
  }

  moment.ballsLeft--;
  moment.ballsLog.push(label);
  moment.lastFeed = feed;

  // Check end state
  if (moment.mode === "bat") {
    if (moment.runsScored >= moment.targetRuns) {
      moment.finished = true;
      moment.won = true;
    } else if (moment.ballsLeft <= 0 || moment.wicketsLeft <= 0) {
      moment.finished = true;
      moment.won = false;
    }
  } else {
    if (moment.runsScored >= moment.targetRuns) {
      moment.finished = true;
      moment.won = false;
    } else if (moment.ballsLeft <= 0 || moment.wicketsLeft <= 0) {
      moment.finished = true;
      moment.won = true;
    }
  }

  return moment;
}

// ==================== v1.2.0 CLUTCH ENGINE, TOURS, EQUIPMENT & OLYMPICS ====================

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
