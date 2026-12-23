// Authentic year-round real-life activities for a pro cricketer
import { clamp, formatMoney, randInt } from "./data.js";
import { addLog, syncOvr } from "./state.js";

export const CRICKETER_ACTIVITIES = [
  // ---- Performance & Recovery ----
  {
    id: "act_icebath",
    cat: "Recovery",
    name: "Ice Bath & Physio Recovery",
    desc: "Flush lactic acid & keep sore joints fresh for back-to-back games.",
    costUsd: 600,
    minAge: 14,
    run: (st) => {
      st.player.health = clamp(st.player.health + 8);
      st.player.form = clamp(st.player.form + 3);
      return { msg: "Muscles refreshed! +8 Health & +3 Form.", tone: "good" };
    },
  },
  {
    id: "act_yoga",
    cat: "Mindset",
    name: "Yoga, Breathwork & Meditation",
    desc: "Sharpen concentration between balls and calm tournament nerves.",
    costUsd: 300,
    minAge: 10,
    run: (st) => {
      st.player.skills.temperament = clamp(st.player.skills.temperament + 2, 10, 99);
      st.player.discipline = clamp(st.player.discipline + 4);
      st.player.happiness = clamp(st.player.happiness + 5);
      return { msg: "Calm head, sharper eyes! +2 Temperament & +4 Discipline.", tone: "good" };
    },
  },
  {
    id: "act_video",
    cat: "Craft",
    name: "Late-Night Video & Hawk-Eye Study",
    desc: "Analyze opponent bowlers, trigger movements & field placements.",
    costUsd: 0,
    minAge: 12,
    run: (st) => {
      st.player.form = clamp(st.player.form + 6);
      st.player.skills.batting = clamp(st.player.skills.batting + 1, 10, st.player.potential);
      st.player.skills.bowling = clamp(st.player.skills.bowling + 1, 10, st.player.potential);
      syncOvr(st);
      return { msg: "Spotted a weakness in the tapes! +6 Form & +1 Skill.", tone: "good" };
    },
  },
  {
    id: "act_bat_knock",
    cat: "Craft",
    name: "Custom Bat Knock-In & Balance Tuning",
    desc: "Hand-select willow clefts & balance weight for crisp sweet-spot ping.",
    costUsd: 1200,
    minAge: 14,
    run: (st) => {
      st.player.form = clamp(st.player.form + 7);
      st.player.happiness = clamp(st.player.happiness + 5);
      return { msg: "New bat sounds like a cannon! +7 Form.", tone: "gold" };
    },
  },
  {
    id: "act_biomech",
    cat: "Performance",
    name: "Biomechanics & Action Lab Check",
    desc: "3D motion-capture check to squeeze extra pace and prevent stress injuries.",
    costUsd: 4500,
    minAge: 16,
    run: (st) => {
      st.player.skills.fitness = clamp(st.player.skills.fitness + 2, 10, 99);
      st.player.skills.bowling = clamp(st.player.skills.bowling + 2, 10, st.player.potential);
      st.player.health = clamp(st.player.health + 5);
      syncOvr(st);
      return { msg: "Action tuned to perfection! +2 Bowling, +2 Fitness.", tone: "good" };
    },
  },
  {
    id: "act_surgery",
    cat: "Medical",
    name: "Specialist Niggle Cleanup / Rehab",
    desc: "Clear nagging injuries instantly with a top sports orthopedic surgeon.",
    costUsd: 14000,
    minAge: 16,
    onlyIfInjured: true,
    run: (st) => {
      const old = st.player.injury ? st.player.injury.name : "niggle";
      st.player.injury = null;
      st.player.health = clamp(st.player.health + 18);
      addLog(st, `Cleared your <strong>${old}</strong> with specialist care. Back to 100% match fitness!`, "good", "Medical");
      return { msg: `Fully cleared from ${old}!`, tone: "good" };
    },
  },
  // ---- Dressing Room, Press & Community ----
  {
    id: "act_team_dinner",
    cat: "Squad",
    name: "Host Team Dinner & Dressing-Room Night",
    desc: "Build trust between seniors & rookies — boosts team spirit & form.",
    costUsd: 2500,
    minAge: 17,
    run: (st) => {
      st.player.happiness = clamp(st.player.happiness + 9);
      st.player.form = clamp(st.player.form + 5);
      st.player.reputation = clamp(st.player.reputation + 4);
      return { msg: "Unforgettable squad night! +5 Form & +4 Reputation.", tone: "good" };
    },
  },
  {
    id: "act_school_visit",
    cat: "Community",
    name: "Visit Old School & Local Nets",
    desc: "Bowl to kids where you started — grounds your ego & wins hearts.",
    costUsd: 500,
    minAge: 18,
    run: (st) => {
      st.player.reputation = clamp(st.player.reputation + 8);
      st.player.happiness = clamp(st.player.happiness + 11);
      st.player.fame = clamp(st.player.fame + 2);
      addLog(st, `Visited your old nets in ${st.player.city} and bowled to thrilled kids.`, "good", "Roots");
      return { msg: "Hometown kids went wild! +8 Rep & +11 Happy.", tone: "gold" };
    },
  },
  {
    id: "act_fan_meet",
    cat: "Fame",
    name: "Fan Meet & Greet / Autograph Session",
    desc: "Sign bats, snap selfies & build loyal lifelong supporters.",
    costUsd: 0,
    minAge: 16,
    minFame: 8,
    run: (st) => {
      st.player.fame = clamp(st.player.fame + 4);
      st.player.reputation = clamp(st.player.reputation + 4);
      if (st.empire && st.empire.social) st.empire.social.followers += randInt(15000, 48000);
      return { msg: "Huge fan turnout! +4 Fame & new Zocial followers.", tone: "gold" };
    },
  },
  {
    id: "act_podcast",
    cat: "Media",
    name: "Sit-Down Tell-All Podcast Interview",
    desc: "Open up about slumps, dressing-room stories & your mindset.",
    costUsd: 0,
    minAge: 18,
    minFame: 15,
    run: (st) => {
      if (Math.random() < 0.78) {
        st.player.fame = clamp(st.player.fame + 7);
        st.player.reputation = clamp(st.player.reputation + 5);
        if (st.empire && st.empire.social) st.empire.social.followers += randInt(40000, 120000);
        addLog(st, "Your candid podcast episode went viral! Fans praised your honesty.", "gold", "Podcast");
        return { msg: "Viral podcast hit! +7 Fame & +5 Reputation.", tone: "gold" };
      }
      st.player.fame = clamp(st.player.fame + 9);
      st.player.reputation = clamp(st.player.reputation - 5);
      addLog(st, "One spicy quote from your podcast sparked heated TV debates all week.", "bad", "Viral Quote");
      return { msg: "Spicy quote sparked debate! +9 Fame, -5 Rep.", tone: "bad" };
    },
  },
  {
    id: "act_media_train",
    cat: "Media",
    name: "Press Conference Media Training",
    desc: "Learn to handle tricky journalists & stump-mic moments like a captain.",
    costUsd: 3500,
    minAge: 18,
    run: (st) => {
      st.player.reputation = clamp(st.player.reputation + 6);
      st.player.skills.temperament = clamp(st.player.skills.temperament + 2, 10, 99);
      return { msg: "Cool as ice in pressers! +6 Rep & +2 Temp.", tone: "good" };
    },
  },
  {
    id: "act_tax_advisor",
    cat: "Finance",
    name: "Hire Elite Tax & Wealth Advisor",
    desc: "Permanent legal tax optimization: cuts annual income tax by 15%!",
    costUsd: 35000,
    minAge: 18,
    onceEverFlag: "hasTaxAdvisor",
    run: (st) => {
      st.career.hasTaxAdvisor = true;
      addLog(st, "Hired a top chartered tax & wealth advisor — saving <strong>15% on annual income tax</strong> permanently!", "gold", "Finance");
      return { msg: "Tax advisor active (-15% income tax forever)!", tone: "gold" };
    },
  },
  // ---- Lifestyle, Hobbies & Off-Field Growth ----
  {
    id: "act_golf",
    cat: "Hobby",
    name: "Morning Golf Round With Teammates",
    desc: "Classic off-day cricketer escape — relax, unwind & network.",
    costUsd: 1200,
    minAge: 18,
    run: (st) => {
      st.player.happiness = clamp(st.player.happiness + 10);
      st.player.skills.temperament = clamp(st.player.skills.temperament + 1, 10, 99);
      st.player.fame = clamp(st.player.fame + 1);
      return { msg: "Sunlit 18 holes! +10 Happiness & refreshed mind.", tone: "good" };
    },
  },
  {
    id: "act_makeover",
    cat: "Style",
    name: "New Signature Hairstyle / Tattoo Art",
    desc: "Drop a bold fresh look before the big tournament kicks off.",
    costUsd: 1800,
    minAge: 17,
    run: (st) => {
      st.player.fame = clamp(st.player.fame + 4);
      st.player.happiness = clamp(st.player.happiness + 8);
      if (st.empire && st.empire.social) st.empire.social.followers += randInt(10000, 35000);
      return { msg: "Fresh look broke the timeline! +4 Fame.", tone: "gold" };
    },
  },
  {
    id: "act_silent_retreat",
    cat: "Wellness",
    name: "Digital Detox & Mountain Retreat",
    desc: "Zero phone, pure sleep, hiking & mental reset after a brutal tour.",
    costUsd: 4000,
    minAge: 16,
    run: (st) => {
      st.player.health = clamp(st.player.health + 12);
      st.player.happiness = clamp(st.player.happiness + 12);
      st.player.discipline = clamp(st.player.discipline + 5);
      return { msg: "Totally recharged! +12 Health, +12 Happy.", tone: "good" };
    },
  },
  {
    id: "act_track_day",
    cat: "Thrill",
    name: "Superbike / Supercar Track Day",
    desc: "Pure adrenaline on a closed circuit — small minor-crash risk!",
    costUsd: 6500,
    minAge: 18,
    run: (st) => {
      if (Math.random() < 0.86) {
        st.player.happiness = clamp(st.player.happiness + 16);
        st.player.fame = clamp(st.player.fame + 3);
        return { msg: "Hit 290 km/h safely! Huge adrenaline rush.", tone: "gold" };
      }
      st.player.health = clamp(st.player.health - 12);
      st.player.happiness = clamp(st.player.happiness - 6);
      addLog(st, "Slid into the gravel trap during a track day! Escaped with bruises & a scolding from the physio.", "bad", "Track Day");
      return { msg: "Minor spill (-12 Health)! Physio is furious.", tone: "bad" };
    },
  },
  {
    id: "act_coach_badge",
    cat: "Education",
    name: "Earn Level-3 Official Coaching Badge",
    desc: "Boosts cricket IQ now and unlocks top coaching respect after retirement.",
    costUsd: 9000,
    minAge: 22,
    onceEverFlag: "hasCoachBadge",
    run: (st) => {
      st.career.hasCoachBadge = true;
      st.player.discipline = clamp(st.player.discipline + 8);
      st.player.reputation = clamp(st.player.reputation + 6);
      st.player.fame = clamp(st.player.fame + 3);
      addLog(st, "🎓 Completed your <strong>Level-3 Official Coaching Certification</strong>! Future coach material.", "gold", "Badge");
      return { msg: "Earned Level-3 Coaching Badge!", tone: "gold" };
    },
  },
  {
    id: "act_ngo",
    cat: "Charity",
    name: "Volunteer at Youth Cricket NGO",
    desc: "Spend a weekend feeding, mentoring & gifting bats to underprivileged kids.",
    costUsd: 3000,
    minAge: 14,
    run: (st) => {
      st.flags.charityTotalUsd = (st.flags.charityTotalUsd || 0) + 3000;
      st.player.reputation = clamp(st.player.reputation + 9);
      st.player.happiness = clamp(st.player.happiness + 13);
      st.player.fame = clamp(st.player.fame + 2);
      return { msg: "Pure joy giving back! +9 Rep & +13 Happy.", tone: "good" };
    },
  },
];
