// Live Stock Market, VIP Collector Auctions, Family Charitable Foundation,
// Relocation Hubs, Teenage Kids Training & Active Post-Retirement Governance.

import { COUNTRIES, ROLES, clamp, formatMoney, getRole, pickRandom, randInt } from "./data.js";
import { addLog, syncOvr } from "./state.js";
import { ensureDeepFields } from "./cricketDepth.js";

export const STOCK_TICKERS = [
  { ticker: "APEX", name: "Apex Sportswear Global", basePrice: 120, vol: 0.16, divYield: 0.015 },
  { ticker: "WILL", name: "Royal Willow Equipment", basePrice: 65, vol: 0.12, divYield: 0.025 },
  { ticker: "NOVA", name: "NovaPay Fintech", basePrice: 210, vol: 0.24, divYield: 0.005 },
  { ticker: "STAD", name: "Titan Stadiums REIT", basePrice: 95, vol: 0.09, divYield: 0.042 },
  { ticker: "VOLT", name: "VoltX Hydration Corp", basePrice: 82, vol: 0.15, divYield: 0.018 },
  { ticker: "GIDX", name: "Global S&P Index ETF", basePrice: 420, vol: 0.08, divYield: 0.022 },
  { ticker: "CRYP", name: "BitCricket Token (Volatile)", basePrice: 45, vol: 0.45, divYield: 0 },
];

export const VIP_AUCTIONS = [
  { id: "vip_wc_bat", name: "1983/2011 World Cup Match Bat", type: "Collectible", basePriceUsd: 380000, appreciate: 0.09, happy: 16, fame: 10 },
  { id: "vip_250gto", name: "1962 Vintage Ferrari 250 GTO", type: "Collectible", basePriceUsd: 18500000, appreciate: 0.085, happy: 26, fame: 22 },
  { id: "vip_fortress", name: "Historic Tuscan Castle Estate", type: "Property", basePriceUsd: 14000000, appreciate: 0.08, happy: 25, fame: 20, upkeepUsd: 260000 },
  { id: "vip_jersey_vault", name: "Signed Legends Jersey Vault", type: "Collectible", basePriceUsd: 620000, appreciate: 0.085, happy: 15, fame: 12 },
];

export const RELOCATE_HUBS = [
  { city: "Mumbai", countryId: "IND", taxMult: 1.0, costUsd: 180000, desc: "Cricket capital, Bollywood glamour & IPL hub." },
  { city: "London", countryId: "ENG", taxMult: 1.05, costUsd: 320000, desc: "Home of Lord's, Mayfair estates & County prestige." },
  { city: "Dubai", countryId: "WIN", taxMult: 0.15, costUsd: 450000, desc: "Tax-friendly billionaire haven & ILT20/ICC HQ!" },
  { city: "Melbourne", countryId: "AUS", taxMult: 1.0, costUsd: 260000, desc: "MCG legacy, coastal lifestyle & elite sports tech." },
  { city: "Cape Town", countryId: "RSA", taxMult: 0.9, costUsd: 210000, desc: "Ocean cliffs, winelands & SA20 summer lifestyle." },
];

export function ensureStockPrices(state) {
  const dp = ensureDeepFields(state);
  if (!dp.stockPrices) {
    dp.stockPrices = {};
    STOCK_TICKERS.forEach((s) => { dp.stockPrices[s.ticker] = s.basePrice; });
  }
  return dp.stockPrices;
}

export function tickStockMarketYear(state, cycleId = "steady") {
  const prices = ensureStockPrices(state);
  const dp = ensureDeepFields(state);
  const bias = cycleId === "bull" ? 0.11 : cycleId === "recession" ? -0.11 : cycleId === "slow" ? -0.02 : 0.055;

  let dividendsUsd = 0;
  STOCK_TICKERS.forEach((s) => {
    const cur = prices[s.ticker] || s.basePrice;
    const shock = (Math.random() * 2 - 1) * s.vol;
    const next = Math.max(4, Number((cur * (1 + bias + shock)).toFixed(2)));
    prices[s.ticker] = next;

    const held = dp.stocks[s.ticker];
    if (held && held.shares > 0 && s.divYield > 0) {
      dividendsUsd += Math.round(held.shares * next * s.divYield);
    }
  });

  // Also include player's own IPO'd streaming stock ($TICKER) if public!
  if (state.empire?.streaming?.isPublic) {
    const tk = state.empire.streaming.ticker;
    prices[tk] = state.empire.streaming.sharePrice || 10;
  }

  if (dividendsUsd > 0) {
    state.player.cashUsd += dividendsUsd;
    state.player.careerEarningsUsd += dividendsUsd;
  }
  return dividendsUsd;
}

export function getPortfolioStockValueUsd(state) {
  const dp = ensureDeepFields(state);
  const prices = ensureStockPrices(state);
  return Object.entries(dp.stocks || {}).reduce((sum, [tk, h]) => {
    return sum + Math.round((h.shares || 0) * (prices[tk] || 0));
  }, 0);
}

// Train & shape a child before generational handover
export function trainChildSkill(state, kidIdx, focus) {
  const k = state.kids[kidIdx];
  if (!k) return null;
  if (!k.trainedPoints) k.trainedPoints = 0;
  k.trainedPoints += 2;
  k.bond = clamp((k.bond || 80) + 6);
  if (focus === "cricket") {
    k.playsCricket = true;
    k.bonusSkill = (k.bonusSkill || 0) + 4;
    return `${k.name} crushed net drills (+4 inherited skill & +6 Bond)!`;
  }
  if (focus === "role") {
    const nextIdx = (ROLES.findIndex((r) => r.id === (k.role || "allrounder")) + 1) % ROLES.length;
    k.role = ROLES[nextIdx].id;
    return `${k.name} switched playing focus to ${ROLES[nextIdx].name}!`;
  }
  return `Spent quality mentoring time with ${k.name}!`;
}

// Post-retirement active governance & coaching
export function runCoachingSeasonAction(state) {
  if (!state.retired) return null;
  const p = state.player;
  const dp = ensureDeepFields(state);
  const winOdds = clamp(0.45 + (p.skills.temperament - 50) * 0.005 + (state.career.hasCoachBadge ? 0.14 : 0), 0.3, 0.85);
  if (Math.random() < winOdds) {
    const bonus = randInt(85000, 220000);
    p.cashUsd += bonus;
    p.careerEarningsUsd += bonus;
    p.fame = clamp(p.fame + 3);
    p.reputation = clamp(p.reputation + 4);
    addLog(state, `📋 Coached your squad to a championship/playoff run! Earned <strong>${formatMoney(bonus, p.countryId)}</strong> coaching bonus.`, "gold", "Coach");
    return { msg: `Championship coaching bonus: +${formatMoney(bonus, p.countryId)}!`, tone: "gold" };
  }
  p.reputation = clamp(p.reputation - 2);
  addLog(state, "Tough tactical season from the dugout — media debated your bowling changes.", "neutral", "Coach");
  return { msg: "Tough season from the dugout.", tone: "neutral" };
}

export function runForGovernanceOffice(state, officeId) {
  const dp = ensureDeepFields(state);
  const p = state.player;
  const cid = p.countryId;
  if (officeId === "board_pres") {
    if (p.fame < 55 || p.reputation < 60) return { msg: "Need 55 Fame & 60 Reputation!", tone: "bad" };
    if (Math.random() < 0.72) {
      dp.governanceRole = "board_pres";
      p.fame = clamp(p.fame + 8);
      p.reputation = clamp(p.reputation + 6);
      addLog(state, `🏛️ <strong>ELECTED PRESIDENT!</strong> You took charge of your national Cricket Board!`, "gold", "President");
      return { msg: "Elected Cricket Board President!", tone: "gold" };
    }
    return { msg: "Lost a close board election.", tone: "bad" };
  }
  if (officeId === "icc_chair") {
    if (p.fame < 75 || p.reputation < 70) return { msg: "Need 75 Fame & 70 Reputation!", tone: "bad" };
    if (Math.random() < 0.65) {
      dp.governanceRole = "icc_chair";
      p.fame = clamp(p.fame + 12);
      addLog(state, `🌍 <strong>ICC CHAIR!</strong> Elected Chairman of International Cricket!`, "gold", "ICC Chair");
      return { msg: "Elected ICC Chairman!", tone: "gold" };
    }
    return { msg: "Fell short in the ICC vote.", tone: "bad" };
  }
  return null;
}
