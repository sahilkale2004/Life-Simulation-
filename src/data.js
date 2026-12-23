// World database for Crease & Crown — 8 major cricket nations + authentic pathways

export const COUNTRIES = [
  {
    id: "IND",
    name: "India",
    code: "IND",
    currency: { symbol: "₹", rate: 84, style: "inr" },
    board: "BCCI",
    boardFull: "Board of Control for Cricket in India",
    nationalTeam: "India",
    contracts: {
      domesticUsd: 42000, // ~₹35L Ranji season
      centralUsd: { C: 119000, B: 357000, A: 595000, "A+": 833000 }, // ₹1Cr / ₹3Cr / ₹5Cr / ₹7Cr
      franchiseMinUsd: 36000, // ₹30L base
      franchiseMaxUsd: 3200000, // ~₹27 Cr mega-star
    },
    cities: ["Mumbai", "Delhi", "Bengaluru", "Chennai", "Kolkata", "Hyderabad", "Ahmedabad", "Pune", "Jaipur", "Chandigarh", "Ranchi", "Lucknow"],
    domesticLeague: "Ranji Trophy",
    listALeague: "Vijay Hazare Trophy",
    domesticTeams: ["Mumbai", "Karnataka", "Tamil Nadu", "Delhi", "Bengal", "Saurashtra", "Vidarbha", "Punjab", "Maharashtra", "Uttar Pradesh"],
    franchiseLeague: "IPL",
    franchiseFull: "Indian Premier League",
    franchiseTeams: [
      "Mumbai Indians", "Chennai Super Kings", "Royal Challengers Bengaluru", "Kolkata Knight Riders",
      "Sunrisers Hyderabad", "Delhi Capitals", "Rajasthan Royals", "Gujarat Titans",
      "Punjab Kings", "Lucknow Super Giants"
    ],
    venues: ["Wankhede Stadium", "Eden Gardens", "M. Chinnaswamy Stadium", "MA Chidambaram Stadium", "Narendra Modi Stadium", "Feroz Shah Kotla"],
    firstNames: ["Aarav", "Rohan", "Vikram", "Kabir", "Ishaan", "Arjun", "Dev", "Shubham", "Pranav", "Siddharth", "Karan", "Yash", "Nikhil", "Aditya", "Harsh", "Rishabh"],
    lastNames: ["Sharma", "Patel", "Verma", "Nair", "Iyer", "Reddy", "Singh", "Kulkarni", "Gill", "Joshi", "Rathore", "Menon", "Choudhary", "Mehta", "Desai", "Pandey"],
  },
  {
    id: "AUS",
    name: "Australia",
    code: "AUS",
    currency: { symbol: "A$", rate: 1.52, style: "compact" },
    board: "CA",
    boardFull: "Cricket Australia",
    nationalTeam: "Australia",
    contracts: {
      domesticUsd: 85000, // ~A$130K Shield
      centralUsd: { C: 276000, B: 493000, A: 790000, "A+": 1320000 }, // A$420K – A$2.0M
      franchiseMinUsd: 53000, // ~A$80K BBL
      franchiseMaxUsd: 365000, // ~A$550K platinum
    },
    cities: ["Melbourne", "Sydney", "Brisbane", "Perth", "Adelaide", "Hobart", "Canberra", "Geelong"],
    domesticLeague: "Sheffield Shield",
    listALeague: "One-Day Cup",
    domesticTeams: ["Victoria", "New South Wales", "Queensland", "Western Australia", "South Australia", "Tasmania"],
    franchiseLeague: "BBL",
    franchiseFull: "Big Bash League",
    franchiseTeams: [
      "Melbourne Stars", "Melbourne Renegades", "Sydney Sixers", "Sydney Thunder",
      "Perth Scorchers", "Brisbane Heat", "Adelaide Strikers", "Hobart Hurricanes"
    ],
    venues: ["MCG", "SCG", "The Gabba", "Optus Stadium", "Adelaide Oval", "Bellerive Oval"],
    firstNames: ["Lachlan", "Jack", "Callum", "Ethan", "Mason", "Cooper", "Mitchell", "Liam", "Noah", "Riley", "Nathan", "Dylan", "Brodie", "Harrison"],
    lastNames: ["Smith", "Cummins", "Maxwell", "Taylor", "Watson", "Johnson", "Walker", "Kelly", "Brown", "Murphy", "Cooper", "Harris", "Bennett", "Clarke"],
  },
  {
    id: "ENG",
    name: "England",
    code: "ENG",
    currency: { symbol: "£", rate: 0.79, style: "compact" },
    board: "ECB",
    boardFull: "England & Wales Cricket Board",
    nationalTeam: "England",
    contracts: {
      domesticUsd: 95000, // ~£75K County
      centralUsd: { C: 190000, B: 506000, A: 823000, "A+": 1200000 }, // £150K – £950K
      franchiseMinUsd: 51000, // ~£40K Hundred
      franchiseMaxUsd: 253000, // ~£200K top band
    },
    cities: ["London", "Manchester", "Birmingham", "Leeds", "Nottingham", "Bristol", "Southampton", "Durham", "Cardiff"],
    domesticLeague: "County Championship",
    listALeague: "One-Day Cup",
    domesticTeams: ["Surrey", "Yorkshire", "Lancashire", "Warwickshire", "Nottinghamshire", "Hampshire", "Somerset", "Kent", "Essex"],
    franchiseLeague: "The Hundred",
    franchiseFull: "The Hundred",
    franchiseTeams: [
      "Oval Invincibles", "London Spirit", "Manchester Originals", "Southern Brave",
      "Trent Rockets", "Northern Superchargers", "Birmingham Phoenix", "Welsh Fire"
    ],
    venues: ["Lord's", "The Oval", "Old Trafford", "Edgbaston", "Headingley", "Trent Bridge"],
    firstNames: ["Harry", "Oliver", "James", "Ben", "Joe", "Charlie", "George", "Sam", "Alfie", "Leo", "Toby", "Oscar", "Theo", "Archie"],
    lastNames: ["Brook", "Stokes", "Root", "Archer", "Wood", "Pope", "Robinson", "Davies", "Hughes", "Bennett", "Foster", "Ward", "Turner", "Hall"],
  },
  {
    id: "PAK",
    name: "Pakistan",
    code: "PAK",
    currency: { symbol: "Rs ", rate: 278, style: "compact" },
    board: "PCB",
    boardFull: "Pakistan Cricket Board",
    nationalTeam: "Pakistan",
    contracts: {
      domesticUsd: 18000, // Quaid-e-Azam
      centralUsd: { C: 50000, B: 88000, A: 135000, "A+": 185000 }, // Retainer + match fees
      franchiseMinUsd: 25000, // PSL Silver
      franchiseMaxUsd: 220000, // PSL Platinum
    },
    cities: ["Lahore", "Karachi", "Rawalpindi", "Islamabad", "Multan", "Faisalabad", "Peshawar", "Quetta", "Sialkot"],
    domesticLeague: "Quaid-e-Azam Trophy",
    listALeague: "Pakistan Cup",
    domesticTeams: ["Lahore Whites", "Karachi Blues", "Peshawar", "Multan", "Rawalpindi", "Faisalabad", "Islamabad"],
    franchiseLeague: "PSL",
    franchiseFull: "Pakistan Super League",
    franchiseTeams: [
      "Lahore Qalandars", "Karachi Kings", "Peshawar Zalmi",
      "Islamabad United", "Multan Sultans", "Quetta Gladiators"
    ],
    venues: ["Gaddafi Stadium", "National Bank Stadium", "Rawalpindi Cricket Stadium", "Multan Cricket Stadium"],
    firstNames: ["Babar", "Shaheen", "Haris", "Fakhar", "Shadab", "Imran", "Hamza", "Zain", "Bilal", "Saad", "Usman", "Tariq", "Salman", "Ahsan"],
    lastNames: ["Afridi", "Raza", "Malik", "Khan", "Rizwan", "Nawaz", "Mirza", "Qureshi", "Butt", "Sheikh", "Ahmed", "Hussain", "Farooq", "Abbas"],
  },
  {
    id: "RSA",
    name: "South Africa",
    code: "RSA",
    currency: { symbol: "R", rate: 18.2, style: "compact" },
    board: "CSA",
    boardFull: "Cricket South Africa",
    nationalTeam: "South Africa",
    contracts: {
      domesticUsd: 36000, // CSA 4-Day
      centralUsd: { C: 154000, B: 275000, A: 395000, "A+": 550000 }, // R2.8M – R10M
      franchiseMinUsd: 35000, // SA20 base
      franchiseMaxUsd: 580000, // SA20 marquee
    },
    cities: ["Cape Town", "Johannesburg", "Durban", "Centurion", "Gqeberha", "Bloemfontein", "Pretoria", "Paarl"],
    domesticLeague: "CSA 4-Day Series",
    listALeague: "One-Day Cup",
    domesticTeams: ["Western Province", "Lions", "Titans", "Dolphins", "Warriors", "Knights"],
    franchiseLeague: "SA20",
    franchiseFull: "SA20 League",
    franchiseTeams: [
      "MI Cape Town", "Joburg Super Kings", "Pretoria Capitals",
      "Durban's Super Giants", "Sunrisers Eastern Cape", "Paarl Royals"
    ],
    venues: ["Newlands", "The Wanderers", "SuperSport Park", "Kingsmead", "St George's Park"],
    firstNames: ["Kagiso", "Aiden", "Marco", "Rassie", "Tristan", "Devon", "Lungi", "Kyle", "Ruan", "Zack", "Jaden", "Thabo", "Pieter", "Ryan"],
    lastNames: ["Rabada", "Markram", "Jansen", "Steyn", "de Villiers", "Malan", "Ngidi", "Pretorius", "Botha", "Coetzee", "van der Dussen", "Nkosi", "Bavuma"],
  },
  {
    id: "NZL",
    name: "New Zealand",
    code: "NZL",
    currency: { symbol: "NZ$", rate: 1.65, style: "compact" },
    board: "NZC",
    boardFull: "New Zealand Cricket",
    nationalTeam: "New Zealand",
    contracts: {
      domesticUsd: 42000, // Plunket Shield
      centralUsd: { C: 170000, B: 278000, A: 412000, "A+": 575000 }, // NZ$280K – NZ$950K
      franchiseMinUsd: 18000, // Super Smash
      franchiseMaxUsd: 95000,
    },
    cities: ["Auckland", "Wellington", "Christchurch", "Hamilton", "Dunedin", "Napier", "Tauranga"],
    domesticLeague: "Plunket Shield",
    listALeague: "Ford Trophy",
    domesticTeams: ["Auckland Aces", "Wellington Firebirds", "Canterbury", "Northern Districts", "Otago Volts", "Central Stags"],
    franchiseLeague: "Super Smash",
    franchiseFull: "Super Smash T20",
    franchiseTeams: ["Auckland Aces", "Wellington Firebirds", "Canterbury Kings", "Northern Brave", "Otago Volts", "Central Stags"],
    venues: ["Eden Park", "Basin Reserve", "Hagley Oval", "Seddon Park", "Bay Oval"],
    firstNames: ["Kane", "Trent", "Rachin", "Devon", "Glenn", "Mitchell", "Tom", "Finn", "Matt", "Will", "Kyle", "Josh", "Ben", "Hunter"],
    lastNames: ["Williamson", "Boult", "Conway", "Ravindra", "Phillips", "Santner", "Latham", "Allen", "Henry", "Young", "Jamieson", "Mitchell", "Bracewell"],
  },
  {
    id: "WIN",
    name: "West Indies",
    code: "WIN",
    currency: { symbol: "US$", rate: 1, style: "compact" },
    board: "CWI",
    boardFull: "Cricket West Indies",
    nationalTeam: "West Indies",
    contracts: {
      domesticUsd: 28000, // WI Championship
      centralUsd: { C: 110000, B: 180000, A: 250000, "A+": 340000 },
      franchiseMinUsd: 25000, // CPL
      franchiseMaxUsd: 260000,
    },
    cities: ["Bridgetown", "Kingston", "Port of Spain", "Georgetown", "Castries", "St. John's", "Basseterre"],
    domesticLeague: "WI Championship",
    listALeague: "Super50 Cup",
    domesticTeams: ["Barbados Pride", "Jamaica Scorpions", "Trinidad & Tobago", "Guyana Harpy Eagles", "Leeward Islands", "Windward Islands"],
    franchiseLeague: "CPL",
    franchiseFull: "Caribbean Premier League",
    franchiseTeams: [
      "Barbados Royals", "Trinbago Knight Riders", "Antigua & Barbuda Falcons",
      "Guyana Amazon Warriors", "Saint Lucia Kings", "St Kitts & Nevis Patriots"
    ],
    venues: ["Kensington Oval", "Sabina Park", "Queen's Park Oval", "Providence Stadium", "Daren Sammy Stadium"],
    firstNames: ["Nicholas", "Alzarri", "Shai", "Shimron", "Brandon", "Andre", "Rovman", "Jayden", "Akeal", "Kieron", "Jason", "Kyle", "Devon", "Chris"],
    lastNames: ["Pooran", "Joseph", "Hope", "Hetmyer", "King", "Russell", "Powell", "Seales", "Hosein", "Holder", "Mayers", "Charles", "Thomas", "Gabriel"],
  },
  {
    id: "LKA",
    name: "Sri Lanka",
    code: "LKA",
    currency: { symbol: "LKR ", rate: 300, style: "compact" },
    board: "SLC",
    boardFull: "Sri Lanka Cricket",
    nationalTeam: "Sri Lanka",
    contracts: {
      domesticUsd: 16000, // Major League
      centralUsd: { C: 65000, B: 105000, A: 155000, "A+": 210000 },
      franchiseMinUsd: 20000, // LPL
      franchiseMaxUsd: 170000,
    },
    cities: ["Colombo", "Kandy", "Galle", "Jaffna", "Dambulla", "Moratuwa", "Matara"],
    domesticLeague: "Major League",
    listALeague: "Major Clubs OD",
    domesticTeams: ["SSC Colombo", "NCC", "Colts CC", "CCC", "Moors SC", "Ragama CC"],
    franchiseLeague: "LPL",
    franchiseFull: "Lanka Premier League",
    franchiseTeams: ["Colombo Strikers", "Kandy Falcons", "Galle Marvels", "Jaffna Kings", "Dambulla Sixers"],
    venues: ["R. Premadasa Stadium", "Galle International Stadium", "Pallekele Stadium", "SSC Ground"],
    firstNames: ["Wanindu", "Pathum", "Kusal", "Charith", "Matheesha", "Dhananjaya", "Avishka", "Dasun", "Maheesh", "Dunith", "Sadeera", "Dilshan", "Kamindu"],
    lastNames: ["Hasaranga", "Nissanka", "Mendis", "Asalanka", "Pathirana", "de Silva", "Fernando", "Shanaka", "Theekshana", "Wellalage", "Samarawickrama", "Madushanka"],
  },
];

export const ROLES = [
  { id: "opener", name: "Opener", desc: "Face the new ball", batBias: 1.15, bowlBias: 0.25, keepBias: 0.1 },
  { id: "top_bat", name: "Top-Order Bat", desc: "Classical anchor", batBias: 1.22, bowlBias: 0.2, keepBias: 0.1 },
  { id: "finisher", name: "Power Finisher", desc: "Death-over striker", batBias: 1.1, bowlBias: 0.45, keepBias: 0.1 },
  { id: "keeper", name: "Wicketkeeper", desc: "Gloves + middle order", batBias: 0.98, bowlBias: 0.1, keepBias: 1.3 },
  { id: "allrounder", name: "All-Rounder", desc: "Bat & bowl impact", batBias: 0.92, bowlBias: 0.92, keepBias: 0.1 },
  { id: "pace", name: "Pace Bowler", desc: "Raw speed & bounce", batBias: 0.35, bowlBias: 1.28, keepBias: 0.1 },
  { id: "spinner", name: "Spin Bowler", desc: "Flight, guile & turn", batBias: 0.4, bowlBias: 1.24, keepBias: 0.1 },
];

export const BACKGROUNDS = {
  working: { label: "Working Class", cashUsd: 200, mindset: 72, health: 88, connections: 5 },
  middle: { label: "Middle Class", cashUsd: 1200, mindset: 66, health: 86, connections: 15 },
  cricket: { label: "Cricket Family", cashUsd: 2500, mindset: 62, health: 88, connections: 38 },
  wealthy: { label: "Wealthy Family", cashUsd: 18000, mindset: 56, health: 92, connections: 45 },
};

export const INJURIES = [
  { name: "Hamstring Strain", severity: 1, healthHit: 10, recoveryCost: 1500, desc: "Pulled pulling up on a quick single." },
  { name: "Side Strain", severity: 1, healthHit: 12, recoveryCost: 2200, desc: "Sharp pain through the ribcage mid-over." },
  { name: "Tennis Elbow", severity: 1, healthHit: 8, recoveryCost: 1800, desc: "Nagging flare-up in the bottom hand." },
  { name: "Fractured Finger", severity: 1, healthHit: 11, recoveryCost: 2500, desc: "A rising delivery clipped the glove." },
  { name: "Lower Back Stress Reaction", severity: 2, healthHit: 18, recoveryCost: 6000, desc: "Workload caught up with your spine." },
  { name: "Shoulder Impingement", severity: 2, healthHit: 16, recoveryCost: 5500, desc: "Diving on the boundary rope jammed the joint." },
  { name: "ACL Knee Tear", severity: 3, healthHit: 28, recoveryCost: 22000, desc: "Foot stuck in the turf; months of rehab ahead." },
  { name: "Concussion", severity: 2, healthHit: 15, recoveryCost: 4000, desc: "Heavy blow to the helmet badge off a bouncer." },
];

export const BRAND_DEALS = [
  { id: "kit_local", name: "Local Bat Sticker", tier: "Local", minFame: 8, annualUsd: 8000, years: 2, desc: "Small cash + free custom willow bats." },
  { id: "sports_apparel", name: "Velocity Sportswear", tier: "National", minFame: 22, annualUsd: 45000, years: 2, desc: "Footwear & training kit ambassador." },
  { id: "energy_drink", name: "VoltX Hydration", tier: "National", minFame: 32, annualUsd: 95000, years: 2, desc: "TV ads during franchise season." },
  { id: "bat_pro", name: "Crown Willow Pro Series", tier: "Elite", minFame: 45, annualUsd: 240000, years: 3, desc: "Signature bat line with royalties." },
  { id: "auto_brand", name: "Apex Motors Global", tier: "Global", minFame: 62, annualUsd: 550000, years: 3, desc: "Flagship SUV & global campaign." },
  { id: "watch_lux", name: "Chronos Genève", tier: "Icon", minFame: 76, annualUsd: 1100000, years: 3, desc: "Luxury timepiece legend contract." },
  { id: "fintech_global", name: "NovaPay Worldwide", tier: "Icon", minFame: 86, annualUsd: 1850000, years: 3, desc: "Headline brand face across World Cups." },
];

export const ASSETS_CATALOG = [
  { id: "car_hatch", name: "Sporty Hatchback", type: "Lifestyle", costUsd: 18000, upkeepUsd: 1200, happy: 6, fame: 1, appreciate: -0.08 },
  { id: "apt_city", name: "City Apartment", type: "Property", costUsd: 110000, upkeepUsd: 3200, happy: 8, fame: 2, appreciate: 0.06 },
  { id: "car_suv", name: "Luxury Performance SUV", type: "Lifestyle", costUsd: 85000, upkeepUsd: 4500, happy: 9, fame: 4, appreciate: -0.06 },
  { id: "gym_home", name: "Private Recovery Gym", type: "Performance", costUsd: 60000, upkeepUsd: 3000, happy: 5, fame: 2, appreciate: 0.02, fitnessBonus: 3 },
  { id: "car_super", name: "Italian Supercar", type: "Lifestyle", costUsd: 290000, upkeepUsd: 14000, happy: 12, fame: 8, appreciate: -0.04 },
  { id: "villa", name: "Sea-View Villa", type: "Property", costUsd: 850000, upkeepUsd: 22000, happy: 16, fame: 9, appreciate: 0.075 },
  { id: "academy", name: "Youth Cricket Academy", type: "Business", costUsd: 450000, upkeepUsd: 0, annualIncomeUsd: 75000, happy: 10, fame: 7, appreciate: 0.09 },
  { id: "restaurant", name: "Sports Lounge & Café", type: "Business", costUsd: 260000, upkeepUsd: 0, annualIncomeUsd: 42000, happy: 6, fame: 4, appreciate: 0.05 },
  { id: "index_fund", name: "Global Index Portfolio", type: "Investment", costUsd: 100000, upkeepUsd: 0, annualIncomeUsd: 9000, happy: 2, fame: 0, appreciate: 0.08 },
  { id: "penthouse", name: "Skyline Penthouse", type: "Property", costUsd: 2400000, upkeepUsd: 48000, happy: 18, fame: 14, appreciate: 0.07 },
];

export const POST_CAREER_PATHS = [
  { id: "commentator", name: "International Commentator", salaryUsd: 320000, minFame: 35, desc: "Step into the broadcast box around the world." },
  { id: "head_coach", name: "Franchise & National Coach", salaryUsd: 480000, minFame: 30, desc: "Guide the next generation from the dugout." },
  { id: "academy_founder", name: "Full-Time Academy Director", salaryUsd: 210000, minFame: 15, desc: "Build grassroots legends in your hometown." },
  { id: "selector", name: "Chief National Selector", salaryUsd: 190000, minFame: 25, desc: "Make the tough squad calls for your country." },
  { id: "media_creator", name: "Cricket YouTuber & Pundit", salaryUsd: 260000, minFame: 20, desc: "Run viral breakdowns, podcasts, and livestreams." },
];

export const OVERSEAS_LEAGUES = ["County Cricket (ENG)", "BBL (AUS)", "CPL (WIN)", "SA20 (RSA)", "The Hundred (ENG)", "PSL (PAK)"];

export const STAGE_LABELS = {
  gully: "Gully Cricket",
  school: "School XI",
  academy: "Academy & District",
  u19: "U-19 National",
  domestic: "Domestic Pro",
  franchise: "Franchise Star",
  international: "International",
  legend: "Global Icon",
  retired: "Retired",
};

export function getCountry(id) {
  return COUNTRIES.find((c) => c.id === id) || COUNTRIES[0];
}

export function getRole(id) {
  return ROLES.find((r) => r.id === id) || ROLES[1];
}

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, val));
}

export function formatMoney(usd, countryId = "IND", compact = true) {
  const c = getCountry(countryId);
  const val = Math.round(usd * c.currency.rate);
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";

  if (c.currency.style === "inr") {
    if (compact) {
      if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(abs >= 1e8 ? 1 : 2)} Cr`;
      if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(abs >= 1e6 ? 1 : 2)} L`;
      if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
    }
    return `${sign}₹${abs.toLocaleString("en-IN")}`;
  }

  const sym = c.currency.symbol;
  if (compact) {
    if (abs >= 1e9) return `${sign}${sym}${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}${sym}${(abs / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${sign}${sym}${(abs / 1e3).toFixed(1)}K`;
  }
  return `${sign}${sym}${abs.toLocaleString("en-US")}`;
}

export function generateRandomName(countryId) {
  const c = getCountry(countryId);
  return `${pickRandom(c.firstNames)} ${pickRandom(c.lastNames)}`;
}

export function computeOverall(player) {
  const s = player.skills;
  const r = getRole(player.role);
  const weighted =
    s.batting * (r.batBias * 0.42 + 0.14) +
    s.bowling * (r.bowlBias * 0.42 + 0.14) +
    s.fielding * (r.keepBias > 0.5 ? 0.24 : 0.12) +
    s.fitness * 0.14 +
    s.temperament * 0.14;
  const denom =
    (r.batBias * 0.42 + 0.14) +
    (r.bowlBias * 0.42 + 0.14) +
    (r.keepBias > 0.5 ? 0.24 : 0.12) +
    0.14 +
    0.14;
  return Math.round(clamp(weighted / denom, 10, 99));
}
