// v2.0.0 Hyper-Realism & UX: Staff, Drivers, Bodyguards, Security Vehicles, CIBIL Score, Health Insurance, Macro News & Family Events
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const STAFF_CATALOG = [
  { id: "driver", name: "Personal Chauffeur / Driver", annualUsd: 18000, desc: "Prevents road-rage incidents & traffic fines" },
  { id: "chef", name: "Private Chef & Nutritionist", annualUsd: 32000, desc: "+3 Health & +2 Fitness every year" },
  { id: "bodyguard", name: "Ex-NSG / Armed Bodyguard Squad", annualUsd: 95000, desc: "Blocks extortion, paparazzi ambushes & hitman attacks" },
  { id: "pr_mgr", name: "Celebrity PR & Crisis Manager", annualUsd: 65000, desc: "Cuts scandal reputation losses by 50% · +2 Fame/yr" },
  { id: "butler", name: "Estate Butler & House Staff", annualUsd: 40000, desc: "Manages mansions/palaces smoothly (+3 Happiness/yr)" },
];

export const SECURITY_VEHICLES = [
  { id: "arm_fortuner", name: "Armored Toyota Fortuner Legender (B6)", costUsd: 145000, upkeepUsd: 4500, securityPts: 20 },
  { id: "arm_rover", name: "Armored Range Rover Sentinel", costUsd: 520000, upkeepUsd: 14000, securityPts: 35 },
  { id: "convoy_3", name: "3-SUV Black-Cat Escort Convoy + Jammer", costUsd: 620000, upkeepUsd: 22000, securityPts: 45 },
  { id: "maybach_guard", name: "Bulletproof Mercedes-Maybach S680 Guard (VR10)", costUsd: 850000, upkeepUsd: 26000, securityPts: 55 },
];

export const MACRO_NEWS_HEADLINES = [
  { headline: "RBI cuts repo rate by 50 bps — home & business EMIs ease across India!", cashMod: 0, repMod: 0 },
  { headline: "Mumbai & Gurgaon luxury real estate surges +12% on NRI inflows!", cashMod: 0, repMod: 0 },
  { headline: "Global tech slowdown triggers hiring freeze across major startups.", cashMod: 0, repMod: 0 },
  { headline: "BCCI & ICC announce record $6.2B media rights cycle!", cashMod: 0, repMod: 0 },
];

export function ensureLifeExpFields(state) {
  if (!state.lifeExp) {
    state.lifeExp = {
      staff: [], // ids from STAFF_CATALOG
      securityVehicles: [], // { id, name, costUsd, upkeepUsd, securityPts }
      creditScore: 720, // 300 - 900 CIBIL
      hasHealthInsurance: false,
      medicalCondition: null, // null | "Slip Disc" | "High Blood Pressure" | "ACL Strain"
      latestNews: MACRO_NEWS_HEADLINES[0].headline,
    };
  }
  return state.lifeExp;
}

export function getSecurityRating(state) {
  const le = ensureLifeExpFields(state);
  let pts = le.staff.includes("bodyguard") ? 45 : 0;
  le.securityVehicles.forEach((v) => { pts += v.securityPts || 15; });
  return clamp(pts, 0, 100);
}

export function getStaffAndSecurityCostUsd(state) {
  const le = ensureLifeExpFields(state);
  let total = le.hasHealthInsurance ? 6000 : 0;
  le.staff.forEach((id) => {
    const s = STAFF_CATALOG.find((x) => x.id === id);
    if (s) total += s.annualUsd;
  });
  le.securityVehicles.forEach((v) => {
    total += v.upkeepUsd || 0;
  });
  return total;
}

export function hireOrFireStaff(state, staffId) {
  const le = ensureLifeExpFields(state);
  const st = STAFF_CATALOG.find((x) => x.id === staffId);
  if (!st) return { ok: false, msg: "Staff role not found." };
  const idx = le.staff.indexOf(staffId);
  if (idx >= 0) {
    le.staff.splice(idx, 1);
    return { ok: true, msg: `Dismissed ${st.name}.` };
  }
  le.staff.push(staffId);
  return { ok: true, msg: `✅ Hired ${st.name} (${formatMoney(st.annualUsd, state.player.countryId)}/yr)!` };
}

export function buySecurityVehicle(state, vehId) {
  const le = ensureLifeExpFields(state);
  const vh = SECURITY_VEHICLES.find((x) => x.id === vehId);
  if (!vh) return { ok: false, msg: "Vehicle not found." };
  if (le.securityVehicles.some((v) => v.id === vehId)) return { ok: false, msg: `Already own ${vh.name}.` };
  if (state.player.cashUsd < vh.costUsd) return { ok: false, msg: `Need ${formatMoney(vh.costUsd, state.player.countryId)}.` };
  state.player.cashUsd -= vh.costUsd;
  le.securityVehicles.push({ ...vh });
  state.player.fame = clamp(state.player.fame + 3);
  return { ok: true, msg: `🛡️ Purchased ${vh.name}! Security Rating: ${getSecurityRating(state)}%.` };
}

export function toggleHealthInsurance(state) {
  const le = ensureLifeExpFields(state);
  le.hasHealthInsurance = !le.hasHealthInsurance;
  return {
    ok: true,
    msg: le.hasHealthInsurance ? "🏥 Health Insurance active ($6K/yr — covers 85% of hospital bills)." : "Cancelled Health Insurance.",
  };
}

export function treatMedicalCondition(state) {
  const le = ensureLifeExpFields(state);
  if (!le.medicalCondition) return { ok: false, msg: "No active medical condition." };
  const rawCost = 32000;
  const cost = le.hasHealthInsurance ? Math.round(rawCost * 0.15) : rawCost;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Treatment costs ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  const cured = le.medicalCondition;
  le.medicalCondition = null;
  state.player.health = clamp(state.player.health + 12);
  return { ok: true, msg: `🩺 Treated ${cured} for ${formatMoney(cost, state.player.countryId)}${le.hasHealthInsurance ? " (85% covered by insurance)" : ""}! Health +12.` };
}

export function tickLifeExperienceYear(state) {
  const le = ensureLifeExpFields(state);
  const logs = [];
  const p = state.player;

  // Macro news update
  le.latestNews = pickRandom(MACRO_NEWS_HEADLINES).headline;

  // Staff yearly perks
  if (le.staff.includes("chef")) p.health = clamp(p.health + 3);
  if (le.staff.includes("pr_mgr")) p.fame = clamp(p.fame + 2);
  if (le.staff.includes("butler")) p.happiness = clamp(p.happiness + 3);

  // CIBIL / Credit Score tick
  if (p.cashUsd >= 0 && (!state.liabilities || state.liabilities.length <= 2)) {
    le.creditScore = clamp(le.creditScore + randInt(3, 10), 300, 900);
  } else if (p.cashUsd < -50000) {
    le.creditScore = clamp(le.creditScore - 28, 300, 900);
  }

  // Health condition trigger at older ages or low health
  if (p.age >= 32 && !le.medicalCondition && Math.random() < (p.health < 45 ? 0.16 : 0.05)) {
    le.medicalCondition = pickRandom(["Slip Disc", "High Blood Pressure", "ACL Strain"]);
    p.health = clamp(p.health - 8);
    logs.push(`🩺 Diagnosed with <strong>${le.medicalCondition}</strong>! Visit Activities to treat it.`);
  }

  // Security & Bodyguard ambush check for rich/famous players
  if (p.fame >= 55 && Math.random() < 0.07) {
    const sec = getSecurityRating(state);
    if (sec >= 40) {
      logs.push(`🛡️ Your Bodyguards & Armored Convoy intercepted an extortion/stalker ambush! Zero harm.`);
    } else {
      const loss = Math.min(180000, Math.round(Math.max(25000, p.cashUsd * 0.03)));
      p.cashUsd -= loss;
      p.happiness = clamp(p.happiness - 8);
      logs.push(`🚨 Robbers/extortionists ambushed your unguarded car! Lost <strong>${formatMoney(loss, p.countryId)}</strong>. Hire Bodyguards & Security Vehicles in Assets!`);
    }
  }

  // Family / Kid dynamic milestone
  if (state.kids && state.kids.length && Math.random() < 0.12) {
    const kid = pickRandom(state.kids);
    if (kid.age >= 16 && kid.age <= 22) {
      logs.push(`🎓 Your child <strong>${kid.name}</strong> topped college exams & made you proud! (+4 Happiness)`);
      p.happiness = clamp(p.happiness + 4);
    }
  }

  return logs;
}
