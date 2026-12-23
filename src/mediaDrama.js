// Media, Paparazzi, Tabloid Headlines, Crisis PR & Secret Affairs Engine
import { clamp, formatMoney, pickRandom } from "./data.js";
import { addLog } from "./state.js";
import { getCountryFlavor } from "./countryFlavor.js";
import { buildDivorceCourtEvent } from "./legalSim.js";

export function ensureMediaFields(state) {
  if (!state.media) {
    state.media = {
      heat: 10, // 0-100 tabloid attention
      prFirmHired: false,
      secretAffair: null, // { name, job, years }
      affairsCount: 0,
      exposedCount: 0,
      headlines: [], // [{ year, outlet, text, tone }]
    };
  }
  return state.media;
}

export function addTabloidHeadline(state, text, tone = "neutral") {
  const m = ensureMediaFields(state);
  const fl = getCountryFlavor(state.player.countryId);
  const outlet = pickRandom([fl.paparazzi, "Cricket Daily", "Sports Inside", "StarWatch 24x7", "Front Page Times"]);
  m.headlines.unshift({ year: state.year, outlet, text, tone });
  if (m.headlines.length > 14) m.headlines.length = 14;
}

export function tickMediaYear(state) {
  const m = ensureMediaFields(state);
  const p = state.player;
  const targetHeat = clamp(
    Math.round(p.fame * 0.72 + (state.partner?.isCelebrity ? 22 : 0) + (m.secretAffair ? 15 : 0) - (m.prFirmHired ? 18 : 0)),
    5,
    100
  );
  m.heat = Math.round(m.heat * 0.5 + targetHeat * 0.5);
  if (m.secretAffair) m.secretAffair.years++;
}

export function buildMediaDramaEvent(state) {
  const m = ensureMediaFields(state);
  const p = state.player;
  const cid = p.countryId;
  const fl = getCountryFlavor(cid);
  const leakMod = m.prFirmHired ? 0.5 : 1.0;

  // 1. If actively having a secret affair -> REAL EXPOSURE RISK!
  if (m.secretAffair && Math.random() < 0.45 * leakMod) {
    const lover = m.secretAffair;
    return {
      id: `affair_exposed_${state.year}`,
      tag: "FRONT-PAGE SCANDAL",
      title: `Paparazzi Leak Photos With ${lover.name}!`,
      body: `<strong>${fl.paparazzi}</strong> published blurry balcony photos of you and <strong>${lover.name}</strong> (${lover.job})! Your phone is exploding and <strong>${state.partner ? state.partner.name : "your family"}</strong> saw the headlines.`,
      choices: [
        {
          label: "Come clean honestly & accept the fallout",
          sub: "Ends affair · Spouse may divorce · Minor integrity recovery",
          apply: (st) => {
            st.media.secretAffair = null;
            st.media.exposedCount++;
            st.media.heat = clamp(st.media.heat + 25);
            st.player.reputation = clamp(st.player.reputation - 14);
            st.player.happiness = clamp(st.player.happiness - 22);
            if (st.partner) st.partner.bond = clamp(st.partner.bond - 48);
            addTabloidHeadline(st, `SCANDAL: ${st.player.name} caught in secret affair with ${lover.name}!`, "bad");
            addLog(st, `📸 <strong>EXPOSED!</strong> Paparazzi leaked photos of your secret affair with <strong>${lover.name}</strong> (-14 Rep, spouse furious!).`, "bad", "Scandal");
            if (st.partner && st.partner.married && st.partner.bond < 35) {
              addLog(st, `💔 ${st.partner.name} immediately contacted divorce lawyers!`, "bad", "Divorce");
            }
          },
        },
        {
          label: `Pay hush money & kill the story (${formatMoney(85000, cid)})`,
          sub: "60% buried quietly · 40% backfires twice as hard!",
          apply: (st) => {
            const fee = Math.min(85000, Math.max(0, st.player.cashUsd));
            st.player.cashUsd -= fee;
            st.media.secretAffair = null;
            if (Math.random() < (st.media.prFirmHired ? 0.78 : 0.6)) {
              addLog(st, `Crisis PR buried the leaked photos with ${lover.name}. Cost: <strong>${formatMoney(fee, cid)}</strong>.`, "neutral", "PR Spin");
            } else {
              st.media.exposedCount++;
              st.player.reputation = clamp(st.player.reputation - 24);
              if (st.partner) st.partner.bond = clamp(st.partner.bond - 60);
              if (st.career.sponsors.length) st.career.sponsors.shift();
              addTabloidHeadline(st, `EXPLOSIVE: ${st.player.name}'s hush-money cover-up leaked!`, "bad");
              addLog(st, `💥 Hush-money story leaked! Lost a sponsor &amp; -24 Reputation.`, "bad", "Scandal");
            }
          },
        },
      ],
    };
  }

  const pool = [];

  // 2. Paparazzi Ambush
  pool.push({
    id: `pap_ambush_${state.year}`,
    tag: "Paparazzi",
    title: `Surrounded by Cameras Outside ${fl.partySpot}`,
    body: `A dozen flashing cameras block your car after dinner, shouting personal questions about your form, salary, and love life.`,
    choices: [
      {
        label: "Smile warmly, pose briefly & drive off",
        sub: "+3 Fame, +3 Reputation, calm headlines",
        apply: (st) => {
          st.player.fame = clamp(st.player.fame + 3);
          st.player.reputation = clamp(st.player.reputation + 3);
          addTabloidHeadline(st, `${st.player.name} stays classy amidst late-night camera swarm.`, "good");
          addLog(st, "Handled the paparazzi pack with cool grace outside dinner.", "good", "Media");
        },
      },
      {
        label: "Lose your temper & shove a camera",
        sub: "Explosive viral clip · -10 Rep & potential fine!",
        apply: (st) => {
          st.player.fame = clamp(st.player.fame + 7);
          st.player.reputation = clamp(st.player.reputation - 10);
          st.media.heat = clamp(st.media.heat + 18);
          addTabloidHeadline(st, `CAUGHT ON TAPE: ${st.player.name} clashes angrily with photographers!`, "bad");
          addLog(st, "Snapped at a paparazzi camera — video went viral nationwide (-10 Rep).", "bad", "Headline");
        },
      },
    ],
  });

  // 3. Press Conference Trap
  pool.push({
    id: `presser_trap_${state.year}`,
    tag: "Press Room",
    title: "Sharp Reporter Sets a Trap Question",
    body: `Midway through the pre-match presser, a veteran journalist asks: <em>"Are your endorsements and celebrity life distracting you from winning?"</em>`,
    choices: [
      {
        label: "Answer coolly with stats & smile",
        sub: "+5 Reputation, +2 Temperament",
        apply: (st) => {
          st.player.reputation = clamp(st.player.reputation + 5);
          st.player.skills.temperament = clamp(st.player.skills.temperament + 2, 10, 99);
          addTabloidHeadline(st, `${st.player.name} silences critics in sharp press conference.`, "good");
          addLog(st, "Shut down the reporter's trap question with icy composure.", "good", "Press");
        },
      },
      {
        label: "Clap back sarcastically on live mic!",
        sub: "+7 Fame, spicy quote debate",
        apply: (st) => {
          st.player.fame = clamp(st.player.fame + 7);
          st.player.reputation = clamp(st.player.reputation - 3);
          addTabloidHeadline(st, `SPICY: ${st.player.name} fires back at media live on air!`, "neutral");
          addLog(st, "Your fiery press-conference clapback dominated sports TV all night.", "gold", "Quote");
        },
      },
    ],
  });

  // 4. Secret Affair Temptation (optional, only if partnered & age >= 20 & no active affair)
  if (state.partner && !m.secretAffair && p.age >= 20 && p.fame >= 18) {
    const loverName = `${pickRandom(fl.romanticNames)} ${pickRandom(["Sen", "Roy", "Cole", "Vance", "Malik", "Hayes", "Perera"])}`;
    const loverJob = pickRandom(["Luxury Model", `${fl.filmIndustry} Co-Star`, "VIP Event Host", "Pop Vocalist"]);
    pool.push({
      id: `affair_offer_${state.year}`,
      tag: "Temptation · Secret",
      title: `Late-Night Spark With ${loverName}`,
      body: `After an away-tour gala, <strong>${loverName}</strong> (${loverJob}) whispers their hotel room number while your partner <strong>${state.partner.name}</strong> is back home.`,
      choices: [
        {
          label: `Stay loyal to ${state.partner.name} & go to sleep`,
          sub: "+10 Bond, +6 Reputation, +5 Discipline",
          apply: (st) => {
            if (st.partner) st.partner.bond = clamp(st.partner.bond + 10);
            st.player.reputation = clamp(st.player.reputation + 6);
            st.player.discipline = clamp(st.player.discipline + 5);
            addLog(st, `You turned down late-night temptation & stayed fiercely loyal to <strong>${st.partner.name}</strong>.`, "good", "Loyalty");
          },
        },
        {
          label: "Begin a risky secret affair...",
          sub: "+Happiness thrill · High risk of paparazzi exposure & divorce!",
          apply: (st) => {
            st.media.secretAffair = { name: loverName, job: loverJob, years: 0 };
            st.media.affairsCount++;
            st.media.heat = clamp(st.media.heat + 15);
            st.player.happiness = clamp(st.player.happiness + 12);
            st.player.reputation = clamp(st.player.reputation - 5);
            addLog(st, `Started a risky secret affair with <strong>${loverName}</strong> (${loverJob}). Watch out for paparazzi!`, "bad", "Secret");
          },
        },
      ],
    });
  }

  // 5. Tell-All Documentary Offer
  if (p.fame >= 35) {
    pool.push({
      id: `doc_offer_${state.year}`,
      tag: "Media Deal",
      title: "Streaming Giant Offers Tell-All Docuseries",
      body: `A global platform offers <strong>${formatMoney(250000, cid)}</strong> to film inside your home, dressing room & private life for 6 months.`,
      choices: [
        {
          label: `Sign the ${formatMoney(250000, cid)} deal`,
          sub: "+$250K cash, +10 Fame, +20 Tabloid Heat",
          apply: (st) => {
            st.player.cashUsd += 250000;
            st.player.careerEarningsUsd += 250000;
            st.player.fame = clamp(st.player.fame + 10);
            st.media.heat = clamp(st.media.heat + 20);
            addTabloidHeadline(st, `BLOCKBUSTER: ${st.player.name} signs intimate behind-the-scenes docuseries!`, "gold");
            addLog(st, `Signed a tell-all streaming docuseries for <strong>${formatMoney(250000, cid)}</strong>!`, "gold", "Media");
          },
        },
        {
          label: "Guard your privacy & decline",
          sub: "+Reputation & lower tabloid heat",
          apply: (st) => {
            st.player.reputation = clamp(st.player.reputation + 4);
            st.media.heat = clamp(st.media.heat - 10);
            addLog(st, "Turned down the tell-all cameras to keep family life private.", "neutral", "Privacy");
          },
        },
      ],
    });
  }

  return pickRandom(pool);
}
