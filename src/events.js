// Rich real-life branching events across every stage of a cricketer's life
import { clamp, formatMoney, getCountry, pickRandom, randInt } from "./data.js";
import { addLog, syncOvr } from "./state.js";
import { getCountryFlavor } from "./countryFlavor.js";

function mod(state, obj) {
  const p = state.player;
  const s = p.skills;
  if (obj.bat) s.batting = clamp(s.batting + obj.bat, 10, Math.min(99, p.potential + 3));
  if (obj.bowl) s.bowling = clamp(s.bowling + obj.bowl, 10, Math.min(99, p.potential + 3));
  if (obj.field) s.fielding = clamp(s.fielding + obj.field, 10, 99);
  if (obj.fit) s.fitness = clamp(s.fitness + obj.fit, 10, 99);
  if (obj.temp) s.temperament = clamp(s.temperament + obj.temp, 10, 99);
  if (obj.health) p.health = clamp(p.health + obj.health, 5, 100);
  if (obj.happy) p.happiness = clamp(p.happiness + obj.happy, 0, 100);
  if (obj.form) p.form = clamp(p.form + obj.form, 0, 100);
  if (obj.disc) p.discipline = clamp(p.discipline + obj.disc, 0, 100);
  if (obj.fame) p.fame = clamp(p.fame + obj.fame, 0, 100);
  if (obj.rep) p.reputation = clamp(p.reputation + obj.rep, 0, 100);
  if (obj.cash) {
    p.cashUsd += obj.cash;
    if (obj.cash > 0) p.careerEarningsUsd += obj.cash;
  }
  syncOvr(state);
}

export function buildLifeEvent(state) {
  const p = state.player;
  const c = getCountry(p.countryId);
  const fl = getCountryFlavor(p.countryId);
  const age = p.age;
  const seen = state.flags.seenEvents;

  const pool = [];

  // Inject authentic country-specific signature scenarios
  (fl.countryEvents || []).forEach((ce) => {
    const matchStage = (ce.stage === "youth" && age >= 12 && age <= 20) || (ce.stage === "pro" && age >= 19 && !state.retired);
    if (!matchStage) return;
    pool.push({
      id: ce.id,
      tag: ce.tag,
      title: ce.title,
      body: ce.body,
      choices: [
        {
          label: ce.aLabel,
          sub: ce.aSub,
          apply: (st) => {
            mod(st, { bat: 2, bowl: 2, form: 7, temp: 4, rep: 5, fame: 4 });
            addLog(st, `<strong>${ce.title}:</strong> You embraced the big moment in ${c.name} and raised your stock!`, "gold", ce.tag);
          },
        },
        {
          label: ce.bLabel,
          sub: ce.bSub,
          apply: (st) => {
            mod(st, { fame: 7, disc: 3, form: 5, happy: 6 });
            addLog(st, `<strong>${ce.title}:</strong> Your bold approach made headlines across ${c.name}!`, "cricket", ce.tag);
          },
        },
      ],
    });
  });

  // -------------------- CHILDHOOD & SCHOOL (5–13) --------------------
  if (age <= 13) {
    pool.push(
      {
        id: "window_break",
        tag: "Gully Life",
        title: "Shattered Neighbor's Window",
        body: `Your huge six in the lane of ${p.city} sailed right through the grumpy neighbor's living-room glass! Everyone ran except you.`,
        choices: [
          {
            label: "Own up honestly & apologize",
            sub: "+Discipline, +Reputation, small pocket-money loss",
            apply: (st) => {
              mod(st, { disc: 6, rep: 8, cash: -40, bat: 1 });
              addLog(st, "You apologized for breaking the window. The neighbor laughed and gave your ball back.", "good", "Character");
            },
          },
          {
            label: "Run home & hide the bat",
            sub: "Keep your ball, risk your parents finding out",
            apply: (st) => {
              if (Math.random() < 0.5) {
                mod(st, { happy: 4, disc: -5, rep: -4 });
                addLog(st, "You got away with the broken window, though guilt lingered all week.", "bad", "Gully");
              } else {
                mod(st, { happy: -8, disc: 2 });
                addLog(st, "Your dad caught you hiding the bat and grounded you from cricket for a week.", "bad", "Family");
              }
            },
          },
        ],
      },
      {
        id: "tennis_tournament",
        tag: "Local Cup",
        title: `Sunday ${fl.ground.charAt(0).toUpperCase() + fl.ground.slice(1)} Final`,
        body: `Seniors invited you to play ${fl.streetBall} at the ${fl.ground} — winner takes prize money and bragging rights over ${fl.foodHangout}.`,
        choices: [
          {
            label: "Play fearlessly & attack the bowlers",
            sub: "Boost Batting/Form & Fame",
            apply: (st) => {
              if (Math.random() < 0.68) {
                mod(st, { bat: 3, form: 8, fame: 2, happy: 10, cash: 120 });
                addLog(st, `You smashed the winning runs in the street tournament! Locals cheered your name in ${p.city}.`, "good", "Street Cup");
              } else {
                mod(st, { bat: 2, temp: 2, happy: -2 });
                addLog(st, "You got out chasing glory, but the older boys respected your fearless swing.", "cricket", "Street Cup");
              }
            },
          },
          {
            label: "Stay home & study for tomorrow's test",
            sub: "+Discipline, +Happiness with parents",
            apply: (st) => {
              mod(st, { disc: 7, happy: 3 });
              const f = st.relationships.find((r) => r.id === "father");
              if (f) f.bond = clamp(f.bond + 8);
              addLog(st, "You aced your school test. Your parents promised to buy a leather ball if you keep it up.", "good", "School");
            },
          },
        ],
      },
      {
        id: "academy_scout",
        tag: "Opportunity",
        title: "Local Coach Watches You Bowl",
        body: `A retired state cricketer noticed your raw instinct at the park nets and offered free weekend drills at his dusty academy.`,
        choices: [
          {
            label: "Wake up at 5:00 AM every weekend",
            sub: "Big skill jump, slight fatigue",
            apply: (st) => {
              mod(st, { bat: 4, bowl: 4, fit: 3, disc: 6, health: -2 });
              addLog(st, "5 AM sessions with your mentor transformed your basic footwork and balance.", "good", "Training");
            },
          },
          {
            label: "Only attend when you feel like it",
            sub: "Smaller boost, stay relaxed",
            apply: (st) => {
              mod(st, { bat: 2, bowl: 1, happy: 5 });
              addLog(st, "You trained casually and kept childhood fun, though the coach wanted more hunger.", "neutral", "Training");
            },
          },
        ],
      }
    );
  }

  // -------------------- ACADEMY & TEEN (14–18) --------------------
  if (age >= 14 && age <= 18) {
    pool.push(
      {
        id: "exam_clash",
        tag: "Real Life",
        title: `${fl.exam} vs District Semi-Final`,
        body: `Your <strong>${fl.exam}</strong> falls right in the middle of the biggest youth tournament in ${c.name}. Your parents look tense.`,
        choices: [
          {
            label: "Beg the principal & play the semi-final",
            sub: "Huge cricket boost, academic risk",
            apply: (st) => {
              mod(st, { bat: 3, bowl: 3, form: 10, fame: 4, disc: -4 });
              addLog(st, "You chose the pitch over the exam hall and delivered a statement performance for selectors!", "gold", "Selection");
            },
          },
          {
            label: "Skip the match & focus on exams",
            sub: "Parents thrilled, +Discipline, lose momentum",
            apply: (st) => {
              mod(st, { disc: 10, temp: 5, form: -8 });
              st.relationships.forEach((r) => { if (r.role === "Mother" || r.role === "Father") r.bond = clamp(r.bond + 10); });
              addLog(st, "You secured great grades. Your parents finally trust you can balance books and cricket.", "good", "Family");
            },
          },
          {
            label: "Pull all-nighters to do BOTH",
            sub: "High grit, risk burnout/health drop",
            apply: (st) => {
              if (Math.random() < 0.62) {
                mod(st, { bat: 2, bowl: 2, disc: 8, health: -8, temp: 6 });
                addLog(st, "Somehow you survived on 4 hours of sleep — passed your exams AND hit key runs!", "good", "Hustle");
              } else {
                mod(st, { health: -14, form: -5, disc: 4 });
                addLog(st, "You ran out of gas mid-week, catching a fever during the semi-final.", "bad", "Burnout");
              }
            },
          },
        ],
      },
      {
        id: "viral_reel",
        tag: "Social Media",
        title: "Your Net Clip Goes Viral!",
        body: `A teammate filmed your blistering yorker / cover drive and posted it online. Overnight it hits 1.2 million views!`,
        choices: [
          {
            label: "Stay humble & keep grinding offline",
            sub: "+Temperament, +Fame, coach loves it",
            apply: (st) => {
              mod(st, { fame: 6, temp: 6, disc: 5 });
              addLog(st, "You muted notifications and let your scorecard speak louder than the comments.", "good", "Mindset");
            },
          },
          {
            label: "Lean into the hype & start posting daily",
            sub: "Bigger +Fame & cash, minor focus dip",
            apply: (st) => {
              mod(st, { fame: 11, cash: 2500, disc: -5, form: -2 });
              addLog(st, "Brand DMs flooded your inbox after the viral clip! Your following exploded.", "gold", "Viral");
            },
          },
        ],
      },
      {
        id: "tech_rework",
        tag: "Coaching",
        title: "Coach Suggests Technique Overhaul",
        body: `Your academy coach says your current grip/bowling action won't survive against 145 km/h bowlers or top batters.`,
        choices: [
          {
            label: "Rebuild it from scratch this year",
            sub: "Temporary form dip, massive long-term upside",
            apply: (st) => {
              mod(st, { bat: 5, bowl: 5, form: -6, temp: 4 });
              addLog(st, "It felt awkward at first, but your new biomechanics unlocked a higher ceiling.", "good", "Technique");
            },
          },
          {
            label: "Stick to natural instincts",
            sub: "Stay confident & in-form right now",
            apply: (st) => {
              mod(st, { form: 8, bat: 1, bowl: 1, happy: 4 });
              addLog(st, "You trusted your natural flair and kept flowing smoothly through the youth season.", "cricket", "Technique");
            },
          },
        ],
      }
    );
  }

  // -------------------- DOMESTIC / PRO / INTL (18+) --------------------
  if (age >= 18 && !state.retired) {
    pool.push(
      {
        id: "bookie_approach",
        tag: "Integrity Test",
        title: "Shady Call in the Hotel Lobby",
        body: `A stranger claiming to be a "wealthy sponsor" slides an envelope of ${formatMoney(180000, p.countryId)} across the café table and asks you to concede 12 runs in a random over tomorrow.`,
        choices: [
          {
            label: "Report immediately to the Anti-Corruption Unit",
            sub: "Protect your career · Huge Reputation boost",
            apply: (st) => {
              st.flags.bookieReported = true;
              mod(st, { rep: 18, temp: 8, disc: 8, fame: 4 });
              addLog(st, "You reported the corrupt approach straight away. The board praised your integrity publicly.", "good", "Integrity");
            },
          },
          {
            label: "Ignore him & walk out silently",
            sub: "Safe-ish, small risk of rumors",
            apply: (st) => {
              if (Math.random() < 0.78) {
                mod(st, { rep: 2, temp: 2 });
                addLog(st, "You walked away from the shady offer and never spoke of it again.", "neutral", "Life");
              } else {
                mod(st, { rep: -12, happy: -8 });
                addLog(st, "Security footage showed you speaking to a suspected bookie. You survived an inquiry with a warning.", "bad", "Inquiry");
              }
            },
          },
          {
            label: "Take the dirty cash...",
            sub: "Massive risk: ban & ruined legacy if caught!",
            apply: (st) => {
              if (Math.random() < 0.62) {
                st.player.suspensionYears = 3;
                st.flags.scandalCount++;
                st.career.franchiseTeam = null;
                st.career.franchiseSalaryUsd = 0;
                st.career.centralContractUsd = 0;
                st.career.centralContractTier = null;
                st.career.sponsors = [];
                mod(st, { rep: -50, fame: -22, happy: -30 });
                addLog(st, "SCANDAL! Anti-Corruption investigators caught you. You were hit with a <strong>3-year ban</strong> and dropped by all sponsors.", "bad", "BANNED");
              } else {
                mod(st, { cash: 180000, rep: -25, happy: -12 });
                st.flags.scandalCount++;
                addLog(st, "You took the tainted money and weren't caught... yet. Sleep won't come easy.", "bad", "Dark Secret");
              }
            },
          },
        ],
      },
      {
        id: "sledging_incident",
        tag: "On-Field Heat",
        title: "Fiery Sledging Battle",
        body: `An opposing star gets right in your face after a close LBW shout. Stump mics are live and millions are watching.`,
        choices: [
          {
            label: "Smile calmly & let the game answer",
            sub: "+Temperament, +Reputation, +Form",
            apply: (st) => {
              mod(st, { temp: 6, rep: 5, form: 6 });
              addLog(st, "You gave a cold smile and answered with pure class. Pundits called it ice-in-the-veins.", "good", "Match");
            },
          },
          {
            label: "Fire right back with passion!",
            sub: "+Fame, viral meme, risk match-fee fine",
            apply: (st) => {
              mod(st, { fame: 7, cash: -4500, rep: -3, form: 4 });
              addLog(st, "You roared back at the opponent! Fans loved the aggression, though the match referee fined you 20% of your fee.", "gold", "Headline");
            },
          },
        ],
      },
      {
        id: "media_nightout",
        tag: "Fame & Media",
        title: "Late-Night Party Photos Leaked",
        body: `After a tough loss against ${fl.rivalNation}, ${fl.paparazzi} snapped you leaving a ${fl.partySpot} at 3 AM. Hashtags are trending before breakfast.`,
        choices: [
          {
            label: "Issue a candid apology & hit the gym",
            sub: "Repair reputation & regain form",
            apply: (st) => {
              mod(st, { rep: 6, disc: 6, fit: 2, happy: -4 });
              addLog(st, "You owned the mistake and posted a 6 AM gym session. The media storm died down fast.", "good", "PR");
            },
          },
          {
            label: "Clap back at reporters on X/Instagram",
            sub: "Big +Fame spike, polarizing Reputation hit",
            apply: (st) => {
              mod(st, { fame: 8, rep: -9, happy: 3 });
              st.flags.scandalCount++;
              addLog(st, "Your fiery post went megaviral! Fans are split down the middle over your attitude.", "bad", "Controversy");
            },
          },
        ],
      },
      {
        id: "workload_choice",
        tag: "Body & Career",
        title: "Brutal Touring Schedule",
        body: `You've been living out of suitcases for 9 months. The physio recommends resting for a low-stakes bilateral series.`,
        choices: [
          {
            label: "Take the break & recharge with family",
            sub: "+Health, +Happiness, slight fame dip",
            apply: (st) => {
              mod(st, { health: 14, happy: 10, fame: -1, fit: 2 });
              if (st.partner) st.partner.bond = clamp(st.partner.bond + 10);
              addLog(st, "Rest did wonders! Your body feels fresh and ready for the big marquee series.", "good", "Recovery");
            },
          },
          {
            label: "Push through and play every match",
            sub: "+Cash & +Fame, risk burnout/injury",
            apply: (st) => {
              mod(st, { cash: 22000, fame: 4, health: -11, form: 4 });
              addLog(st, "You played nonstop like an ironman. Fans applauded your grit, though your legs feel heavy.", "cricket", "Workload");
            },
          },
        ],
      },
      {
        id: "charity_match",
        tag: "Legacy",
        title: `${fl.charityOccasion} in ${p.city}`,
        body: `Local community leaders in ${p.city} invite you to headline the <strong>${fl.charityOccasion}</strong> and donate towards youth cricket kits.`,
        choices: [
          {
            label: `Donate ${formatMoney(25000, p.countryId)} & captain the charity XI`,
            sub: "Huge +Reputation, +Fame, +Happiness",
            apply: (st) => {
              const amt = Math.min(25000, Math.max(0, Math.round(st.player.cashUsd * 0.4)));
              st.flags.charityTotalUsd += amt;
              mod(st, { cash: -amt, rep: 12, fame: 6, happy: 14 });
              addLog(st, `You donated ${formatMoney(amt, st.player.countryId)} and played with hometown kids. Newspapers called you a true role model.`, "gold", "Charity");
            },
          },
          {
            label: "Record a short promo video instead",
            sub: "Free, small boost",
            apply: (st) => {
              mod(st, { rep: 3, fame: 2 });
              addLog(st, "You shared the fundraiser online and helped drive steady donations.", "neutral", "Community");
            },
          },
        ],
      }
    );

    // Overseas league stint if domestic or pro
    if (age >= 20 && age <= 34 && p.ovr >= 66 && !state.career.overseasStint && p.countryId !== "IND") {
      pool.push({
        id: "overseas_county",
        tag: "Contract",
        title: "Overseas County / Franchise Offer",
        body: `An English County side offers you a short summer deal worth ${formatMoney(45000, p.countryId)} to sharpen your game in swinging conditions.`,
        choices: [
          {
            label: "Sign the overseas deal",
            sub: "+Cash, +Batting/Bowling skill, +Fame",
            apply: (st) => {
              st.career.overseasStint = "English County";
              mod(st, { cash: 45000, bat: 3, bowl: 3, temp: 4, fame: 5 });
              addLog(st, "Mastering swinging Dukes balls overseas elevated your technique to elite level!", "gold", "Overseas");
            },
          },
          {
            label: "Decline and stay home to rest",
            sub: "+Health & +Happiness",
            apply: (st) => {
              mod(st, { health: 8, happy: 6 });
              addLog(st, "You skipped the overseas stint to spend quality time at home.", "neutral", "Life");
            },
          },
        ],
      });
    }

    // Romance / dating event if single (normal OR Bollywood/Cinema celebrity co-star!)
    if (!state.partner && age >= 19 && age <= 34) {
      if (p.fame >= 18 && fl.celebrityInterests && fl.celebrityInterests.length && Math.random() < 0.55) {
        const star = pickRandom(fl.celebrityInterests);
        pool.push({
          id: `celeb_romance_${age}`,
          tag: `${fl.filmIndustry} Romance`,
          title: `Co-Star Sparks with ${star.name}`,
          body: `During a glamorous ad shoot, you hit it off immediately with <strong>${star.name}</strong> — <em>${star.role}</em> (${star.hit}). Cameras are already whispering!`,
          choices: [
            {
              label: `Go public as a ${fl.filmIndustry} × Cricket power couple`,
              sub: `Huge +Fame, +Zocial followers, +Happiness`,
              apply: (st) => {
                st.partner = {
                  name: star.name,
                  job: star.role,
                  bond: 82,
                  married: false,
                  yearsTogether: 0,
                  isCelebrity: true,
                  starFame: star.fame,
                  incomeUsd: star.incomeUsd,
                };
                if (st.empire && st.empire.social) st.empire.social.followers += randInt(120000, 320000);
                mod(st, { happy: 20, fame: 10 });
                addLog(st, `⭐ POWER COUPLE! You started dating <strong>${star.name}</strong> (${star.role})! Headlines exploded everywhere.`, "gold", "Celebrity");
              },
            },
            {
              label: "Keep things quiet & focus on tours",
              sub: "+Discipline, +Form",
              apply: (st) => {
                mod(st, { disc: 4, form: 4 });
                addLog(st, `You smiled politely and kept your focus on cricket after meeting ${star.name}.`, "neutral", "Focus");
              },
            },
          ],
        });
      } else {
        const names = fl.romanticNames;
        const jobs = fl.romanticJobs;
        const matchName = pickRandom(names);
        const matchJob = pickRandom(jobs);
        pool.push({
          id: `romance_${age}`,
          tag: "Romance",
          title: `Sparks Fly with ${matchName}`,
          body: `You met <strong>${matchName}</strong>, a sharp ${matchJob.toLowerCase()}, at a teammate's charity gala. You talked for three hours straight.`,
          choices: [
            {
              label: "Ask her out properly",
              sub: "Start a serious relationship · +Happiness",
              apply: (st) => {
                st.partner = { name: matchName, job: matchJob, bond: 78, married: false, yearsTogether: 0 };
                mod(st, { happy: 16 });
                addLog(st, `You started dating <strong>${matchName}</strong> (${matchJob}). Life off the pitch feels brighter!`, "good", "Love");
              },
            },
            {
              label: "Focus purely on cricket for now",
              sub: "+Discipline, +Form",
              apply: (st) => {
                mod(st, { disc: 4, form: 4 });
                addLog(st, "You smiled politely and kept your focus locked on upcoming tours.", "neutral", "Focus");
              },
            },
          ],
        });
      }
    }

    // Power-couple joint brand shoot event when dating/married to a movie star
    if (state.partner && state.partner.isCelebrity) {
      pool.push({
        id: `couple_campaign_${age}`,
        tag: `${fl.filmIndustry} Power Couple`,
        title: `Joint Campaign with ${state.partner.name}`,
        body: `A luxury brand offers you and <strong>${state.partner.name}</strong> a blockbuster commercial shoot worth ${formatMoney(160000, p.countryId)} together!`,
        choices: [
          {
            label: "Shoot the glamorous couple ad",
            sub: "+Cash, +Fame, +Zocial followers, +Bond",
            apply: (st) => {
              st.partner.bond = clamp(st.partner.bond + 10);
              if (st.empire && st.empire.social) st.empire.social.followers += randInt(150000, 380000);
              mod(st, { cash: 160000, fame: 8, happy: 12 });
              addLog(st, `✨ Your luxury ad with <strong>${st.partner.name}</strong> broke the internet! Banked <strong>${formatMoney(160000, st.player.countryId)}</strong>.`, "gold", "Power Couple");
            },
          },
          {
            label: "Skip the spotlight & enjoy private time",
            sub: "+Bond & +Happiness, protect privacy",
            apply: (st) => {
              st.partner.bond = clamp(st.partner.bond + 12);
              mod(st, { happy: 10, rep: 4 });
              addLog(st, `You turned down the cameras for a quiet weekend away with ${st.partner.name}.`, "good", "Love");
            },
          },
        ],
      });
    }

    // Marriage / kids prompt if partnered
    if (state.partner && !state.partner.married && state.partner.yearsTogether >= 2) {
      pool.push({
        id: "propose_partner",
        tag: "Milestone",
        title: `Take the Next Step with ${state.partner.name}?`,
        body: `You've been together for ${state.partner.yearsTogether} years. Through injuries, tours, and late nights, ${state.partner.name} has been your rock.`,
        choices: [
          {
            label: "Propose with a dream wedding",
            sub: `Costs ${formatMoney(35000, p.countryId)} · Huge +Happiness & +Fame`,
            apply: (st) => {
              st.partner.married = true;
              st.partner.bond = clamp(st.partner.bond + 18);
              const cost = Math.min(35000, Math.max(0, Math.round(st.player.cashUsd * 0.25)));
              mod(st, { cash: -cost, happy: 24, fame: 7, rep: 6 });
              addLog(st, `💍 You married <strong>${st.partner.name}</strong> in a stunning ceremony! Teammates danced till dawn.`, "gold", "Wedding");
            },
          },
          {
            label: "Keep dating a little longer",
            sub: "Wait for the right off-season",
            apply: (st) => {
              st.partner.bond = clamp(st.partner.bond - 4);
              addLog(st, `You told ${st.partner.name} you want to wait until after the next tournament cycle.`, "neutral", "Love");
            },
          },
        ],
      });
    }

    // Captaincy offer when senior & respected
    if (state.career.nationalCap && !state.career.captain.international && p.ovr >= 78 && p.age >= 24 && p.reputation >= 55 && !seen.capt_offer) {
      pool.push({
        id: "capt_offer",
        tag: "Historic Offer",
        title: `${c.board} Offers You National Captaincy!`,
        body: `Selectors want <strong>you</strong> to lead <strong>${c.nationalTeam}</strong> across formats. The crown brings immortality—and relentless scrutiny.`,
        choices: [
          {
            label: "Accept the armband proudly",
            sub: "Become Captain · +Fame, +Salary bonus, +Pressure",
            apply: (st) => {
              st.flags.seenEvents.capt_offer = true;
              st.career.captain.international = true;
              st.career.centralContractUsd += 120000;
              mod(st, { fame: 16, temp: 6, rep: 8, happy: 12 });
              addLog(st, `👑 <strong>CAPTAIN!</strong> You were named captain of <strong>${c.nationalTeam}</strong>!`, "gold", "Captain");
            },
          },
          {
            label: "Decline to focus on personal output",
            sub: "Keep lower stress & peak batting/bowling focus",
            apply: (st) => {
              st.flags.seenEvents.capt_offer = true;
              mod(st, { bat: 2, bowl: 2, happy: 4, form: 6 });
              addLog(st, "You turned down the captaincy to focus purely on winning matches with your own craft.", "neutral", "Career");
            },
          },
        ],
      });
    }
  }

  // -------------------- VETERAN (33+) --------------------
  if (age >= 33 && !state.retired) {
    pool.push({
      id: "mentor_youngster",
      tag: "Veteran",
      title: "Mentor the Next Teenage Sensation",
      body: `A fearless 19-year-old who idolized you growing up asks to train beside you in the nets—even though he's competing for your spot.`,
      choices: [
        {
          label: "Pass on everything you know",
          sub: "+Reputation, +Legacy, +Happiness",
          apply: (st) => {
            mod(st, { rep: 14, happy: 12, fame: 5, temp: 5 });
            addLog(st, "You took the teenager under your wing. Fans adored your grace and leadership.", "gold", "Legacy");
          },
        },
        {
          label: "Keep your trade secrets guarded",
          sub: "Stay sharper competitively (+Form)",
          apply: (st) => {
            mod(st, { form: 7, rep: -4 });
            addLog(st, "You kept your edge private—competition at the top shows no mercy.", "neutral", "Pro Life");
          },
        },
      ],
    });
  }

  // Prefer unseen events
  const fresh = pool.filter((e) => !seen[e.id]);
  const chosen = fresh.length ? pickRandom(fresh) : pool.length ? pickRandom(pool) : null;
  if (chosen) seen[chosen.id] = true;
  return chosen;
}

export function buildRandomInjuryEvent(state, injury) {
  const p = state.player;
  return {
    id: `inj_${state.year}`,
    tag: "Injury Alert",
    title: `${injury.name}!`,
    body: `${injury.desc} The medical team says you're dealing with a Grade ${injury.severity} injury. How do you handle recovery?`,
    choices: [
      {
        label: `World-class rehab (${formatMoney(injury.recoveryCost, p.countryId)})`,
        sub: "Fastest recovery, minimal stat loss",
        apply: (st) => {
          const pay = Math.min(injury.recoveryCost, Math.max(0, st.player.cashUsd));
          st.player.cashUsd -= pay;
          st.player.health = clamp(st.player.health - Math.round(injury.healthHit * 0.45), 10, 100);
          st.player.injury = injury.severity >= 3 ? { name: injury.name, yearsLeft: 1, severity: 2 } : null;
          addLog(st, `Paid for elite rehab after <strong>${injury.name}</strong> and bounced back strong.`, "good", "Rehab");
        },
      },
      {
        label: "Take standard board physio rest",
        sub: "Free, miss more games this year",
        apply: (st) => {
          st.player.health = clamp(st.player.health - injury.healthHit, 10, 100);
          st.player.form = clamp(st.player.form - 8, 0, 100);
          st.player.injury = { name: injury.name, yearsLeft: Math.max(1, injury.severity - 1), severity: injury.severity };
          addLog(st, `Sidelined with a <strong>${injury.name}</strong>. Standard rehab underway.`, "bad", "Injury");
        },
      },
      {
        label: "Take painkillers & play through it",
        sub: "Play matches now, risk worsening body!",
        apply: (st) => {
          st.player.health = clamp(st.player.health - injury.healthHit - 10, 5, 100);
          st.player.skills.fitness = clamp(st.player.skills.fitness - 3, 10, 99);
          st.player.injury = { name: injury.name, yearsLeft: 1, severity: injury.severity };
          addLog(st, `You risked it all playing through a <strong>${injury.name}</strong>. Coaches praised your guts, doctors frowned.`, "bad", "Risk");
        },
      },
    ],
  };
}
