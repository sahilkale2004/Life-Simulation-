// Dressing room politics, live press conferences, memoir/biopic, bookies/ACSU, agents, lawsuits & politics
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const AGENT_TIERS = [
  { id: "friend", name: "Loyal Family Friend", cut: 0.04, boost: 1.0, risk: 0.0, feeUsd: 0 },
  { id: "pro", name: "Boutique Sports Agency", cut: 0.08, boost: 1.15, risk: 0.02, feeUsd: 15000 },
  { id: "shark", name: "Global Mega-Shark Agent", cut: 0.14, boost: 1.35, risk: 0.09, feeUsd: 50000 },
];

export const PRESS_QUESTIONS = [
  {
    q: "A reporter asks why you struggled against short-pitched bowling in the final.",
    diplomatic: "Credit to their pacers — I'm working with our batting coach to tighten my backfoot game.",
    fiery: "Check the scoreboard, mate. Ask me when you've faced 150kph yourself!",
    humorous: "I just wanted to give the slip cordon some cardio.",
    arrogant: "One off-day doesn't change who owns this format.",
  },
  {
    q: "Rumors say there's a rift between seniors and youngsters in the dressing room.",
    diplomatic: "Our dressing room is united — healthy debates only make the XI stronger.",
    fiery: "Whoever is leaking fake gossip to the press needs to grow up.",
    humorous: "The only rift is over who gets the last piece of butter chicken.",
    arrogant: "My job is to win matches, not babysit egos.",
  },
  {
    q: "Critics say you're prioritizing T20 franchise leagues over Test cricket.",
    diplomatic: "Wearing the Test cap is my highest honor; I balance workload with our board.",
    fiery: "Pay the bills first, then lecture players on loyalty!",
    humorous: "Wait until they see my red-ball strike rate next month!",
    arrogant: "I've earned the right to choose where I play.",
  },
];

export function ensureDramaFields(state) {
  if (!state.v12) state.v12 = {};
  const v = state.v12;
  if (typeof v.dressingChemistry !== "number") v.dressingChemistry = 72;
  if (!v.agentTier) v.agentTier = "friend";
  if (typeof v.memoirPublished !== "boolean") v.memoirPublished = false;
  if (typeof v.biopicSold !== "boolean") v.biopicSold = false;
  if (typeof v.bannedByACSU !== "boolean") v.bannedByACSU = false;
  if (!v.politics) v.politics = { role: null, approval: 50, salaryUsd: 0, billsPassed: 0 };
  if (typeof v.lawsuitsWon !== "number") v.lawsuitsWon = 0;
  return v;
}

export function hireAgentTier(state, tierId) {
  const v = ensureDramaFields(state);
  const tier = AGENT_TIERS.find((t) => t.id === tierId);
  if (!tier) return { ok: false, msg: "Invalid agent tier." };
  if (state.player.cashUsd < tier.feeUsd) return { ok: false, msg: `Need ${formatMoney(tier.feeUsd)} retainer.` };
  state.player.cashUsd -= tier.feeUsd;
  v.agentTier = tier.id;
  state.career.agentCut = tier.cut;
  return { ok: true, msg: `Signed with ${tier.name} (${Math.round(tier.cut * 100)}% commission).` };
}

export function answerPressConference(state, questionObj, style) {
  const v = ensureDramaFields(state);
  const p = state.player;
  let log = "";
  if (style === "diplomatic") {
    state.career.selectorTrust = clamp(state.career.selectorTrust + 4);
    p.reputation = clamp(p.reputation + 4);
    v.dressingChemistry = clamp(v.dressingChemistry + 4);
    log = `🎙️ Press Conference (Diplomatic): "${questionObj.diplomatic}" — Board & fans praised your maturity.`;
  } else if (style === "fiery") {
    p.fame = clamp(p.fame + 5);
    state.career.selectorTrust = clamp(state.career.selectorTrust - 4);
    v.dressingChemistry = clamp(v.dressingChemistry - 5);
    log = `🎙️ Press Conference (Fiery): "${questionObj.fiery}" — Went viral on social media, rattled selectors!`;
  } else if (style === "humorous") {
    p.fame = clamp(p.fame + 4);
    p.happiness = clamp(p.happiness + 4);
    v.dressingChemistry = clamp(v.dressingChemistry + 3);
    log = `🎙️ Press Conference (Humorous): "${questionObj.humorous}" — Instant meme hit, teammates loved it.`;
  } else {
    p.fame = clamp(p.fame + 3);
    p.reputation = clamp(p.reputation - 5);
    v.dressingChemistry = clamp(v.dressingChemistry - 6);
    log = `🎙️ Press Conference (Arrogant): "${questionObj.arrogant}" — Tabloids called it peak ego.`;
  }
  return log;
}

export function publishAutobiography(state, tellAll = false) {
  const v = ensureDramaFields(state);
  if (v.memoirPublished) return { ok: false, msg: "You already published your autobiography." };
  if (state.player.fame < 35) return { ok: false, msg: "Need 35+ Fame for a publisher deal." };
  v.memoirPublished = true;
  const baseRoyalty = 120000 + state.player.fame * 8500 + (tellAll ? 280000 : 0);
  state.player.cashUsd += baseRoyalty;
  state.player.fame = clamp(state.player.fame + (tellAll ? 12 : 5));
  if (tellAll) {
    v.dressingChemistry = clamp(v.dressingChemistry - 25);
    state.player.reputation = clamp(state.player.reputation - 10);
    return {
      ok: true,
      msg: `📖 Published explosive tell-all memoir! Earned ${formatMoney(baseRoyalty)} advance, but ex-teammates are furious.`,
    };
  }
  state.player.reputation = clamp(state.player.reputation + 6);
  return { ok: true, msg: `📖 Published bestselling autobiography! Earned ${formatMoney(baseRoyalty)} advance.` };
}

export function sellBiopicRights(state) {
  const v = ensureDramaFields(state);
  if (v.biopicSold) return { ok: false, msg: "Biopic rights already sold." };
  if (state.player.fame < 55) return { ok: false, msg: "Need 55+ Fame for a studio biopic offer." };
  v.biopicSold = true;
  const payout = 450000 + state.player.fame * 18000;
  state.player.cashUsd += payout;
  state.player.fame = clamp(state.player.fame + 14);
  return { ok: true, msg: `🎬 Sold life rights for a blockbuster sports biopic! Paid ${formatMoney(payout)} upfront.` };
}

export function buildBookieApproachEvent(state) {
  return {
    title: "Shady Bookie Approach",
    subtitle: "Anti-Corruption & Integrity Test",
    body: "A wealthy fixer slips into your hotel lounge offering $350,000 in untraceable crypto just to bowl two deliberate no-balls in tomorrow's match.",
    choices: [
      {
        label: "Report immediately to ACSU",
        tone: "emerald",
        effect: (st) => {
          st.player.reputation = clamp(st.player.reputation + 12);
          st.career.selectorTrust = clamp(st.career.selectorTrust + 8);
          return "🛡️ You reported the fixer to the Anti-Corruption Unit. Praised as a role model!";
        },
      },
      {
        label: "Accept $350,000 dirty cash",
        tone: "danger",
        effect: (st) => {
          const d = ensureDramaFields(st);
          if (Math.random() < 0.62) {
            d.bannedByACSU = true;
            st.retired = true;
            st.career.internationalCap = false;
            st.career.franchiseTeam = null;
            st.career.franchiseSalaryUsd = 0;
            st.career.centralContractUsd = 0;
            st.player.reputation = 2;
            return "🚨 STING OPERATION! ACSU caught you spot-fixing. Handed a LIFETIME CRICKET BAN and criminal charges!";
          }
          st.player.cashUsd += 350000;
          st.player.reputation = clamp(st.player.reputation - 18);
          return "🕶️ Took the $350,000 off the books. You survived the inquiry, but paranoia haunts you.";
        },
      },
    ],
  };
}

export function buildTabloidLawsuitEvent(state) {
  return {
    title: "Nightclub Brawl & Tabloid Defamation",
    subtitle: "Legal & PR Crisis",
    body: "A gossip outlet published leaked hotel CCTV & fabricated quotes claiming you assaulted a fan during an overseas tour.",
    choices: [
      {
        label: "Hire elite defamation lawyer ($85K)",
        tone: "emerald",
        effect: (st) => {
          const d = ensureDramaFields(st);
          st.player.cashUsd -= 85000;
          if (Math.random() < 0.72) {
            const win = 320000;
            st.player.cashUsd += win;
            d.lawsuitsWon += 1;
            st.player.reputation = clamp(st.player.reputation + 8);
            return `⚖️ Won the defamation suit! Court awarded ${formatMoney(win)} in damages & full retraction.`;
          }
          st.player.reputation = clamp(st.player.reputation - 6);
          return "⚖️ Case settled quietly out of court. Legal fees hurt, headlines cooled down.";
        },
      },
      {
        label: "Settle quietly & issue apology ($40K)",
        tone: "gold",
        effect: (st) => {
          st.player.cashUsd -= 40000;
          st.player.reputation = clamp(st.player.reputation - 4);
          return "🤝 Paid $40,000 quiet settlement to kill the story before the tour continued.";
        },
      },
    ],
  };
}

export function runPoliticalCampaign(state, office) {
  const v = ensureDramaFields(state);
  if (!state.retired) return { ok: false, msg: "Retire from active cricket before running for public office." };
  const cost = office === "parliament" ? 250000 : 90000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Campaign requires ${formatMoney(cost)}.` };
  state.player.cashUsd -= cost;
  const odds = clamp(0.28 + (state.player.fame + state.player.reputation) / 260, 0.25, 0.88);
  if (Math.random() < odds) {
    v.politics.role = office === "parliament" ? "Member of Parliament" : "City Mayor";
    v.politics.salaryUsd = office === "parliament" ? 210000 : 140000;
    v.politics.approval = 68;
    state.player.fame = clamp(state.player.fame + 8);
    return { ok: true, msg: `🏛️ ELECTED! Voters swept you into office as ${v.politics.role}!` };
  }
  return { ok: false, msg: `🗳️ Lost a tight election despite spending ${formatMoney(cost)} on rallies.` };
}

export function passSportsBill(state) {
  const v = ensureDramaFields(state);
  if (!v.politics.role) return { ok: false, msg: "You don't hold public office." };
  v.politics.billsPassed += 1;
  v.politics.approval = clamp(v.politics.approval + 6);
  state.player.reputation = clamp(state.player.reputation + 4);
  return { ok: true, msg: `📜 Passed Grassroots Stadium & Youth Sports Bill #${v.politics.billsPassed}! Approval: ${v.politics.approval}%.` };
}
