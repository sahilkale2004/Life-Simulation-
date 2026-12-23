// Extended Cricket Ecosystem Businesses, Active Earning Gigs, and Lifestyle Spending Catalog
import { clamp, formatMoney, randInt } from "./data.js";
import { addLog } from "./state.js";

// ==================== 1. 12 CRICKET ECOSYSTEM BUSINESSES ====================
// All can be bought with Cash OR Financed (20% down), earn annual income, appreciate, sell, and transfer in Wills!
export const CRICKET_BUSINESSES = [
  { id: "biz_willow", name: "Willow Bat Workshop", type: "Cricket Business", costUsd: 160000, annualIncomeUsd: 32000, upkeepUsd: 0, happy: 5, fame: 3, appreciate: 0.06, desc: "Craft custom Kashmir & English willow bats for pros." },
  { id: "biz_nets", name: "Indoor Box-Cricket Arena", type: "Cricket Business", costUsd: 190000, annualIncomeUsd: 38000, upkeepUsd: 0, happy: 6, fame: 3, appreciate: 0.07, desc: "Floodlit hourly turf rentals across the city." },
  { id: "biz_retail", name: "Cricket Gear Megastore", type: "Cricket Business", costUsd: 240000, annualIncomeUsd: 46000, upkeepUsd: 0, happy: 5, fame: 3, appreciate: 0.06, desc: "Flagship showroom for pads, helmets, spikes & kits." },
  { id: "biz_podcast", name: "Cricket Media & Podcast Hub", type: "Cricket Business", costUsd: 210000, annualIncomeUsd: 44000, upkeepUsd: 0, happy: 6, fame: 6, appreciate: 0.07, desc: "Daily match previews, clips, YouTube & sponsorship ads." },
  { id: "biz_apparel", name: "Pro Kit & Apparel Label", type: "Cricket Business", costUsd: 360000, annualIncomeUsd: 72000, upkeepUsd: 0, happy: 7, fame: 8, appreciate: 0.08, desc: "Jerseys, athleisure & training shoes sold nationwide." },
  { id: "biz_nutrition", name: "Sports Nutrition & Hydration", type: "Cricket Business", costUsd: 310000, annualIncomeUsd: 62000, upkeepUsd: 0, happy: 5, fame: 5, appreciate: 0.075, desc: "Electrolytes, whey & recovery packs for athletes." },
  { id: "biz_travel", name: "World Cup Fan Tour Agency", type: "Cricket Business", costUsd: 280000, annualIncomeUsd: 54000, upkeepUsd: 0, happy: 7, fame: 4, appreciate: 0.065, desc: "VIP travel & match-ticket packages for touring fans." },
  { id: "biz_rehab", name: "Sports Science & Rehab Clinic", type: "Cricket Business", costUsd: 520000, annualIncomeUsd: 98000, upkeepUsd: 0, happy: 6, fame: 5, appreciate: 0.085, fitnessBonus: 4, desc: "Biomechanics lab, MRI & cryo — speeds your recovery!" },
  { id: "biz_analytics", name: "Cricket Analytics & AI Firm", type: "Cricket Business", costUsd: 680000, annualIncomeUsd: 135000, upkeepUsd: 0, happy: 6, fame: 6, appreciate: 0.1, desc: "Sell auction algorithms & ball-tracking data to teams." },
  { id: "biz_memorabilia", name: "Memorabilia Auction House", type: "Cricket Business", costUsd: 420000, annualIncomeUsd: 78000, upkeepUsd: 0, happy: 8, fame: 7, appreciate: 0.09, desc: "Authenticated signed bats, caps & World Cup treasures." },
  { id: "biz_skybox", name: "Stadium Hospitality Suites", type: "Cricket Business", costUsd: 950000, annualIncomeUsd: 185000, upkeepUsd: 0, happy: 9, fame: 9, appreciate: 0.085, desc: "Luxury VIP corporate boxes & matchday catering." },
  { id: "biz_fantasy", name: "Fantasy Cricket Gaming App", type: "Cricket Business", costUsd: 1200000, annualIncomeUsd: 280000, upkeepUsd: 0, happy: 6, fame: 10, appreciate: 0.11, desc: "Huge daily contests & ad revenue during T20 season." },
];

// ==================== 2. EXTRA LUXURY ASSETS & COLLECTIBLES ====================
export const EXTRA_LUXURY_ASSETS = [
  { id: "lux_watches", name: "Rare Watch Collection", type: "Collectible", costUsd: 140000, upkeepUsd: 1500, happy: 8, fame: 5, appreciate: 0.075 },
  { id: "lux_classic_car", name: "Vintage Classic Sports Car", type: "Collectible", costUsd: 220000, upkeepUsd: 6000, happy: 10, fame: 6, appreciate: 0.055 },
  { id: "lux_art", name: "Contemporary Art Collection", type: "Collectible", costUsd: 380000, upkeepUsd: 4000, happy: 9, fame: 7, appreciate: 0.08 },
  { id: "lux_ground", name: "Private Backyard Cricket Ground", type: "Performance", costUsd: 320000, upkeepUsd: 8000, happy: 14, fame: 7, appreciate: 0.06, fitnessBonus: 5 },
  { id: "lux_horse", name: "Champion Racehorse", type: "Collectible", costUsd: 480000, upkeepUsd: 24000, happy: 12, fame: 9, appreciate: 0.02 },
  { id: "lux_chalet", name: "Alpine Ski Chalet", type: "Property", costUsd: 1150000, upkeepUsd: 28000, happy: 15, fame: 10, appreciate: 0.07 },
  { id: "lux_vineyard", name: "Luxury Vineyard Estate", type: "Business", costUsd: 1650000, annualIncomeUsd: 145000, upkeepUsd: 0, happy: 14, fame: 12, appreciate: 0.08 },
  { id: "lux_heli", name: "Private Twin-Engine Helicopter", type: "Ultra Luxury", costUsd: 2100000, upkeepUsd: 85000, happy: 16, fame: 15, appreciate: -0.05 },
];

// ==================== 3. ACTIVE WAYS TO EARN MONEY (Side Hustles) ====================
export const EARN_GIGS = [
  {
    id: "gig_shoutout",
    name: "Fan Video Shoutouts",
    desc: "Record personalized birthday & matchday clips for fans.",
    minFame: 5,
    run: (st) => {
      const amt = Math.round(1500 + st.player.fame * 280);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      st.player.happiness = clamp(st.player.happiness + 2);
      return { msg: `Recorded fan shoutouts & earned ${formatMoney(amt, st.player.countryId)}!`, tone: "good" };
    },
  },
  {
    id: "gig_clinic",
    name: "Weekend Coaching Masterclass",
    desc: "Host paid batting/bowling camps for junior cricketers.",
    minAge: 18,
    minFame: 0,
    run: (st) => {
      const amt = Math.round(3500 + st.player.ovr * 140 + st.player.fame * 220);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      st.player.reputation = clamp(st.player.reputation + 2);
      return { msg: `Ran a packed coaching clinic — banked ${formatMoney(amt, st.player.countryId)}!`, tone: "good" };
    },
  },
  {
    id: "gig_tv_panel",
    name: "TV Match Analysis Guest",
    desc: "Appear on live pre-match & post-match studio panels.",
    minFame: 15,
    run: (st) => {
      const amt = Math.round(8000 + st.player.fame * 650);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      st.player.fame = clamp(st.player.fame + 2);
      return { msg: `Crushed it on live TV! Earned ${formatMoney(amt, st.player.countryId)} & +2 Fame.`, tone: "gold" };
    },
  },
  {
    id: "gig_reel_deal",
    name: "Sponsored Zocial Reel Drop",
    desc: "Paid brand promo tied directly to your Zocial follower count.",
    minFame: 10,
    run: (st) => {
      const followers = (st.empire && st.empire.social && st.empire.social.followers) || 1000;
      const amt = Math.round(2500 + followers * 0.045);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      return { msg: `Viral sponsored reel paid out ${formatMoney(amt, st.player.countryId)}!`, tone: "gold" };
    },
  },
  {
    id: "gig_merch_drop",
    name: "Signed Bat & Jersey Drop",
    desc: "Limited-edition autographed gear sold directly to collectors.",
    minFame: 22,
    run: (st) => {
      const amt = Math.round(12000 + st.player.fame * 900);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      return { msg: `Sold out your signed drop in 14 minutes — ${formatMoney(amt, st.player.countryId)}!`, tone: "gold" };
    },
  },
  {
    id: "gig_keynote",
    name: "Corporate Keynote Speech",
    desc: "Speak on leadership & handling World Cup pressure.",
    minFame: 30,
    run: (st) => {
      const amt = Math.round(18000 + st.player.fame * 1100);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      st.player.reputation = clamp(st.player.reputation + 2);
      return { msg: `Standing ovation at the corporate summit! Paid ${formatMoney(amt, st.player.countryId)}.`, tone: "good" };
    },
  },
  {
    id: "gig_book",
    name: "Write Autobiography / Memoir",
    desc: "One-time bestseller book advance & global royalties.",
    minFame: 45,
    onceEver: true,
    run: (st) => {
      const amt = Math.round(180000 + st.player.fame * 6500);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      st.player.fame = clamp(st.player.fame + 8);
      st.player.reputation = clamp(st.player.reputation + 5);
      addLog(st, `📖 Your autobiography hit #1 on bestseller lists! Earned <strong>${formatMoney(amt, st.player.countryId)}</strong> advance.`, "gold", "Bestseller");
      return { msg: `Bestseller book deal: ${formatMoney(amt, st.player.countryId)}!`, tone: "gold" };
    },
  },
  {
    id: "gig_angel",
    name: "Sports-Tech Startup Investment",
    desc: "Risky angel bet: double your stake OR lose it!",
    costUsd: 50000,
    minAge: 18,
    run: (st) => {
      st.player.cashUsd -= 50000;
      if (Math.random() < 0.52) {
        const ret = randInt(115000, 190000);
        st.player.cashUsd += ret;
        st.player.careerEarningsUsd += ret - 50000;
        addLog(st, `🚀 Your sports-tech startup bet paid off! Returned <strong>${formatMoney(ret, st.player.countryId)}</strong>.`, "gold", "Startup");
        return { msg: `Startup EXIT! Returned ${formatMoney(ret, st.player.countryId)}!`, tone: "gold" };
      }
      addLog(st, `Startup bet folded — lost ${formatMoney(50000, st.player.countryId)}.`, "bad", "Startup");
      return { msg: `Startup folded (-${formatMoney(50000, st.player.countryId)})`, tone: "bad" };
    },
  },
  {
    id: "gig_legends",
    name: "Legends Exhibition Cash Series",
    desc: "Big paycheck in a short global veterans/charity T10 league.",
    minAge: 32,
    minFame: 25,
    run: (st) => {
      const amt = Math.round(45000 + st.player.fame * 1500);
      st.player.cashUsd += amt;
      st.player.careerEarningsUsd += amt;
      st.player.happiness = clamp(st.player.happiness + 8);
      return { msg: `Starred in the Legends Series — earned ${formatMoney(amt, st.player.countryId)}!`, tone: "gold" };
    },
  },
];

// ==================== 5. REAL-LIFE CARS SHOWROOM (32 Cars: Everyday -> Mid-Range -> Hypercars) ====================
export const REAL_CARS = [
  { id: "car_swift", name: "Compact City Hatchback", type: "Car", costUsd: 14000, upkeepUsd: 1100, happy: 4, fame: 1, appreciate: -0.1 },
  { id: "car_crossover", name: "Hybrid Compact Crossover", type: "Car", costUsd: 26000, upkeepUsd: 1700, happy: 5, fame: 1, appreciate: -0.09 },
  { id: "car_sedan", name: "Executive Touring Sedan", type: "Car", costUsd: 32000, upkeepUsd: 2100, happy: 6, fame: 2, appreciate: -0.09 },
  { id: "car_turbo_hatch", name: "Turbo Sportback Sedan", type: "Car", costUsd: 39000, upkeepUsd: 2500, happy: 7, fame: 2, appreciate: -0.085 },
  { id: "car_mini", name: "Mini Cooper S Convertible", type: "Car", costUsd: 45000, upkeepUsd: 2800, happy: 8, fame: 3, appreciate: -0.08 },
  { id: "car_fortuner", name: "Full-Size Turbo SUV", type: "Car", costUsd: 54000, upkeepUsd: 3200, happy: 7, fame: 3, appreciate: -0.08 },
  { id: "car_mustang", name: "Ford Mustang GT V8", type: "Car", costUsd: 60000, upkeepUsd: 4200, happy: 9, fame: 4, appreciate: -0.07 },
  { id: "car_bmw3", name: "German Sport Sedan (M340i)", type: "Car", costUsd: 78000, upkeepUsd: 4800, happy: 9, fame: 4, appreciate: -0.08 },
  { id: "car_velar", name: "Range Rover Velar", type: "Car", costUsd: 88000, upkeepUsd: 5400, happy: 10, fame: 5, appreciate: -0.075 },
  { id: "car_lc300", name: "Toyota Land Cruiser LC300", type: "Car", costUsd: 98000, upkeepUsd: 5200, happy: 10, fame: 5, appreciate: -0.04 },
  { id: "car_x5m", name: "BMW X5 M Competition", type: "Car", costUsd: 118000, upkeepUsd: 6600, happy: 11, fame: 6, appreciate: -0.07 },
  { id: "car_defender", name: "Defender 110 V8 SUV", type: "Car", costUsd: 128000, upkeepUsd: 6800, happy: 10, fame: 5, appreciate: -0.06 },
  { id: "car_rs7", name: "Audi RS7 Performance", type: "Car", costUsd: 138000, upkeepUsd: 7600, happy: 11, fame: 6, appreciate: -0.065 },
  { id: "car_amg_gt", name: "Mercedes-AMG GT 63 4-Door", type: "Car", costUsd: 165000, upkeepUsd: 8800, happy: 12, fame: 7, appreciate: -0.06 },
  { id: "car_911", name: "Porsche 911 Carrera GTS", type: "Car", costUsd: 185000, upkeepUsd: 9500, happy: 12, fame: 7, appreciate: -0.03 },
  { id: "car_gwagon", name: "Mercedes-AMG G63 G-Wagon", type: "Car", costUsd: 235000, upkeepUsd: 12000, happy: 13, fame: 9, appreciate: -0.04 },
  { id: "car_aston", name: "Aston Martin DB12", type: "Car", costUsd: 265000, upkeepUsd: 14000, happy: 14, fame: 10, appreciate: -0.05 },
  { id: "car_urus", name: "Lamborghini Urus Performante", type: "Car", costUsd: 310000, upkeepUsd: 16500, happy: 14, fame: 11, appreciate: -0.05 },
  { id: "car_bentley", name: "Bentley Continental GT Speed", type: "Car", costUsd: 325000, upkeepUsd: 17500, happy: 14, fame: 11, appreciate: -0.045 },
  { id: "car_ferrari", name: "Ferrari 296 GTB", type: "Car", costUsd: 390000, upkeepUsd: 22000, happy: 15, fame: 12, appreciate: -0.02 },
  { id: "car_mclaren", name: "McLaren 750S Spider", type: "Car", costUsd: 420000, upkeepUsd: 21000, happy: 15, fame: 12, appreciate: -0.03 },
  { id: "car_purosangue", name: "Ferrari Purosangue V12 SUV", type: "Car", costUsd: 435000, upkeepUsd: 23500, happy: 16, fame: 13, appreciate: -0.025 },
  { id: "car_rr_ghost", name: "Rolls-Royce Ghost", type: "Car", costUsd: 460000, upkeepUsd: 24000, happy: 15, fame: 13, appreciate: -0.04 },
  { id: "car_maybach", name: "Maybach S680 Haute Voiture", type: "Car", costUsd: 520000, upkeepUsd: 26000, happy: 16, fame: 14, appreciate: -0.04 },
  { id: "car_cullinan", name: "Rolls-Royce Cullinan Black Badge", type: "Car", costUsd: 540000, upkeepUsd: 28000, happy: 16, fame: 14, appreciate: -0.03 },
  { id: "car_revuelto", name: "Lamborghini Revuelto V12", type: "Car", costUsd: 620000, upkeepUsd: 32000, happy: 18, fame: 16, appreciate: -0.015 },
  { id: "car_sf90xx", name: "Ferrari SF90 XX Stradale", type: "Car", costUsd: 890000, upkeepUsd: 42000, happy: 19, fame: 18, appreciate: 0.02 },
  { id: "car_jesko", name: "Koenigsegg Jesko Absolut", type: "Car", costUsd: 3400000, upkeepUsd: 95000, happy: 22, fame: 22, appreciate: 0.035 },
  { id: "car_pagani", name: "Pagani Utopia Roadster", type: "Car", costUsd: 3800000, upkeepUsd: 105000, happy: 23, fame: 23, appreciate: 0.04 },
  { id: "car_bugatti", name: "Bugatti Tourbillon Hypercar", type: "Car", costUsd: 4200000, upkeepUsd: 110000, happy: 22, fame: 22, appreciate: 0.03 },
  { id: "car_mistral", name: "Bugatti Mistral W16 Roadster", type: "Car", costUsd: 5400000, upkeepUsd: 140000, happy: 24, fame: 25, appreciate: 0.045 },
  { id: "car_boattail", name: "Rolls-Royce Boat Tail Coachbuilt", type: "Car", costUsd: 28000000, upkeepUsd: 380000, happy: 30, fame: 32, appreciate: 0.06 },
];

// ==================== 5B. PRIVATE JETS & SUPERYACHTS SHOWROOM ====================
export const REAL_JETS = [
  { id: "jet_cj4", name: "Cessna Citation CJ4 Light Jet", type: "Private Jet", costUsd: 10500000, upkeepUsd: 420000, happy: 18, fame: 14, appreciate: -0.04 },
  { id: "jet_phenom", name: "Embraer Phenom 300E", type: "Private Jet", costUsd: 11800000, upkeepUsd: 460000, happy: 19, fame: 15, appreciate: -0.04 },
  { id: "jet_challenger", name: "Bombardier Challenger 3500", type: "Private Jet", costUsd: 27000000, upkeepUsd: 920000, happy: 22, fame: 19, appreciate: -0.035 },
  { id: "jet_g650", name: "Gulfstream G650ER Long-Range Jet", type: "Private Jet", costUsd: 68000000, upkeepUsd: 1950000, happy: 25, fame: 25, appreciate: -0.03 },
  { id: "jet_g800", name: "Gulfstream G800 Flagship", type: "Private Jet", costUsd: 72000000, upkeepUsd: 2100000, happy: 26, fame: 26, appreciate: -0.025 },
  { id: "jet_global7500", name: "Bombardier Global 7500", type: "Private Jet", costUsd: 75000000, upkeepUsd: 2200000, happy: 26, fame: 27, appreciate: -0.025 },
  { id: "jet_acj320", name: "Airbus ACJ320neo VIP Airliner", type: "Private Jet", costUsd: 115000000, upkeepUsd: 3400000, happy: 30, fame: 32, appreciate: -0.02 },
];

export const REAL_YACHTS = [
  { id: "yacht_sun76", name: "Sunseeker 76 Sport Yacht", type: "Yacht", costUsd: 4800000, upkeepUsd: 260000, happy: 18, fame: 12, appreciate: -0.05 },
  { id: "yacht_azimut", name: "Azimut Grande 35M", type: "Yacht", costUsd: 16000000, upkeepUsd: 780000, happy: 21, fame: 17, appreciate: -0.045 },
  { id: "yacht_benetti", name: "Benetti Oasis 40M Superyacht", type: "Yacht", costUsd: 24000000, upkeepUsd: 1100000, happy: 23, fame: 20, appreciate: -0.04 },
  { id: "yacht_heesen", name: "Heesen 55M Steel Superyacht", type: "Yacht", costUsd: 48000000, upkeepUsd: 2100000, happy: 26, fame: 24, appreciate: -0.035 },
  { id: "yacht_lurssen", name: "Lürssen 85M Megayacht", type: "Yacht", costUsd: 145000000, upkeepUsd: 5200000, happy: 30, fame: 30, appreciate: -0.03 },
  { id: "yacht_giga", name: "Custom 120M Billionaire Gigayacht", type: "Yacht", costUsd: 290000000, upkeepUsd: 9500000, happy: 35, fame: 36, appreciate: -0.025 },
];

// ==================== 6. REAL-LIFE RESIDENTIAL HOMES, VILLAS & PALACES ====================
export const REAL_HOMES = [
  { id: "home_studio", name: "City Studio Flat", type: "Property", costUsd: 65000, upkeepUsd: 2200, happy: 5, fame: 1, appreciate: 0.05 },
  { id: "home_2bhk", name: "2-BHK Modern Apartment", type: "Property", costUsd: 145000, upkeepUsd: 4200, happy: 8, fame: 2, appreciate: 0.06 },
  { id: "home_duplex", name: "Suburban Family Duplex", type: "Property", costUsd: 320000, upkeepUsd: 8400, happy: 11, fame: 3, appreciate: 0.065 },
  { id: "home_4bhk", name: "4-BHK Luxury High-Rise", type: "Property", costUsd: 580000, upkeepUsd: 14000, happy: 13, fame: 6, appreciate: 0.07 },
  { id: "home_farm", name: "Gated Weekend Farmhouse", type: "Property", costUsd: 780000, upkeepUsd: 18500, happy: 15, fame: 7, appreciate: 0.075 },
  { id: "home_villa_mod", name: "Designer Modern Villa", type: "Property", costUsd: 1350000, upkeepUsd: 30000, happy: 17, fame: 10, appreciate: 0.075 },
  { id: "home_beach", name: "Oceanfront Beach Villa", type: "Property", costUsd: 2100000, upkeepUsd: 46000, happy: 19, fame: 13, appreciate: 0.085 },
  { id: "home_penthouse", name: "Skyline Triplex Penthouse", type: "Property", costUsd: 3400000, upkeepUsd: 68000, happy: 20, fame: 16, appreciate: 0.075 },
  { id: "home_cliff_villa", name: "Hillside Glass Cliff Villa", type: "Property", costUsd: 3900000, upkeepUsd: 78000, happy: 21, fame: 17, appreciate: 0.08 },
  { id: "home_golf", name: "Private Golf-Course Estate", type: "Property", costUsd: 4800000, upkeepUsd: 92000, happy: 21, fame: 17, appreciate: 0.08 },
  { id: "home_med_villa", name: "Mediterranean Courtyard Villa", type: "Property", costUsd: 5900000, upkeepUsd: 112000, happy: 22, fame: 19, appreciate: 0.082 },
  { id: "home_haveli", name: "Heritage Royal Manor / Haveli", type: "Property", costUsd: 7500000, upkeepUsd: 145000, happy: 22, fame: 20, appreciate: 0.085 },
  { id: "home_palm_villa", name: "Dubai Palm Waterfront Villa", type: "Property", costUsd: 9200000, upkeepUsd: 185000, happy: 24, fame: 22, appreciate: 0.09 },
  { id: "home_island", name: "Private Coastal Island Villa", type: "Property", costUsd: 12000000, upkeepUsd: 220000, happy: 24, fame: 24, appreciate: 0.09 },
  { id: "home_belair", name: "Bel-Air Mega Mansion Villa", type: "Property", costUsd: 16500000, upkeepUsd: 310000, happy: 26, fame: 26, appreciate: 0.088 },
  { id: "home_palace", name: "Grand Royal Palace", type: "Property", costUsd: 25000000, upkeepUsd: 460000, happy: 28, fame: 30, appreciate: 0.095 },
  { id: "home_monaco", name: "Monaco Sea-Cliff Palace Villa", type: "Property", costUsd: 34000000, upkeepUsd: 620000, happy: 30, fame: 32, appreciate: 0.095 },
];

// ==================== 7. REAL-LIFE ECONOMY ENGINE (Inflation, Tax Brackets, Market Cycles) ====================
export const MARKET_CYCLES = [
  { id: "bull", name: "Bull Market", assetDelta: 0.045, bizMult: 1.15, color: "var(--emerald)" },
  { id: "steady", name: "Steady Growth", assetDelta: 0, bizMult: 1.0, color: "var(--sky)" },
  { id: "slow", name: "Cooling Economy", assetDelta: -0.025, bizMult: 0.9, color: "var(--amber)" },
  { id: "recession", name: "Recession", assetDelta: -0.055, bizMult: 0.78, color: "var(--danger)" },
];

export function createInitialEconomy() {
  return {
    cycleId: "steady",
    inflationRate: 0.032, // 3.2% annual inflation
    cpi: 1.0, // Cumulative price index starting at 1.00
  };
}

export function ensureEconomy(state) {
  if (!state.economy) state.economy = createInitialEconomy();
  return state.economy;
}

export function getMarketCycle(state) {
  const ec = ensureEconomy(state);
  return MARKET_CYCLES.find((m) => m.id === ec.cycleId) || MARKET_CYCLES[1];
}

// Progressive annual income tax brackets (realistic real-world feel)
export function computeProgressiveIncomeTax(grossUsd) {
  if (grossUsd <= 15000) return 0;
  let tax = 0;
  const brackets = [
    [15000, 80000, 0.12],
    [80000, 250000, 0.22],
    [250000, 1000000, 0.30],
    [1000000, Infinity, 0.36],
  ];
  for (const [lo, hi, rate] of brackets) {
    if (grossUsd > lo) {
      tax += (Math.min(grossUsd, hi) - lo) * rate;
    }
  }
  return Math.round(tax);
}

export function getInflationAdjustedCost(baseUsd, state) {
  const ec = ensureEconomy(state);
  return Math.round(baseUsd * Math.min(2.8, ec.cpi || 1));
}

export function tickEconomyYear(state) {
  const ec = ensureEconomy(state);
  // Cycle transitions
  const roll = Math.random();
  if (ec.cycleId === "steady") {
    ec.cycleId = roll < 0.32 ? "bull" : roll < 0.56 ? "slow" : roll < 0.66 ? "recession" : "steady";
  } else if (ec.cycleId === "bull") {
    ec.cycleId = roll < 0.42 ? "steady" : roll < 0.55 ? "slow" : "bull";
  } else if (ec.cycleId === "slow") {
    ec.cycleId = roll < 0.38 ? "steady" : roll < 0.58 ? "recession" : "slow";
  } else {
    ec.cycleId = roll < 0.48 ? "slow" : roll < 0.72 ? "steady" : "recession";
  }
  ec.inflationRate = ec.cycleId === "bull" ? 0.041 : ec.cycleId === "recession" ? 0.018 : ec.cycleId === "slow" ? 0.028 : 0.032;
  ec.cpi = Number(Math.min(2.8, ec.cpi * (1 + ec.inflationRate)).toFixed(3));
}

// ==================== 8. NON-FILM CELEBRITIES & NORMAL DATING POOL ====================
export const OTHER_CELEB_ARCHETYPES = [
  { role: "Pop Singer & Songwriter", fame: 84, incomeUsd: 260000, hit: "Chart-Topper" },
  { role: "Olympic Tennis / Athletics Star", fame: 80, incomeUsd: 210000, hit: "Global Medalist" },
  { role: "Supermodel & Fashion Icon", fame: 82, incomeUsd: 240000, hit: "Runway Star" },
  { role: "Tech Founder & Entrepreneur", fame: 70, incomeUsd: 480000, hit: "Startup Billionaire" },
  { role: "Mega Lifestyle Influencer", fame: 78, incomeUsd: 185000, hit: "20M+ Followers" },
];

export const NORMAL_PARTNER_JOBS = [
  { job: "Doctor", incomeUsd: 78000 },
  { job: "Architect", incomeUsd: 62000 },
  { job: "Corporate Lawyer", incomeUsd: 88000 },
  { job: "Software Engineer", incomeUsd: 72000 },
  { job: "University Lecturer", incomeUsd: 44000 },
  { job: "Airline Pilot", incomeUsd: 95000 },
  { job: "Physiotherapist", incomeUsd: 52000 },
  { job: "Pastry Chef & Café Owner", incomeUsd: 48000 },
];

// ==================== 4. ACTIVE LIFESTYLE SPENDING ====================
export const LIFESTYLE_SPENDING = [
  {
    id: "sp_chef",
    name: "Private Chef & Sports Nutritionist",
    desc: "Custom meal plans all year (+Health, +Fitness).",
    costUsd: 18000,
    run: (st) => {
      st.player.health = clamp(st.player.health + 12);
      st.player.skills.fitness = clamp(st.player.skills.fitness + 3, 10, 99);
      return { msg: "Dialed-in nutrition boosted Health & Fitness!", tone: "good" };
    },
  },
  {
    id: "sp_wardrobe",
    name: "Designer Wardrobe & Celebrity Stylist",
    desc: "Upgrade your airport & red-carpet look (+Fame, +Happy).",
    costUsd: 14000,
    run: (st) => {
      st.player.fame = clamp(st.player.fame + 4);
      st.player.happiness = clamp(st.player.happiness + 9);
      return { msg: "Looking iconic everywhere! +4 Fame.", tone: "gold" };
    },
  },
  {
    id: "sp_family_gift",
    name: "Surprise Parents / Family With Luxury Gifts",
    desc: "Massive bond boost with your entire family.",
    costUsd: 22000,
    run: (st) => {
      st.relationships.forEach((r) => { if (r.alive) r.bond = clamp(r.bond + 16); });
      if (st.partner) st.partner.bond = clamp(st.partner.bond + 14);
      st.player.happiness = clamp(st.player.happiness + 16);
      st.player.reputation = clamp(st.player.reputation + 4);
      return { msg: "Your family was overjoyed with your generosity!", tone: "gold" };
    },
  },
  {
    id: "sp_party",
    name: "Lavish Penthouse / Yacht Party",
    desc: "Big Fame & Happiness spike — tiny paparazzi leak risk!",
    costUsd: 35000,
    run: (st) => {
      st.player.happiness = clamp(st.player.happiness + 18);
      st.player.fame = clamp(st.player.fame + 6);
      if (Math.random() < 0.25) {
        st.player.reputation = clamp(st.player.reputation - 5);
        addLog(st, "Photos from your wild luxury party leaked online! Slight reputation dip.", "bad", "Party");
        return { msg: "Epic party, though paparazzi leaked clips (-5 Rep).", tone: "bad" };
      }
      return { msg: "Unforgettable VIP party! +6 Fame & +18 Happiness.", tone: "gold" };
    },
  },
  {
    id: "sp_security",
    name: "Personal Bodyguard & Security Team",
    desc: "Stay safe in crowds & improve star aura (+Rep, +Health).",
    costUsd: 28000,
    run: (st) => {
      st.player.reputation = clamp(st.player.reputation + 6);
      st.player.health = clamp(st.player.health + 4);
      st.player.fame = clamp(st.player.fame + 3);
      return { msg: "Elite security detail active all year!", tone: "good" };
    },
  },
  {
    id: "sp_charity_kits",
    name: "Donate 500 Cricket Kits to Rural Schools",
    desc: "Give back to grassroots kids (+Reputation, +Legacy).",
    costUsd: 30000,
    run: (st) => {
      st.flags.charityTotalUsd = (st.flags.charityTotalUsd || 0) + 30000;
      st.player.reputation = clamp(st.player.reputation + 12);
      st.player.fame = clamp(st.player.fame + 5);
      st.player.happiness = clamp(st.player.happiness + 14);
      addLog(st, "❤️ Donated <strong>500 cricket kits</strong> to rural schools! Fans hailed your humility.", "gold", "Charity");
      return { msg: "Kids loved the new kits! +12 Reputation.", tone: "gold" };
    },
  },
  {
    id: "sp_longevity",
    name: "Executive Health & Longevity Clinic",
    desc: "Swiss stem-cell & full preventive screening (+18 Health).",
    costUsd: 45000,
    run: (st) => {
      st.player.health = clamp(st.player.health + 18);
      st.player.happiness = clamp(st.player.happiness + 6);
      return { msg: "Body feels 5 years younger! +18 Health.", tone: "good" };
    },
  },
  {
    id: "sp_world_tour",
    name: "First-Class World Holiday With Family",
    desc: "Maldives, Swiss Alps & Tokyo (+Happiness, +Health, +Bonds).",
    costUsd: 65000,
    run: (st) => {
      st.player.happiness = clamp(st.player.happiness + 24);
      st.player.health = clamp(st.player.health + 10);
      if (st.partner) st.partner.bond = clamp(st.partner.bond + 18);
      st.kids.forEach((k) => { k.bond = clamp((k.bond || 80) + 15); });
      return { msg: "Dream world trip! Happiness & family bonds maxed.", tone: "gold" };
    },
  },
  {
    id: "sp_casino",
    name: "High-Stakes VIP Casino Night",
    desc: "Adrenaline rush — win up to 2.5× or lose your stake!",
    costUsd: 25000,
    run: (st) => {
      if (Math.random() < 0.42) {
        const win = randInt(40000, 65000);
        st.player.cashUsd += win;
        st.player.happiness = clamp(st.player.happiness + 14);
        addLog(st, `🎰 Lucky night at the VIP table! Won <strong>${formatMoney(win, st.player.countryId)}</strong>.`, "gold", "Casino");
        return { msg: `JACKPOT! Won ${formatMoney(win, st.player.countryId)}!`, tone: "gold" };
      }
      st.player.happiness = clamp(st.player.happiness - 8);
      st.player.reputation = clamp(st.player.reputation - 2);
      return { msg: `Tough luck at the table (-${formatMoney(25000, st.player.countryId)}).`, tone: "bad" };
    },
  },
];
