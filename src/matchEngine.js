// Realistic cricket season simulator, auction engine, and interactive key-over moments
import {
  COUNTRIES,
  clamp,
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
