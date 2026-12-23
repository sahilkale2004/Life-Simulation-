// Actor Empire -> Cricket Empire engine:
// 1. 12 Cricket Mastery Labs (analogous to 17 Genre Labs)
// 2. Agent Tiers & Trial/Contract Offers (analogous to Agents & Auditions)
// 3. Franchise Ownership & Sister-Club Group (analogous to Production House & Studios)
// 4. Global Cricket Streaming Network + IPO (analogous to Streaming Service Update)
// 5. CricSocial / Zocial Poster Wall (analogous to Zocial Update)
// 6. Living Rival World News Feed & Annual Awards Gala

import { COUNTRIES, clamp, formatMoney, pickRandom, randInt } from "./data.js";
import { addLog } from "./state.js";
import { getCountryFlavor } from "./countryFlavor.js";

// ==================== 1. 12 CRICKET MASTERY LABS ====================
export const MASTERY_SKILLS = [
  { id: "pace_play", name: "Playing Pace", cat: "Batting", desc: "Back-foot pull & bounce control" },
  { id: "spin_play", name: "Playing Spin", cat: "Batting", desc: "Footwork, sweep & reading turn" },
  { id: "power_hit", name: "Power Hitting", cat: "Batting", desc: "Six-hitting arc & bat speed" },
  { id: "death_finish", name: "Death Finishing", cat: "Batting", desc: "Unorthodox scoops & 20th-over calm" },
  { id: "red_ball", name: "Red-Ball Patience", cat: "Batting", desc: "Leaving well & marathon sessions" },
  { id: "swing_seam", name: "Swing & Seam", cat: "Bowling", desc: "Late movement off the pitch" },
  { id: "yorker", name: "Yorker Precision", cat: "Bowling", desc: "Blockhole execution under lights" },
  { id: "slower_guile", name: "Cutters & Guile", cat: "Bowling", desc: "Deception & knuckle-ball craft" },
  { id: "spin_drift", name: "Flight & Drift", cat: "Bowling", desc: "Drop, turn & carrom-ball tricks" },
  { id: "captaincy_iq", name: "Captaincy Tactics", cat: "Leadership", desc: "Field sets & bowling changes" },
  { id: "clutch_nerve", name: "Clutch Composure", cat: "Mental", desc: "Ice-cold nerves in knockouts" },
  { id: "athletic_field", name: "Reflex Fielding", cat: "Fielding", desc: "Diving stops & bullet throws" },
];

// ==================== 2. AGENTS & MANAGERS ====================
export const AGENT_TIERS = [
  { id: "rookie", name: "RookSports Management", cut: 0.10, minFame: 0, bonusPct: 0, desc: "Gets you started in domestic & trial rooms." },
  { id: "pro", name: "Apex Cricket Talent", cut: 0.09, minFame: 25, bonusPct: 12, desc: "+12% contract & sponsor value + better trials." },
  { id: "elite", name: "Crown Global Sports", cut: 0.08, minFame: 50, bonusPct: 24, desc: "+24% deals, priority overseas auctions & galas." },
  { id: "mogul", name: "Sovereign Legend Agency", cut: 0.06, minFame: 75, bonusPct: 38, desc: "+38% empire deals, investor intros & IPO prestige." },
];

// ==================== 3. FRANCHISE STRATEGIES & SISTER CLUBS ====================
export const FRANCHISE_STRATEGIES = [
  { id: "power", name: "Power Batting", desc: "High-scoring thrillers — boosts fan hype & merch", revMult: 1.15, winBonus: 0.04 },
  { id: "pace", name: "Pace Attack", desc: "Relentless quicks — dominates bouncy finals", revMult: 1.05, winBonus: 0.08 },
  { id: "spin", name: "Spin Fortress", desc: "Choke rivals at home — steady wins", revMult: 1.02, winBonus: 0.07 },
  { id: "youth", name: "Youth Academy", desc: "Cheaper wages, future breakout superstars", revMult: 0.98, winBonus: 0.05 },
];

export const RIVAL_CLUBS_TO_BUY = [
  { id: "capetown_sub", name: "Cape Town Storm", league: "SA20", costUsd: 1800000, annualRevUsd: 420000 },
  { id: "london_sub", name: "London Sovereign", league: "The Hundred", costUsd: 2600000, annualRevUsd: 620000 },
  { id: "caribbean_sub", name: "Kingston Kings", league: "CPL", costUsd: 1400000, annualRevUsd: 340000 },
  { id: "sydney_sub", name: "Sydney Harbour XI", league: "BBL", costUsd: 2200000, annualRevUsd: 520000 },
  { id: "dubai_sub", name: "Desert Falcons", league: "ILT20", costUsd: 3100000, annualRevUsd: 780000 },
];

// Full REAL League Franchise Team Buyout valuations by league
export const LEAGUE_TEAM_BASE_USD = {
  IPL: 850000000,
  SA20: 95000000,
  "The Hundred": 82000000,
  BBL: 58000000,
  PSL: 48000000,
  CPL: 32000000,
  LPL: 22000000,
  "Super Smash": 14000000,
};

export function getRealLeagueTeamsForBuyout(countryId) {
  const out = [];
  COUNTRIES.forEach((c) => {
    const base = LEAGUE_TEAM_BASE_USD[c.franchiseLeague] || 30000000;
    const teams = c.id === countryId ? c.franchiseTeams.slice(0, 4) : c.franchiseTeams.slice(0, 2);
    teams.forEach((name, idx) => {
      const val = Math.round(base * (1.28 - idx * 0.12));
      out.push({
        id: `buy_${c.id}_${idx}`,
        name,
        league: c.franchiseLeague,
        country: c.code,
        valuationUsd: val,
        annualProfitUsd: Math.round(val * 0.085),
      });
    });
  });
  return out;
}

// ==================== 4. GLOBAL STREAMING NETWORK ====================
export const STREAMING_UNLOCK = { minNetWorthUsd: 2000000, minFame: 45, minRep: 45, seedCostUsd: 900000 };

export const SERVER_REGIONS = [
  { id: "ind", name: "India (Mumbai / Delhi)", costUsd: 450000, subsPotential: 4200000 },
  { id: "uk", name: "United Kingdom (London)", costUsd: 350000, subsPotential: 1400000 },
  { id: "aus", name: "Australia (Sydney / Melb)", costUsd: 320000, subsPotential: 1100000 },
  { id: "pak", name: "Pakistan (Lahore / Khi)", costUsd: 240000, subsPotential: 1900000 },
  { id: "rsa", name: "South Africa (Cape Town)", costUsd: 200000, subsPotential: 850000 },
  { id: "win", name: "Caribbean & USA", costUsd: 400000, subsPotential: 1600000 },
  { id: "nzl", name: "New Zealand (Auckland)", costUsd: 160000, subsPotential: 420000 },
  { id: "lka", name: "Sri Lanka (Colombo)", costUsd: 150000, subsPotential: 650000 },
];

export const RIGHTS_AUCTIONS = [
  { id: "r_bilateral", name: "Overseas Bilateral Tour Rights", costUsd: 650000, subsAdd: 480000, prestige: 6 },
  { id: "r_t20", name: "Premier T20 League Package", costUsd: 1500000, subsAdd: 1250000, prestige: 12 },
  { id: "r_archive", name: "Classic World Cup 4K Archive", costUsd: 420000, subsAdd: 260000, prestige: 5 },
  { id: "r_women", name: "Women's Premier League Rights", costUsd: 550000, subsAdd: 410000, prestige: 9 },
  { id: "r_icc", name: "Global ICC Finals Co-Broadcast", costUsd: 3200000, subsAdd: 2800000, prestige: 22 },
];

export const ORIGINALS_CATALOG = [
  { id: "orig_doc", name: "Locker Room Diaries (Docuseries)", costUsd: 280000, subsAdd: 220000, rating: 8.6 },
  { id: "orig_bio", name: "From Gully to Glory (Biopic)", costUsd: 520000, subsAdd: 460000, rating: 9.1 },
  { id: "orig_tac", name: "Masterclass with Legends", costUsd: 180000, subsAdd: 140000, rating: 8.4 },
  { id: "orig_drama", name: "The Auction Room (Drama)", costUsd: 410000, subsAdd: 360000, rating: 8.8 },
  { id: "orig_u19", name: "Next Gen Prodigies (Reality)", costUsd: 300000, subsAdd: 260000, rating: 8.5 },
];

export const EXEC_ROLES = [
  { id: "ceo", name: "Chief Executive (CEO)", salaryUsd: 220000, desc: "+15% subscriber growth & revenue" },
  { id: "cro", name: "Head of Media Rights", salaryUsd: 160000, desc: "-15% auction rights cost" },
  { id: "cto", name: "Chief Tech Officer (CTO)", salaryUsd: 170000, desc: "+20% server efficiency & uptime" },
  { id: "cco", name: "Content Chief", salaryUsd: 140000, desc: "+25% Original series impact" },
];

export const POSTER_THEMES = [
  { id: "emerald", name: "Stadium Emerald", bg: "linear-gradient(135deg,#064e3b,#10b981)" },
  { id: "gold", name: "World Cup Gold", bg: "linear-gradient(135deg,#78350f,#f59e0b)" },
  { id: "sky", name: "Floodlight Blue", bg: "linear-gradient(135deg,#0c4a6e,#38bdf8)" },
  { id: "crimson", name: "Red-Ball Crimson", bg: "linear-gradient(135deg,#7f1d1d,#f43f5e)" },
  { id: "violet", name: "Night Gala Violet", bg: "linear-gradient(135deg,#4c1d95,#a78bfa)" },
];

export const LUXURY_EMPIRE_EXTRAS = [
  { id: "private_jet", name: "Gulfstream Private Jet", type: "Ultra Luxury", costUsd: 3800000, upkeepUsd: 140000, happy: 18, fame: 18, appreciate: -0.05 },
  { id: "superyacht", name: "Mediterranean Superyacht", type: "Ultra Luxury", costUsd: 6500000, upkeepUsd: 220000, happy: 22, fame: 22, appreciate: -0.04 },
  { id: "island_villa", name: "Private Coastal Estate", type: "Property", costUsd: 4200000, upkeepUsd: 95000, happy: 20, fame: 16, appreciate: 0.08 },
];

export const AWARDS_GALAS = [
  { id: "annual_icc", name: "Global Cricket Awards Gala", costUsd: 12000, minFame: 20 },
  { id: "franchise_night", name: "Franchise Owners & Stars Night", costUsd: 8000, minFame: 15 },
  { id: "charity_ball", name: "Legends Red-Carpet Charity Ball", costUsd: 25000, minFame: 35 },
];

export const SOCIAL_PLATFORMS = [
  { id: "gram", name: "SnapGram (Photos & Reels)", handle: "@", desc: "Lifestyle flex, matchday reels & brand deals", verifyFame: 18, monSubs: 40000, cpm: 0.0085 },
  { id: "tube", name: "CricTube (Vlogs & Analysis)", handle: "", desc: "Behind-the-scenes vlogs & biggest ad payouts", verifyFame: 20, monSubs: 25000, cpm: 0.016 },
  { id: "x", name: "PulseX (Takes & Threads)", handle: "@", desc: "Instant viral quotes, banter & news buzz", verifyFame: 15, monSubs: 50000, cpm: 0.0045 },
  { id: "clips", name: "ShortClips (15s Viral Edits)", handle: "@", desc: "Explosive Gen-Z reach & highlight edits", verifyFame: 16, monSubs: 60000, cpm: 0.0065 },
];

export const FAME_TIERS = [
  { min: 85, name: "Living Cricket Icon", perk: "Global brands, IPO hype & A-list stars" },
  { min: 60, name: "Global Superstar", perk: "Luxury ads, red carpets & mega-auctions" },
  { min: 35, name: "National Star", perk: "TV panels, verified badges & celebrity dating" },
  { min: 15, name: "Domestic Name", perk: "Local sponsors & growing fan clubs" },
  { min: 0, name: "Local Talent", perk: "Build your game to spark buzz" },
];

export function getFameTier(fame) {
  return FAME_TIERS.find((t) => fame >= t.min) || FAME_TIERS[FAME_TIERS.length - 1];
}

export function getLifestyleTier(state) {
  const assetVal = (state.assets || []).reduce((s, a) => s + (a.valueUsd || 0), 0);
  if (assetVal >= 15000000) return { name: "Billionaire Icon", score: 5, color: "var(--amber)" };
  if (assetVal >= 4000000) return { name: "Jet-Set Elite", score: 4, color: "var(--violet)" };
  if (assetVal >= 1000000) return { name: "Luxury Star", score: 3, color: "var(--sky)" };
  if (assetVal >= 250000) return { name: "Upscale Pro", score: 2, color: "var(--emerald)" };
  return { name: "Modest Living", score: 1, color: "var(--muted)" };
}

export function createEmptySocialAccounts() {
  const accounts = {};
  SOCIAL_PLATFORMS.forEach((pl) => {
    accounts[pl.id] = { active: pl.id === "gram", followers: pl.id === "gram" ? 150 : 0, verified: false, monetized: false, posts: 0 };
  });
  return accounts;
}

export function getTotalSocialFollowers(state) {
  ensureEmpireFields(state);
  const accs = state.empire.social.accounts || {};
  return Object.values(accs).reduce((s, a) => s + (a && a.active ? a.followers || 0 : 0), 0);
}

export function getSocialAnnualIncomeUsd() {
  // Real-life: Social media does NOT pay a fixed yearly salary.
  // Players earn dynamically ONLY per Sponsored Brand Post & accepted Brand DM!
  return 0;
}

// Dynamic per-brand-post payout rate based on followers, fame, engagement, platform & market cycle
export function estimateBrandPostPayUsd(state, platformId = "gram") {
  ensureEmpireFields(state);
  const acc = state.empire.social.accounts && state.empire.social.accounts[platformId];
  const followers = (acc && acc.active ? acc.followers : getTotalSocialFollowers(state)) || 0;
  if (followers < 1000) return 0;

  const p = state.player;
  const eng = (acc && acc.engagement) || 5.0;
  const platMult = platformId === "gram" ? 1.35 : platformId === "tube" ? 1.55 : platformId === "clips" ? 0.9 : 0.65;
  const fameMult = 0.7 + (p.fame / 100) * 1.65; // up to 2.35x for Living Icons
  const engMult = clamp(eng / 5.0, 0.45, 1.85);
  const botPenalty = acc && acc.botsBought ? 0.45 : 1.0;
  const controvPenalty = state.empire.social.controversy ? 0.65 : 1.0;
  const cycleId = (state.economy && state.economy.cycleId) || "steady";
  const cycleMult = cycleId === "bull" ? 1.15 : cycleId === "recession" ? 0.8 : cycleId === "slow" ? 0.92 : 1.0;

  // Sublinear curve so 10K -> ~$300, 1M -> ~$18K, 10M -> ~$110K, 50M -> ~$380K per single brand post!
  const base = Math.pow(followers, 0.78) * 0.36;
  return Math.max(100, Math.round(base * platMult * fameMult * engMult * botPenalty * controvPenalty * cycleMult));
}

export function createEmptyEmpireState(countryId) {
  const mastery = {};
  MASTERY_SKILLS.forEach((m) => { mastery[m.id] = randInt(12, 26); });
  return {
    mastery,
    agentTierId: "rookie",
    social: {
      followers: 150,
      verified: false,
      hasSocialManager: false,
      accounts: createEmptySocialAccounts(),
      posts: [], // [{ id, title, tagline, theme, likes, views, year, age, reactions }]
    },
    franchise: null, // { name, color, city, strategy, budgetUsd, coachLevel, seasons, titles, winPct, valuationUsd, annualProfitUsd, subsidiaries: [] }
    ownedTeams: [], // Real league franchise buyouts (IPL, SA20, BBL, etc.)
    streaming: null, // { name, color, initials, plan, servers: [], rights: [], originals: [], execs: [], subs, arpu, valuationUsd, isPublic, ticker, sharePrice, ownershipPct, investorsCount, annualProfitUsd }
    worldNews: [
      { year: 2026, tag: "World", text: `Global cricket enters a golden era — broadcast rights and T20 leagues are booming worldwide.` },
    ],
    rivals: generateInitialRivals(countryId),
  };
}

function generateInitialRivals(countryId) {
  const others = COUNTRIES.filter((c) => c.id !== countryId).slice(0, 4);
  return others.map((c) => ({
    name: `${pickRandom(c.firstNames)} ${pickRandom(c.lastNames)}`,
    country: c.code,
    rating: randInt(72, 86),
    runs: randInt(1200, 5400),
    trophies: randInt(0, 2),
  }));
}

export function ensureEmpireFields(state) {
  if (!state.empire) {
    state.empire = createEmptyEmpireState(state.player.countryId);
  }
  const e = state.empire;
  if (!e.mastery) {
    e.mastery = {};
  }
  MASTERY_SKILLS.forEach((m) => {
    if (typeof e.mastery[m.id] !== "number") e.mastery[m.id] = 20;
  });
  if (!e.agentTierId) e.agentTierId = "rookie";
  if (!e.social) e.social = { followers: Math.round(state.player.fame * 25000) + 200, verified: state.player.fame >= 40, hasSocialManager: false, accounts: createEmptySocialAccounts(), posts: [] };
  if (!e.social.accounts) {
    e.social.accounts = createEmptySocialAccounts();
    e.social.accounts.gram.followers = Math.max(150, e.social.followers || 150);
    e.social.accounts.gram.verified = !!e.social.verified;
  }
  if (e.social.hasSocialManager === undefined) e.social.hasSocialManager = false;
  if (!Array.isArray(e.worldNews)) e.worldNews = [];
  if (!Array.isArray(e.rivals)) e.rivals = generateInitialRivals(state.player.countryId);
  if (!Array.isArray(e.ownedTeams)) e.ownedTeams = [];
  return state;
}

export function getAgentTier(state) {
  ensureEmpireFields(state);
  return AGENT_TIERS.find((a) => a.id === state.empire.agentTierId) || AGENT_TIERS[0];
}

export function getMasteryAverage(state) {
  ensureEmpireFields(state);
  const vals = MASTERY_SKILLS.map((m) => state.empire.mastery[m.id] || 0);
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function getEmpireValuationUsd(state) {
  ensureEmpireFields(state);
  let total = 0;
  if (state.empire.franchise) {
    total += state.empire.franchise.valuationUsd || 0;
    (state.empire.franchise.subsidiaries || []).forEach((s) => {
      total += s.costUsd || 0;
    });
  }
  if (state.empire.streaming) {
    total += Math.round((state.empire.streaming.valuationUsd || 0) * ((state.empire.streaming.ownershipPct || 100) / 100));
  }
  (state.empire.ownedTeams || []).forEach((t) => {
    total += Math.round((t.valuationUsd || 0) * ((t.stakePct || 100) / 100));
  });
  return Math.round(total);
}

export function getEmpireAnnualProfitUsd(state) {
  ensureEmpireFields(state);
  let profit = 0;
  if (state.empire.franchise) profit += state.empire.franchise.annualProfitUsd || 0;
  if (state.empire.streaming) {
    const share = (state.empire.streaming.ownershipPct || 100) / 100;
    profit += Math.round((state.empire.streaming.annualProfitUsd || 0) * share);
  }
  (state.empire.ownedTeams || []).forEach((t) => {
    profit += Math.round((t.annualProfitUsd || 0) * ((t.stakePct || 100) / 100));
  });
  return Math.round(profit);
}

// Tick Franchise, Streaming, Social, Rivals & World News every year
export function tickEmpireYear(state) {
  ensureEmpireFields(state);
  const e = state.empire;
  const p = state.player;
  const cid = p.countryId;

  // Realistic multi-platform follower growth (scales with Fame, recent cricket form & soft cap)
  const mgrMult = e.social.hasSocialManager ? 1.35 : 1;
  const formMult = 0.7 + (p.form / 100) * 0.7;
  const starCurve = Math.pow(Math.max(1, p.fame) / 10, 2.35); // gentle at low fame, huge for icons!
  const platFactor = { gram: 1.0, clips: 1.15, tube: 0.62, x: 0.52 };
  SOCIAL_PLATFORMS.forEach((pl) => {
    const acc = e.social.accounts && e.social.accounts[pl.id];
    if (!acc || !acc.active) return;
    // Soft saturation above 25M–80M so growth slows naturally like real athletes
    const cap = pl.id === "gram" ? 120000000 : pl.id === "clips" ? 80000000 : pl.id === "x" ? 45000000 : 35000000;
    const headroom = clamp(1 - acc.followers / cap, 0.08, 1);
    const botPenalty = acc.botsBought ? 0.5 : 1;
    const rawGain = (120 + starCurve * 16500 + (acc.posts || 0) * 280) * (platFactor[pl.id] || 0.7) * formMult * mgrMult * headroom * botPenalty;
    const gain = Math.round(rawGain * (0.78 + Math.random() * 0.45));
    acc.followers = Math.min(cap, acc.followers + Math.max(25, gain));
    if (p.fame >= pl.verifyFame + 15 || acc.followers >= 100000) acc.verified = true;
  });
  e.social.followers = getTotalSocialFollowers(state);
  if (p.fame >= 35 || e.social.followers >= 100000) e.social.verified = true;

  // Franchise simulation
  if (e.franchise) {
    const fr = e.franchise;
    const strat = FRANCHISE_STRATEGIES.find((s) => s.id === fr.strategy) || FRANCHISE_STRATEGIES[0];
    const budgetFactor = clamp(fr.budgetUsd / 2000000, 0.5, 1.8);
    const winProb = clamp(0.38 + budgetFactor * 0.14 + (fr.coachLevel - 1) * 0.04 + strat.winBonus, 0.25, 0.82);
    fr.seasons++;
    fr.winPct = Math.round(clamp(winProb * 100 + randInt(-8, 9), 22, 86));

    const ticketMerch = Math.round((1200000 + p.fame * 22000 + fr.titles * 350000) * strat.revMult);
    const subRev = (fr.subsidiaries || []).reduce((sum, s) => sum + s.annualRevUsd, 0);
    const wages = Math.round(fr.budgetUsd * 0.58);
    let profit = ticketMerch + subRev - wages;

    if (fr.winPct >= 66 && Math.random() < 0.45) {
      fr.titles++;
      profit += 750000;
      p.fame = clamp(p.fame + 6);
      state.career.trophies.push({ year: state.year, name: `${fr.name} Owner Trophy`, tier: "empire" });
      addLog(state, `🏆 Your franchise <strong>${fr.name}</strong> won the championship! Profit boom &amp; valuation surged.`, "gold", "Empire");
      pushWorldNews(state, "Title", `${fr.name} stunned rivals to lift the franchise trophy!`);
    }
    fr.annualProfitUsd = profit;
    fr.valuationUsd = Math.max(1200000, Math.round(fr.valuationUsd * (1.06 + (fr.winPct - 50) * 0.002) + (profit > 0 ? profit * 0.25 : 0)));
  }

  // Streaming service simulation
  if (e.streaming) {
    const st = e.streaming;
    const hasCeo = st.execs.includes("ceo");
    const hasCto = st.execs.includes("cto");
    const serverCap = st.servers.reduce((s, id) => {
      const r = SERVER_REGIONS.find((x) => x.id === id);
      return s + (r ? r.subsPotential : 0);
    }, 500000) * (hasCto ? 1.25 : 1);

    const growthBase = (st.rights.length * 140000 + st.originals.length * 110000 + p.fame * 12000) * (hasCeo ? 1.18 : 1);
    const targetSubs = Math.min(serverCap, st.subs + Math.round(growthBase * (0.85 + Math.random() * 0.35)));
    st.subs = Math.max(50000, targetSubs);

    const planArpu = st.plan === "vip" ? 1.45 : st.plan === "std" ? 0.92 : 0.42;
    st.arpu = planArpu;
    const annualRev = Math.round(st.subs * planArpu);
    const execSalaries = st.execs.reduce((s, id) => {
      const x = EXEC_ROLES.find((r) => r.id === id);
      return s + (x ? x.salaryUsd : 0);
    }, 0);
    const serverOps = st.servers.length * 85000;
    const profit = annualRev - execSalaries - serverOps;
    st.annualProfitUsd = profit;

    const multiple = st.isPublic ? 5.2 : 3.8;
    const targetVal = Math.max(1500000, Math.round(annualRev * multiple + st.originals.length * 300000 + st.rights.length * 400000));
    st.valuationUsd = Math.round(st.valuationUsd * 0.45 + targetVal * 0.55);

    if (st.isPublic) {
      st.sharePrice = Math.max(2.5, Number((st.valuationUsd / 1000000).toFixed(2)));
    }
    if (profit > 1500000) {
      pushWorldNews(state, "Media", `${st.name} hit ${(st.subs / 1e6).toFixed(2)}M subscribers with ${formatMoney(profit, cid)} profit!`);
    }
  }

  // Owned real league franchise buyout teams appreciate & earn profits
  (e.ownedTeams || []).forEach((t) => {
    t.valuationUsd = Math.round(t.valuationUsd * (1.065 + Math.random() * 0.035));
    t.annualProfitUsd = Math.round(t.valuationUsd * (0.075 + Math.random() * 0.025));
  });

  // Living Rival World updates
  e.rivals.forEach((rv) => {
    rv.runs += randInt(250, 950);
    if (Math.random() < 0.14) rv.trophies++;
  });
  const topRival = pickRandom(e.rivals);
  if (topRival) {
    const fl = getCountryFlavor(cid);
    const newsTemplates = [
      `${topRival.name} (${topRival.country}) smashed a blistering century ahead of ${fl.marqueeSeries}.`,
      `${fl.headlineStyle}: Rival streaming network bid heavily on next cycle's T20 rights.`,
      `Transfer rumor: ${topRival.name} linked with a record-breaking franchise contract.`,
      `Buzz building toward the ${fl.iconicMatch} as boards expand academy grants.`,
      `${topRival.name} launched a luxury sportswear collab challenging top player brands.`,
    ];
    pushWorldNews(state, "Rival", pickRandom(newsTemplates));
  }
}

export function pushWorldNews(state, tag, text) {
  ensureEmpireFields(state);
  state.empire.worldNews.unshift({ year: state.year, tag, text });
  if (state.empire.worldNews.length > 24) state.empire.worldNews.length = 24;
}

// Generate contract/trial offers (analogous to Actor Empire Auditions)
export function generateTrialOffers(state) {
  ensureEmpireFields(state);
  const agent = getAgentTier(state);
  const p = state.player;
  const bonusMult = 1 + agent.bonusPct / 100;
  const basePay = Math.round((30000 + p.ovr * 2400 + p.fame * 3200) * bonusMult);

  return [
    {
      id: "trial_overseas",
      title: "Overseas T20 Wildcard Trial",
      desc: "High-visibility short stint abroad · boosts Fame & Power",
      minOvr: 55,
      payUsd: Math.round(basePay * 0.55),
      fameGain: 5,
      successChance: clamp(0.45 + (p.ovr - 55) * 0.015 + agent.bonusPct * 0.004, 0.25, 0.92),
    },
    {
      id: "trial_brand_amb",
      title: "Global Campaign Audition (Shoot & Ad)",
      desc: "Front a stadium billboard commercial with your agent",
      minOvr: 45,
      payUsd: Math.round(basePay * 0.42),
      fameGain: 8,
      successChance: clamp(0.48 + (p.fame - 15) * 0.012 + agent.bonusPct * 0.005, 0.28, 0.94),
    },
    {
      id: "trial_marquee",
      title: "Marquee League Captaincy Pitch",
      desc: "Pitch owners to lead a star-studded franchise XI",
      minOvr: 70,
      payUsd: Math.round(basePay * 1.15),
      fameGain: 12,
      successChance: clamp(0.32 + (getMasteryAverage(state) - 30) * 0.014 + agent.bonusPct * 0.005, 0.2, 0.88),
    },
  ];
}

// Create a custom Zocial highlight poster post
export function publishZocialPost(state, { title, tagline, themeId }) {
  ensureEmpireFields(state);
  const p = state.player;
  const theme = POSTER_THEMES.find((t) => t.id === themeId) || POSTER_THEMES[0];
  const baseReach = Math.max(800, state.empire.social.followers * (0.25 + Math.random() * 0.45));
  const viralMult = Math.random() < 0.16 ? randInt(3, 6) : 1;
  const views = Math.round(baseReach * viralMult);
  const likes = Math.round(views * (0.09 + Math.random() * 0.12));
  const newFollowers = Math.round(likes * (0.18 + Math.random() * 0.15));

  state.empire.social.followers += newFollowers;
  if (state.empire.social.accounts && state.empire.social.accounts.gram) {
    state.empire.social.accounts.gram.followers += newFollowers;
    state.empire.social.accounts.gram.posts++;
  }
  state.empire.social.followers = getTotalSocialFollowers(state);
  const post = {
    id: `post_${Date.now()}`,
    title: title.trim() || `${p.name} Matchday`,
    tagline: tagline.trim() || "Chasing greatness under the lights.",
    themeBg: theme.bg,
    views,
    likes,
    viral: viralMult > 1,
    year: state.year,
    age: p.age,
  };
  state.empire.social.posts.unshift(post);
  if (state.empire.social.posts.length > 18) state.empire.social.posts.length = 18;

  p.fame = clamp(p.fame + (viralMult > 1 ? 5 : 2));
  p.happiness = clamp(p.happiness + (viralMult > 1 ? 8 : 3));
  return { post, newFollowers };
}
