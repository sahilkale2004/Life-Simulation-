// v1.5.0 Indian-Context Real-Life Systems: Underworld/Tihar, Health/Ayurveda, Dating/Big Fat Wedding, Real Estate Flipping & Startup IPO
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const INDIAN_CRIMES = [
  { id: "crypto_scam", name: "Fake Crypto Token Launch", payoutUsd: 420000, risk: 0.42, jailYrs: 4 },
  { id: "hawala", name: "Underground Hawala Transfer", payoutUsd: 260000, risk: 0.32, jailYrs: 3 },
  { id: "luxury_smuggle", name: "Duty-Free Supercar / Gold Smuggling", payoutUsd: 650000, risk: 0.48, jailYrs: 5 },
  { id: "satta", name: "Illegal Cricket Satta Syndicate", payoutUsd: 950000, risk: 0.55, jailYrs: 7 },
  { id: "extortion", name: "Underworld Hafta / Protection Racket", payoutUsd: 540000, risk: 0.44, jailYrs: 5 },
  { id: "benami", name: "Benami Black-Money Land Grab", payoutUsd: 1250000, risk: 0.58, jailYrs: 8 },
];

export const HIRED_CRIMINALS = [
  {
    id: "hitman",
    name: "Hire Supari Hitman (Underworld Enforcer)",
    costUsd: 350000,
    desc: "Silence a rival or blackmailer (+$900K seized assets, 38% life-jail risk)",
  },
  {
    id: "hacker",
    name: "Hire Dark-Web Cyber Hacker Crew",
    costUsd: 140000,
    desc: "Wipe criminal record & siphon $380K from offshore accounts (28% risk)",
  },
  {
    id: "fixer_cop",
    name: "Bribe Corrupt Syndicate Inspector",
    costUsd: 110000,
    desc: "Buy police protection (halves next raid risk & +$180K cut)",
  },
  {
    id: "cartel_smuggler",
    name: "Hire D-Company Smuggling Syndicate",
    costUsd: 260000,
    desc: "Run international contraband route (+$850K payout, 35% risk)",
  },
];

export const DATING_PROFILES = [
  { name: "Ananya Singhania", job: "South Mumbai Art Curator", netWorthUsd: 4200000, looks: 90, vibe: "Art & Yachts" },
  { name: "Kabir Malhotra", job: "Bangalore AI Startup Founder", netWorthUsd: 12000000, looks: 82, vibe: "Tech & Coffee" },
  { name: "Rhea Oberoi", job: "Bollywood Lead Choreographer", netWorthUsd: 1800000, looks: 92, vibe: "Cinema & Travel" },
  { name: "Siddharth Verma", job: "Delhi IAS Officer", netWorthUsd: 350000, looks: 80, vibe: "Policy & Classics" },
  { name: "Meera Nair", job: "Corporate M&A Partner", netWorthUsd: 3100000, looks: 85, vibe: "Fine Dining & Wine" },
];

export const RENTAL_PROPERTIES = [
  { id: "bandra_3bhk", name: "Bandra West 3BHK Flat (Mumbai)", costUsd: 1450000, rentUsd: 58000 },
  { id: "dlf_pent", name: "DLF Camellias Penthouse (Gurgaon)", costUsd: 4800000, rentUsd: 210000 },
  { id: "goa_villa", name: "Assagao Heritage Villa (Goa)", costUsd: 980000, rentUsd: 72000 },
  { id: "blr_tech", name: "Indiranagar Commercial Floor (Bengaluru)", costUsd: 2200000, rentUsd: 165000 },
];

export const STARTUP_IDEAS = [
  { id: "qcomm", name: "ZapKart (10-Min Quick Commerce)", seedCostUsd: 150000 },
  { id: "upi_fin", name: "BharatPay Pro (UPI FinTech)", seedCostUsd: 220000 },
  { id: "d2c_ayur", name: "VedaGlow (D2C Ayurveda)", seedCostUsd: 95000 },
  { id: "edtech_ai", name: "GuruAI (Vernacular EdTech)", seedCostUsd: 120000 },
];

export function ensureIndianPackFields(state) {
  if (!state.indPack) {
    state.indPack = {
      jailYearsLeft: 0,
      prisonName: "Tihar Jail",
      criminalRecord: 0,
      wellnessScore: 70,
      addiction: null, // null | "Late-Night Partying" | "High-Stakes Gambling"
      rentals: [], // { uid, name, valueUsd, rentUsd, renovated }
      startup: null, // { name, stage: 1..4, valuationUsd, equityPct }
      policeProtection: false,
      hiredCrewCount: 0,
    };
  }
  return state.indPack;
}

export function commitCrimeAction(state, crimeId) {
  const ip = ensureIndianPackFields(state);
  if (ip.jailYearsLeft > 0) return { ok: false, msg: `You're locked up in ${ip.prisonName} (${ip.jailYearsLeft} yrs left).` };
  const cr = INDIAN_CRIMES.find((c) => c.id === crimeId);
  if (!cr) return { ok: false, msg: "Unknown hustle." };

  const effectiveRisk = ip.policeProtection ? cr.risk * 0.5 : cr.risk;
  ip.policeProtection = false;
  if (Math.random() < effectiveRisk) {
    ip.jailYearsLeft = cr.jailYrs;
    ip.prisonName = state.player.countryId === "IND" ? pickRandom(["Tihar Jail (Delhi)", "Arthur Road Jail (Mumbai)"]) : "Maximum Security Prison";
    ip.criminalRecord += 1;
    state.player.reputation = clamp(state.player.reputation - 28);
    state.player.happiness = clamp(state.player.happiness - 22);
    return { ok: false, msg: `🚨 BUSTED! Enforcement agencies raided your ${cr.name}! Sentenced to ${cr.jailYrs} years in ${ip.prisonName}.` };
  }
  state.player.cashUsd += cr.payoutUsd;
  state.player.reputation = clamp(state.player.reputation - 6);
  return { ok: true, msg: `🕶️ Pulled off ${cr.name}! Cleared ${formatMoney(cr.payoutUsd, state.player.countryId)} off the books.` };
}

export function hireBailLawyer(state) {
  const ip = ensureIndianPackFields(state);
  if (ip.jailYearsLeft <= 0) return { ok: false, msg: "You are not in jail." };
  const fee = 180000;
  if (state.player.cashUsd < fee) return { ok: false, msg: `Senior Supreme Court Advocate fee is ${formatMoney(fee, state.player.countryId)}.` };
  state.player.cashUsd -= fee;
  if (Math.random() < 0.65) {
    ip.jailYearsLeft = 0;
    return { ok: true, msg: `⚖️ BAIL GRANTED! Senior Advocate secured your immediate release from ${ip.prisonName}!` };
  }
  return { ok: false, msg: "⚖️ Bail plea rejected by the bench. Serve out or appeal next year." };
}

export function hireCriminalAction(state, hireId) {
  const ip = ensureIndianPackFields(state);
  if (ip.jailYearsLeft > 0) return { ok: false, msg: `Locked in ${ip.prisonName} — use Bail or Prison Break.` };
  const hc = HIRED_CRIMINALS.find((h) => h.id === hireId);
  if (!hc) return { ok: false, msg: "Syndicate contact unavailable." };
  if (state.player.cashUsd < hc.costUsd) return { ok: false, msg: `Need ${formatMoney(hc.costUsd, state.player.countryId)} upfront.` };
  state.player.cashUsd -= hc.costUsd;
  ip.hiredCrewCount += 1;

  if (hireId === "hitman") {
    if (Math.random() < 0.38) {
      ip.jailYearsLeft = 14;
      ip.prisonName = state.player.countryId === "IND" ? "Tihar Jail (High-Security Ward)" : "Maximum Security Prison";
      ip.criminalRecord += 2;
      state.player.reputation = clamp(state.player.reputation - 40);
      return { ok: false, msg: `🚨 STF ENCOUNTER & ARREST! Your hired supari hitman flipped and named you! Sentenced to 14 years in ${ip.prisonName}.` };
    }
    state.player.cashUsd += 900000;
    state.player.reputation = clamp(state.player.reputation - 10);
    return { ok: true, msg: `🕶️ Supari contract executed cleanly. Rival eliminated & ${formatMoney(900000, state.player.countryId)} recovered.` };
  }
  if (hireId === "hacker") {
    if (Math.random() < 0.28) {
      ip.jailYearsLeft = 4;
      ip.prisonName = "Arthur Road Jail (Mumbai)";
      ip.criminalRecord += 1;
      return { ok: false, msg: `🚨 CYBER CELL TRACE! Hackers were traced to your IP — jailed 4 years!` };
    }
    ip.criminalRecord = 0;
    state.player.cashUsd += 380000;
    return { ok: true, msg: `💻 Cyber crew wiped your criminal record & siphoned ${formatMoney(380000, state.player.countryId)}!` };
  }
  if (hireId === "fixer_cop") {
    ip.policeProtection = true;
    state.player.cashUsd += 180000;
    return { ok: true, msg: `🚓 Corrupt Inspector on payroll! Raid risk halved for your next hustle + ${formatMoney(180000, state.player.countryId)} kickback.` };
  }
  // cartel_smuggler
  if (Math.random() < 0.35) {
    ip.jailYearsLeft = 6;
    ip.prisonName = "Tihar Jail (Delhi)";
    ip.criminalRecord += 1;
    return { ok: false, msg: `🚨 DRI CUSTOMS BUST! Contraband shipment seized — 6 years in Tihar Jail.` };
  }
  state.player.cashUsd += 850000;
  return { ok: true, msg: `🚢 Smuggling cartel delivered the shipment! Cleared ${formatMoney(850000, state.player.countryId)}.` };
}

export function attemptPrisonBreak(state) {
  const ip = ensureIndianPackFields(state);
  if (ip.jailYearsLeft <= 0) return { ok: false, msg: "Not in jail." };
  const cost = 95000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)} to bribe guards.` };
  state.player.cashUsd -= cost;
  if (Math.random() < 0.45) {
    ip.jailYearsLeft = 0;
    state.player.reputation = clamp(state.player.reputation - 15);
    return { ok: true, msg: `🏃 BRIBED GUARDS & ESCAPED ${ip.prisonName}! You're back on the streets.` };
  }
  ip.jailYearsLeft += 3;
  return { ok: false, msg: `🚨 Escape foiled! Sentence extended by +3 years in ${ip.prisonName}.` };
}

export function doWellnessTreatment(state, kind) {
  const ip = ensureIndianPackFields(state);
  const costs = { yoga: 18000, therapy: 12000, cosmetic: 35000, longevity: 140000, rehab: 45000 };
  const cost = costs[kind] || 15000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  if (kind === "yoga") {
    state.player.health = clamp(state.player.health + 8);
    state.player.happiness = clamp(state.player.happiness + 8);
    return { ok: true, msg: "🧘 Completed Rishikesh Yoga & Ayurveda Retreat! Health +8, Happiness +8." };
  }
  if (kind === "therapy") {
    state.player.happiness = clamp(state.player.happiness + 10);
    state.player.discipline = clamp(state.player.discipline + 5);
    return { ok: true, msg: "🧠 Confidential Therapy session helped clear burnout. Happiness +10." };
  }
  if (kind === "cosmetic") {
    state.player.fame = clamp(state.player.fame + 4);
    state.player.happiness = clamp(state.player.happiness + 6);
    return { ok: true, msg: "✨ Celebrity Grooming & Hair Restoration complete! Fame +4." };
  }
  if (kind === "rehab") {
    ip.addiction = null;
    state.player.health = clamp(state.player.health + 12);
    return { ok: true, msg: "🏥 Completed 30-day Rehab! Overcame addiction and restored Health +12." };
  }
  state.player.health = clamp(state.player.health + 14);
  ip.wellnessScore = clamp(ip.wellnessScore + 15);
  return { ok: true, msg: "🧬 Swiss/Mumbai Stem-Cell Longevity protocol complete! Health +14." };
}

export function matchDatingProfile(state, idx) {
  const prof = DATING_PROFILES[idx];
  if (!prof) return { ok: false, msg: "Profile unavailable." };
  if (Math.random() < 0.25 && state.player.fame < 20) {
    return { ok: false, msg: `💔 ${prof.name} left you on read! Build Fame or Net Worth first.` };
  }
  state.partner = {
    name: prof.name,
    job: prof.job,
    age: Math.max(20, state.player.age + randInt(-3, 3)),
    bond: 82,
    married: false,
    prenup: false,
    isCeleb: prof.netWorthUsd >= 2000000,
    incomeUsd: Math.round(prof.netWorthUsd * 0.08),
    yearsTogether: 0,
  };
  state.player.happiness = clamp(state.player.happiness + 10);
  return { ok: true, msg: `💘 Matched with ${prof.name} (${prof.job})! Now dating.` };
}

export function hostIndianWedding(state, tier) {
  if (!state.partner) return { ok: false, msg: "Find a partner first!" };
  if (state.partner.married) return { ok: false, msg: "Already married!" };
  const cost = tier === "palace" ? 850000 : tier === "goa" ? 220000 : 5000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Wedding tier costs ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  state.partner.married = true;
  state.partner.bond = clamp(state.partner.bond + 14);
  const fameGain = tier === "palace" ? 12 : tier === "goa" ? 6 : 1;
  state.player.fame = clamp(state.player.fame + fameGain);
  state.player.happiness = clamp(state.player.happiness + 14);
  const label = tier === "palace" ? "Udaipur Royal Palace Big Fat Wedding" : tier === "goa" ? "Goa Sunset Beach Wedding" : "Simple Court Marriage";
  return { ok: true, msg: `💍 Celebrated your ${label} with ${state.partner.name}! Fame +${fameGain}.` };
}

export function buyRentalProperty(state, propId) {
  const ip = ensureIndianPackFields(state);
  const pr = RENTAL_PROPERTIES.find((p) => p.id === propId);
  if (!pr) return { ok: false, msg: "Property not found." };
  if (state.player.cashUsd < pr.costUsd) return { ok: false, msg: `Need ${formatMoney(pr.costUsd, state.player.countryId)}.` };
  state.player.cashUsd -= pr.costUsd;
  ip.rentals.push({ uid: `rent_${Date.now()}`, name: pr.name, valueUsd: pr.costUsd, rentUsd: pr.rentUsd, renovated: false });
  return { ok: true, msg: `🏠 Bought ${pr.name} for ${formatMoney(pr.costUsd, state.player.countryId)}! Earning ${formatMoney(pr.rentUsd, state.player.countryId)}/yr rent.` };
}

export function renovateAndFlipRental(state, uid, sellNow = false) {
  const ip = ensureIndianPackFields(state);
  const idx = ip.rentals.findIndex((r) => r.uid === uid);
  if (idx < 0) return { ok: false, msg: "Property not found." };
  const r = ip.rentals[idx];
  if (sellNow) {
    ip.rentals.splice(idx, 1);
    state.player.cashUsd += r.valueUsd;
    return { ok: true, msg: `💰 Flipped ${r.name} for ${formatMoney(r.valueUsd, state.player.countryId)}!` };
  }
  if (r.renovated) return { ok: false, msg: "Already renovated!" };
  const renoCost = Math.round(r.valueUsd * 0.12);
  if (state.player.cashUsd < renoCost) return { ok: false, msg: `Renovation costs ${formatMoney(renoCost, state.player.countryId)}.` };
  state.player.cashUsd -= renoCost;
  r.renovated = true;
  r.valueUsd = Math.round(r.valueUsd * 1.32);
  r.rentUsd = Math.round(r.rentUsd * 1.25);
  return { ok: true, msg: `🔨 Renovated ${r.name}! Market value jumped to ${formatMoney(r.valueUsd, state.player.countryId)}.` };
}

export function launchOrGrowStartup(state, ideaId = null) {
  const ip = ensureIndianPackFields(state);
  if (!ip.startup) {
    const idea = STARTUP_IDEAS.find((i) => i.id === ideaId) || STARTUP_IDEAS[0];
    if (state.player.cashUsd < idea.seedCostUsd) return { ok: false, msg: `Seed capital requires ${formatMoney(idea.seedCostUsd, state.player.countryId)}.` };
    state.player.cashUsd -= idea.seedCostUsd;
    ip.startup = { name: idea.name, stage: 1, valuationUsd: idea.seedCostUsd * 4, equityPct: 80 };
    return { ok: true, msg: `🚀 Founded ${idea.name}! Seed Valuation: ${formatMoney(ip.startup.valuationUsd, state.player.countryId)}.` };
  }
  const st = ip.startup;
  if (st.stage === 1) {
    st.stage = 2;
    st.valuationUsd = Math.round(st.valuationUsd * 4.5);
    st.equityPct = 58;
    return { ok: true, msg: `🦈 Pitched on Shark Tank India & raised Series A! ${st.name} valued at ${formatMoney(st.valuationUsd, state.player.countryId)}.` };
  }
  if (st.stage === 2) {
    st.stage = 3;
    st.valuationUsd = Math.round(st.valuationUsd * 6);
    st.equityPct = 42;
    return { ok: true, msg: `🦄 UNICORN STATUS! Raised Series B for ${st.name} — Valuation: ${formatMoney(st.valuationUsd, state.player.countryId)}!` };
  }
  // Ring NSE/BSE IPO Bell!
  const cashout = Math.round(st.valuationUsd * (st.equityPct / 100) * 1.4);
  state.player.cashUsd += cashout;
  state.player.fame = clamp(state.player.fame + 14);
  const name = st.name;
  ip.startup = null;
  return { ok: true, msg: `🔔 RANG THE NSE/BSE IPO BELL! ${name} listed publicly — your founder stake cashed out ${formatMoney(cashout, state.player.countryId)}!` };
}

export function tickIndianPackYear(state) {
  const ip = ensureIndianPackFields(state);
  const logs = [];
  if (ip.jailYearsLeft > 0) {
    ip.jailYearsLeft -= 1;
    if (ip.jailYearsLeft === 0) logs.push(`🔓 Released from ${ip.prisonName} after serving your sentence.`);
    else logs.push(`⛓️ Serving sentence in ${ip.prisonName} (${ip.jailYearsLeft} yr(s) remaining).`);
  }
  if (ip.rentals.length) {
    let totalRent = 0;
    ip.rentals.forEach((r) => {
      r.valueUsd = Math.round(r.valueUsd * 1.06);
      totalRent += r.rentUsd;
    });
    state.player.cashUsd += totalRent;
    logs.push(`🏠 Real Estate Rentals collected <strong>+${formatMoney(totalRent, state.player.countryId)}</strong>.`);
  }
  return logs;
}
