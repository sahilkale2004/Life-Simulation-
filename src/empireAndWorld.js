// Private banking, Family Office, Luxury Hobbies, VC startups, Sister Franchises, Academy, Honors & AI Rivals
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const LUXURY_HOBBIES = [
  { id: "stud_farm", name: "Championship Racehorse Stud Farm", costUsd: 6500000, annualUsd: 420000, fame: 4 },
  { id: "michelin", name: "Michelin-Star Restaurant Group", costUsd: 9000000, annualUsd: 780000, fame: 5 },
  { id: "art_vault", name: "Blue-Chip Contemporary Art Vault", costUsd: 14000000, annualUsd: 600000, fame: 4 },
  { id: "gt_team", name: "GT3 Supercar Racing Team", costUsd: 24000000, annualUsd: -900000, fame: 10 },
  { id: "private_island", name: "Private Tropical Island", costUsd: 65000000, annualUsd: -1400000, fame: 14 },
];

export const SISTER_FRANCHISES = [
  { id: "sa20_cape", name: "Cape Town Royals (SA20)", costUsd: 18000000, annualUsd: 2400000 },
  { id: "mlc_ny", name: "New York Super Kings (MLC)", costUsd: 28000000, annualUsd: 3800000 },
  { id: "ilt20_ad", name: "Abu Dhabi Titans (ILT20)", costUsd: 22000000, annualUsd: 3000000 },
  { id: "hundred_ldn", name: "London Heritage XI (The Hundred)", costUsd: 34000000, annualUsd: 4400000 },
];

export const VC_STARTUPS = [
  { id: "fantasy_ai", name: "Fantasy11 AI", askUsd: 350000, sector: "SportsTech" },
  { id: "ev_scooter", name: "VoltMobility EV", askUsd: 750000, sector: "CleanTech" },
  { id: "protein_bar", name: "CreaseFuel Nutrition", askUsd: 200000, sector: "Consumer" },
  { id: "fintech_pay", name: "SwiftPay Ledger", askUsd: 1200000, sector: "FinTech" },
];

export const STATE_HONORS_BY_COUNTRY = {
  ind: { mid: "Padma Shri", top: "Bharat Ratna" },
  aus: { mid: "Order of Australia (OAM)", top: "Companion of Order of Australia" },
  eng: { mid: "OBE", top: "Sir / Knighthood" },
  pak: { mid: "Tamgha-e-Imtiaz", top: "Sitara-e-Imtiaz" },
  rsa: { mid: "Order of Ikhamanga (Silver)", top: "Order of Ikhamanga (Gold)" },
  nz: { mid: "MNZM", top: "Knight Companion (KNZM)" },
  wi: { mid: "Order of Excellence", top: "Caricom Sports Legend" },
  sl: { mid: "Deshamanya", top: "Sri Lankabhimanya" },
};

export function ensureEmpireWorldFields(state) {
  if (!state.v12) state.v12 = {};
  const v = state.v12;
  if (!v.bankingMode) v.bankingMode = "onshore"; // onshore | offshore
  if (typeof v.familyOfficeActive !== "boolean") v.familyOfficeActive = false;
  if (!Array.isArray(v.luxuryHobbies)) v.luxuryHobbies = [];
  if (!Array.isArray(v.sisterFranchises)) v.sisterFranchises = [];
  if (!Array.isArray(v.vcPortfolio)) v.vcPortfolio = [];
  if (typeof v.academyLevel !== "number") v.academyLevel = 0;
  if (!v.stadiumStandName) v.stadiumStandName = null;
  if (!Array.isArray(v.stateHonors)) v.stateHonors = [];
  if (typeof v.bronzeStatue !== "boolean") v.bronzeStatue = false;
  if (!v.rivalProdigy) {
    v.rivalProdigy = {
      name: "Vikramaditya Rao",
      country: "AUS",
      intlRuns: 0,
      intlWkts: 0,
      ovr: 46,
      h2hMeetings: 0,
      h2hWins: 0,
    };
  }
  if (!Array.isArray(v.fanTicker)) {
    v.fanTicker = [
      "@CricketPulse: Keep an eye on this young prodigy in the nets today!",
    ];
  }
  return v;
}

export function pushFanTicker(state, line) {
  const v = ensureEmpireWorldFields(state);
  v.fanTicker.unshift(line);
  if (v.fanTicker.length > 10) v.fanTicker.pop();
}

export function buyLuxuryHobby(state, hobbyId) {
  const v = ensureEmpireWorldFields(state);
  const h = LUXURY_HOBBIES.find((x) => x.id === hobbyId);
  if (!h) return { ok: false, msg: "Hobby not found." };
  if (v.luxuryHobbies.some((x) => x.id === hobbyId)) return { ok: false, msg: `Already own ${h.name}.` };
  if (state.player.cashUsd < h.costUsd) return { ok: false, msg: `Need ${formatMoney(h.costUsd)}.` };
  state.player.cashUsd -= h.costUsd;
  v.luxuryHobbies.push({ ...h, yearBought: state.year });
  state.player.fame = clamp(state.player.fame + h.fame);
  state.player.happiness = clamp(state.player.happiness + 7);
  return { ok: true, msg: `🏆 Acquired ${h.name} for ${formatMoney(h.costUsd)}! Fame +${h.fame}.` };
}

export function buySisterFranchise(state, franId) {
  const v = ensureEmpireWorldFields(state);
  const f = SISTER_FRANCHISES.find((x) => x.id === franId);
  if (!f) return { ok: false, msg: "Franchise not found." };
  if (v.sisterFranchises.some((x) => x.id === franId)) return { ok: false, msg: `Already own ${f.name}.` };
  if (state.player.cashUsd < f.costUsd) return { ok: false, msg: `Need ${formatMoney(f.costUsd)}.` };
  state.player.cashUsd -= f.costUsd;
  v.sisterFranchises.push({ ...f, yearBought: state.year });
  state.player.fame = clamp(state.player.fame + 8);
  return { ok: true, msg: `🏟️ Global Franchise Empire expanded! Bought ${f.name} for ${formatMoney(f.costUsd)}.` };
}

export function investVcStartup(state, startupId) {
  const v = ensureEmpireWorldFields(state);
  const st = VC_STARTUPS.find((x) => x.id === startupId);
  if (!st) return { ok: false, msg: "Startup not found." };
  if (state.player.cashUsd < st.askUsd) return { ok: false, msg: `Need ${formatMoney(st.askUsd)}.` };
  state.player.cashUsd -= st.askUsd;
  v.vcPortfolio.push({
    uid: `vc_${Date.now()}`,
    name: st.name,
    sector: st.sector,
    investedUsd: st.askUsd,
    status: "active", // active | exited | failed
    valueUsd: st.askUsd,
  });
  return { ok: true, msg: `🚀 Angel invested ${formatMoney(st.askUsd)} in ${st.name} (${st.sector})!` };
}

export function buildOrUpgradeAcademy(state) {
  const v = ensureEmpireWorldFields(state);
  const nextLv = v.academyLevel + 1;
  if (nextLv > 5) return { ok: false, msg: "Dynasty Academy is already Lv.5 World-Class." };
  const cost = nextLv * 1200000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost)} for Academy Lv.${nextLv}.` };
  state.player.cashUsd -= cost;
  v.academyLevel = nextLv;
  state.player.reputation = clamp(state.player.reputation + 5);
  return { ok: true, msg: `🏏 Built/Upgraded Dynasty Cricket Academy to Lv.${nextLv}! Wonderkid scouts unlocked.` };
}

export function sponsorStadiumStand(state) {
  const v = ensureEmpireWorldFields(state);
  if (v.stadiumStandName) return { ok: false, msg: `Already named: ${v.stadiumStandName}.` };
  const cost = 8000000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost)} for Stadium Naming Rights.` };
  state.player.cashUsd -= cost;
  v.stadiumStandName = `${state.player.name} Pavilion`;
  state.player.fame = clamp(state.player.fame + 9);
  return { ok: true, msg: `🏟️ Unveiled the "${v.stadiumStandName}" at your home international stadium!` };
}

export function tickWorldAndEmpireYear(state) {
  const v = ensureEmpireWorldFields(state);
  const logs = [];

  // 1. Sister franchises & luxury hobbies net income
  let extraNet = 0;
  v.sisterFranchises.forEach((f) => { extraNet += f.annualUsd || 0; });
  v.luxuryHobbies.forEach((h) => { extraNet += h.annualUsd || 0; });
  if (v.academyLevel > 0) extraNet += v.academyLevel * 180000;
  if (extraNet !== 0) state.player.cashUsd += extraNet;

  // 2. VC Startup resolution
  v.vcPortfolio.forEach((deal) => {
    if (deal.status !== "active") return;
    const roll = Math.random();
    if (roll < 0.08) {
      deal.status = "exited";
      const payout = deal.investedUsd * randInt(18, 50);
      deal.valueUsd = payout;
      state.player.cashUsd += payout;
      logs.push(`🦄 UNICORN EXIT! ${deal.name} got acquired — your angel check returned ${formatMoney(payout)}!`);
    } else if (roll < 0.34) {
      deal.status = "failed";
      deal.valueUsd = 0;
      logs.push(`📉 Startup ${deal.name} shut down. Your ${formatMoney(deal.investedUsd)} angel stake went to $0.`);
    }
  });

  // 3. Offshore tax audit risk
  if (v.bankingMode === "offshore" && Math.random() < 0.14) {
    const fine = Math.round(Math.max(150000, state.player.cashUsd * 0.08));
    state.player.cashUsd -= fine;
    state.player.reputation = clamp(state.player.reputation - 8);
    logs.push(`🚨 TAX AUTHORITY RAID! Offshore accounts flagged — paid ${formatMoney(fine)} in penalties & back taxes.`);
  }

  // 4. AI Rival Superstar progression + H2H
  const rv = v.rivalProdigy;
  if (state.player.age >= 18 && state.player.age <= 39) {
    rv.ovr = clamp(rv.ovr + randInt(1, 3), 40, 96);
    rv.intlRuns += randInt(420, 1450);
    rv.intlWkts += randInt(4, 34);
    if (state.career.internationalCap && Math.random() < 0.45) {
      rv.h2hMeetings += 1;
      const youWon = state.player.form + state.player.skills.batting > rv.ovr + randInt(-12, 12);
      if (youWon) rv.h2hWins += 1;
    }
  }

  // 5. State honors & Bronze Statue
  const honors = STATE_HONORS_BY_COUNTRY[state.player.countryId] || { mid: "National Sports Honor", top: "Supreme National Honor" };
  const intlRuns = state.stats.test.runs + state.stats.odi.runs + state.stats.t20i.runs;
  const intlWkts = state.stats.test.wickets + state.stats.odi.wickets + state.stats.t20i.wickets;
  if ((intlRuns >= 6000 || intlWkts >= 250) && !v.stateHonors.includes(honors.mid)) {
    v.stateHonors.push(honors.mid);
    state.player.fame = clamp(state.player.fame + 6);
    logs.push(`🎖️ STATE HONOR: Conferred with the prestigious ${honors.mid}!`);
  }
  if ((intlRuns >= 15000 || intlWkts >= 550 || state.career.trophies.length >= 4) && !v.stateHonors.includes(honors.top)) {
    v.stateHonors.push(honors.top);
    state.player.fame = clamp(state.player.fame + 10);
    logs.push(`👑 HIGHEST CIVILIAN HONOR: Awarded ${honors.top} by the Head of State!`);
  }
  if (state.retired && !v.bronzeStatue && (intlRuns >= 12000 || intlWkts >= 450)) {
    v.bronzeStatue = true;
    state.player.fame = clamp(state.player.fame + 8);
    logs.push(`🗿 A life-size bronze statue of ${state.player.name} was unveiled outside your home stadium!`);
  }

  // 6. Fan news ticker update
  if (state.career.internationalCap && !state.retired) {
    pushFanTicker(
      state,
      pickRandom([
        `@${state.player.name.replace(/\s+/g, "")}FC: What a knock on a tough track! Pure class.`,
        `@CricketPundit: ${state.player.name} vs ${rv.name} is the greatest rivalry of this era!`,
        `@BoardWatch: Selectors keeping close tabs on ${state.player.name}'s form (${state.player.form}%).`,
      ])
    );
  }

  return logs;
}
