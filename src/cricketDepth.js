// Hyper-Realistic Cricket Depth:
// World Records, 24+ Achievements, Nemesis Rivalry, Retention vs Mega-Auction,
// Multi-League T20 Hopping + NOCs, Captaincy Decisions & Grey-Area Controversies.

import { COUNTRIES, clamp, formatMoney, getCountry, pickRandom, randInt } from "./data.js";
import { addLog } from "./state.js";

export const WORLD_RECORDS = [
  { id: "rec_test_runs", name: "Most Test Runs", holder: "Sachin T.", target: 15921, getVal: (st) => st.stats.test.runs },
  { id: "rec_test_wkts", name: "Most Test Wickets", holder: "Muttiah M.", target: 800, getVal: (st) => st.stats.test.wickets },
  { id: "rec_odi_runs", name: "Most ODI Runs", holder: "Sachin T.", target: 18426, getVal: (st) => st.stats.odi.runs },
  { id: "rec_odi_100s", name: "Most ODI Centuries", holder: "Virat K.", target: 50, getVal: (st) => st.stats.odi.hundreds },
  { id: "rec_intl_100s", name: "100 International Centuries", holder: "Sachin T.", target: 100, getVal: (st) => st.stats.test.hundreds + st.stats.odi.hundreds + st.stats.t20i.hundreds },
  { id: "rec_hs_test", name: "Highest Test Score", holder: "Brian L.", target: 400, getVal: (st) => st.stats.test.highest },
  { id: "rec_t20_runs", name: "Most T20 Franchise Runs", holder: "Chris G.", target: 14562, getVal: (st) => st.stats.franchise.runs + st.stats.t20i.runs },
];

export const ACHIEVEMENTS = [
  { id: "ach_u19", name: "U-19 Call-Up", desc: "Represented your country at U-19 level", check: (st) => st.player.stage === "u19" || !!st.career.milestones.u19wc || st.career.nationalCap },
  { id: "ach_pro", name: "First Pro Contract", desc: "Signed a domestic first-class deal", check: (st) => !!st.career.domesticTeam },
  { id: "ach_cap", name: "National Cap", desc: "Debuted for your senior national team", check: (st) => st.career.nationalCap },
  { id: "ach_test_cap", name: "Baggy Whites", desc: "Earned an official Test Cap", check: (st) => st.career.formatsActive.test || st.stats.test.matches > 0 },
  { id: "ach_100", name: "First Century", desc: "Scored 100+ in any pro innings", check: (st) => (st.stats.domestic.hundreds + st.stats.franchise.hundreds + st.stats.test.hundreds + st.stats.odi.hundreds + st.stats.t20i.hundreds) >= 1 },
  { id: "ach_200", name: "Double Ton (200+)", desc: "Scored a double century in Test/FC", check: (st) => (st.stats.test.doubleHundreds + st.stats.domestic.doubleHundreds) >= 1 },
  { id: "ach_300", name: "Triple Century (300*)", desc: "Joined the immortal 300+ club", check: (st) => st.stats.test.highest >= 300 || st.stats.domestic.highest >= 300 },
  { id: "ach_5w", name: "Fifer (5W Haul)", desc: "Took 5+ wickets in an innings", check: (st) => (st.stats.domestic.fiveWkts + st.stats.test.fiveWkts + st.stats.odi.fiveWkts) >= 1 },
  { id: "ach_capt", name: "Skipper", desc: "Named International or Franchise Captain", check: (st) => st.career.captain.international || st.career.captain.franchise },
  { id: "ach_wc", name: "World Champion", desc: "Won an ICC World Cup or WTC Mace", check: (st) => st.career.trophies.some((t) => t.tier === "world") },
  { id: "ach_treble", name: "ICC Treble", desc: "Won 3+ ICC world trophies", check: (st) => st.career.trophies.filter((t) => t.tier === "world").length >= 3 },
  { id: "ach_10k", name: "10,000 INTL Runs", desc: "Passed 10,000 international runs", check: (st) => (st.stats.test.runs + st.stats.odi.runs + st.stats.t20i.runs) >= 10000 },
  { id: "ach_400w", name: "400 INTL Wickets", desc: "Passed 400 international wickets", check: (st) => (st.stats.test.wickets + st.stats.odi.wickets + st.stats.t20i.wickets) >= 400 },
  { id: "ach_hof", name: "Hall of Fame", desc: "Inducted into the Cricket Hall of Fame", check: (st) => st.hallOfFame },
  { id: "ach_billion", name: "Billionaire Icon", desc: "Crossed $1B family net worth", check: (st) => !!st.career.milestones.billionaire },
  { id: "ach_team_owner", name: "Franchise Mogul", desc: "Owned a cricket franchise or league club", check: (st) => !!(st.empire?.franchise || (st.empire?.ownedTeams && st.empire.ownedTeams.length)) },
  { id: "ach_ipo", name: "Wall Street Bell", desc: "Took your streaming network public (IPO)", check: (st) => !!st.empire?.streaming?.isPublic },
  { id: "ach_10m_soc", name: "10M Mega-Reach", desc: "Hit 10M+ followers across social media", check: (st) => (st.empire?.social?.followers || 0) >= 10000000 },
  { id: "ach_wada", name: "Pure Athlete", desc: "Passed 3+ surprise WADA doping checks", check: (st) => (st.realism?.wadaCleanTests || 0) >= 3 },
  { id: "ach_dynasty3", name: "3-Gen Dynasty", desc: "Reached Generation 3 in the same family", check: (st) => (st.generation || 1) >= 3 },
  { id: "ach_dynasty5", name: "5-Gen Dynasty", desc: "Reached Generation 5 in the same family", check: (st) => (st.generation || 1) >= 5 },
  { id: "ach_palace", name: "Royal Estate", desc: "Owned a Palace or Monaco Sea-Cliff Villa", check: (st) => st.assets.some((a) => a.id === "home_palace" || a.id === "home_monaco") },
  { id: "ach_jet", name: "Sky Royalty", desc: "Owned a Private Jet", check: (st) => st.assets.some((a) => a.type === "Private Jet" || a.id === "private_jet") },
  { id: "ach_record", name: "Record Breaker", desc: "Broke an all-time world cricket record", check: (st) => Object.keys(st.deep?.brokenRecords || {}).length > 0 },
];

export const EXTRA_LEAGUES = [
  { id: "bbl", name: "BBL (Australia)", minOvr: 68, payUsd: 165000, matches: 10 },
  { id: "sa20", name: "SA20 (South Africa)", minOvr: 70, payUsd: 210000, matches: 10 },
  { id: "hundred", name: "The Hundred (England)", minOvr: 72, payUsd: 175000, matches: 8 },
  { id: "psl", name: "PSL (Pakistan)", minOvr: 68, payUsd: 140000, matches: 10 },
  { id: "cpl", name: "CPL (Caribbean)", minOvr: 66, payUsd: 135000, matches: 10 },
];

export function ensureDeepFields(state) {
  if (!state.deep) {
    const others = COUNTRIES.filter((c) => c.id !== state.player.countryId);
    const rc = pickRandom(others);
    const isBat = getRoleBiasBat(state.player.role);
    state.deep = {
      nemesis: {
        name: `${pickRandom(rc.firstNames)} ${pickRandom(rc.lastNames)}`,
        country: rc.code,
        role: isBat ? "Express Pace Nemesis" : "World-Class Batter Nemesis",
        duels: 0,
        wins: 0,
        losses: 0,
      },
      unlockedAch: {},
      brokenRecords: {},
      extraLeaguesThisYear: [],
      stocks: {}, // { ticker: { shares, avgCostUsd } }
      stockPrices: null,
      foundation: null, // { name, endowmentUsd, projectsBuilt }
      governanceRole: null, // null | 'board_pres' | 'icc_chair'
    };
  }
  return state.deep;
}

function getRoleBiasBat(role) {
  return ["opener", "top_bat", "finisher", "keeper"].includes(role);
}

export function evaluateRecordsAndAchievements(state) {
  const dp = ensureDeepFields(state);
  const newlyUnlocked = [];

  WORLD_RECORDS.forEach((rec) => {
    const val = rec.getVal(state);
    if (val > rec.target && !dp.brokenRecords[rec.id]) {
      dp.brokenRecords[rec.id] = state.year;
      state.player.fame = clamp(state.player.fame + 14);
      state.player.happiness = clamp(state.player.happiness + 18);
      addLog(state, `👑 <strong>WORLD RECORD BROKEN!</strong> You surpassed ${rec.holder} for <strong>${rec.name}</strong> (${val.toLocaleString()})!`, "gold", "Record");
      newlyUnlocked.push(rec.name);
    }
  });

  ACHIEVEMENTS.forEach((ach) => {
    if (!dp.unlockedAch[ach.id] && ach.check(state)) {
      dp.unlockedAch[ach.id] = state.year;
      newlyUnlocked.push(ach.name);
    }
  });

  dp.extraLeaguesThisYear = [];
  return newlyUnlocked;
}

// Franchise Retention vs Mega-Auction Gamble
export function buildRetentionEvent(state, teamName, currentSalaryUsd) {
  const cid = state.player.countryId;
  const offerUsd = Math.round(Math.max(currentSalaryUsd * 1.18, 180000));
  return {
    id: `retention_${state.year}`,
    tag: "Contract Retention",
    title: `${teamName} Offers Pre-Auction Retention!`,
    body: `Before entering the Mega-Auction, <strong>${teamName}</strong> wants to retain you for <strong>${formatMoney(offerUsd, cid)}/yr</strong> (2 years). Accept safety or test the open auction?`,
    choices: [
      {
        label: `Accept Retention (${formatMoney(offerUsd, cid)}/yr)`,
        sub: "Guaranteed salary, +Reputation, loyalty bonus",
        apply: (st) => {
          st.career.franchiseTeam = teamName;
          st.career.franchiseSalaryUsd = offerUsd;
          st.career.franchiseYearsLeft = 2;
          st.player.reputation = clamp(st.player.reputation + 5);
          addLog(st, `✍️ Retained by <strong>${teamName}</strong> for <strong>${formatMoney(offerUsd, cid)}/yr</strong> (2 yrs)!`, "gold", "Retained");
        },
      },
      {
        label: "Reject & enter the Mega-Auction!",
        sub: "Chase a record bidding war — small risk of lower bid",
        apply: (st) => {
          st.career.franchiseTeam = null;
          st.career.franchiseSalaryUsd = 0;
          addLog(st, `Declined retention from ${teamName} to test your true market value in the Mega-Auction!`, "cricket", "Auction");
        },
      },
    ],
  };
}

// Grey-Area On-Field Controversies, Nemesis Duels & Captaincy Calls
export function buildDeepCricketEvent(state) {
  const dp = ensureDeepFields(state);
  const p = state.player;
  const c = getCountry(p.countryId);
  if (state.retired || p.age < 18) return null;

  const pool = [];

  // 1. Nemesis Duel
  if (state.career.nationalCap) {
    const nem = dp.nemesis;
    pool.push({
      id: `nemesis_${state.year}`,
      tag: `Rivalry · vs ${nem.country}`,
      title: `Head-to-Head Showdown vs ${nem.name}`,
      body: `Your fierce rival <strong>${nem.name}</strong> (${nem.country} · ${nem.role}) stares you down in front of a roaring crowd. Career score: ${nem.wins}W – ${nem.losses}L.`,
      choices: [
        {
          label: "Attack aggressively & assert dominance",
          sub: "Higher glory, higher risk of losing the battle",
          apply: (st) => {
            nem.duels++;
            const winOdds = clamp(0.45 + (st.player.ovr - 70) * 0.015 + (st.player.form - 50) * 0.004, 0.25, 0.85);
            if (Math.random() < winOdds) {
              nem.wins++;
              st.player.form = clamp(st.player.form + 8);
              st.player.fame = clamp(st.player.fame + 5);
              addLog(st, `🔥 Dominated your rival <strong>${nem.name}</strong> in a memorable duel!`, "gold", "Rivalry");
            } else {
              nem.losses++;
              st.player.form = clamp(st.player.form - 5);
              addLog(st, `${nem.name} got the better of you this tour — sparks will fly next time.`, "bad", "Rivalry");
            }
          },
        },
        {
          label: "Play smart percentage cricket & wait them out",
          sub: "Steady temperament & high consistency",
          apply: (st) => {
            nem.duels++;
            if (Math.random() < 0.62) {
              nem.wins++;
              st.player.skills.temperament = clamp(st.player.skills.temperament + 2, 10, 99);
              addLog(st, `Outsmarted <strong>${nem.name}</strong> with icy discipline.`, "good", "Rivalry");
            } else {
              nem.losses++;
              addLog(st, `Fought hard against ${nem.name} in a tight battle.`, "neutral", "Rivalry");
            }
          },
        },
      ],
    });
  }

  // 2. Captaincy Tactical Choice
  if (state.career.captain.international || state.career.captain.franchise) {
    pool.push({
      id: `capt_call_${state.year}`,
      tag: "Captain's Call",
      title: "Razor-Tight DRS Review & Declaration Call",
      body: `With 15 overs left in a gripping Test/playoff, a faint noise echoes past the bat. Your bowler begs for DRS; the clock is at 3 seconds!`,
      choices: [
        {
          label: "Signal 'T' for DRS Review immediately!",
          sub: "UltraEdge decides your tactical reputation",
          apply: (st) => {
            if (Math.random() < 0.64) {
              st.realism.selectorTrust = clamp((st.realism?.selectorTrust || 60) + 8);
              st.realism.squadChemistry = clamp((st.realism?.squadChemistry || 70) + 6);
              st.player.fame = clamp(st.player.fame + 4);
              addLog(st, "🎯 <strong>DRS MASTERSTROKE!</strong> Faint spike on UltraEdge overturned the not-out — match-winning call!", "gold", "Captaincy");
            } else {
              st.realism.squadChemistry = clamp((st.realism?.squadChemistry || 70) - 4);
              addLog(st, "Burned the last DRS review on a marginal shout — commentators questioned the call.", "bad", "DRS");
            }
          },
        },
        {
          label: "Save the review & set an aggressive trap field",
          sub: "+Temperament, calm leadership",
          apply: (st) => {
            st.player.skills.temperament = clamp(st.player.skills.temperament + 2, 10, 99);
            addLog(st, "Kept cool, saved the review, and forced an error two overs later.", "good", "Captaincy");
          },
        },
      ],
    });
  }

  // 3. Grey-Area Controversy: Mankad / Ball Condition
  pool.push({
    id: `mankad_${state.year}`,
    tag: "Spirit of Cricket",
    title: "Non-Striker Backing Up Too Far!",
    body: `In a tense final over, the non-striker keeps leaving the crease early before release. You have a split-second chance to whip off the bails (Mankad)!`,
    choices: [
      {
        label: "Run him out by the laws of the game!",
        sub: "+Form & win edge · Splits fans (-Rep, +Fame)",
        apply: (st) => {
          st.player.form = clamp(st.player.form + 6);
          st.player.fame = clamp(st.player.fame + 9);
          st.player.reputation = clamp(st.player.reputation - 8);
          addLog(st, "Whipped off the bails at the non-striker's end! Totally legal, but social media erupted for days.", "gold", "Controversy");
        },
      },
      {
        label: "Give a polite warning & bowl normally",
        sub: "Huge +Reputation ('Spirit of Cricket' praise)",
        apply: (st) => {
          st.player.reputation = clamp(st.player.reputation + 9);
          addLog(st, "Warned the batter instead of running him out — hailed worldwide for Spirit of Cricket.", "good", "Respect");
        },
      },
    ],
  });

  // 4. NCA / National Academy Injury Rehab Arc
  if (p.injury) {
    pool.push({
      id: `nca_rehab_${state.year}`,
      tag: "National Academy",
      title: `Rehab Grind for Your ${p.injury.name}`,
      body: `Physios at the ${c.board} National Academy warn you're only at 70% power. Push for an early comeback or rebuild patiently?`,
      choices: [
        {
          label: "Complete full 12-week biomechanics rehab",
          sub: "Clears injury cleanly & restores Fitness",
          apply: (st) => {
            st.player.injury = null;
            st.player.health = clamp(st.player.health + 16);
            st.player.skills.fitness = clamp(st.player.skills.fitness + 2, 10, 99);
            addLog(st, "Completed full National Academy rehab — returned stronger and injury-free!", "good", "Comeback");
          },
        },
        {
          label: "Fast-track back for marquee tour",
          sub: "+Fame & Selector Trust, risk recurring pain",
          apply: (st) => {
            if (st.realism) st.realism.selectorTrust = clamp(st.realism.selectorTrust + 7);
            st.player.health = clamp(st.player.health - 8);
            addLog(st, "Rushed back early for the national jersey — gritty, though doctors winced.", "bad", "Grit");
          },
        },
      ],
    });
  }

  return pickRandom(pool);
}
