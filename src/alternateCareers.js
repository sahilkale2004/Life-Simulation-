// BitLife-style age-gated real-world careers: 13 tracks, teen jobs, degrees with student loans, layoffs & pensions
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";

export const ALT_CAREER_TRACKS = {
  cricket: { id: "cricket", name: "Pro Cricketer", icon: "🏏", minAge: 5, reqDegree: null, desc: "Gully to World Cup & IPL Dynasty" },
  actor: { id: "actor", name: "Movie Actor", icon: "🎬", minAge: 16, reqDegree: null, desc: "Auditions, Bollywood/Hollywood Blockbusters & Oscars" },
  producer: { id: "producer", name: "Film Producer", icon: "🎥", minAge: 20, reqDegree: null, desc: "Greenlight Films, Box Office ROI & Studio Empire" },
  ceo: { id: "ceo", name: "Corporate CEO / Tech", icon: "💼", minAge: 18, reqDegree: null, desc: "Climb the Corporate Ladder or Build a Unicorn" },
  musician: { id: "musician", name: "Music Superstar", icon: "🎤", minAge: 15, reqDegree: null, desc: "Drop Albums, Chart #1 Singles & Stadium Tours" },
  doctor: { id: "doctor", name: "Surgeon / Doctor", icon: "🩺", minAge: 21, reqDegree: "MD", desc: "Med School (MD), Residency & High-Stakes Surgeries" },
  lawyer: { id: "lawyer", name: "Corporate Lawyer", icon: "⚖️", minAge: 20, reqDegree: "JD", desc: "Law School (JD), High-Profile Trials & Law Firm Partner" },
  pilot: { id: "pilot", name: "Commercial Pilot", icon: "✈️", minAge: 19, reqDegree: "Aviation", desc: "Aviation License, Captaincy & International Routes" },
  scientist: { id: "scientist", name: "AI / Biotech Scientist", icon: "🔬", minAge: 21, reqDegree: "PhD", desc: "Research Labs, Breakthrough Patents & Nobel Prize" },
  architect: { id: "architect", name: "Real Estate & Architect", icon: "🏗️", minAge: 19, reqDegree: null, desc: "Design Towers, Commercial Malls & Skyline Mogul" },
  chef: { id: "chef", name: "Celebrity Chef", icon: "👨‍🍳", minAge: 18, reqDegree: null, desc: "Line Cook to Michelin 3-Star Restaurant Empire" },
  military: { id: "military", name: "Military Officer", icon: "🎖️", minAge: 18, reqDegree: null, desc: "Academy Cadet to Four-Star General & Defense Pension" },
  creator: { id: "creator", name: "Tech / Media Creator", icon: "📱", minAge: 16, reqDegree: null, desc: "Viral Podcasts, YouTube Empire & Brand Sponsorships" },
};

export const TEEN_PART_TIME_JOBS = [
  { id: "barista", name: "Cafe Barista", payUsd: 6500 },
  { id: "tutor", name: "Math & Science Tutor", payUsd: 8200 },
  { id: "coder", name: "Freelance Junior Coder", payUsd: 12000 },
  { id: "delivery", name: "Weekend Courier Rider", payUsd: 5800 },
];

export const DEGREES_CATALOG = [
  { id: "MBA", name: "Executive MBA", costUsd: 45000, minAge: 18 },
  { id: "MD", name: "Medical School (MD)", costUsd: 85000, minAge: 18 },
  { id: "JD", name: "Law School (JD)", costUsd: 70000, minAge: 18 },
  { id: "PhD", name: "AI / Biotech PhD", costUsd: 55000, minAge: 18 },
  { id: "Aviation", name: "Commercial Pilot License", costUsd: 65000, minAge: 18 },
  { id: "Drama", name: "Royal Drama Conservatory", costUsd: 30000, minAge: 16 },
];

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
  scientist: [
    { title: "Lab Research Fellow", salaryUsd: 68000, minRep: 0 },
    { title: "Senior AI / Biotech Lead", salaryUsd: 185000, minRep: 40 },
    { title: "Principal Lab Director", salaryUsd: 430000, minRep: 62 },
    { title: "Nobel-Laureate Chief Scientist", salaryUsd: 980000, minRep: 82 },
  ],
  architect: [
    { title: "Junior Site Architect", salaryUsd: 54000, minRep: 0 },
    { title: "Lead Urban Designer", salaryUsd: 145000, minRep: 35 },
    { title: "Skyline Project Director", salaryUsd: 390000, minRep: 58 },
    { title: "Real Estate Development Mogul", salaryUsd: 1400000, minRep: 78 },
  ],
  chef: [
    { title: "Line Cook", salaryUsd: 38000, minRep: 0 },
    { title: "Sous Chef", salaryUsd: 74000, minRep: 30 },
    { title: "Executive Head Chef", salaryUsd: 195000, minRep: 52 },
    { title: "Michelin 3-Star Celebrity Chef", salaryUsd: 750000, minRep: 74 },
  ],
  military: [
    { title: "Military Academy Cadet", salaryUsd: 42000, minRep: 0 },
    { title: "Field Captain", salaryUsd: 88000, minRep: 34 },
    { title: "Special Forces Major", salaryUsd: 165000, minRep: 54 },
    { title: "Four-Star General", salaryUsd: 340000, minRep: 78 },
  ],
  creator: [
    { title: "Micro-Podcaster / Streamer", salaryUsd: 32000, minRep: 0 },
    { title: "Viral Video Creator", salaryUsd: 160000, minRep: 32 },
    { title: "Flagship Podcast Host", salaryUsd: 520000, minRep: 55 },
    { title: "Digital Media Network Founder", salaryUsd: 1850000, minRep: 76 },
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
      track: "cricket",
      jobTitle: null,
      ladderIdx: 0,
      salaryUsd: 0,
      royaltiesUsd: 0,
      pensionUsd: 0,
      degree: null,
      degrees: [],
      teenJob: null,
      actingSkill: 35,
      musicSkill: 35,
      execSkill: 35,
      films: [],
      albums: [],
      awards: [],
      studioName: null,
      studioValUsd: 0,
      boxOfficeTotalUsd: 0,
      performance: 68,
      careerChosenAt18: false,
    };
  }
  if (!Array.isArray(state.altCareer.degrees)) {
    state.altCareer.degrees = state.altCareer.degree ? [state.altCareer.degree] : [];
  }
  return state.altCareer;
}

export function canEnterCareerTrack(state, trackId) {
  const tr = ALT_CAREER_TRACKS[trackId];
  const ac = ensureAltCareerFields(state);
  if (!tr) return { ok: false, reason: "Unknown career." };
  if (state.player.age < tr.minAge) return { ok: false, reason: `Minimum age ${tr.minAge}+ required.` };
  if (tr.reqDegree && !ac.degrees.includes(tr.reqDegree) && ac.degree !== tr.reqDegree) {
    return { ok: false, reason: `Requires ${tr.reqDegree} degree first.` };
  }
  return { ok: true, reason: "" };
}

export function switchCareerTrack(state, trackId, bypassChecks = false) {
  const ac = ensureAltCareerFields(state);
  const check = canEnterCareerTrack(state, trackId);
  if (!bypassChecks && !check.ok) return { ok: false, msg: check.reason };
  ac.track = trackId;
  ac.teenJob = null;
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
  return { ok: true, msg: `Started real-life career: ${ALT_CAREER_TRACKS[trackId].name} (${ac.jobTitle})!` };
}

export function takeTeenJob(state, jobId) {
  const ac = ensureAltCareerFields(state);
  if (state.player.age < 14 || state.player.age >= 18) return { ok: false, msg: "Part-time teen jobs are for ages 14–17." };
  const job = TEEN_PART_TIME_JOBS.find((j) => j.id === jobId);
  if (!job) return { ok: false, msg: "Job unavailable." };
  ac.teenJob = job.name;
  ac.salaryUsd = job.payUsd;
  return { ok: true, msg: `Hired as part-time ${job.name} (${formatMoney(job.payUsd, state.player.countryId)}/yr)!` };
}

export function enrollDegree(state, degreeName, costUsd, useStudentLoan = false) {
  const ac = ensureAltCareerFields(state);
  if (state.player.age < 16) return { ok: false, msg: "Must be 16+ to enroll in college/conservatory." };
  if (ac.degrees.includes(degreeName)) return { ok: false, msg: `Already hold ${degreeName}.` };
  if (!useStudentLoan && state.player.cashUsd < costUsd) {
    return { ok: false, msg: `Tuition costs ${formatMoney(costUsd, state.player.countryId)} (or take a Student Loan!).` };
  }
  if (useStudentLoan) {
    state.liabilities.push({
      uid: `stu_loan_${degreeName}_${state.year}`,
      name: `Student Loan (${degreeName})`,
      type: "Education Loan",
      balanceUsd: costUsd,
      rate: 0.055,
      annualPaymentUsd: Math.round(costUsd * 0.14),
      linkedAssetUid: null,
    });
  } else {
    state.player.cashUsd -= costUsd;
  }
  ac.degree = degreeName;
  ac.degrees.push(degreeName);
  ac.execSkill = clamp(ac.execSkill + 15);
  state.player.discipline = clamp(state.player.discipline + 6);
  return {
    ok: true,
    msg: `🎓 Graduated with ${degreeName}${useStudentLoan ? " (via Student Loan)" : ""}! Unlocked specialized careers.`,
  };
}

export function workOvertimeAction(state) {
  const ac = ensureAltCareerFields(state);
  ac.performance = clamp(ac.performance + 12);
  ac.execSkill = clamp(ac.execSkill + 4);
  state.player.health = clamp(state.player.health - 4);
  state.player.happiness = clamp(state.player.happiness - 3);
  return { ok: true, msg: `💪 Worked overtime! Job Performance: ${ac.performance}%, Exec Skill +4 (Health -4).` };
}

export function retireWithPension(state) {
  const ac = ensureAltCareerFields(state);
  if (state.player.age < 55) return { ok: false, msg: "Pension retirement unlocks at age 55+." };
  ac.pensionUsd = Math.round((ac.salaryUsd || 60000) * 0.45);
  ac.salaryUsd = 0;
  ac.jobTitle = `Retired ${ac.jobTitle || "Professional"}`;
  return { ok: true, msg: `🏖️ Retired with a lifetime pension of ${formatMoney(ac.pensionUsd, state.player.countryId)}/yr!` };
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
    return { ok: false, msg: `Need ${next.minRep}+ Reputation or Exec Skill for ${next.title}.` };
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
  ac.performance = clamp(ac.performance + randInt(-6, 6), 15, 100);

  if (ac.track === "actor" || ac.track === "musician") {
    ac.royaltiesUsd = Math.round((ac.films.length * 42000 + ac.albums.length * 55000) * (0.7 + Math.random() * 0.6));
    if (ac.royaltiesUsd > 0) {
      logs.push(`💿 Streaming & syndication royalties paid <strong>${formatMoney(ac.royaltiesUsd, state.player.countryId)}</strong>.`);
    }
  }

  // Corporate layoffs / firing risk on low performance
  if (JOB_LADDERS[ac.track] && ac.salaryUsd > 0 && ac.performance < 26 && Math.random() < 0.35) {
    const sev = Math.round(ac.salaryUsd * 0.25);
    state.player.cashUsd += sev;
    ac.salaryUsd = Math.round(ac.salaryUsd * 0.5);
    ac.ladderIdx = Math.max(0, ac.ladderIdx - 1);
    ac.jobTitle = JOB_LADDERS[ac.track][ac.ladderIdx].title;
    logs.push(`📉 Laid off during restructuring! Received <strong>${formatMoney(sev, state.player.countryId)}</strong> severance and stepped down to ${ac.jobTitle}.`);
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
    } else if (ac.track === "scientist") {
      const grant = 180000;
      state.player.cashUsd += grant;
      state.player.fame = clamp(state.player.fame + 5);
      logs.push(`🔬 Breakthrough patent published! Research grant awarded <strong>+${formatMoney(grant, state.player.countryId)}</strong>.`);
    } else if (ac.track === "chef") {
      state.player.fame = clamp(state.player.fame + 6);
      logs.push(`👨‍🍳 Food critics awarded your flagship kitchen another Michelin Star!`);
    }
  }
  return logs;
}
