// Hyper-realistic multi-platform Social Media engine for Crease & Crown
import { clamp, formatMoney, pickRandom, randInt } from "./data.js";
import { addLog } from "./state.js";
import { getCountryFlavor } from "./countryFlavor.js";
import { SOCIAL_PLATFORMS, ensureEmpireFields, estimateBrandPostPayUsd, getTotalSocialFollowers } from "./empire.js";

export const POST_TYPES = [
  { id: "highlight", name: "Match / Training Reel", desc: "Safe, high-respect growth · +Reputation", risk: 0.04, reachMult: 1.0, cashMult: 0 },
  { id: "paid", name: "Sponsored Brand Post", desc: "Direct cash payout based on reach & engagement", risk: 0.12, reachMult: 0.72, cashMult: 1.0 },
  { id: "flex", name: "Lifestyle / Luxury Flex", desc: "Huge views & Fame · mixed fan opinions", risk: 0.22, reachMult: 1.35, cashMult: 0 },
  { id: "hottake", name: "Bold Hot Take / Thread", desc: "Massive viral odds · real backlash/cancel risk!", risk: 0.38, reachMult: 1.85, cashMult: 0 },
  { id: "candid", name: "Heartfelt / Thank Fans", desc: "Boosts loyalty, heals controversy & +Rep", risk: 0.02, reachMult: 0.95, cashMult: 0 },
  { id: "collab", name: "Collab (Teammate / Star)", desc: "Cross-audience explosion with big names!", risk: 0.06, reachMult: 1.6, cashMult: 0 },
];

export const PLAY_BUTTONS = [
  { subs: 100000, name: "Silver Play Button", tier: "100K", color: "chip-subtle" },
  { subs: 1000000, name: "Gold Play Button", tier: "1M", color: "chip-gold" },
  { subs: 10000000, name: "Diamond Play Button", tier: "10M", color: "chip-sky" },
  { subs: 50000000, name: "Ruby Creator Award", tier: "50M", color: "chip-danger" },
];

export function ensureRealisticSocial(state) {
  ensureEmpireFields(state);
  const s = state.empire.social;
  const slug = state.player.name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!s.handle) s.handle = `@${slug}.cricket`;
  if (!s.bio) s.bio = `Official account · ${state.player.city} · Chasing greatness 🏏`;
  if (!Array.isArray(s.feed)) s.feed = []; // Rich recent posts with comments
  if (!Array.isArray(s.brandDms)) s.brandDms = [];
  if (!s.trending) s.trending = `#${state.player.countryId}Cricket`;
  if (s.controversy === undefined) s.controversy = false;
  if (s.engagementRate === undefined) s.engagementRate = 5.4;

  SOCIAL_PLATFORMS.forEach((pl) => {
    const a = s.accounts[pl.id];
    if (a) {
      if (a.engagement === undefined) a.engagement = Number((4.2 + Math.random() * 2.5).toFixed(1));
      if (a.botsBought === undefined) a.botsBought = false;
      if (a.streak === undefined) a.streak = 0;
    }
  });
  return s;
}

export function getEarnedPlayButtons(state) {
  const s = ensureRealisticSocial(state);
  const tube = s.accounts.tube;
  if (!tube || !tube.active) return [];
  return PLAY_BUTTONS.filter((b) => tube.followers >= b.subs);
}

export function generateTrendingTag(state) {
  const c = getCountryFlavor(state.player.countryId);
  const lastName = state.player.name.trim().split(/\s+/).pop().replace(/[^a-zA-Z]/g, "");
  const tags = [
    `#${lastName}Era`,
    `#${state.player.countryId}Cricket`,
    `#${c.marqueeSeries.replace(/[^a-zA-Z]/g, "").slice(0, 14)}`,
    "#MatchdayVibes",
    "#NetSessionGrind",
    "#WorldCupDream",
  ];
  return pickRandom(tags);
}

function generateComments(state, postType, isBacklash, isViral) {
  const fl = getCountryFlavor(state.player.countryId);
  const handles = ["@coverdrive_99", "@cricket_pundit", "@pitch_vibes", "@wicket_daily", "@stad_roar", "@yorker_fan", "@team_insider", "@stats_guru"];
  const teammate = `Teammate (${pickRandom(fl.romanticNames)})`;
  const partnerName = state.partner ? state.partner.name : null;

  const positive = [
    "Unreal mentality. This is why you're the face of the game 🔥",
    "Pure class on and off the field! Watching since U-19 days 🙌",
    "That timing is illegal. Captain material right here!",
    "Hard work showing up under the lights. Respect 💯",
    "Best post on my feed today!",
  ];
  const banter = [
    "Stay humble bro, big series coming up 👀",
    "Bro spends more time on reels than playing forward defense 😂",
    "Still waiting for the double hundred though!",
    "Nice flex, now drop 100 in the knockout!",
  ];
  const haters = [
    "Seriously? Focus on the next match instead of posting this.",
    "Lost all respect after this take... PR team needs to step in.",
    "Completely out of touch with fans right now. Unfollowed.",
    "Media is going to rip this apart tonight 🤦",
  ];

  const out = [];
  if (isBacklash) {
    out.push({ user: pickRandom(handles), text: pickRandom(haters), tone: "bad" });
    out.push({ user: pickRandom(handles), text: pickRandom(haters), tone: "bad" });
    out.push({ user: pickRandom(handles), text: "Waiting for the official apology post...", tone: "neutral" });
  } else if (postType === "flex") {
    out.push({ user: partnerName ? `${partnerName} ✓` : teammate, text: "Living the dream! Well deserved ❤️", tone: "good" });
    out.push({ user: pickRandom(handles), text: pickRandom(positive), tone: "good" });
    out.push({ user: pickRandom(handles), text: pickRandom(banter), tone: "neutral" });
  } else if (isViral) {
    out.push({ user: "Official League ✓", text: "Frame this one. Absolute cinema! 🎬", tone: "good" });
    out.push({ user: pickRandom(handles), text: "THIS IS GOING VIRAL WORLDWIDE 🚀", tone: "good" });
    out.push({ user: pickRandom(handles), text: pickRandom(positive), tone: "good" });
  } else {
    out.push({ user: pickRandom(handles), text: pickRandom(positive), tone: "good" });
    out.push({ user: pickRandom(handles), text: Math.random() < 0.35 ? pickRandom(banter) : pickRandom(positive), tone: "neutral" });
  }
  return out;
}

export function publishRealisticPost(state, platformId, postTypeId, customCaption = "") {
  const s = ensureRealisticSocial(state);
  const pl = SOCIAL_PLATFORMS.find((x) => x.id === platformId) || SOCIAL_PLATFORMS[0];
  const pt = POST_TYPES.find((x) => x.id === postTypeId) || POST_TYPES[0];
  const acc = s.accounts[platformId];
  if (!acc || !acc.active) return null;

  const p = state.player;
  const eng = acc.engagement || 5.0;
  const botPenalty = acc.botsBought ? 0.55 : 1;
  const celebBoost = state.partner && state.partner.isCelebrity && pt.id === "collab" ? 1.45 : 1;
  const isViral = Math.random() < (pt.id === "hottake" ? 0.34 : pt.id === "collab" ? 0.28 : 0.18);
  const isBacklash = Math.random() < pt.risk * (p.reputation < 50 ? 1.35 : 1);

  const baseReach = Math.max(
    450,
    acc.followers * (0.24 + eng * 0.055) * pt.reachMult * botPenalty * celebBoost * (0.85 + p.fame / 160)
  );
  const views = Math.round(baseReach * (isViral ? randInt(3, 7) : 1) * (0.85 + Math.random() * 0.35));
  const likes = Math.round(views * (isBacklash ? 0.032 : clamp(eng / 62, 0.05, 0.16)));
  const commentsCount = Math.round(likes * (isBacklash ? 0.35 : isViral ? 0.09 : 0.045));
  const shares = Math.round(likes * (isViral ? 0.14 : 0.035));

  // Realistic organic follower delta (diminishing conversion as account matures)
  const convRate = acc.followers >= 10000000 ? 0.03 : acc.followers >= 1000000 ? 0.065 : acc.followers >= 100000 ? 0.1 : 0.14;
  let followerDelta = isBacklash
    ? -Math.round((acc.followers * randInt(2, 5)) / 100)
    : Math.round(likes * convRate * (isViral ? 1.55 : 1) * (0.75 + p.fame / 100));
  if (acc.followers + followerDelta < 100) followerDelta = 0;
  acc.followers = Math.max(100, acc.followers + followerDelta);
  acc.posts++;
  acc.streak = (acc.streak || 0) + 1;
  acc.engagement = Number(clamp(eng + (isViral ? 0.5 : isBacklash ? -0.45 : 0.12) - (pt.id === "paid" ? 0.35 : 0), 1.2, 12.5).toFixed(1));

  let cashEarned = 0;
  if (pt.cashMult > 0) {
    cashEarned = estimateBrandPostPayUsd(state, platformId);
    p.cashUsd += cashEarned;
    p.careerEarningsUsd += cashEarned;
    s.totalBrandPostEarnedUsd = (s.totalBrandPostEarnedUsd || 0) + cashEarned;
  }

  if (isBacklash) {
    s.controversy = true;
    p.reputation = clamp(p.reputation - 6);
    p.fame = clamp(p.fame + 4);
    addLog(state, `🔥 Backlash on <strong>${pl.name}</strong>! Your ${pt.name.toLowerCase()} stirred angry comments (-6 Rep).`, "bad", "Social");
  } else {
    if (pt.id === "candid" && s.controversy) {
      s.controversy = false;
      p.reputation = clamp(p.reputation + 8);
    }
    if (pt.id === "highlight" || pt.id === "candid") p.reputation = clamp(p.reputation + 2);
    p.fame = clamp(p.fame + (isViral ? 4 : 1));
  }

  s.trending = generateTrendingTag(state);
  s.followers = getTotalSocialFollowers(state);

  const defaultCaption = {
    highlight: `Grinding in the nets. Eyes on the prize ${s.trending}`,
    paid: `Proud to partner with a brand that backs champions! #Ad`,
    flex: `Off-day energy. Grateful for every mile of the journey.`,
    hottake: `Unpopular opinion: modern cricket belongs to fearless players.`,
    candid: `Thank you for sticking with me through highs and lows ❤️`,
    collab: `Special shoot day with ${state.partner ? state.partner.name : "the squad"}! ${s.trending}`,
  }[pt.id];

  const entry = {
    id: `fp_${Date.now()}`,
    platformId,
    platformName: pl.name.split(" ")[0],
    postType: pt.name,
    caption: customCaption.trim() || defaultCaption,
    views,
    likes,
    commentsCount,
    shares,
    followerDelta,
    cashEarned,
    isViral,
    isBacklash,
    year: state.year,
    comments: generateComments(state, pt.id, isBacklash, isViral),
  };
  s.feed.unshift(entry);
  if (s.feed.length > 10) s.feed.length = 10;
  return entry;
}

// Generate realistic incoming Brand DM Sponsorship offers (scaled dynamically with followers & fame)
export function refreshBrandDms(state) {
  const s = ensureRealisticSocial(state);
  const reach = getTotalSocialFollowers(state);
  if (reach < 10000) return [];
  const brands = ["Apex Athletics", "VoltX Energy", "Chronos Watches", "NovaPay", "SkyLine Sportswear", "Pulse Audio", "Peak Hydration", "Crown Willow"];
  const basePostRate = estimateBrandPostPayUsd(state, s.accounts.gram?.active ? "gram" : "tube");
  s.brandDms = [0, 1].map((i) => {
    const brand = pickRandom(brands);
    const payUsd = Math.max(300, Math.round(basePostRate * (i === 0 ? 1.15 : 0.9) * (0.85 + Math.random() * 0.3)));
    return {
      id: `dm_${state.year}_${i}_${randInt(100, 999)}`,
      brand,
      ask: i === 0 ? "1 SnapGram Reel + Story Link" : "Matchday Post + Pin for 7 Days",
      payUsd,
      accepted: false,
    };
  });
  return s.brandDms;
}

// Random social media drama events during age-up
export function buildSocialDramaEvent(state) {
  const s = ensureRealisticSocial(state);
  const reach = getTotalSocialFollowers(state);
  if (reach < 20000) return null;

  const events = [
    {
      id: `soc_impostor_${state.year}`,
      tag: "Social Alert",
      title: "Fake Account Scamming Your Fans!",
      body: `A verified-looking impostor account on SnapGram is DMing your fans asking for crypto donations using your name.`,
      choices: [
        {
          label: "Post urgent video warning & report legally",
          sub: "+Reputation, fans love your honesty",
          apply: (st) => {
            st.player.reputation = clamp(st.player.reputation + 6);
            addLog(st, "Exposed a fake impersonator account quickly — fans thanked you for protecting them.", "good", "Social");
          },
        },
        {
          label: "Ignore it & let your agency handle later",
          sub: "Risk minor backlash",
          apply: (st) => {
            st.player.reputation = clamp(st.player.reputation - 4);
            addLog(st, "Slow response to a fan-scam impostor account drew mild criticism online.", "bad", "Social");
          },
        },
      ],
    },
    {
      id: `soc_unfollow_${state.year}`,
      tag: "Trending Drama",
      title: "Fans Notice a Teammate Unfollowed You!",
      body: `Screenshot detectives realized a star teammate unfollowed you on PulseX right after last season. #Rift is trending #1!`,
      choices: [
        {
          label: "Post a laughing selfie together at training",
          sub: "Kills rumor instantly · +Fame, +Rep, +Team harmony",
          apply: (st) => {
            st.player.fame = clamp(st.player.fame + 5);
            st.player.reputation = clamp(st.player.reputation + 4);
            st.player.form = clamp(st.player.form + 3);
            addLog(st, "Shut down the #Rift rumor with a hilarious dressing-room selfie! Internet went crazy.", "gold", "Viral");
          },
        },
        {
          label: "Cryptic quote post about 'fake loyalty'",
          sub: "Explodes views & followers, hurts team Reputation!",
          apply: (st) => {
            st.player.fame = clamp(st.player.fame + 8);
            st.player.reputation = clamp(st.player.reputation - 7);
            st.empire.social.controversy = true;
            addLog(st, "Your cryptic quote fueled a week-long social media feud!", "bad", "Drama");
          },
        },
      ],
    },
    {
      id: `soc_live_${state.year}`,
      tag: "Milestone",
      title: "Record-Breaking Live Q&A!",
      body: `Your spontaneous midnight Instagram Live hit <strong>${randInt(180, 620)}K concurrent viewers</strong>! Brands and fans flooded the chat.`,
      choices: [
        {
          label: "Answer tough fan questions honestly",
          sub: "Huge follower boost & +Reputation",
          apply: (st) => {
            const add = randInt(80000, 220000);
            if (st.empire.social.accounts.gram?.active) st.empire.social.accounts.gram.followers += add;
            st.empire.social.followers = getTotalSocialFollowers(st);
            st.player.fame = clamp(st.player.fame + 6);
            st.player.reputation = clamp(st.player.reputation + 5);
            addLog(st, `Your midnight Live broke records — gained <strong>+${add.toLocaleString()} followers</strong>!`, "gold", "Live");
          },
        },
      ],
    },
  ];
  return pickRandom(events);
}
