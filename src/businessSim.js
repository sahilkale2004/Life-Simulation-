// Business Staff, Expansion, Realistic Management Events & Billionaire / Wealth-Loss Engine
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";
import { addLog } from "./state.js";

export function isManageableBusiness(asset) {
  return asset && (asset.type === "Cricket Business" || asset.type === "Business");
}

export function ensureBusinessFields(state) {
  (state.assets || []).forEach((a) => {
    if (!a.purchasePriceUsd) a.purchasePriceUsd = a.valueUsd || a.costUsd || 0;
    if (isManageableBusiness(a)) {
      if (!a.level) a.level = 1;
      if (!a.staffCount) a.staffCount = Math.max(4, Math.round((a.costUsd || 200000) / 55000));
      if (a.managerHired === undefined) a.managerHired = false;
      if (a.morale === undefined) a.morale = randInt(72, 86);
      if (!a.baseAnnualIncomeUsd) a.baseAnnualIncomeUsd = a.annualIncomeUsd || Math.round((a.costUsd || 200000) * 0.18);
      recalcBusinessProfit(a, 1);
    }
  });
}

export function recalcBusinessProfit(biz, cycleMult = 1) {
  if (!isManageableBusiness(biz)) return;
  const lvlMult = 1 + (biz.level - 1) * 0.85; // Lv.5 = 4.4× base revenue!
  const staffMult = clamp(0.65 + (biz.staffCount || 4) * 0.04, 0.65, 2.2);
  const moraleMult = clamp(0.5 + (biz.morale || 75) / 150, 0.5, 1.25);
  const mgrMult = biz.managerHired ? 1.2 : 1.0;
  const gross = Math.round(biz.baseAnnualIncomeUsd * lvlMult * staffMult * moraleMult * mgrMult * cycleMult);
  const payroll = Math.round((biz.staffCount || 4) * 1800 * (1 + (biz.level - 1) * 0.18) + (biz.managerHired ? 28000 : 0));
  biz.annualIncomeUsd = Math.round(gross - payroll);
  biz.lastGrossUsd = gross;
  biz.lastPayrollUsd = payroll;
}

// Tick all owned businesses every year (staff morale, scaling profit, billionaire compounding)
export function tickBusinessesYear(state, cycleMult = 1) {
  ensureBusinessFields(state);
  const owned = state.assets.filter(isManageableBusiness);
  owned.forEach((b) => {
    const moraleDrift = b.managerHired ? randInt(0, 3) : randInt(-3, 2);
    b.morale = clamp((b.morale || 75) + moraleDrift, 20, 100);
    recalcBusinessProfit(b, cycleMult);
    // Valuation compounds alongside high-level cashflow!
    if (b.annualIncomeUsd > 0 && b.level >= 2) {
      const targetVal = Math.round(b.annualIncomeUsd * (5.2 + b.level * 0.6));
      b.valueUsd = Math.max(b.valueUsd, Math.round(b.valueUsd * 0.65 + targetVal * 0.35));
    }
  });
}

// Categorize all owned assets into separate BitLife-style sections
export function categorizeOwnedAssets(assets = []) {
  const groups = {
    cars: [],
    homes: [],
    jets: [],
    yachts: [],
    watchesAndCollectibles: [],
    ultraLuxury: [],
    businesses: [],
    investments: [],
  };
  assets.forEach((a) => {
    if (a.type === "Car") groups.cars.push(a);
    else if (a.type === "Property") groups.homes.push(a);
    else if (a.type === "Private Jet") groups.jets.push(a);
    else if (a.type === "Yacht") groups.yachts.push(a);
    else if (a.type === "Collectible") groups.watchesAndCollectibles.push(a);
    else if (a.type === "Ultra Luxury") groups.ultraLuxury.push(a);
    else if (isManageableBusiness(a)) groups.businesses.push(a);
    else groups.investments.push(a);
  });
  return groups;
}

// Realistic yearly business management & corporate drama events
export function buildBusinessEvent(state) {
  ensureBusinessFields(state);
  const bizList = state.assets.filter(isManageableBusiness);
  if (!bizList.length) return null;
  const biz = pickRandom(bizList);
  const cid = state.player.countryId;

  const scenarios = [
    {
      id: `biz_strike_${state.year}`,
      tag: "Business Crisis",
      title: `Staff Wage Dispute at ${biz.name}`,
      body: `Your ${biz.staffCount} employees at <strong>${biz.name}</strong> are demanding a 15% pay bump or threatening a walkout right before peak cricket season.`,
      choices: [
        {
          label: "Grant raises & protect team loyalty",
          sub: `Costs ${formatMoney(Math.round(biz.valueUsd * 0.04), cid)} · +18 Morale & +Reputation`,
          apply: (st) => {
            const pay = Math.round(biz.valueUsd * 0.04);
            st.player.cashUsd -= pay;
            biz.morale = clamp(biz.morale + 18);
            st.player.reputation = clamp(st.player.reputation + 5);
            recalcBusinessProfit(biz, 1);
            addLog(st, `Resolved the <strong>${biz.name}</strong> wage dispute generously. Staff morale soared!`, "good", "Business");
          },
        },
        {
          label: "Refuse demands & hold firm",
          sub: "Save cash, big morale & profit hit!",
          apply: (st) => {
            biz.morale = clamp(biz.morale - 22);
            recalcBusinessProfit(biz, 1);
            addLog(st, `Strike disrupted <strong>${biz.name}</strong> during peak season. Morale fell sharply.`, "bad", "Strike");
          },
        },
      ],
    },
    {
      id: `biz_embezzle_${state.year}`,
      tag: "Internal Fraud",
      title: `Embezzlement Uncovered at ${biz.name}`,
      body: `Auditors discovered an operations head quietly siphoning <strong>${formatMoney(Math.round(biz.valueUsd * 0.14), cid)}</strong> from <strong>${biz.name}</strong>!`,
      choices: [
        {
          label: "Hire forensic lawyers & press charges",
          sub: "Recover ~65% of stolen funds, small legal fee",
          apply: (st) => {
            const loss = Math.round(biz.valueUsd * 0.14);
            const recovered = Math.round(loss * 0.65);
            st.player.cashUsd -= (loss - recovered) + 12000;
            st.player.reputation = clamp(st.player.reputation + 4);
            addLog(st, `Caught the embezzler at <strong>${biz.name}</strong>! Recovered ${formatMoney(recovered, cid)} through the courts.`, "gold", "Audit");
          },
        },
        {
          label: "Quietly fire & absorb the loss",
          sub: "Avoid bad headlines, lose full amount",
          apply: (st) => {
            const loss = Math.round(biz.valueUsd * 0.14);
            st.player.cashUsd -= loss;
            addLog(st, `Absorbed a <strong>${formatMoney(loss, cid)}</strong> fraud loss at ${biz.name} to keep it out of the news.`, "bad", "Loss");
          },
        },
      ],
    },
    {
      id: `biz_boom_${state.year}`,
      tag: "Growth Surge",
      title: `Record Quarter at ${biz.name}!`,
      body: `Demand exploded during the T20 season! <strong>${biz.name}</strong> generated an unexpected surplus.`,
      choices: [
        {
          label: "Bank the windfall dividend",
          sub: `+${formatMoney(Math.round(Math.max(45000, biz.valueUsd * 0.18)), cid)} cash immediately`,
          apply: (st) => {
            const bonus = Math.round(Math.max(45000, biz.valueUsd * 0.18));
            st.player.cashUsd += bonus;
            st.player.careerEarningsUsd += bonus;
            addLog(st, `💰 Dividend boom from <strong>${biz.name}</strong>: banked <strong>${formatMoney(bonus, cid)}</strong>!`, "gold", "Profit");
          },
        },
        {
          label: "Reinvest to expand & raise valuation",
          sub: "+28% valuation & +1 Level boost!",
          apply: (st) => {
            biz.level = Math.min(5, (biz.level || 1) + 1);
            biz.valueUsd = Math.round(biz.valueUsd * 1.28);
            recalcBusinessProfit(biz, 1);
            addLog(st, `🚀 Reinvested profits to scale <strong>${biz.name}</strong> to <strong>Lv.${biz.level}</strong>! Valuation surged.`, "gold", "Expansion");
          },
        },
      ],
    },
    {
      id: `biz_buyout_${state.year}`,
      tag: "Acquisition Offer",
      title: `VC Giant Wants to Buy ${biz.name}`,
      body: `A global sports conglomerate offers <strong>${formatMoney(Math.round(biz.valueUsd * 2.2), cid)}</strong> cash (2.2× value!) to acquire <strong>${biz.name}</strong> outright.`,
      choices: [
        {
          label: `Accept ${formatMoney(Math.round(biz.valueUsd * 2.2), cid)} buyout!`,
          sub: "Massive payday toward billionaire status",
          apply: (st) => {
            const offer = Math.round(biz.valueUsd * 2.2);
            st.player.cashUsd += offer;
            st.player.careerEarningsUsd += offer;
            st.assets = st.assets.filter((x) => x.uid !== biz.uid);
            st.liabilities = st.liabilities.filter((l) => l.linkedAssetUid !== biz.uid);
            addLog(st, `🏆 <strong>BLOCKBUSTER EXIT!</strong> Sold <strong>${biz.name}</strong> for <strong>${formatMoney(offer, cid)}</strong>!`, "gold", "Exit");
          },
        },
        {
          label: "Reject & build it into a family legacy",
          sub: "Keep compounding annual income & +12% brand value",
          apply: (st) => {
            biz.valueUsd = Math.round(biz.valueUsd * 1.12);
            addLog(st, `Rejected the buyout offer — keeping <strong>${biz.name}</strong> inside the family dynasty!`, "good", "Dynasty");
          },
        },
      ],
    },
  ];

  return pickRandom(scenarios);
}

// High-stakes real-life WEALTH-LOSS / BLACK-SWAN events (anyone can lose a fortune!)
export function buildWealthRiskEvent(state) {
  const p = state.player;
  const cid = p.countryId;
  const cash = Math.max(0, p.cashUsd);
  if (cash < 300000) return null;

  const events = [
    {
      id: `ponzi_${state.year}`,
      tag: "Financial Risk",
      title: "Shady Wealth Fund Promises 40% Returns",
      body: `A flashy financier introduces you to an "exclusive offshore cricket-real-estate fund" promising guaranteed 40% returns. Other rich athletes already jumped in.`,
      choices: [
        {
          label: `Invest 35% of your cash (${formatMoney(Math.round(cash * 0.35), cid)})`,
          sub: "High greed, real Ponzi collapse risk!",
          apply: (st) => {
            const stake = Math.round(st.player.cashUsd * 0.35);
            if (Math.random() < 0.42) {
              const win = Math.round(stake * 0.55);
              st.player.cashUsd += win;
              addLog(st, `Somehow you pulled out early with a <strong>+${formatMoney(win, cid)}</strong> gain!`, "gold", "Luck");
            } else {
              st.player.cashUsd -= stake;
              st.player.happiness = clamp(st.player.happiness - 24);
              addLog(st, `💥 <strong>PONZI COLLAPSE!</strong> The fund vanished overnight — you lost <strong>${formatMoney(stake, cid)}</strong>!`, "bad", "Wiped Out");
            }
          },
        },
        {
          label: "Trust your gut & walk away",
          sub: "Protect the family fortune safely",
          apply: (st) => {
            st.player.discipline = clamp(st.player.discipline + 4);
            addLog(st, "You skipped the shady offshore fund. Smart discipline protects generational wealth.", "good", "Wisdom");
          },
        },
      ],
    },
    {
      id: `lawsuit_defame_${state.year}`,
      tag: "Legal Battle",
      title: "Multi-Million Dollar Contract Dispute",
      body: `A former commercial partner files a fierce lawsuit claiming breach of exclusivity across your businesses and endorsements.`,
      choices: [
        {
          label: `Settle out of court (${formatMoney(Math.round(cash * 0.14), cid)})`,
          sub: "Protect reputation & stop bleeding legal fees",
          apply: (st) => {
            const fee = Math.round(st.player.cashUsd * 0.14);
            st.player.cashUsd -= fee;
            addLog(st, `Settled a massive business dispute for <strong>${formatMoney(fee, cid)}</strong> to protect your brand.`, "bad", "Legal");
          },
        },
        {
          label: "Fight aggressively in Supreme Court",
          sub: "50% win (free!) · 50% lose 28% of cash!",
          apply: (st) => {
            if (Math.random() < 0.5) {
              st.player.reputation = clamp(st.player.reputation + 8);
              addLog(st, "WON the high-profile court battle outright! Your reputation held rock solid.", "good", "Victory");
            } else {
              const hit = Math.round(st.player.cashUsd * 0.28);
              st.player.cashUsd -= hit;
              st.player.happiness = clamp(st.player.happiness - 18);
              addLog(st, `⚖️ LOST the Supreme Court judgment — ordered to pay <strong>${formatMoney(hit, cid)}</strong>!`, "bad", "Judgment");
            }
          },
        },
      ],
    },
    {
      id: `market_crash_${state.year}`,
      tag: "Black Swan",
      title: "Global Financial Crash Hits Your Portfolio",
      body: `Markets plummet 30% in a week. Banks demand urgent cash liquidity while panic sweeps the headlines.`,
      choices: [
        {
          label: "Hold steady & wait out the storm",
          sub: "Lose 12% liquid value now, protect long-term assets",
          apply: (st) => {
            const hit = Math.round(st.player.cashUsd * 0.12);
            st.player.cashUsd -= hit;
            if (st.economy) { st.economy.cycleId = "recession"; st.economy.inflationRate = 0.018; }
            addLog(st, `📉 Global crash dented your cash reserves by <strong>${formatMoney(hit, cid)}</strong> as Recession hit.`, "bad", "Crash");
          },
        },
        {
          label: "Panic-sell & flee to gold",
          sub: "Lose 22% locking in bottom prices",
          apply: (st) => {
            const hit = Math.round(st.player.cashUsd * 0.22);
            st.player.cashUsd -= hit;
            addLog(st, `Panic-sold during the crash, locking in a <strong>${formatMoney(hit, cid)}</strong> wealth loss!`, "bad", "Crash");
          },
        },
      ],
    },
  ];

  return pickRandom(events);
}
