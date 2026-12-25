// v1.6.0 Indian Royalty & Princely Dynasty Simulator
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const INDIAN_ROYAL_HOUSES = [
  { id: "mewar", name: "House of Mewar (Udaipur)", titleMale: "Maharana", heirTitle: "Yuvraj", palace: "City Palace & Lake Heritage", treasuryUsd: 45000000, annualYieldUsd: 2600000 },
  { id: "jaipur", name: "House of Jaipur (Amber)", titleMale: "Maharaja", heirTitle: "Rajkumar", palace: "Rambagh & City Palace Trust", treasuryUsd: 38000000, annualYieldUsd: 2300000 },
  { id: "jodhpur", name: "House of Marwar (Jodhpur)", titleMale: "Maharaja", heirTitle: "Yuvraj", palace: "Umaid Bhawan Heritage Wing", treasuryUsd: 52000000, annualYieldUsd: 3100000 },
  { id: "baroda", name: "House of Baroda (Gaekwad)", titleMale: "Maharaja", heirTitle: "Shrimant Yuvraj", palace: "Laxmi Vilas Palace Estate", treasuryUsd: 60000000, annualYieldUsd: 3400000 },
  { id: "mysore", name: "House of Mysore (Wadiyar)", titleMale: "Maharaja", heirTitle: "Yuvraj", palace: "Mysore Palace Royal Trust", treasuryUsd: 48000000, annualYieldUsd: 2800000 },
  { id: "pataudi", name: "House of Pataudi", titleMale: "Nawab", heirTitle: "Sahibzada", palace: "Ibrahim Kothi (Pataudi Palace)", treasuryUsd: 24000000, annualYieldUsd: 1600000 },
  { id: "travancore", name: "House of Travancore", titleMale: "Maharaja", heirTitle: "Elaya Raja", palace: "Kowdiar Palace Estate", treasuryUsd: 35000000, annualYieldUsd: 2100000 },
];

export const ROYAL_TREASURES = [
  { id: "golconda", name: "Golconda Solitaire Necklace", costUsd: 3200000, prestige: 8 },
  { id: "nizam_brooch", name: "Nizam Emerald & Pearl Brooch", costUsd: 1850000, prestige: 5 },
  { id: "mewar_sword", name: "Ceremonial Gold-Hilt Talwar", costUsd: 950000, prestige: 4 },
  { id: "royal_daimler", name: "1936 Maharaja Custom Rolls-Royce", costUsd: 2400000, prestige: 6 },
];

export const ROYAL_SPOUSES = [
  { name: "Rajkumari Gayatri Devi", house: "Jaipur Royal Family", incomeUsd: 1400000 },
  { name: "Nawabzadi Zara Ali Khan", house: "Bhopal-Pataudi Lineage", incomeUsd: 950000 },
  { name: "Rajkumari Devika Rathore", house: "Marwar-Bikaner House", incomeUsd: 1200000 },
  { name: "Yuvarani Ananya Wadiyar", house: "Mysore Royal Lineage", incomeUsd: 1350000 },
];

export function ensureRoyaltyFields(state) {
  if (!state.royalty) {
    state.royalty = {
      isRoyal: false,
      houseId: null,
      houseName: null,
      title: null, // e.g. Yuvraj -> Maharaja
      palaceName: null,
      prestige: 0, // 0-100
      publicApproval: 65, // 0-100
      heritageIncomeUsd: 0,
      hotelConverted: false,
      poloClubActive: false,
      treasures: [],
      durbarsHosted: 0,
      museumOpen: false,
      docuseriesSold: false,
      royalMpRole: null,
      annadanamCount: 0,
      isReigningMonarch: false,
      abdicated: false,
    };
  }
  return state.royalty;
}

export function initRoyalBirth(state, houseId = null) {
  const r = ensureRoyaltyFields(state);
  const house = INDIAN_ROYAL_HOUSES.find((h) => h.id === houseId) || pickRandom(INDIAN_ROYAL_HOUSES);
  r.isRoyal = true;
  r.houseId = house.id;
  r.houseName = house.name;
  r.isReigningMonarch = false;
  r.abdicated = false;
  r.title = house.heirTitle;
  r.palaceName = house.palace;
  r.prestige = 72;
  r.publicApproval = 74;
  r.heritageIncomeUsd = Math.round(house.annualYieldUsd * 0.35);
  state.player.cashUsd += Math.round(house.treasuryUsd * 0.12);
  state.player.fame = clamp(state.player.fame + 35);
  state.player.reputation = clamp(state.player.reputation + 15);
  return r;
}

export function ascendRoyalThrone(state, reason = "succession") {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal || r.isReigningMonarch) return null;
  const house = INDIAN_ROYAL_HOUSES.find((h) => h.id === r.houseId);
  if (!house) return null;
  r.isReigningMonarch = true;
  r.title = house.titleMale;
  r.prestige = clamp(r.prestige + 16);
  r.heritageIncomeUsd = Math.max(r.heritageIncomeUsd, house.annualYieldUsd);
  const inheritance = Math.round(house.treasuryUsd * 0.55);
  state.player.cashUsd += inheritance;
  const why = reason === "abdication"
    ? "Your reigning parent chose to step down and abdicate the Gaddi to you"
    : "Following the passing of the reigning monarch";
  return `👑 CORONATION (Rajyabhishek): ${why}! You are now **${r.title} of ${r.houseName}** and inherited ${formatMoney(inheritance, state.player.countryId)}.`;
}

export function abdicateThroneToChild(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal || !r.isReigningMonarch) return { ok: false, msg: "Only the reigning King/Nawab can abdicate." };
  if (!state.kids || !state.kids.length) return { ok: false, msg: "You need an heir (child) to abdicate the throne to." };
  r.isReigningMonarch = false;
  r.abdicated = true;
  r.title = `Rajmata / Senior ${r.title}`;
  r.prestige = clamp(r.prestige + 6);
  return { ok: true, msg: `👑 You gracefully abdicated the Gaddi! Your heir (${state.kids[0].name}) will take the crown when you pass the legacy.` };
}

export function hostRoyalDurbar(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "Only members of a Royal House can host a Durbar." };
  const cost = 120000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)} for the Royal Durbar.` };
  state.player.cashUsd -= cost;
  r.durbarsHosted += 1;
  r.publicApproval = clamp(r.publicApproval + 9);
  r.prestige = clamp(r.prestige + 5);
  state.player.fame = clamp(state.player.fame + 4);
  return { ok: true, msg: `👑 Hosted the Grand Dasara/Diwali Durbar at ${r.palaceName}! Public Approval ${r.publicApproval}%, Prestige ${r.prestige}%.` };
}

export function convertPalaceHotel(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "No royal palace owned." };
  if (r.hotelConverted) return { ok: false, msg: "Palace Heritage Hotel already operating." };
  const cost = 3500000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Restoration costs ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  r.hotelConverted = true;
  r.heritageIncomeUsd += 2200000;
  r.prestige = clamp(r.prestige + 6);
  return { ok: true, msg: `🏰 Converted a wing of ${r.palaceName} into a 7-Star Heritage Palace Hotel! +${formatMoney(2200000, state.player.countryId)}/yr.` };
}

export function launchRoyalPoloCup(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "Royal patronage required." };
  const cost = 280000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  r.poloClubActive = true;
  r.prestige = clamp(r.prestige + 7);
  state.player.fame = clamp(state.player.fame + 6);
  state.player.reputation = clamp(state.player.reputation + 5);
  return { ok: true, msg: `🐎 Hosted the ${r.houseName} Royal Polo & Maharaja Cricket Cup! Elite society & Bollywood attended.` };
}

export function buyRoyalTreasure(state, treasureId) {
  const r = ensureRoyaltyFields(state);
  const tr = ROYAL_TREASURES.find((t) => t.id === treasureId);
  if (!tr) return { ok: false, msg: "Treasure not found." };
  if (r.treasures.includes(tr.name)) return { ok: false, msg: `Already in vault: ${tr.name}.` };
  if (state.player.cashUsd < tr.costUsd) return { ok: false, msg: `Need ${formatMoney(tr.costUsd, state.player.countryId)}.` };
  state.player.cashUsd -= tr.costUsd;
  r.treasures.push(tr.name);
  r.prestige = clamp(r.prestige + tr.prestige);
  return { ok: true, msg: `💎 Acquired ${tr.name} for the Royal Toshakhana! Prestige +${tr.prestige}.` };
}

export function marryIntoRoyalty(state) {
  const r = ensureRoyaltyFields(state);
  const sp = pickRandom(ROYAL_SPOUSES);
  state.partner = {
    name: sp.name,
    job: `Royal Scion (${sp.house})`,
    age: Math.max(20, state.player.age + randInt(-2, 3)),
    bond: 86,
    married: true,
    prenup: false,
    isCeleb: true,
    incomeUsd: sp.incomeUsd,
    yearsTogether: 0,
  };
  if (!r.isRoyal) {
    const house = pickRandom(INDIAN_ROYAL_HOUSES);
    r.isRoyal = true;
    r.houseId = house.id;
    r.houseName = sp.house;
    r.title = `Royal Consort (${sp.house})`;
    r.palaceName = house.palace;
    r.prestige = 68;
    r.publicApproval = 70;
    r.heritageIncomeUsd = Math.round(house.annualYieldUsd * 0.5);
  } else {
    r.prestige = clamp(r.prestige + 10);
  }
  state.player.fame = clamp(state.player.fame + 14);
  state.player.happiness = clamp(state.player.happiness + 12);
  return { ok: true, msg: `👑 Royal Alliance! Married ${sp.name} of ${sp.house}! Welcome to Indian Royalty.` };
}

export function openRoyalMuseum(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "Royal Palace required." };
  if (r.museumOpen) return { ok: false, msg: "Royal Museum & Concours already open." };
  const cost = 900000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  r.museumOpen = true;
  r.heritageIncomeUsd += 780000;
  r.publicApproval = clamp(r.publicApproval + 7);
  return { ok: true, msg: `🖼️ Opened the ${r.houseName} Museum & Vintage Car Concours! +${formatMoney(780000, state.player.countryId)}/yr.` };
}

export function signRoyalDocuseries(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "Royal lineage required." };
  if (r.docuseriesSold) return { ok: false, msg: "Docuseries already released." };
  r.docuseriesSold = true;
  const payout = 1600000;
  state.player.cashUsd += payout;
  state.player.fame = clamp(state.player.fame + 12);
  r.prestige = clamp(r.prestige + 4);
  return { ok: true, msg: `📺 Released Netflix "Fabulous Lives of Indian Royals" featuring ${r.houseName}! Paid ${formatMoney(payout, state.player.countryId)}.` };
}

export function runRoyalPolitics(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "Royal lineage required." };
  if (state.player.age < 25) return { ok: false, msg: "Minimum age 25 required to contest elections." };
  const cost = 200000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Campaign requires ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  if (Math.random() < 0.78) {
    r.royalMpRole = r.royalMpRole === "Member of Parliament" ? "Chief Minister / Cabinet Minister" : "Member of Parliament";
    r.heritageIncomeUsd += 250000;
    r.publicApproval = clamp(r.publicApproval + 8);
    return { ok: true, msg: `🏛️ LANDSLIDE VICTORY! Elected as ${r.royalMpRole} on your Royal Dynasty wave!` };
  }
  return { ok: false, msg: "🗳️ Narrowly lost the constituency race despite strong royal support." };
}

export function hostRoyalAnnadanam(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return { ok: false, msg: "Royal House required." };
  const cost = 85000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  r.annadanamCount += 1;
  r.publicApproval = clamp(r.publicApproval + 10);
  state.player.reputation = clamp(state.player.reputation + 7);
  return { ok: true, msg: `🙏 Funded Royal Annadanam & Temple Heritage Trust (#${r.annadanamCount})! Public Approval ${r.publicApproval}%.` };
}

export function tickRoyaltyYear(state) {
  const r = ensureRoyaltyFields(state);
  if (!r.isRoyal) return [];
  const logs = [];
  // Check if reigning parent passed away or abdicated!
  const father = (state.relationships || []).find((x) => x.role === "Father");
  const mother = (state.relationships || []).find((x) => x.role === "Mother");
  const bothDead = (!father || !father.alive) && (!mother || !mother.alive);
  if (!r.isReigningMonarch && !r.abdicated) {
    if (bothDead || (father && !father.alive && state.player.age >= 18)) {
      const coro = ascendRoyalThrone(state, "death");
      if (coro) logs.push(coro);
    } else if (state.player.age >= 24 && ((father && father.alive && father.age >= 64) || (mother && mother.alive && mother.age >= 64)) && Math.random() < 0.16) {
      const coro = ascendRoyalThrone(state, "abdication");
      if (coro) logs.push(coro);
    }
  }
  if (r.heritageIncomeUsd > 0) {
    logs.push(`🏰 Royal Palace Trust & Heritage yielded <strong>+${formatMoney(r.heritageIncomeUsd, state.player.countryId)}</strong>.`);
  }
  if (Math.random() < 0.09) {
    const fee = 240000;
    state.player.cashUsd -= fee;
    r.publicApproval = clamp(r.publicApproval - 4);
    logs.push(`⚖️ Extended royal relatives filed a Palace Trust partition suit — spent <strong>${formatMoney(fee, state.player.countryId)}</strong> defending your estate.`);
  } else if (Math.random() < 0.08) {
    r.prestige = clamp(r.prestige - 3);
    logs.push(`📸 Royal Intrigue: A distant claimant challenged your ${r.houseName} title in the High Court — dismissed after public backing!`);
  }
  return logs;
}
