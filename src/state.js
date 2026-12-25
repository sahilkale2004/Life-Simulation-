// Core game state, relationships, career helpers, and save/load management
import {
  BACKGROUNDS,
  STAGE_LABELS,
  clamp,
  computeOverall,
  formatMoney,
  getCountry,
  getRole,
  pickRandom,
  randInt,
} from "./data.js";
import { createEmptyEmpireState, ensureEmpireFields, getEmpireAnnualProfitUsd, getEmpireValuationUsd, getSocialAnnualIncomeUsd } from "./empire.js";
import { computeProgressiveIncomeTax, createInitialEconomy, ensureEconomy, getMarketCycle } from "./economy.js";
import { ensureBusinessFields } from "./businessSim.js";
import { ensureLegalFields } from "./legalSim.js";
import { ensureRealismFields } from "./realismSim.js";
import { ensureMediaFields } from "./mediaDrama.js";
import { ensureDeepFields } from "./cricketDepth.js";
import { getPortfolioStockValueUsd } from "./marketsAndSociety.js";
import { BAT_SPONSORS, ERAS, ensureMatchEngineFields } from "./matchEngine.js";
import { ensureDramaFields } from "./dramaAndLaw.js";
import { ensureEmpireWorldFields } from "./empireAndWorld.js";
import { ensureAltCareerFields, switchCareerTrack } from "./alternateCareers.js";
import { ensureIndianPackFields } from "./indianLifePack.js";
import { INDIAN_ROYAL_HOUSES, ascendRoyalThrone, ensureRoyaltyFields, initRoyalBirth } from "./indianRoyalty.js";
import { RETAINED_LAWYERS, ensureDeepCareerFields } from "./careerDeepDive.js";
import { ensureLifeExpFields, getStaffAndSecurityCostUsd } from "./lifeExperience.js";

const SAVE_KEY = "crease_and_crown_save_v1";

function emptyFormatStats() {
  return {
    matches: 0,
    innings: 0,
    notOuts: 0,
    runs: 0,
    ballsFaced: 0,
    highest: 0,
    fifties: 0,
    hundreds: 0,
    doubleHundreds: 0,
    wickets: 0,
    runsConceded: 0,
    oversBowled: 0,
    bestWkts: 0,
    bestRuns: 999,
    fiveWkts: 0,
    catches: 0,
    stumpings: 0,
    motm: 0,
  };
}

export function createNewGame({ name, countryId, city, role, batHand, bowlStyle, background, startAge, eraId, customRival, careerTrack }) {
  const c = getCountry(countryId);
  const r = getRole(role);
  const bg = BACKGROUNDS[background] || BACKGROUNDS.middle;
  const age = Number(startAge) || 5;
  const chosenEra = ERAS[eraId] || ERAS.era2026;
  const year = chosenEra.startYear;

  // Base skills scaled by starting age and role bias
  const ageFactor = age === 18 ? 1 : age === 14 ? 0.72 : 0.38;
  const baseBat = Math.round(clamp((18 + r.batBias * 38) * ageFactor + randInt(-4, 5), 14, 72));
  const baseBowl = Math.round(clamp((16 + r.bowlBias * 38) * ageFactor + randInt(-4, 5), 12, 72));
  const baseField = Math.round(clamp((22 + r.keepBias * 34) * ageFactor + randInt(-3, 6), 16, 70));
  const baseFit = Math.round(clamp(bg.health * (age === 18 ? 0.72 : age === 14 ? 0.6 : 0.45) + randInt(-4, 6), 25, 76));
  const baseTemp = Math.round(clamp(bg.mindset * (age === 18 ? 0.8 : age === 14 ? 0.68 : 0.5) + randInt(-4, 6), 22, 72));

  const lastName = (name.trim().split(/\s+/).pop() || pickRandom(c.lastNames));
  const fatherName = `${pickRandom(c.firstNames)} ${lastName}`;
  const motherName = pickRandom(
    countryId === "IND" || countryId === "PAK" || countryId === "LKA"
      ? ["Priya", "Ananya", "Meera", "Ayesha", "Sana", "Kavita", "Sunita", "Fatima", "Nisha"]
      : ["Sarah", "Emma", "Claire", "Hannah", "Rachel", "Laura", "Sophie", "Megan"]
  ) + " " + lastName;

  const isAdultStart = age >= 18;
  const stage = age >= 18 ? "domestic" : age >= 14 ? "academy" : "gully";
  const domesticTeam = age >= 18 ? pickRandom(c.domesticTeams) : null;
  const teamName = domesticTeam || (age >= 14 ? `${city} U-16 Academy` : `${city} Street XI`);

  const state = {
    version: 2,
    generation: 1,
    year,
    alive: true,
    retired: false,
    hallOfFame: false,
    postCareer: null,
    dynasty: [], // Archived previous generations
    heirlooms: [], // Family trophies/bats passed across generations
    will: {
      mode: "equal", // "equal" | "primary" | "charity"
      primaryKidIndex: 0,
      charityPct: 0,
      hasTrust: false, // Reduces estate tax from 12% to 4%
    },
    economy: createInitialEconomy(),
    empire: createEmptyEmpireState(countryId),
    player: {
      name: name.trim(),
      countryId,
      city,
      role,
      batHand,
      bowlStyle,
      background,
      age,
      health: bg.health,
      happiness: 84,
      form: 62,
      discipline: bg.mindset,
      fame: age >= 18 ? 10 : age >= 14 ? 3 : 0,
      reputation: 70, // Integrity / clean image
      stamina: 85,
      potential: randInt(78, 97), // Hidden-ish talent ceiling
      injury: null, // { name, yearsLeft, severity }
      suspensionYears: 0,
      cashUsd: age >= 18 ? Math.max(bg.cashUsd, 4500) : bg.cashUsd,
      careerEarningsUsd: age >= 18 ? 4500 : bg.cashUsd,
      stage,
      education: age >= 18 ? "High School Graduate" : age >= 14 ? "Secondary School" : "Primary School",
      skills: {
        batting: baseBat,
        bowling: baseBowl,
        fielding: baseField,
        fitness: baseFit,
        temperament: baseTemp,
      },
      ovr: 0,
    },
    career: {
      domesticTeam,
      domesticSalaryUsd: isAdultStart ? (c.contracts ? c.contracts.domesticUsd : 25000) : 0,
      franchiseTeam: null,
      franchiseSalaryUsd: 0,
      franchiseYearsLeft: 0,
      nationalCap: false,
      formatsActive: { test: false, odi: false, t20i: false },
      centralContractTier: null, // null, 'C', 'B', 'A', 'A+'
      centralContractUsd: 0,
      captain: { domestic: false, franchise: false, international: false },
      currentTeam: teamName,
      overseasStint: null,
      agent: isAdultStart ? "RookSports Management" : null,
      agentCut: isAdultStart ? 0.1 : 0,
      yearsInDomestic: isAdultStart ? 1 : 0,
      yearsInInternational: 0,
      consecutiveSlump: 0,
      peakOvr: 0,
      iccRank: { bat: null, bowl: null, all: null },
      sponsors: [], // [{ id, name, annualUsd, yearsLeft }]
      trophies: [], // [{ year, name, tier }]
      awards: [], // [{ year, name }]
      milestones: {}, // boolean flags
      lastAuctionYear: 0,
    },
    stats: {
      domestic: emptyFormatStats(),
      franchise: emptyFormatStats(),
      test: emptyFormatStats(),
      odi: emptyFormatStats(),
      t20i: emptyFormatStats(),
      seasons: [], // per-year snapshot summaries
    },
    assets: [], // [{ uid, id, name, type, valueUsd, annualIncomeUsd, upkeepUsd, happy, fame, fitnessBonus, appreciate }]
    liabilities: [], // [{ uid, name, type, balanceUsd, rate, annualPaymentUsd, linkedAssetUid }]
    relationships: [
      { id: "father", name: fatherName, role: "Father", bond: randInt(72, 92), alive: true, age: age + randInt(26, 32) },
      { id: "mother", name: motherName, role: "Mother", bond: randInt(80, 96), alive: true, age: age + randInt(24, 30) },
      {
        id: "coach",
        name: `Coach ${pickRandom(c.lastNames)}`,
        role: "Coach",
        bond: background === "cricket" ? 82 : randInt(58, 72),
        alive: true,
        age: age + randInt(20, 38),
      },
    ],
    partner: null, // { name, bond, married, yearsTogether, job }
    kids: [], // [{ name, age, playsCricket }]
    flags: {
      usedActionsThisYear: {},
      lastSeasonSummary: null,
      pendingEvents: [],
      seenEvents: {},
      bookieReported: false,
      scandalCount: 0,
      charityTotalUsd: 0,
    },
    timeline: [], // [{ age, year, entries: [{ text, tone, tag }] }]
  };

  state.player.ovr = computeOverall(state.player);
  state.career.peakOvr = state.player.ovr;

  const introLines = [
    {
      tag: "Origin",
      tone: "good",
      text: `You were born in <strong>${city}, ${c.name}</strong> into a ${bg.label.toLowerCase()} home as a <strong>${r.name}</strong> (${batHand}, ${bowlStyle}).`,
    },
  ];
  if (age === 5) {
    introLines.push({
      tag: "Start",
      tone: "cricket",
      text: `With a taped tennis ball and a hand-me-down bat, your journey from the narrow streets of ${city} begins today.`,
    });
  } else if (age === 14) {
    introLines.push({
      tag: "Academy",
      tone: "cricket",
      text: `You join <strong>${teamName}</strong>. District selectors and U-19 coaches are already watching your footwork.`,
    });
  } else {
    introLines.push({
      tag: "Pro",
      tone: "gold",
      text: `You sign your first <strong>${c.domesticLeague}</strong> contract with <strong>${domesticTeam}</strong>! Franchise scouts are rumored to be attending your matches.`,
    });
  }

  state.timeline.push({
    age,
    year,
    stage: STAGE_LABELS[stage],
    entries: introLines,
  });

  ensureMatchEngineFields(state);
  ensureDramaFields(state);
  ensureEmpireWorldFields(state);
  ensureAltCareerFields(state);
  ensureIndianPackFields(state);
  ensureRoyaltyFields(state);
  if (background === "royal") {
    initRoyalBirth(state);
  }
  if (careerTrack && careerTrack !== "cricket") {
    if (age >= 18) switchCareerTrack(state, careerTrack, true);
  }
  state.v12.eraId = chosenEra.id;
  if (customRival && customRival.trim()) {
    state.v12.rivalProdigy.name = customRival.trim();
  }
  return state;
}

export function addLog(state, text, tone = "neutral", tag = "") {
  let block = state.timeline[state.timeline.length - 1];
  if (!block || block.age !== state.player.age || block.year !== state.year) {
    block = {
      age: state.player.age,
      year: state.year,
      stage: STAGE_LABELS[state.player.stage] || "Career",
      entries: [],
    };
    state.timeline.push(block);
  }
  block.stage = STAGE_LABELS[state.player.stage] || block.stage;
  block.entries.push({ text, tone, tag });
}

export function syncOvr(state) {
  state.player.ovr = computeOverall(state.player);
  if (state.player.ovr > state.career.peakOvr) {
    state.career.peakOvr = state.player.ovr;
  }
}

export function ensureEstateFields(state) {
  if (!state.generation) state.generation = 1;
  if (!Array.isArray(state.dynasty)) state.dynasty = [];
  if (!Array.isArray(state.heirlooms)) state.heirlooms = [];
  if (!Array.isArray(state.liabilities)) state.liabilities = [];
  if (!state.will) {
    state.will = { mode: "equal", primaryKidIndex: 0, charityPct: 0, hasTrust: false };
  }
  state.assets.forEach((a, i) => {
    if (!a.uid) a.uid = `ast_${i}_${a.id || "x"}`;
  });
  state.kids.forEach((k, i) => {
    if (!k.uid) k.uid = `kid_${state.generation}_${i}`;
    if (!k.role) k.role = pickRandom(["opener", "top_bat", "finisher", "allrounder", "pace", "spinner", "keeper"]);
    if (k.bond === undefined) k.bond = randInt(72, 92);
  });
  ensureEmpireFields(state);
  ensureEconomy(state);
  ensureBusinessFields(state);
  ensureLegalFields(state);
  ensureRealismFields(state);
  ensureMediaFields(state);
  ensureDeepFields(state);
  ensureMatchEngineFields(state);
  ensureDramaFields(state);
  ensureEmpireWorldFields(state);
  ensureAltCareerFields(state);
  ensureIndianPackFields(state);
  ensureRoyaltyFields(state);
  ensureDeepCareerFields(state);
  ensureLifeExpFields(state);
  return state;
}

export function getTotalLiabilitiesUsd(state) {
  return Math.round((state.liabilities || []).reduce((sum, l) => sum + Math.max(0, l.balanceUsd || 0), 0));
}

export function getNetWorthUsd(state) {
  const assetValue = state.assets.reduce((sum, a) => sum + (a.valueUsd || 0), 0);
  const empireVal = getEmpireValuationUsd(state);
  const stockVal = getPortfolioStockValueUsd(state);
  const v = state.v12 || {};
  const sisterVal = (v.sisterFranchises || []).reduce((s, f) => s + (f.costUsd || 0), 0);
  const hobbyVal = (v.luxuryHobbies || []).reduce((s, h) => s + (h.costUsd || 0), 0);
  const vcVal = (v.vcPortfolio || []).reduce((s, d) => s + (d.valueUsd || 0), 0);
  const studioVal = state.altCareer?.studioValUsd || 0;
  const rentalVal = (state.indPack?.rentals || []).reduce((s, r) => s + (r.valueUsd || 0), 0);
  const startupVal = state.indPack?.startup ? Math.round(state.indPack.startup.valuationUsd * ((state.indPack.startup.equityPct || 50) / 100)) : 0;
  const secVehVal = (state.lifeExp?.securityVehicles || []).reduce((s, v) => s + (v.costUsd || 0), 0);
  return Math.round(state.player.cashUsd + assetValue + empireVal + stockVal + sisterVal + hobbyVal + vcVal + studioVal + rentalVal + startupVal + secVehVal - getTotalLiabilitiesUsd(state));
}

export function getBattingAverage(st) {
  const outs = Math.max(0, st.innings - st.notOuts);
  if (st.innings === 0) return "0.00";
  if (outs === 0) return st.runs.toFixed(2);
  return (st.runs / outs).toFixed(2);
}

export function getStrikeRate(st) {
  if (!st.ballsFaced) return "0.0";
  return ((st.runs / st.ballsFaced) * 100).toFixed(1);
}

export function getBowlingAverage(st) {
  if (!st.wickets) return "—";
  return (st.runsConceded / st.wickets).toFixed(2);
}

export function getEconomy(st) {
  if (!st.oversBowled) return "—";
  return (st.runsConceded / st.oversBowled).toFixed(2);
}

export function getLegacyScore(state) {
  const intlRuns = state.stats.test.runs + state.stats.odi.runs + state.stats.t20i.runs;
  const intlWkts = state.stats.test.wickets + state.stats.odi.wickets + state.stats.t20i.wickets;
  const hundreds =
    state.stats.test.hundreds + state.stats.odi.hundreds + state.stats.t20i.hundreds;
  const fiveWkts =
    state.stats.test.fiveWkts + state.stats.odi.fiveWkts + state.stats.t20i.fiveWkts;
  const trophies = state.career.trophies.length * 140;
  const awards = state.career.awards.length * 90;
  const fameBonus = state.player.fame * 8;
  const captainBonus = state.career.captain.international ? 250 : state.career.captain.franchise ? 100 : 0;
  const integrityBonus = Math.round((state.player.reputation - 50) * 4);
  return Math.max(
    0,
    Math.round(
      intlRuns * 0.14 +
        intlWkts * 4.5 +
        hundreds * 45 +
        fiveWkts * 55 +
        state.stats.franchise.runs * 0.05 +
        state.stats.franchise.wickets * 2 +
        trophies +
        awards +
        fameBonus +
        captainBonus +
        integrityBonus
    )
  );
}

export function getAnnualIncomeBreakdown(state) {
  const ec = ensureEconomy(state);
  const cycle = getMarketCycle(state);
  const domestic = state.retired ? 0 : state.career.domesticSalaryUsd || 0;
  const franchise = state.retired ? 0 : state.career.franchiseSalaryUsd || 0;
  const central = state.retired ? 0 : state.career.centralContractUsd || 0;
  const batSp = state.v12?.gear?.batSponsor ? (BAT_SPONSORS.find((b) => b.id === state.v12.gear.batSponsor)?.annualUsd || 0) : 0;
  const sponsors = state.career.sponsors.reduce((s, d) => s + d.annualUsd, 0) + batSp;
  const assetsRaw = state.assets.reduce((s, a) => s + (a.annualIncomeUsd || 0), 0);
  const assets = Math.round(assetsRaw * cycle.bizMult);
  const empireProfit = getEmpireAnnualProfitUsd(state);
  const socialIncome = getSocialAnnualIncomeUsd(state);
  const spouseIncome = state.partner && state.partner.married ? (state.partner.incomeUsd || 0) : 0;
  const govSalary = state.deep?.governanceRole === "icc_chair" ? 650000 : state.deep?.governanceRole === "board_pres" ? 350000 : 0;
  const commSalary = state.v12?.commentary?.salaryUsd || 0;
  const polSalary = state.v12?.politics?.salaryUsd || 0;
  const altIncome = (state.altCareer?.track && state.altCareer.track !== "cricket")
    ? ((state.altCareer.salaryUsd || 0) + (state.altCareer.royaltiesUsd || 0) + (state.altCareer.pensionUsd || 0))
    : ((state.altCareer?.teenJob ? (state.altCareer.salaryUsd || 0) : 0));
  const royIncome = state.royalty?.isRoyal ? (state.royalty.heritageIncomeUsd || 0) : 0;
  const clinicInc = state.careerDeep?.privateClinic ? 450000 : 0;
  const postCareer = (state.retired && state.postCareer ? state.postCareer.salaryUsd : 0) + govSalary + commSalary + polSalary + altIncome + royIncome + clinicInc;
  const gross = domestic + franchise + central + sponsors + assets + socialIncome + Math.max(0, empireProfit) + spouseIncome + postCareer;
  const empireLoss = empireProfit < 0 ? Math.abs(empireProfit) : 0;
  const relocTaxMult = (state.deep?.taxMult ?? 1.0) * (state.v12?.bankingMode === "offshore" ? 0.75 : 1.0);
  const rawIncomeTax = state.player.age < 18 ? 0 : Math.round(computeProgressiveIncomeTax(gross) * relocTaxMult);
  const incomeTax = state.career.hasTaxAdvisor ? Math.round(rawIncomeTax * 0.85) : rawIncomeTax;
  const effTaxRate = gross > 0 ? Math.round((incomeTax / gross) * 100) : 0;
  const agentFee = Math.round((franchise + sponsors) * (state.career.agentCut || 0));
  const staffSecCost = getStaffAndSecurityCostUsd(state);
  const upkeep = Math.round(state.assets.reduce((s, a) => s + (a.upkeepUsd || 0), 0) * Math.min(2.4, ec.cpi || 1)) + staffSecCost;
  const debtPayments = (state.liabilities || []).reduce(
    (s, l) => s + Math.min(l.balanceUsd + Math.round(l.balanceUsd * (l.rate || 0.06)), l.annualPaymentUsd || 0),
    0
  );
  const baseLiving = state.player.age < 18 ? 0 : 12000 + (state.partner ? 8000 : 0) + state.kids.length * 9000 + Math.round(state.player.fame * 600);
  const living = Math.round(baseLiving * Math.min(2.4, ec.cpi || 1));
  const net = gross - incomeTax - agentFee - upkeep - debtPayments - empireLoss - living;
  return { domestic, franchise, central, sponsors, assets, socialIncome, empireProfit, spouseIncome, postCareer, gross, incomeTax, effTaxRate, agentFee, upkeep, debtPayments, empireLoss, living, net };
}

export function computeEstateSettlement(state) {
  ensureEstateFields(state);
  const cash = Math.round(state.player.cashUsd);
  const assetsValue = Math.round(state.assets.reduce((s, a) => s + (a.valueUsd || 0), 0));
  const empireValue = getEmpireValuationUsd(state);
  const totalAssetsValue = Math.max(0, cash) + assetsValue + empireValue;
  const totalLiabilities = getTotalLiabilitiesUsd(state) + Math.max(0, -cash);
  const grossEstate = totalAssetsValue - totalLiabilities;

  // Estate tax applies only on positive estates above $250K threshold
  const taxableBase = Math.max(0, grossEstate - 250000);
  const taxRate = state.will.hasTrust ? 0.04 : 0.12;
  const estateTax = Math.round(taxableBase * taxRate);

  const afterTax = grossEstate - estateTax;
  const charityPct = state.will.mode === "charity" ? Math.max(25, state.will.charityPct || 50) : clamp(state.will.charityPct || 0, 0, 90);
  const charityAmount = afterTax > 0 ? Math.round((afterTax * charityPct) / 100) : 0;
  const distributable = afterTax - charityAmount;

  // Real-life: cash pays down unsecured debts first; linked mortgages stay attached to transferred properties
  const kids = state.kids || [];
  const shares = kids.map((k, idx) => {
    let pct = 0;
    if (kids.length > 0) {
      if (state.will.mode === "primary" && idx === Math.min(state.will.primaryKidIndex || 0, kids.length - 1)) {
        pct = kids.length === 1 ? 100 : 75;
      } else if (state.will.mode === "primary") {
        pct = 25 / Math.max(1, kids.length - 1);
      } else {
        pct = 100 / kids.length;
      }
    }
    return {
      kidIndex: idx,
      name: k.name,
      age: k.age,
      role: k.role || "allrounder",
      playsCricket: !!k.playsCricket,
      pct: Math.round(pct * 10) / 10,
      cashShareUsd: Math.round((Math.max(0, cash - estateTax - charityAmount) * pct) / 100),
      netShareUsd: Math.round((distributable * pct) / 100),
    };
  });

  // Surviving spouse note (display & realism)
  const hasSpouse = !!(state.partner && state.partner.married);
  return {
    cash,
    assetsValue,
    empireValue,
    totalAssetsValue,
    totalLiabilities,
    grossEstate,
    taxRate,
    estateTax,
    charityPct,
    charityAmount,
    distributable,
    hasSpouse,
    shares,
  };
}

export function continueAsChild(state, kidIndex) {
  ensureEstateFields(state);
  const kid = state.kids[kidIndex];
  if (!kid) return state;

  const settlement = computeEstateSettlement(state);
  const shareObj = settlement.shares[kidIndex] || { pct: 100, cashShareUsd: 0, netShareUsd: 0 };
  const frac = Math.max(0, shareObj.pct / 100);

  const prevPlayer = state.player;
  const prevCareer = state.career;
  const prevStats = state.stats;
  const prevPartner = state.partner;
  const c = getCountry(prevPlayer.countryId);

  const intlRuns = prevStats.test.runs + prevStats.odi.runs + prevStats.t20i.runs;
  const intlWkts = prevStats.test.wickets + prevStats.odi.wickets + prevStats.t20i.wickets;

  // Archive deceased parent in Dynasty Hall of Fame (unlimited generations!)
  state.dynasty.push({
    generation: state.generation,
    name: prevPlayer.name,
    countryId: prevPlayer.countryId,
    role: prevPlayer.role,
    ageAtDeath: prevPlayer.age,
    peakOvr: prevCareer.peakOvr,
    intlRuns,
    intlWkts,
    trophies: prevCareer.trophies.length,
    awards: prevCareer.awards.length,
    hallOfFame: state.hallOfFame,
    legacyScore: getLegacyScore(state),
    netWorthAtDeath: settlement.grossEstate,
    heirName: kid.name,
    yearDied: state.year,
  });
  if (state.dynasty.length > 100) state.dynasty.shift();

  // Pass down iconic family heirloom
  const heirloomName = state.hallOfFame
    ? `${prevPlayer.name}'s Hall of Fame Bat`
    : prevCareer.trophies.length
    ? `${prevPlayer.name}'s ${prevCareer.trophies[0].name} Kit`
    : `${prevPlayer.name}'s Match Bat`;
  state.heirlooms.push({
    name: heirloomName,
    fromGen: state.generation,
    fromName: prevPlayer.name,
    year: state.year,
  });
  if (state.heirlooms.length > 60) state.heirlooms.shift();

  // Transfer assets according to Will fraction (round-robin assignment for indivisible items if multiple heirs)
  const inheritedAssets = [];
  const inheritedAssetUids = new Set();
  if (state.kids.length === 1 || state.will.mode === "primary" && kidIndex === Math.min(state.will.primaryKidIndex || 0, state.kids.length - 1)) {
    // Sole or primary heir receives properties/businesses directly
    state.assets.forEach((a) => {
      inheritedAssets.push({ ...a });
      inheritedAssetUids.add(a.uid);
    });
  } else {
    state.assets.forEach((a, i) => {
      if (i % state.kids.length === kidIndex) {
        inheritedAssets.push({ ...a });
        inheritedAssetUids.add(a.uid);
      }
    });
  }

  // Transfer liabilities like real life:
  // - Mortgages / linked loans follow their inherited asset
  // - Unlinked debts (personal/tax loans) split proportionally by Will share (or paid from cash)
  let cashRemaining = Math.round(Math.max(0, prevPlayer.cashUsd - settlement.estateTax - settlement.charityAmount) * frac);
  const inheritedLiabilities = [];
  (state.liabilities || []).forEach((l) => {
    if (l.balanceUsd <= 0) return;
    if (l.linkedAssetUid) {
      if (inheritedAssetUids.has(l.linkedAssetUid)) {
        inheritedLiabilities.push({ ...l });
      }
    } else {
      const shareDebt = Math.round(l.balanceUsd * frac);
      if (shareDebt > 0) {
        if (cashRemaining >= shareDebt) {
          cashRemaining -= shareDebt; // Estate cash automatically settled part/all of unsecured debt
        } else {
          const left = shareDebt - cashRemaining;
          cashRemaining = 0;
          inheritedLiabilities.push({
            ...l,
            uid: `inh_${l.uid}_${kidIndex}`,
            name: `Inherited ${l.name}`,
            balanceUsd: left,
            annualPaymentUsd: Math.max(2000, Math.round(left * 0.14)),
          });
        }
      }
    }
  });

  // If parent died with negative cash overdraft, deduct proportional overdraft
  if (prevPlayer.cashUsd < 0) {
    const negShare = Math.round(Math.abs(prevPlayer.cashUsd) * frac);
    if (cashRemaining >= negShare) cashRemaining -= negShare;
    else {
      const bal = negShare - cashRemaining;
      cashRemaining = 0;
      inheritedLiabilities.push({
        uid: `estate_debt_${state.year}`,
        name: "Inherited Estate Debt",
        type: "Estate Liability",
        balanceUsd: bal,
        rate: 0.08,
        annualPaymentUsd: Math.max(1500, Math.round(bal * 0.15)),
        linkedAssetUid: null,
      });
    }
  }

  // Child's starting attributes & Cricket Family legacy bonus
  const nextGen = state.generation + 1;
  const lastName = prevPlayer.name.trim().split(/\s+/).pop() || pickRandom(c.lastNames);
  const fullName = kid.name.includes(" ") ? kid.name : `${kid.name} ${lastName}`;
  const age = Math.max(1, kid.age || 12);
  const role = kid.role || "allrounder";
  const r = getRole(role);
  const kidSkillBoost = Math.min(12, kid.bonusSkill || 0);
  const legacyBoost = Math.min(14, Math.round(prevCareer.peakOvr * 0.12) + (state.hallOfFame ? 4 : 0)) + kidSkillBoost;
  const ageFactor = age >= 18 ? 1 : age >= 14 ? 0.72 : age >= 10 ? 0.54 : 0.36;

  const isProAge = age >= 18;
  const stage = age >= 18 ? "domestic" : age >= 16 ? "u19" : age >= 14 ? "academy" : age >= 10 ? "school" : "gully";
  const domesticTeam = isProAge ? pickRandom(c.domesticTeams) : null;
  const currentTeam = domesticTeam || (stage === "u19" ? `${c.nationalTeam} U-19` : stage === "academy" ? `${prevPlayer.city} District Academy` : stage === "school" ? `${prevPlayer.city} Public School XI` : `${prevPlayer.city} Street XI`);

  // Build child's family relationships: surviving other parent + siblings (bond hurt if Will favored this child!)
  const newRels = [];
  if (prevPartner) {
    newRels.push({
      id: "surviving_parent",
      name: prevPartner.name,
      role: "Mother",
      bond: clamp(prevPartner.bond, 55, 96),
      alive: true,
      age: Math.max(age + 20, prevPlayer.age - 1),
    });
  }
  state.kids.forEach((sib, idx) => {
    if (idx === kidIndex) return;
    const resentment = state.will.mode === "primary" && state.will.primaryKidIndex === kidIndex ? -22 : 0;
    newRels.push({
      id: `sib_${idx}`,
      name: sib.name.includes(" ") ? sib.name : `${sib.name} ${lastName}`,
      role: "Sibling",
      bond: clamp((sib.bond || 78) + resentment, 15, 98),
      alive: true,
      age: sib.age,
    });
  });
  newRels.push({
    id: "coach",
    name: `Coach ${pickRandom(c.lastNames)}`,
    role: "Coach",
    bond: 82,
    alive: true,
    age: age + randInt(24, 40),
  });

  state.generation = nextGen;
  state.alive = true;
  state.retired = false;
  state.hallOfFame = false;
  state.postCareer = null;
  state.player = {
    name: fullName,
    countryId: prevPlayer.countryId,
    city: prevPlayer.city,
    role,
    batHand: Math.random() < 0.72 ? prevPlayer.batHand : prevPlayer.batHand === "Right-hand" ? "Left-hand" : "Right-hand",
    bowlStyle: prevPlayer.bowlStyle,
    background: "cricket",
    age,
    health: 92,
    happiness: 56, // Grieving parent
    form: 64,
    discipline: clamp(64 + Math.round(prevPlayer.discipline * 0.1), 50, 90),
    fame: Math.min(32, Math.round(prevPlayer.fame * 0.28)), // Famous parent's child!
    reputation: clamp(Math.round((prevPlayer.reputation + 70) / 2), 45, 95),
    stamina: 88,
    potential: randInt(Math.min(82, 74 + Math.round(legacyBoost / 2)), 98),
    injury: null,
    suspensionYears: 0,
    cashUsd: cashRemaining,
    careerEarningsUsd: cashRemaining,
    stage,
    education: age >= 18 ? "High School Graduate" : age >= 14 ? "Secondary School" : "Primary School",
    skills: {
      batting: Math.round(clamp((20 + r.batBias * 38 + legacyBoost) * ageFactor, 14, 78)),
      bowling: Math.round(clamp((18 + r.bowlBias * 38 + legacyBoost) * ageFactor, 12, 78)),
      fielding: Math.round(clamp((24 + r.keepBias * 34 + legacyBoost * 0.5) * ageFactor, 16, 75)),
      fitness: Math.round(clamp((52 + legacyBoost * 0.5) * ageFactor + 18, 28, 78)),
      temperament: Math.round(clamp((54 + legacyBoost * 0.5) * ageFactor + 16, 26, 76)),
    },
    ovr: 0,
  };
  state.career = {
    domesticTeam,
    domesticSalaryUsd: isProAge ? 22000 : 0,
    franchiseTeam: null,
    franchiseSalaryUsd: 0,
    franchiseYearsLeft: 0,
    nationalCap: false,
    formatsActive: { test: false, odi: false, t20i: false },
    centralContractTier: null,
    centralContractUsd: 0,
    captain: { domestic: false, franchise: false, international: false },
    currentTeam,
    overseasStint: null,
    agent: isProAge ? "RookSports Management" : null,
    agentCut: isProAge ? 0.1 : 0,
    yearsInDomestic: isProAge ? 1 : 0,
    yearsInInternational: 0,
    consecutiveSlump: 0,
    peakOvr: 0,
    iccRank: { bat: null, bowl: null, all: null },
    sponsors: [],
    trophies: [],
    awards: [],
    milestones: {},
    lastAuctionYear: 0,
  };
  state.stats = {
    domestic: emptyFormatStats(),
    franchise: emptyFormatStats(),
    test: emptyFormatStats(),
    odi: emptyFormatStats(),
    t20i: emptyFormatStats(),
    seasons: [],
  };
  state.assets = inheritedAssets;
  state.liabilities = inheritedLiabilities;
  // Pass Franchise & Streaming Empire down to the next generation!
  const prevEmpire = state.empire;
  state.empire = createEmptyEmpireState(prevPlayer.countryId);
  if (prevEmpire) {
    state.empire.franchise = prevEmpire.franchise ? { ...prevEmpire.franchise } : null;
    state.empire.streaming = prevEmpire.streaming ? { ...prevEmpire.streaming } : null;
    state.empire.ownedTeams = Array.isArray(prevEmpire.ownedTeams) ? prevEmpire.ownedTeams.map((t) => ({ ...t })) : [];
    state.empire.worldNews = prevEmpire.worldNews || [];
    state.empire.rivals = prevEmpire.rivals || [];
    state.empire.social.followers = Math.max(1500, Math.round((prevEmpire.social?.followers || 0) * 0.25));
  }
  // Inherit stock portfolio & family charitable foundation across generations!
  if (state.deep) {
    state.deep.extraLeaguesThisYear = [];
    state.deep.governanceRole = null;
  }
  if (state.royalty && state.royalty.isRoyal) {
    const wasAbdicated = !!state.royalty.abdicated;
    state.royalty.isReigningMonarch = false;
    state.royalty.abdicated = false;
    state.royalty.durbarsHosted = 0;
    state.royalty.docuseriesSold = false;
    state.royalty.royalMpRole = null;
    ascendRoyalThrone(state, wasAbdicated ? "abdication" : "death");
  }
  if (state.v12) {
    state.v12.trophyCabinet = [];
    state.v12.olympicMedals = { gold: 0, silver: 0, bronze: 0 };
    state.v12.commentary = { network: null, salaryUsd: 0, hotTakes: 0, fired: false };
    state.v12.politics = { role: null, approval: 50, salaryUsd: 0, billsPassed: 0 };
    state.v12.memoirPublished = false;
    state.v12.biopicSold = false;
    state.v12.bannedByACSU = false;
    state.v12.stateHonors = [];
    state.v12.bronzeStatue = false;
    state.v12.technicalSlump = null;
    state.v12.dualRole = null;
    state.v12.dressingChemistry = 75;
    if (state.v12.gear) state.v12.gear.batSponsor = null;
  }
  state.relationships = newRels;
  state.partner = null;
  state.kids = [];
  state.will = { mode: "equal", primaryKidIndex: 0, charityPct: 0, hasTrust: false };
  state.flags = {
    usedActionsThisYear: {},
    lastSeasonSummary: null,
    pendingEvents: [],
    seenEvents: {},
    bookieReported: false,
    scandalCount: 0,
    charityTotalUsd: 0,
  };
  syncOvr(state);

  const inheritedDebtTotal = getTotalLiabilitiesUsd(state);
  const blockEntries = [
    {
      tag: `Gen ${nextGen}`,
      tone: "gold",
      text: `You now continue life as <strong>${fullName}</strong> (Age ${age}), carrying on the legacy of <strong>${prevPlayer.name}</strong>.`,
    },
    {
      tag: "Will",
      tone: "good",
      text: `Estate Settled (${shareObj.pct}% share): Inherited <strong>${inheritedAssets.length} asset(s)</strong>, <strong>${formatMoney(cashRemaining, prevPlayer.countryId)}</strong> cash, and heirloom <strong>${heirloomName}</strong>.`,
    },
  ];
  if (inheritedDebtTotal > 0) {
    blockEntries.push({
      tag: "Liabilities",
      tone: "bad",
      text: `You also assumed <strong>${inheritedLiabilities.length} unpaid liability(ies)</strong> totaling <strong>${formatMoney(inheritedDebtTotal, prevPlayer.countryId)}</strong> tied to your parent's estate. Manage EMIs carefully!`,
    });
  }
  state.timeline = [
    {
      age,
      year: state.year,
      stage: STAGE_LABELS[stage] || "Career",
      entries: blockEntries,
    },
  ];
  return state;
}

export function getCurrentTeamLabel(state) {
  if (state.retired) {
    return state.postCareer ? state.postCareer.name : "Retired Legend";
  }
  const c = getCountry(state.player.countryId);
  if (state.career.nationalCap && (state.career.formatsActive.test || state.career.formatsActive.odi || state.career.formatsActive.t20i)) {
    return state.career.franchiseTeam
      ? `${c.nationalTeam} · ${state.career.franchiseTeam}`
      : c.nationalTeam;
  }
  if (state.career.franchiseTeam) return state.career.franchiseTeam;
  if (state.career.domesticTeam) return state.career.domesticTeam;
  return state.career.currentTeam;
}

export function saveGame(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.player || !parsed.career || !parsed.stats) return null;
    return ensureEstateFields(parsed);
  } catch {
    return null;
  }
}

export function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function exportSaveJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = state.player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  a.href = url;
  a.download = `crease-crown-${slug}-age${state.player.age}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
