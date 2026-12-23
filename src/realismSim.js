// Hyper-Realism Cricket Engine:
// Official Cap Numbers, Jersey #, Selector Trust, Squad Chemistry, Fatigue/Workload,
// Format Retirement, Yo-Yo Fitness Test, Home/Away Splits, and Drop/Recall Drama.

import { clamp, getCountry, getRole, pickRandom, randInt } from "./data.js";
import { addLog } from "./state.js";

export function ensureRealismFields(state) {
  if (!state.realism) {
    state.realism = {
      jerseyNumber: randInt(3, 99),
      capNumbers: { test: null, odi: null, t20i: null },
      selectorTrust: 62,
      squadChemistry: 72,
      fatigue: 15, // 0 = fresh, 100 = burnt out
      yoyoPassed: true,
      homeRuns: 0,
      awayRuns: 0,
      homeWkts: 0,
      awayWkts: 0,
      retiredFormats: { test: false, odi: false, t20i: false },
      timesDropped: 0,
      timesRecalled: 0,
      wadaCleanTests: 0,
    };
  }
  return state.realism;
}

export function assignOfficialCap(state, format) {
  const rm = ensureRealismFields(state);
  if (rm.capNumbers[format]) return rm.capNumbers[format];
  const base = { test: randInt(290, 480), odi: randInt(210, 390), t20i: randInt(95, 220) };
  rm.capNumbers[format] = base[format] || randInt(100, 300);
  return rm.capNumbers[format];
}

export function tickRealismYear(state, lastSeasonSummary) {
  const rm = ensureRealismFields(state);
  const p = state.player;
  const cr = state.career;
  const c = getCountry(p.countryId);
  const role = getRole(p.role);

  if (state.retired) {
    rm.fatigue = Math.max(0, rm.fatigue - 20);
    return;
  }

  // Workload & Fatigue — fast bowlers carry the heaviest physical load!
  const matches = (lastSeasonSummary && lastSeasonSummary.matches) || 0;
  const paceLoad = role.id === "pace" ? 1.45 : role.id === "allrounder" ? 1.2 : 0.85;
  const addFatigue = Math.round(matches * 0.9 * paceLoad) - (state.assets.some((a) => a.fitnessBonus) ? 6 : 0);
  rm.fatigue = clamp(rm.fatigue + addFatigue - 12, 0, 100);

  if (rm.fatigue >= 78) {
    p.health = clamp(p.health - 7, 10, 100);
    addLog(state, `Heavy workload alert! Fatigue hit <strong>${rm.fatigue}%</strong> — physio urges rest or retiring from one format.`, "bad", "Workload");
  }

  // Track Home vs Away splits realistically (~55% home, ~45% away tours)
  if (lastSeasonSummary && (lastSeasonSummary.runs > 0 || lastSeasonSummary.wickets > 0)) {
    const hShare = 0.45 + Math.random() * 0.2;
    rm.homeRuns += Math.round(lastSeasonSummary.runs * hShare);
    rm.awayRuns += Math.max(0, lastSeasonSummary.runs - Math.round(lastSeasonSummary.runs * hShare));
    rm.homeWkts += Math.round(lastSeasonSummary.wickets * hShare);
    rm.awayWkts += Math.max(0, lastSeasonSummary.wickets - Math.round(lastSeasonSummary.wickets * hShare));
  }

  // Update Selector Trust & Squad Chemistry from form/performance
  if (lastSeasonSummary && lastSeasonSummary.matches >= 5) {
    if (lastSeasonSummary.runs >= 650 || lastSeasonSummary.wickets >= 24 || lastSeasonSummary.hundreds >= 2) {
      rm.selectorTrust = clamp(rm.selectorTrust + randInt(5, 10));
      rm.squadChemistry = clamp(rm.squadChemistry + randInt(2, 5));
    } else if (lastSeasonSummary.runs < 180 && lastSeasonSummary.wickets < 8) {
      rm.selectorTrust = clamp(rm.selectorTrust - randInt(8, 14));
      rm.squadChemistry = clamp(rm.squadChemistry - randInt(2, 5));
    }
  }

  // Realistic DROP logic after prolonged slump & low selector trust
  if (cr.nationalCap && (cr.formatsActive.test || cr.formatsActive.odi || cr.formatsActive.t20i)) {
    if (cr.consecutiveSlump >= 2 && rm.selectorTrust < 38) {
      cr.formatsActive = { test: false, odi: false, t20i: false };
      if (cr.captain.international) {
        cr.captain.international = false;
        addLog(state, `Selectors stripped you of the <strong>${c.nationalTeam} captaincy</strong> after poor results.`, "bad", "Sacked");
      }
      p.stage = "domestic";
      p.form = clamp(p.form - 10);
      p.happiness = clamp(p.happiness - 14);
      rm.timesDropped++;
      addLog(state, `📉 <strong>DROPPED!</strong> ${c.board} dropped you from the ${c.nationalTeam} squad. Score big in ${c.domesticLeague} to earn your recall!`, "bad", "Dropped");
    }
  } else if (cr.nationalCap && !cr.formatsActive.test && !cr.formatsActive.odi && !cr.formatsActive.t20i && p.ovr >= 74 && rm.selectorTrust >= 58) {
    // Dramatic RECALL!
    if (!rm.retiredFormats.test) cr.formatsActive.test = true;
    if (!rm.retiredFormats.odi) cr.formatsActive.odi = true;
    if (!rm.retiredFormats.t20i) cr.formatsActive.t20i = true;
    if (cr.formatsActive.test || cr.formatsActive.odi || cr.formatsActive.t20i) {
      p.stage = "international";
      rm.timesRecalled++;
      p.happiness = clamp(p.happiness + 16);
      p.fame = clamp(p.fame + 6);
      addLog(state, `🔥 <strong>RECALLED!</strong> After dominating domestic cricket, ${c.board} recalled you to <strong>${c.nationalTeam}</strong>!`, "gold", "Recall");
    }
  }

  // Assign official caps if newly debuted via transitions or mod menu
  ["test", "odi", "t20i"].forEach((fmt) => {
    if (cr.formatsActive[fmt] && !rm.capNumbers[fmt]) {
      const cap = assignOfficialCap(state, fmt);
      addLog(state, `🧢 Official ${c.nationalTeam} <strong>${fmt.toUpperCase()} Cap #${cap}</strong> recorded in the history books.`, "gold", "Cap");
    }
  });
}

// Surprise WADA Anti-Doping / Fitness Real-Life Events
export function buildRealismEvent(state) {
  const rm = ensureRealismFields(state);
  const p = state.player;
  const c = getCountry(p.countryId);
  if (state.retired || p.age < 17) return null;

  const pool = [
    {
      id: `wada_test_${state.year}`,
      tag: "Anti-Doping (WADA)",
      title: "Surprise Morning Doping Test!",
      body: `Anti-doping officers knocked on your hotel door at 6:00 AM before training for a random blood & urine sample.`,
      choices: [
        {
          label: "Comply calmly (100% clean athlete)",
          sub: "+Reputation & +Selector Trust",
          apply: (st) => {
            ensureRealismFields(st).wadaCleanTests++;
            st.player.reputation = clamp(st.player.reputation + 5);
            st.realism.selectorTrust = clamp(st.realism.selectorTrust + 4);
            addLog(st, "Passed random WADA anti-doping test cleanly!", "good", "Clean");
          },
        },
        {
          label: "Hide shady 'recovery booster' you tried",
          sub: "Huge risk: 2-year doping ban if caught!",
          apply: (st) => {
            if (Math.random() < 0.65) {
              st.player.suspensionYears = 2;
              st.player.reputation = clamp(st.player.reputation - 35);
              st.career.sponsors = [];
              addLog(st, "🚨 <strong>DOPING BAN!</strong> Tested positive for a banned stimulant. Hit with a 2-year suspension!", "bad", "Banned");
            } else {
              st.player.health = clamp(st.player.health + 6);
              addLog(st, "Dodged the doping check narrowly — throw that shady bottle away!", "bad", "Risk");
            }
          },
        },
      ],
    },
    {
      id: `dress_room_leak_${state.year}`,
      tag: "Dressing Room",
      title: "Team Chat Screenshot Leaked!",
      body: `A blunt message venting about batting order tactics leaked from the squad WhatsApp group to a sports journalist.`,
      choices: [
        {
          label: "Clear the air honestly in a team huddle",
          sub: "+Squad Chemistry, +Selector Trust",
          apply: (st) => {
            ensureRealismFields(st).squadChemistry = clamp(st.realism.squadChemistry + 10);
            st.realism.selectorTrust = clamp(st.realism.selectorTrust + 5);
            addLog(st, "Owned the leaked chat directly in the huddle — teammates respected your honesty.", "good", "Team");
          },
        },
        {
          label: "Deny everything & blame media rumors",
          sub: "Minor chemistry hit",
          apply: (st) => {
            ensureRealismFields(st).squadChemistry = clamp(st.realism.squadChemistry - 9);
            addLog(st, "Awkward silence in the dressing room after the leaked chat denial.", "bad", "Team");
          },
        },
      ],
    },
    {
      id: `selector_meeting_${state.year}`,
      tag: `${c.board} Selectors`,
      title: "Closed-Door Selector Review",
      body: `The chief selector sits down with you over coffee to discuss your role, strike rate, and long-term roadmap for ${c.nationalTeam}.`,
      choices: [
        {
          label: "Promise to adapt & work on weak areas",
          sub: "+12 Selector Trust, +Temperament",
          apply: (st) => {
            ensureRealismFields(st).selectorTrust = clamp(st.realism.selectorTrust + 12);
            st.player.skills.temperament = clamp(st.player.skills.temperament + 2, 10, 99);
            addLog(st, `Positive roadmap meeting with ${c.board} selectors (+12 Trust).`, "good", "Selection");
          },
        },
        {
          label: "Demand guaranteed backing & top slot",
          sub: "50/50 bold gamble with selectors!",
          apply: (st) => {
            if (Math.random() < 0.55) {
              ensureRealismFields(st).selectorTrust = clamp(st.realism.selectorTrust + 14);
              st.player.form = clamp(st.player.form + 8);
              addLog(st, "Selectors admired your alpha confidence and backed you to lead from the front!", "gold", "Selection");
            } else {
              ensureRealismFields(st).selectorTrust = clamp(st.realism.selectorTrust - 12);
              addLog(st, "Your bold demand ruffled feathers in the selection committee.", "bad", "Selection");
            }
          },
        },
      ],
    },
  ];
  return pickRandom(pool);
}
