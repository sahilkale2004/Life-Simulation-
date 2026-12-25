// v1.9.0 Hyper-Realistic Career Deep-Dive: Interactive Law Trials, Surgeries, CEO Boardroom, Pilot Ratings, Science Patents & Personal Legal Team
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";
import { ensureAltCareerFields } from "./alternateCareers.js";

export const LEGAL_CASES = [
  { id: "crim_def", name: "High-Profile Criminal Defense (Sessions/HC)", feeUsd: 140000, repGain: 6, risk: 0.25 },
  { id: "corp_ma", name: "Billion-Dollar Corporate M&A Arbitration", feeUsd: 380000, repGain: 8, risk: 0.18 },
  { id: "sc_pil", name: "Supreme Court Constitutional Writ / PIL", feeUsd: 210000, repGain: 12, risk: 0.22 },
  { id: "celeb_defam", name: "Bollywood / Media Defamation Trial", feeUsd: 260000, repGain: 7, risk: 0.20 },
];

export const RETAINED_LAWYERS = [
  { id: "tax_ed", name: "Tax & ED Defense Counsel", annualUsd: 65000, desc: "Cuts tax audit & offshore fines by 60%" },
  { id: "sc_crim", name: "Senior Supreme Court Criminal Lawyer", annualUsd: 120000, desc: "Boosts bail & courtroom acquittal odds" },
  { id: "corp_ip", name: "Corporate & IP / Contract Shark", annualUsd: 85000, desc: "+15% film, brand & studio contract payouts" },
];

export const SURGERIES_LIST = [
  { id: "bypass", name: "12-Hour Complex Cardiac Bypass", bonusUsd: 45000, rep: 6, risk: 0.14 },
  { id: "neuro", name: "Awake Brain Tumor Microsurgery", bonusUsd: 95000, rep: 10, risk: 0.22 },
  { id: "robotic", name: "Robotic Organ Transplant", bonusUsd: 135000, rep: 12, risk: 0.25 },
];

export function ensureDeepCareerFields(state) {
  if (!state.careerDeep) {
    state.careerDeep = {
      casesWon: 0,
      casesLost: 0,
      surgeriesDone: 0,
      privateClinic: false,
      patentsFiled: 0,
      retainedLawyers: [], // ids
      pilotRating: "A320 Narrowbody",
      indieMasters: false,
      ottDealSold: false,
    };
  }
  return state.careerDeep;
}

export function retainPersonalLawyer(state, lawyerId) {
  const cd = ensureDeepCareerFields(state);
  const lw = RETAINED_LAWYERS.find((x) => x.id === lawyerId);
  if (!lw) return { ok: false, msg: "Lawyer not found." };
  if (cd.retainedLawyers.includes(lawyerId)) return { ok: false, msg: `Already retaining ${lw.name}.` };
  if (state.player.cashUsd < lw.annualUsd) return { ok: false, msg: `Need ${formatMoney(lw.annualUsd, state.player.countryId)}.` };
  state.player.cashUsd -= lw.annualUsd;
  cd.retainedLawyers.push(lawyerId);
  return { ok: true, msg: `⚖️ Retained ${lw.name} (${formatMoney(lw.annualUsd, state.player.countryId)}/yr).` };
}

export function argueCourtCase(state, caseId, strategy = "cross") {
  const ac = ensureAltCareerFields(state);
  const cd = ensureDeepCareerFields(state);
  const cs = LEGAL_CASES.find((c) => c.id === caseId);
  if (!cs) return { ok: false, msg: "Case unavailable." };

  const skillEdge = (ac.execSkill + state.player.reputation) / 220;
  const stratMod = strategy === "settle" ? 0.18 : strategy === "cross" ? 0.05 : -0.02;
  const win = Math.random() < clamp(0.55 + skillEdge + stratMod - cs.risk, 0.25, 0.94);

  if (win) {
    cd.casesWon += 1;
    const payout = strategy === "settle" ? Math.round(cs.feeUsd * 0.65) : cs.feeUsd;
    state.player.cashUsd += payout;
    state.player.reputation = clamp(state.player.reputation + cs.repGain);
    ac.execSkill = clamp(ac.execSkill + 4);
    ac.performance = clamp(ac.performance + 8);
    return { ok: true, msg: `⚖️ CASE WON (${cs.name})! Earned ${formatMoney(payout, state.player.countryId)} · Record: ${cd.casesWon}W-${cd.casesLost}L.` };
  }
  cd.casesLost += 1;
  state.player.reputation = clamp(state.player.reputation - 5);
  ac.performance = clamp(ac.performance - 7);
  return { ok: false, msg: `⚖️ Lost ${cs.name} on appeal. Record: ${cd.casesWon}W-${cd.casesLost}L.` };
}

export function performSurgeryAction(state, surgId) {
  const ac = ensureAltCareerFields(state);
  const cd = ensureDeepCareerFields(state);
  const sg = SURGERIES_LIST.find((s) => s.id === surgId);
  if (!sg) return { ok: false, msg: "Surgery unavailable." };

  const success = Math.random() < clamp(0.68 + ac.execSkill / 220 - sg.risk, 0.35, 0.95);
  if (success) {
    cd.surgeriesDone += 1;
    state.player.cashUsd += sg.bonusUsd;
    state.player.reputation = clamp(state.player.reputation + sg.rep);
    ac.execSkill = clamp(ac.execSkill + 4);
    return { ok: true, msg: `🩺 Successful ${sg.name}! Patient stabilized · Merit Bonus +${formatMoney(sg.bonusUsd, state.player.countryId)}.` };
  }
  // Malpractice tribunal risk
  const fine = 85000;
  state.player.cashUsd -= fine;
  state.player.reputation = clamp(state.player.reputation - 10);
  return { ok: false, msg: `⚠️ Surgical complication triggered a Medical Board Tribunal! Paid ${formatMoney(fine, state.player.countryId)} settlement.` };
}

export function openPrivateClinic(state) {
  const cd = ensureDeepCareerFields(state);
  if (cd.privateClinic) return { ok: false, msg: "Already own a Private Specialty Hospital." };
  const cost = 1800000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  cd.privateClinic = true;
  state.player.reputation = clamp(state.player.reputation + 8);
  return { ok: true, msg: `🏥 Opened your Private Multi-Specialty Clinic! Generates +${formatMoney(450000, state.player.countryId)}/yr.` };
}

export function runCeoBoardroomAction(state, move) {
  const ac = ensureAltCareerFields(state);
  if (move === "earnings") {
    const beat = Math.random() < clamp(0.45 + ac.execSkill / 180, 0.3, 0.88);
    if (beat) {
      const bonus = randInt(160000, 520000);
      state.player.cashUsd += bonus;
      ac.performance = clamp(ac.performance + 10);
      return { ok: true, msg: `📈 Beat Quarterly Earnings! Stock surged — RSU bonus +${formatMoney(bonus, state.player.countryId)}.` };
    }
    ac.performance = clamp(ac.performance - 10);
    return { ok: false, msg: "📉 Missed revenue guidance. Boardroom is restless (Performance -10%)." };
  }
  // Hostile M&A acquisition
  const cost = 750000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)} for M&A warchest.` };
  state.player.cashUsd -= cost;
  if (Math.random() < 0.68) {
    const gain = 1950000;
    state.player.cashUsd += gain;
    state.player.fame = clamp(state.player.fame + 5);
    return { ok: true, msg: `🦈 Executed Hostile M&A Takeover! Synergies unlocked +${formatMoney(gain, state.player.countryId)} payout.` };
  }
  return { ok: false, msg: "⚖️ Competition Commission blocked the merger. Advisory fees lost." };
}

export function runTrackSignatureAction(state) {
  const ac = ensureAltCareerFields(state);
  const cd = ensureDeepCareerFields(state);
  const tr = ac.track;

  if (tr === "pilot") {
    const ratings = ["A320 Narrowbody", "B787 Dreamliner", "A380 Superjumbo"];
    const nextIdx = Math.min(2, ratings.indexOf(cd.pilotRating) + 1);
    const cost = 45000;
    if (state.player.cashUsd < cost) return { ok: false, msg: `Simulator checkride costs ${formatMoney(cost, state.player.countryId)}.` };
    state.player.cashUsd -= cost;
    cd.pilotRating = ratings[nextIdx];
    ac.salaryUsd = Math.round(ac.salaryUsd * 1.22);
    return { ok: true, msg: `✈️ Passed Simulator Checkride! Type-rated on ${cd.pilotRating} (Salary +22%).` };
  }
  if (tr === "scientist") {
    cd.patentsFiled += 1;
    const grant = 240000;
    state.player.cashUsd += grant;
    state.player.fame = clamp(state.player.fame + 4);
    return { ok: true, msg: `🔬 Filed Commercial Patent #${cd.patentsFiled}! Licensing & grant paid +${formatMoney(grant, state.player.countryId)}.` };
  }
  if (tr === "architect") {
    const fee = 340000;
    state.player.cashUsd += fee;
    state.player.fame = clamp(state.player.fame + 3);
    return { ok: true, msg: `🏗️ Won Smart-City Mega Tower Bid! Design & consulting fee +${formatMoney(fee, state.player.countryId)}.` };
  }
  if (tr === "chef") {
    const profit = 260000;
    state.player.cashUsd += profit;
    state.player.fame = clamp(state.player.fame + 5);
    return { ok: true, msg: `👨‍🍳 Launched Tasting Menu Pop-Up & Cookbook! Netted +${formatMoney(profit, state.player.countryId)}.` };
  }
  if (tr === "military") {
    state.player.reputation = clamp(state.player.reputation + 8);
    state.player.fame = clamp(state.player.fame + 4);
    return { ok: true, msg: "🎖️ Led successful Border Defense & Humanitarian Ops! Awarded Gallantry Commendation." };
  }
  if (tr === "creator") {
    const spon = 140000 + state.player.fame * 4500;
    state.player.cashUsd += spon;
    state.player.fame = clamp(state.player.fame + 5);
    return { ok: true, msg: `📱 Viral Podcast Episode + D2C Drop! Earned +${formatMoney(spon, state.player.countryId)}.` };
  }
  if (tr === "musician") {
    cd.indieMasters = true;
    ac.royaltiesUsd = Math.round((ac.royaltiesUsd || 40000) * 1.45);
    return { ok: true, msg: "🎤 Reclaimed 100% Independent Masters! Streaming royalties boosted +45%." };
  }
  return { ok: false, msg: "Use studio actions above." };
}
