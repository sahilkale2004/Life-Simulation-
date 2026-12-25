// BitLife-style hyper-realistic alternate careers: Movie Actor, Film Producer, CEO/Tech, Musician, Doctor, Lawyer, Pilot
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const ALT_CAREER_TRACKS = {
  cricket: { id: "cricket", name: "Pro Cricketer", icon: "🏏", desc: "Gully to World Cup & IPL Dynasty" },
  actor: { id: "actor", name: "Movie Actor", icon: "🎬", desc: "Auditions, Bollywood/Hollywood Blockbusters & Oscars" },
  producer: { id: "producer", name: "Film Producer", icon: "🎥", desc: "Greenlight Films, Box Office ROI & Studio Empire" },
  ceo: { id: "ceo", name: "Corporate CEO / Tech", icon: "💼", desc: "Climb the Corporate Ladder or Build a Unicorn" },
  musician: { id: "musician", name: "Music Superstar", icon: "🎤", desc: "Drop Albums, Chart #1 Singles & Stadium Tours" },
  doctor: { id: "doctor", name: "Surgeon / Doctor", icon: "🩺", desc: "Med School, Residency, High-Stakes Surgeries" },
  lawyer: { id: "lawyer", name: "Corporate Lawyer", icon: "⚖️", desc: "Law School, High-Profile Trials & Law Firm Partner" },
  pilot: { id: "pilot", name: "Commercial Pilot", icon: "✈️", desc: "Aviation Academy, Captaincy & International Routes" },
};

export const JOB_LADDERS = {
  ceo: [
    { title: "Junior Analyst", salaryUsd: 58000, minRep: 0 },
    { title: "Senior Product Manager", salaryUsd: 135000, minRep: 35 },
    { title: "VP of Operations", salaryUsd: 290000, minRep: 50 },
    { title: "Chief Operating Officer", salaryUsd: 680000, minRep: 65 },
    { title: "Fortune 500 CEO", salaryUsd: 2400000, minRep: 80 },
  ],
  doctor: [
    { title: "Medical Intern", salaryUsd: 62000, minRep: 0 },
    { title: "Surgical Resident", salaryUsd: 115000, minRep: 35 },
    { title: "Attending Physician", salaryUsd: 285000, minRep: 50 },
    { title: "Chief Neurosurgeon", salaryUsd: 640000, minRep: 70 },
  ],
  lawyer: [
    { title: "Paralegal / Junior Associate", salaryUsd: 78000, minRep: 0 },
    { title: "Trial Attorney", salaryUsd: 175000, minRep: 38 },
    { title: "Senior Litigation Counsel", salaryUsd: 410000, minRep: 55 },
    { title: "Managing Partner", salaryUsd: 1250000, minRep: 75 },
  ],
  pilot: [
    { title: "Flight Instructor", salaryUsd: 48000, minRep: 0 },
    { title: "Regional First Officer", salaryUsd: 98000, minRep: 32 },
    { title: "International Captain (B787)", salaryUsd: 265000, minRep: 55 },
    { title: "Chief Fleet Captain", salaryUsd: 420000, minRep: 72 },
  ],
};

export const MOVIE_SCRIPTS = [
  { id: "indie", name: "Indie Art-House Drama", budgetUsd: 1800000, basePayUsd: 120000, minFame: 0, oscarOdds: 0.25 },
  { id: "romcom", name: "Mainstream Rom-Com", budgetUsd: 8000000, basePayUsd: 480000, minFame: 20, oscarOdds: 0.08 },
  { id: "action", name: "Pan-Global Action Blockbuster", budgetUsd: 45000000, basePayUsd: 2800000, minFame: 45, oscarOdds: 0.06 },
  { id: "prestige", name: "Prestige Historical Biopic", budgetUsd: 28000000, basePayUsd: 1900000, minFame: 35, oscarOdds: 0.35 },
];

export const FILM_TITLES = [
  "Midnight Over Mumbai", "The Last Innings", "Shattered Crown", "Neon Monsoon",
  "Edge of Tomorrowland", "Shadows of Eden", "Velocity 9", "The Silent Verdict",
];

export function ensureAltCareerFields(state) {
  if (!state.altCareer) {
    state.altCareer = {
      track: "cricket", // cricket | actor | producer | ceo | musician | doctor | lawyer | pilot
      jobTitle: null,
      ladderIdx: 0,
      salaryUsd: 0,
      royaltiesUsd: 0,
      degree: null, // null | "MBA" | "MD" | "JD" | "Drama" | "Aviation"
      actingSkill: 35,
      musicSkill: 35,
      execSkill: 35,
      films: [], // { title, role, budgetUsd, boxOfficeUsd, hit }
      albums: [], // { title, salesUnits, platinum }
      awards: [], // Oscars, Filmfare, Grammys
      studioName: null,
      studioValUsd: 0,
      boxOfficeTotalUsd: 0,
      performance: 65,
    };
  }
  return state.altCareer;
}

export function switchCareerTrack(state, trackId) {
  const ac = ensureAltCareerFields(state);
  if (!ALT_CAREER_TRACKS[trackId]) return { ok: false, msg: "Unknown career track." };
  ac.track = trackId;
  if (trackId === "cricket") {
    ac.salaryUsd = 0;
    ac.jobTitle = null;
    return { ok: true, msg: "Focused back on Cricket Career." };
  }
  if (trackId === "actor") {
    ac.jobTitle = "Aspiring Screen Actor";
    ac.salaryUsd = 28000;
  } else if (trackId === "producer") {
    ac.jobTitle = "Independent Film Producer";
    ac.salaryUsd = 65000;
    if (!ac.studioName) {
      ac.studioName = `${state.player.name.split(" ").pop()} Pictures`;
      ac.studioValUsd = 500000;
    }
  } else if (trackId === "musician") {
    ac.jobTitle = "Indie Recording Artist";
    ac.salaryUsd = 24000;
  } else if (JOB_LADDERS[trackId]) {
    ac.ladderIdx = 0;
    ac.jobTitle = JOB_LADDERS[trackId][0].title;
    ac.salaryUsd = JOB_LADDERS[trackId][0].salaryUsd;
  }
  return { ok: true, msg: `Pivoted career path to ${ALT_CAREER_TRACKS[trackId].name} (${ac.jobTitle})!` };
}

export function enrollDegree(state, degreeName, costUsd) {
  const ac = ensureAltCareerFields(state);
  if (ac.degree === degreeName) return { ok: false, msg: `Already hold ${degreeName}.` };
  if (state.player.cashUsd < costUsd) return { ok: false, msg: `Tuition costs ${formatMoney(costUsd, state.player.countryId)}.` };
  state.player.cashUsd -= costUsd;
  ac.degree = degreeName;
  ac.execSkill = clamp(ac.execSkill + 15);
  state.player.discipline = clamp(state.player.discipline + 6);
  return { ok: true, msg: `🎓 Graduated with ${degreeName}! Career ceiling & promotion odds boosted.` };
}

export function auditionForFilm(state, scriptId) {
  const ac = ensureAltCareerFields(state);
  const sc = MOVIE_SCRIPTS.find((s) => s.id === scriptId);
  if (!sc) return { ok: false, msg: "Script unavailable." };
  if (state.player.fame < sc.minFame) return { ok: false, msg: `Need ${sc.minFame} Fame to audition for ${sc.name}.` };

  const odds = clamp(0.38 + ac.actingSkill / 170 + state.player.fame / 250, 0.3, 0.92);
  if (Math.random() > odds) {
    ac.actingSkill = clamp(ac.actingSkill + 2);
    return { ok: false, msg: `🎭 Callback rejected for ${sc.name}. Acting Craft +2 from auditioning.` };
  }

  const title = `${pickRandom(FILM_TITLES)} (${state.year})`;
  const mult = (0.45 + Math.random() * 2.6) * (0.8 + ac.actingSkill / 140);
  const boxOffice = Math.round(sc.budgetUsd * mult);
  const hit = boxOffice >= sc.budgetUsd * 1.8;
  const backendBonus = hit ? Math.round(sc.basePayUsd * 0.65) : 0;
  const totalPay = sc.basePayUsd + backendBonus;

  state.player.cashUsd += totalPay;
  state.player.fame = clamp(state.player.fame + (hit ? 8 : 2));
  ac.actingSkill = clamp(ac.actingSkill + 4);
  ac.boxOfficeTotalUsd += boxOffice;
  ac.films.unshift({ title, role: "Lead Star", budgetUsd: sc.budgetUsd, boxOfficeUsd: boxOffice, hit });
  if (ac.films.length > 25) ac.films.pop();

  let awardMsg = "";
  if (hit && Math.random() < sc.oscarOdds) {
    const award = state.player.countryId === "IND" ? "Filmfare / National Best Actor" : "Academy Award (Oscar) Nominee/Winner";
    ac.awards.push(`${award} (${state.year})`);
    state.player.fame = clamp(state.player.fame + 7);
    awardMsg = ` 🏆 Won ${award}!`;
  }
  ac.jobTitle = state.player.fame >= 75 ? "Global Cinema Megastar" : state.player.fame >= 45 ? "A-List Movie Star" : "Working Film Actor";
  return {
    ok: true,
    msg: `🎬 Starred in "${title}" (${hit ? "SUPERHIT" : "Flop"})! Box Office: ${formatMoney(boxOffice, state.player.countryId)} · Paid ${formatMoney(totalPay, state.player.countryId)}.${awardMsg}`,
  };
}

export function greenlightProducedMovie(state, scriptId) {
  const ac = ensureAltCareerFields(state);
  const sc = MOVIE_SCRIPTS.find((s) => s.id === scriptId);
  if (!sc) return { ok: false, msg: "Script unavailable." };
  if (state.player.cashUsd < sc.budgetUsd) return { ok: false, msg: `Production budget requires ${formatMoney(sc.budgetUsd, state.player.countryId)}.` };

  state.player.cashUsd -= sc.budgetUsd;
  const roi = (0.35 + Math.random() * 2.8) * (0.85 + ac.execSkill / 180);
  const gross = Math.round(sc.budgetUsd * roi);
  const studioCut = Math.round(gross * 0.55);
  const profit = studioCut - sc.budgetUsd;
  state.player.cashUsd += studioCut;
  ac.studioValUsd = Math.max(250000, ac.studioValUsd + Math.round(profit * 0.4));
  ac.boxOfficeTotalUsd += gross;
  const hit = profit > 0;
  const title = `${pickRandom(FILM_TITLES)} (${state.year})`;
  ac.films.unshift({ title, role: "Producer", budgetUsd: sc.budgetUsd, boxOfficeUsd: gross, hit });
  state.player.fame = clamp(state.player.fame + (hit ? 6 : 1));
  return {
    ok: true,
    msg: `🎥 Produced "${title}"! Worldwide Gross: ${formatMoney(gross, state.player.countryId)} · Net Studio ${profit >= 0 ? "Profit +" : "Loss "}${formatMoney(profit, state.player.countryId)}.`,
  };
}

export function releaseMusicAlbum(state, worldTour = false) {
  const ac = ensureAltCareerFields(state);
  const cost = worldTour ? 180000 : 35000;
  if (state.player.cashUsd < cost) return { ok: false, msg: `Need ${formatMoney(cost, state.player.countryId)}.` };
  state.player.cashUsd -= cost;
  ac.musicSkill = clamp(ac.musicSkill + 5);
  const units = Math.round((45000 + state.player.fame * 9000 + ac.musicSkill * 2500) * (0.6 + Math.random() * 1.1));
  const rev = Math.round(units * (worldTour ? 2.8 : 1.1));
  state.player.cashUsd += rev;
  const plat = units >= 1000000;
  state.player.fame = clamp(state.player.fame + (plat ? 9 : 4));
  ac.albums.unshift({ title: `${pickRandom(["Crown", "Gold Rush", "Night Drive", "Afterhours"])} (${state.year})`, salesUnits: units, platinum: plat });
  if (plat && Math.random() < 0.4) ac.awards.push(`Grammy / Platinum Record (${state.year})`);
  ac.jobTitle = state.player.fame >= 70 ? "Global Stadium Headliner" : "Charting Recording Artist";
  return {
    ok: true,
    msg: `🎤 ${worldTour ? "World Tour + Album" : "Studio Album"} sold ${units.toLocaleString()} units${plat ? " (PLATINUM!)" : ""}! Netted ${formatMoney(rev - cost, state.player.countryId)}.`,
  };
}

export function seekPromotion(state) {
  const ac = ensureAltCareerFields(state);
  const ladder = JOB_LADDERS[ac.track];
  if (!ladder) return { ok: false, msg: "No corporate ladder for this track." };
  if (ac.ladderIdx >= ladder.length - 1) return { ok: false, msg: `Already at top rank: ${ac.jobTitle}!` };
  const next = ladder[ac.ladderIdx + 1];
  if (state.player.reputation < next.minRep && ac.execSkill < next.minRep) {
    return { ok: false, msg: `Need ${next.minRep}+ Reputation or Skill for ${next.title}.` };
  }
  ac.ladderIdx += 1;
  ac.jobTitle = next.title;
  ac.salaryUsd = next.salaryUsd;
  state.player.happiness = clamp(state.player.happiness + 8);
  return { ok: true, msg: `📈 Promoted to ${next.title}! Salary: ${formatMoney(next.salaryUsd, state.player.countryId)}/yr.` };
}

export function tickAlternateCareerYear(state) {
  const ac = ensureAltCareerFields(state);
  if (ac.track === "cricket" || state.player.age < 18) return [];
  const logs = [];
  ac.performance = clamp(ac.performance + randInt(-6, 7), 20, 100);

  if (ac.track === "actor" || ac.track === "musician") {
    ac.royaltiesUsd = Math.round((ac.films.length * 42000 + ac.albums.length * 55000) * (0.7 + Math.random() * 0.6));
    if (ac.royaltiesUsd > 0) {
      logs.push(`💿 Streaming & syndication royalties paid <strong>${formatMoney(ac.royaltiesUsd, state.player.countryId)}</strong>.`);
    }
  }

  // Random hyper-realistic career event
  if (Math.random() < 0.14) {
    if (ac.track === "doctor") {
      const bonus = 35000;
      state.player.cashUsd += bonus;
      state.player.reputation = clamp(state.player.reputation + 5);
      logs.push(`🩺 Performed a miracle 11-hour surgery! Hospital awarded a <strong>${formatMoney(bonus, state.player.countryId)}</strong> merit bonus.`);
    } else if (ac.track === "lawyer") {
      const fee = 95000;
      state.player.cashUsd += fee;
      state.player.fame = clamp(state.player.fame + 3);
      logs.push(`⚖️ Won a landmark corporate M&A trial! Collected <strong>${formatMoney(fee, state.player.countryId)}</strong> contingency bonus.`);
    } else if (ac.track === "pilot") {
      state.player.reputation = clamp(state.player.reputation + 6);
      logs.push(`✈️ Safely landed an international flight through severe crosswinds — praised by aviation authorities!`);
    } else if (ac.track === "ceo") {
      const stockGrant = randInt(80000, 320000);
      state.player.cashUsd += stockGrant;
      logs.push(`💼 Quarterly RSU stock options vested for <strong>+${formatMoney(stockGrant, state.player.countryId)}</strong>!`);
    }
  }
  return logs;
}
