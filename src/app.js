// Main UI controller for Crease & Crown — Pro Cricketer Life Simulator
import {
  ASSETS_CATALOG,
  BRAND_DEALS,
  COUNTRIES,
  INJURIES,
  POST_CAREER_PATHS,
  ROLES,
  STAGE_LABELS,
  clamp,
  formatMoney,
  generateRandomName,
  getCountry,
  getRole,
  pickRandom,
  randInt,
} from "./data.js";
import {
  addLog,
  clearSavedGame,
  computeEstateSettlement,
  continueAsChild,
  createNewGame,
  ensureEstateFields,
  exportSaveJson,
  getAnnualIncomeBreakdown,
  getBattingAverage,
  getBowlingAverage,
  getCurrentTeamLabel,
  getEconomy,
  getLegacyScore,
  getNetWorthUsd,
  getStrikeRate,
  getTotalLiabilitiesUsd,
  loadSavedGame,
  saveGame,
  syncOvr,
} from "./state.js";
import {
  createAuctionOffer,
  createKeyOverMoment,
  playKeyOverBall,
  simulateFullSeason,
} from "./matchEngine.js";
import { buildLifeEvent, buildRandomInjuryEvent } from "./events.js";
import { LUXURY_EMPIRE_EXTRAS, tickEmpireYear } from "./empire.js";
import { renderEmpirePanel } from "./empireUI.js";
import {
  CRICKET_BUSINESSES,
  EARN_GIGS,
  EXTRA_LUXURY_ASSETS,
  LIFESTYLE_SPENDING,
  NORMAL_PARTNER_JOBS,
  OTHER_CELEB_ARCHETYPES,
  REAL_CARS,
  REAL_HOMES,
  REAL_JETS,
  REAL_YACHTS,
  ensureEconomy,
  getInflationAdjustedCost,
  getMarketCycle,
  tickEconomyYear,
} from "./economy.js";
import { getCountryFlavor, localizeBusiness, localizeGig, localizeSpend } from "./countryFlavor.js";
import { CRICKETER_ACTIVITIES } from "./activities.js";
import { renderModMenu } from "./modMenu.js";
import {
  buildBusinessEvent,
  buildWealthRiskEvent,
  categorizeOwnedAssets,
  ensureBusinessFields,
  recalcBusinessProfit,
  tickBusinessesYear,
} from "./businessSim.js";
import { buildDivorceCourtEvent, buildLegalEvent, ensureLegalFields } from "./legalSim.js";
import { buildSocialDramaEvent, refreshBrandDms } from "./socialSim.js";
import { buildRealismEvent, ensureRealismFields, tickRealismYear } from "./realismSim.js";
import { buildMediaDramaEvent, tickMediaYear } from "./mediaDrama.js";
import { deleteSlot, listSaveSlots, loadFromSlot, saveAsNewSlot, saveToSlot } from "./saves.js";
import { isSoundEnabled, playBatHit, playFanfare, playGavelSound, playWicketSound, setSoundEnabled } from "./audioFx.js";
import {
  ACHIEVEMENTS,
  EXTRA_LEAGUES,
  WORLD_RECORDS,
  buildDeepCricketEvent,
  buildRetentionEvent,
  ensureDeepFields,
  evaluateRecordsAndAchievements,
} from "./cricketDepth.js";
import {
  RELOCATE_HUBS,
  STOCK_TICKERS,
  VIP_AUCTIONS,
  ensureStockPrices,
  getPortfolioStockValueUsd,
  runCoachingSeasonAction,
  runForGovernanceOffice,
  tickStockMarketYear,
  trainChildSkill,
} from "./marketsAndSociety.js";
import {
  BAT_SPONSORS,
  COMMENTARY_NETWORKS,
  SUPERSTITIONS,
  WILLOW_GRADES,
  buildClutchMatchScenario,
  ensureMatchEngineFields,
  evolveDualRole,
  fixTechnicalSlump,
  pickSeasonTour,
  playClutchDelivery,
  runOlympicCampaign,
} from "./matchEngine.js";
import {
  AGENT_TIERS,
  PRESS_QUESTIONS,
  answerPressConference,
  buildBookieApproachEvent,
  buildTabloidLawsuitEvent,
  ensureDramaFields,
  hireAgentTier,
  passSportsBill,
  publishAutobiography,
  runPoliticalCampaign,
  sellBiopicRights,
} from "./dramaAndLaw.js";
import {
  LUXURY_HOBBIES,
  SISTER_FRANCHISES,
  VC_STARTUPS,
  buildOrUpgradeAcademy,
  buyLuxuryHobby,
  buySisterFranchise,
  ensureEmpireWorldFields,
  investVcStartup,
  sponsorStadiumStand,
  tickWorldAndEmpireYear,
} from "./empireAndWorld.js";
import {
  ALT_CAREER_TRACKS,
  DEGREES_CATALOG,
  MOVIE_SCRIPTS,
  TEEN_PART_TIME_JOBS,
  auditionForFilm,
  canEnterCareerTrack,
  enrollDegree,
  ensureAltCareerFields,
  greenlightProducedMovie,
  releaseMusicAlbum,
  retireWithPension,
  seekPromotion,
  switchCareerTrack,
  takeTeenJob,
  tickAlternateCareerYear,
  workOvertimeAction,
} from "./alternateCareers.js";
import {
  DATING_PROFILES,
  HIRED_CRIMINALS,
  INDIAN_CRIMES,
  RENTAL_PROPERTIES,
  STARTUP_IDEAS,
  attemptPrisonBreak,
  buyRentalProperty,
  commitCrimeAction,
  doWellnessTreatment,
  ensureIndianPackFields,
  hireBailLawyer,
  hireCriminalAction,
  hostIndianWedding,
  launchOrGrowStartup,
  matchDatingProfile,
  renovateAndFlipRental,
  tickIndianPackYear,
} from "./indianLifePack.js";
import {
  ROYAL_TREASURES,
  abdicateThroneToChild,
  buyRoyalTreasure,
  convertPalaceHotel,
  ensureRoyaltyFields,
  hostRoyalAnnadanam,
  hostRoyalDurbar,
  launchRoyalPoloCup,
  marryIntoRoyalty,
  openRoyalMuseum,
  runRoyalPolitics,
  signRoyalDocuseries,
  tickRoyaltyYear,
} from "./indianRoyalty.js";
import {
  LEGAL_CASES,
  RETAINED_LAWYERS,
  SURGERIES_LIST,
  argueCourtCase,
  ensureDeepCareerFields,
  openPrivateClinic,
  performSurgeryAction,
  retainPersonalLawyer,
  runCeoBoardroomAction,
  runTrackSignatureAction,
} from "./careerDeepDive.js";
import {
  SECURITY_VEHICLES,
  STAFF_CATALOG,
  buySecurityVehicle,
  ensureLifeExpFields,
  getSecurityRating,
  hireOrFireStaff,
  tickLifeExperienceYear,
  toggleHealthInsurance,
  treatMedicalCondition,
} from "./lifeExperience.js";

let state = null;
let activePanel = null;
let moneySubTab = "cashflow";
let modalQueue = [];
let modalOpen = false;
let rewindHistory = [];

// Form state on start screen
let selectedCountry = "IND";
let selectedRole = "top_bat";

const $ = (id) => document.getElementById(id);

function toast(msg, tone = "neutral") {
  const stack = $("toastStack");
  const el = document.createElement("div");
  el.className = `toast ${tone}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 2700);
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => (w[0] || "").toUpperCase())
    .join("") || "CC";
}

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==================== START SCREEN SETUP ====================
function initStartScreen() {
  const cg = $("countryGrid");
  cg.innerHTML = "";
  COUNTRIES.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `country-tile${c.id === selectedCountry ? " selected" : ""}`;
    btn.innerHTML = `<span class="country-code">${c.code} · ${c.board}</span><span class="country-name">${c.name}</span><span class="country-league">${c.franchiseLeague}</span>`;
    btn.addEventListener("click", () => {
      selectedCountry = c.id;
      cg.querySelectorAll(".country-tile").forEach((el) => el.classList.remove("selected"));
      btn.classList.add("selected");
      populateCountryFields(c.id);
    });
    cg.appendChild(btn);
  });

  const rg = $("roleGrid");
  rg.innerHTML = "";
  ROLES.forEach((r) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `role-tile${r.id === selectedRole ? " selected" : ""}`;
    btn.innerHTML = `<strong>${r.name}</strong><span>${r.desc}</span>`;
    btn.addEventListener("click", () => {
      selectedRole = r.id;
      rg.querySelectorAll(".role-tile").forEach((el) => el.classList.remove("selected"));
      btn.classList.add("selected");
    });
    rg.appendChild(btn);
  });

  populateCountryFields(selectedCountry);

  $("randNameBtn").addEventListener("click", () => {
    $("playerName").value = generateRandomName(selectedCountry);
  });

  const saved = loadSavedGame();
  const slots = listSaveSlots();
  if (saved) {
    $("resumeBanner").classList.remove("hidden");
    $("resumeSummary").textContent = `${saved.player.name} · Gen ${saved.generation || 1} · Age ${saved.player.age} (${getCountry(saved.player.countryId).code})`;
    $("resumeBtn").onclick = () => {
      state = ensureEstateFields(saved);
      syncOvr(state);
      enterGameScreen();
    };
  }
  // Render saved career slots right below the resume banner on Start Screen
  const oldSlots = document.getElementById("startSlotsBox");
  if (oldSlots) oldSlots.remove();
  if (slots.length > 0) {
    const box = document.createElement("div");
    box.id = "startSlotsBox";
    box.className = "card";
    box.style.cssText = "display:flex;flex-direction:column;gap:8px;padding:12px 14px";
    box.innerHTML = `<div class="card-section-title"><h2>Saved Lives &amp; Dynasties (${slots.length})</h2></div>
      <div class="action-list">${slots.map((sl) => `
        <div class="action-row" style="cursor:default;flex-wrap:wrap">
          <div class="action-row-main" style="flex:1;min-width:150px">
            <strong>${esc(sl.label)}</strong>
            <span>Age ${sl.age} · ${getCountry(sl.countryId).code} · ${STAGE_LABELS[sl.stage] || "Career"} · Net ${formatMoney(sl.netWorthUsd || 0, sl.countryId)}</span>
          </div>
          <div style="display:flex;gap:5px">
            <button class="btn btn-sm btn-emerald" data-start-load="${sl.slotId}" type="button">Load</button>
            <button class="btn btn-sm btn-danger" data-start-del="${sl.slotId}" type="button">Del</button>
          </div>
        </div>`).join("")}
      </div>`;
    $("resumeBanner").insertAdjacentElement("afterend", box);
    box.querySelectorAll("[data-start-load]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const loaded = loadFromSlot(btn.dataset.startLoad);
        if (!loaded) return toast("Could not load save slot.", "bad");
        state = ensureEstateFields(loaded);
        syncOvr(state);
        saveGame(state);
        enterGameScreen();
        toast(`Loaded ${state.player.name} (Gen ${state.generation})!`, "good");
      });
    });
    box.querySelectorAll("[data-start-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        deleteSlot(btn.dataset.startDel);
        initStartScreen();
      });
    });
  }

  $("createForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("playerName").value.trim() || generateRandomName(selectedCountry);
    state = createNewGame({
      name,
      countryId: selectedCountry,
      city: $("citySelect").value,
      role: selectedRole,
      batHand: $("batHand").value,
      bowlStyle: $("bowlStyle").value,
      background: $("bgSelect").value,
      startAge: $("startAge").value,
      eraId: $("eraSelect")?.value || "era2026",
      customRival: $("customRival")?.value || "",
      careerTrack: $("careerTrackSelect")?.value || "cricket",
    });
    saveGame(state);
    enterGameScreen();
  });

  $("importStartBtn").addEventListener("click", () => $("importFileInput").click());
}

function populateCountryFields(countryId) {
  const c = getCountry(countryId);
  const citySel = $("citySelect");
  citySel.innerHTML = c.cities.map((city) => `<option value="${esc(city)}">${esc(city)}</option>`).join("");
  $("playerName").value = generateRandomName(countryId);
}

function enterGameScreen() {
  $("startScreen").classList.remove("active");
  $("gameScreen").classList.add("active");
  renderAll();
  scrollTimelineToBottom();
}

// ==================== RENDERING ====================
function renderAll() {
  if (!state) return;
  const p = state.player;
  const c = getCountry(p.countryId);
  const r = getRole(p.role);

  $("avatarBadge").textContent = getInitials(p.name);
  const ryHud = ensureRoyaltyFields(state);
  $("hudName").textContent = ryHud.isRoyal && ryHud.title ? `${ryHud.title} ${p.name}` : p.name;
  $("hudFlag").textContent = c.code;
  const acHud = ensureAltCareerFields(state);
  $("hudSubtitle").textContent = acHud.track !== "cricket"
    ? `Age ${p.age} · ${ALT_CAREER_TRACKS[acHud.track]?.icon || "💼"} ${acHud.jobTitle || ALT_CAREER_TRACKS[acHud.track]?.name} · ${p.city}`
    : `Age ${p.age} · ${r.name} · ${p.city}`;
  $("hudYear").textContent = state.year;
  $("hudCash").textContent = formatMoney(p.cashUsd, p.countryId);

  $("hudStage").textContent = `${state.generation > 1 ? `Gen ${state.generation} · ` : ""}${STAGE_LABELS[p.stage] || "Career"}`;
  $("hudTeam").textContent = getCurrentTeamLabel(state);
  $("hudInjury").classList.toggle("hidden", !p.injury);
  if (p.injury) $("hudInjury").textContent = p.injury.name;
  $("hudCaptain").classList.toggle(
    "hidden",
    !(state.career.captain.international || state.career.captain.franchise)
  );
  $("hudCaptain").textContent = state.career.captain.international ? "INTL Captain" : "Captain";

  $("hudOvr").textContent = p.ovr;
  $("hudFame").textContent = p.fame;
  $("hudHealth").textContent = p.health;
  $("hudForm").textContent = p.form;

  setBar("Health", p.health);
  setBar("Happy", p.happiness);
  setBar("Form", p.form);
  setBar("Mind", p.discipline);

  $("ageUpBtn").disabled = !state.alive;
  $("ageBtnLabel").textContent = state.alive ? "Age" : "End";
  const rwb = $("rewindAgeBtn");
  if (rwb) {
    rwb.disabled = p.age <= 5;
    rwb.onclick = () => openRewindModal();
  }
  const fab = $("fastAgeBtn");
  if (fab) {
    fab.classList.toggle("hidden", !state.alive || (p.age >= 12 && p.age < 60));
    fab.onclick = () => {
      for (let i = 0; i < 5 && state.alive && !modalOpen; i++) ageUp();
    };
  }

  renderSeasonBanner();
  renderFanTicker();
  renderTimeline();

  if (activePanel) {
    renderSheetPanel(activePanel);
  }
}

function setBar(key, val) {
  const v = Math.round(clamp(val));
  const pct = $(`val${key}`);
  const bar = $(`bar${key}`);
  const warn = $(`warn${key}`);
  if (pct) {
    pct.textContent = `${v}%`;
    pct.classList.toggle("pct-outside", v < 18);
    pct.style.left = v < 18 ? `calc(${Math.max(v, 3)}% + 8px)` : "0";
    pct.style.width = v < 18 ? "auto" : `${v}%`;
  }
  if (bar) {
    bar.style.width = `${v}%`;
    bar.className = `bar-fill ${v < 30 ? "fill-bl-red" : "fill-bl-green"}`;
  }
  if (warn) warn.classList.toggle("hidden", v >= 30);
}

function renderFanTicker() {
  const bar = $("fanTickerBar");
  if (!bar) return;
  const v = ensureEmpireWorldFields(state);
  const le = ensureLifeExpFields(state);
  const line = le.latestNews || (v.fanTicker && v.fanTicker[0]) || "@CricketPulse: Matchday buzz building!";
  bar.innerHTML = `<span class="ticker-badge">NEWS</span><span>${esc(line)}</span>`;
}

function renderSeasonBanner() {
  const box = $("seasonHighlight");
  const s = state.flags.lastSeasonSummary;
  if (!s || !s.matches || state.retired) {
    box.classList.add("hidden");
    return;
  }
  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="season-banner-head">
      <strong>Last Season Recap (${s.year})</strong>
      <span class="chip chip-subtle">${s.matches} Matches</span>
    </div>
    <div class="season-banner-grid">
      <div class="sb-stat"><span>Runs</span><strong>${s.runs}</strong></div>
      <div class="sb-stat"><span>Wickets</span><strong>${s.wickets}</strong></div>
      <div class="sb-stat"><span>100s / 50s</span><strong>${s.hundreds} / ${s.fifties}</strong></div>
      <div class="sb-stat"><span>MoM / 5W</span><strong>${s.motm} / ${s.fiveFors}</strong></div>
    </div>
  `;
}

function renderTimeline() {
  const log = $("timelineLog");
  const slice = state.timeline.slice(-24);
  log.innerHTML = slice
    .map((block, idx) => {
      const isLatest = idx === slice.length - 1;
      const entries = block.entries
        .map(
          (e) =>
            `<div class="log-entry ${e.tone || "neutral"}">${
              e.tag ? `<span class="log-tag">${esc(e.tag)}</span>` : ""
            }${e.text}</div>`
        )
        .join("");
      return `
        <article class="year-block${isLatest ? " latest" : ""}">
          <div class="year-heading">
            <span>Age: ${block.age} years</span>
            <span class="yr-sub">${block.year} · ${esc(block.stage || "")}</span>
          </div>
          ${entries}
        </article>
      `;
    })
    .join("");
}

function scrollTimelineToBottom() {
  const pane = $("timelinePane");
  setTimeout(() => {
    pane.scrollTop = pane.scrollHeight;
  }, 40);
}

function rewindYears(yrs) {
  if (!state || yrs < 1 || yrs > 3) return;
  if (rewindHistory.length >= yrs) {
    const idx = rewindHistory.length - yrs;
    const snap = rewindHistory[idx];
    rewindHistory = rewindHistory.slice(0, idx);
    state = JSON.parse(snap);
    toast(`⏪ Rewound ${yrs} year(s) back to Age ${state.player.age} (${state.year})!`, "gold");
  } else {
    const drop = Math.min(yrs, Math.max(0, state.player.age - 5));
    if (drop <= 0) return toast("Already at minimum age 5.", "bad");
    state.player.age -= drop;
    state.year -= drop;
    state.alive = true;
    addLog(state, `⏪ Turned back the clock by <strong>${drop} year(s)</strong> to Age ${state.player.age} (${state.year}).`, "gold", "Rewind");
    toast(`⏪ Decreased age by ${drop} year(s)!`, "gold");
  }
  saveGame(state);
  renderAll();
}

function openRewindModal() {
  if (!state || modalOpen) return;
  const p = state.player;
  queueModal({
    type: "event",
    data: {
      tag: "Time Rewind",
      title: "Decrease Age / Go Back",
      body: `Current Age: <strong>${p.age}</strong> (${state.year}). Choose how many years to go back${rewindHistory.length ? ` (${rewindHistory.length} full year snapshot(s) saved)` : ""}:`,
      choices: [
        { label: "⏪ Go Back 1 Year", sub: `Return to Age ${Math.max(5, p.age - 1)}`, apply: () => rewindYears(1) },
        { label: "⏪ Go Back 2 Years", sub: `Return to Age ${Math.max(5, p.age - 2)}`, apply: () => rewindYears(2) },
        { label: "⏪ Go Back 3 Years", sub: `Return to Age ${Math.max(5, p.age - 3)}`, apply: () => rewindYears(3) },
      ],
    },
  });
  drainModalQueue();
}

// ==================== AGE UP & PROGRESSION ENGINE ====================
function ageUp() {
  if (!state || !state.alive || modalOpen) return;
  rewindHistory.push(JSON.stringify(state));
  if (rewindHistory.length > 3) rewindHistory.shift();
  const p = state.player;
  const cr = state.career;
  const c = getCountry(p.countryId);

  p.age++;
  state.year++;
  state.flags.usedActionsThisYear = {};

  // Aging relationships
  state.relationships.forEach((r) => {
    if (!r.alive) return;
    r.age++;
    if (r.age >= 72 && Math.random() < (r.age - 68) * 0.03) {
      r.alive = false;
      p.happiness = clamp(p.happiness - 18);
      addLog(state, `💔 Your ${r.role.toLowerCase()} <strong>${r.name}</strong> passed away at age ${r.age}.`, "bad", "Loss");
    }
  });
  if (state.partner) {
    state.partner.yearsTogether++;
    if (state.partner.married && state.kids.length < 4 && p.age <= 40 && Math.random() < 0.24) {
      const kName = pickRandom(c.firstNames);
      state.kids.push({
        uid: `kid_${state.generation}_${state.kids.length}_${Date.now()}`,
        name: kName,
        age: 0,
        playsCricket: Math.random() < 0.72,
        role: pickRandom(ROLES).id,
        bond: 92,
      });
      p.happiness = clamp(p.happiness + 20);
      addLog(state, `👶 Welcome to the world! You and <strong>${state.partner.name}</strong> had a baby named <strong>${kName}</strong>!`, "gold", "Family");
    }
  }
  state.kids.forEach((k) => { k.age++; });

  // Suspension tick
  if (p.suspensionYears > 0) {
    p.suspensionYears--;
    addLog(state, `Serving anti-corruption suspension. ${p.suspensionYears ? `${p.suspensionYears} year(s) remaining.` : "You are finally cleared to return to cricket."}`, "bad", "Ban");
  }

  // Natural skill development / aging curve
  const r = getRole(p.role);
  if (!state.retired) {
    if (p.age <= 22) {
      const growth = randInt(2, 4) + (p.discipline >= 70 ? 1 : 0);
      p.skills.batting = clamp(p.skills.batting + Math.round(growth * (0.45 + r.batBias * 0.65)), 10, p.potential);
      p.skills.bowling = clamp(p.skills.bowling + Math.round(growth * (0.45 + r.bowlBias * 0.65)), 10, p.potential);
      p.skills.fielding = clamp(p.skills.fielding + randInt(1, 3), 10, 99);
      p.skills.fitness = clamp(p.skills.fitness + randInt(2, 4), 10, 99);
      p.skills.temperament = clamp(p.skills.temperament + randInt(1, 3), 10, 99);
    } else if (p.age <= 30) {
      if (p.skills.batting < p.potential) p.skills.batting = clamp(p.skills.batting + (Math.random() < 0.55 ? 1 : 0), 10, p.potential);
      if (p.skills.bowling < p.potential) p.skills.bowling = clamp(p.skills.bowling + (Math.random() < 0.55 ? 1 : 0), 10, p.potential);
      p.skills.temperament = clamp(p.skills.temperament + (Math.random() < 0.5 ? 1 : 0), 10, 99);
    } else if (p.age >= 33) {
      const decline = p.age >= 37 ? 3 : p.age >= 35 ? 2 : 1;
      const gymBonus = state.assets.some((a) => a.fitnessBonus) ? 1 : 0;
      p.skills.fitness = clamp(p.skills.fitness - Math.max(0, decline - gymBonus), 20, 99);
      p.skills.fielding = clamp(p.skills.fielding - 1, 25, 99);
      if (p.age >= 35) {
        p.skills.batting = clamp(p.skills.batting - (Math.random() < 0.6 ? 1 : 0), 30, 99);
        p.skills.bowling = clamp(p.skills.bowling - (Math.random() < 0.7 ? 1 : 0), 25, 99);
      }
      p.health = clamp(p.health - randInt(1, 3), 10, 100);
    }
  } else {
    p.health = clamp(p.health - (p.age >= 55 ? randInt(2, 5) : randInt(0, 2)), 5, 100);
  }

  // Health recovery if not injured
  if (p.injury) {
    p.injury.yearsLeft--;
    if (p.injury.yearsLeft <= 0) {
      addLog(state, `Fully recovered from your <strong>${p.injury.name}</strong>! Medical clearance granted.`, "good", "Cleared");
      p.injury = null;
      p.health = clamp(p.health + 10);
    }
  } else {
    const gymRecovery = state.assets.some((a) => a.fitnessBonus) ? 4 : 0;
    p.health = clamp(p.health + 2 + gymRecovery);
  }

  // Sponsors countdown & expiry
  cr.sponsors = cr.sponsors.filter((sp) => {
    sp.yearsLeft--;
    if (sp.yearsLeft <= 0) {
      addLog(state, `Your endorsement deal with <strong>${sp.name}</strong> expired.`, "neutral", "Sponsor");
      return false;
    }
    return true;
  });

  // Real-life Economy Cycle tick + Market-adjusted asset appreciation/depreciation + Business staff tick + Stock Market
  tickEconomyYear(state);
  const market = getMarketCycle(state);
  state.assets.forEach((a) => {
    if (a.appreciate) {
      const rate = a.type === "Car" || a.type === "Ultra Luxury" ? a.appreciate : a.appreciate + market.assetDelta;
      a.valueUsd = Math.max(2000, Math.round(a.valueUsd * (1 + rate)));
    }
  });
  tickBusinessesYear(state, market.bizMult);
  const divPaid = tickStockMarketYear(state, market.id);
  if (divPaid >= 15000) addLog(state, `📈 Stock dividends deposited: <strong>+${formatMoney(divPaid, p.countryId)}</strong>.`, "good", "Dividends");

  // v1.2.0: Tour conditions, Olympics, World/Empire tick, Slumps & High-Stakes Events
  const v12 = ensureMatchEngineFields(state);
  ensureDramaFields(state);
  ensureEmpireWorldFields(state);
  if (!state.retired && p.age >= 18) pickSeasonTour(state);
  const olyMsg = runOlympicCampaign(state);
  if (olyMsg) addLog(state, olyMsg, "gold", "Olympics");
  const worldLogs = tickWorldAndEmpireYear(state);
  worldLogs.forEach((wl) => addLog(state, wl, wl.includes("🚨") || wl.includes("📉") ? "bad" : "gold", "World"));
  const altLogs = tickAlternateCareerYear(state);
  altLogs.forEach((al) => addLog(state, al, "gold", "Career"));
  const indLogs = tickIndianPackYear(state);
  indLogs.forEach((il) => addLog(state, il, il.includes("⛓️") ? "bad" : "good", "Life"));
  const royLogs = tickRoyaltyYear(state);
  royLogs.forEach((rl) => addLog(state, rl, rl.includes("⚖️") ? "bad" : "gold", "Royalty"));
  const leLogs = tickLifeExperienceYear(state);
  leLogs.forEach((ll) => addLog(state, ll, ll.includes("🚨") || ll.includes("🩺") ? "bad" : "good", "Life"));

  // BitLife-style Age 18 Graduation: Choose Your Real-Life Career Path!
  if (p.age === 18 && !ensureAltCareerFields(state).careerChosenAt18) {
    state.altCareer.careerChosenAt18 = true;
    queueModal({
      type: "event",
      data: {
        tag: "Age 18 Graduation",
        title: "High School Graduated — Choose Your Life Path!",
        body: "You're officially 18! Do you want to chase a Pro Cricket career, audition in Cinema, climb the Corporate/Startup ladder, or study for Doctor/Lawyer/Pilot?",
        choices: [
          { label: "🏏 Pro Cricketer", sub: "Domestic & IPL / International path", apply: (st) => { switchCareerTrack(st, "cricket", true); } },
          { label: "🎬 Movie Actor", sub: "Start auditioning for films", apply: (st) => { switchCareerTrack(st, "actor", true); } },
          { label: "💼 Corporate CEO / Business", sub: "Start as Junior Analyst ($58K/yr)", apply: (st) => { switchCareerTrack(st, "ceo", true); } },
          { label: "🎓 Enroll in Med / Law / Pilot / PhD", sub: "Open Career tab to take degree & unlock elite jobs", apply: (st) => { addLog(st, "🎓 Graduated high school! Visit Career tab to pick your university degree.", "good", "Education"); } },
        ],
      },
    });
  }
  if (!state.retired && p.age >= 19 && p.form < 38 && !v12.technicalSlump && Math.random() < 0.25) {
    v12.technicalSlump = pickRandom(["Outside-Off Nicking", "Front-Foot Collapse", "Bowling Wrist Drop"]);
    addLog(state, `⚠️ Technical flaw detected: <strong>${v12.technicalSlump}</strong>. Fix it in the Career tab!`, "bad", "Technique");
  }
  if (!state.retired && state.career.internationalCap && Math.random() < 0.04) {
    queueModal({ type: "event", data: buildBookieApproachEvent(state) });
  } else if (p.fame >= 30 && Math.random() < 0.05) {
    queueModal({ type: "event", data: buildTabloidLawsuitEvent(state) });
  }

  // Billionaire milestone!
  if (getNetWorthUsd(state) >= 1000000000 && !state.career.milestones.billionaire) {
    state.career.milestones.billionaire = true;
    p.fame = clamp(p.fame + 15);
    addLog(state, `👑 <strong>BILLIONAIRE DYNASTY!</strong> Your family net worth crossed <strong>${formatMoney(1000000000, p.countryId)}</strong>!`, "gold", "Billionaire");
  }

  // Finances + Liability EMI payments
  ensureEstateFields(state);
  const inc = getAnnualIncomeBreakdown(state);
  if (p.age >= 18 || inc.gross > 0) {
    p.cashUsd += inc.net;
    if (inc.gross > 0) p.careerEarningsUsd += inc.gross;
    if (inc.gross >= 25000) {
      addLog(
        state,
        `Finances: Earned <strong>${formatMoney(inc.gross, p.countryId)}</strong> (net ${inc.net >= 0 ? "+" : ""}${formatMoney(inc.net, p.countryId)} after upkeep, EMIs &amp; living).`,
        inc.net >= 0 ? "good" : "bad",
        "Finance"
      );
    }
    // Apply annual interest & principal reduction to each liability
    const paidOff = [];
    state.liabilities.forEach((l) => {
      const interest = Math.round(l.balanceUsd * (l.rate || 0.06));
      const paid = Math.min(l.balanceUsd + interest, l.annualPaymentUsd || Math.round((l.balanceUsd + interest) * 0.14));
      l.balanceUsd = Math.max(0, l.balanceUsd + interest - paid);
      if (l.balanceUsd <= 0) paidOff.push(l.name);
    });
    if (paidOff.length) {
      state.liabilities = state.liabilities.filter((l) => l.balanceUsd > 0);
      addLog(state, `Debt cleared! You fully paid off: <strong>${paidOff.join(", ")}</strong>.`, "good", "Debt Free");
    }
  }

  // Career stage transitions
  syncOvr(state);
  handleStageTransitions(state);

  // Simulate full cricket season + Living Empire / Streaming / Rivals / Social / Hyper-Realism tick
  const seasonSum = simulateFullSeason(state);
  tickRealismYear(state, seasonSum);
  tickEmpireYear(state);
  tickMediaYear(state);
  syncOvr(state);
  const newUnlocks = evaluateRecordsAndAchievements(state);
  if (newUnlocks.length) {
    playFanfare();
    toast(`Unlocked: ${newUnlocks[0]}!`, "gold");
  }

  // Franchise Auction check
  const canAuction =
    !state.retired &&
    p.suspensionYears === 0 &&
    p.age >= 18 &&
    p.age <= 40 &&
    !cr.franchiseTeam &&
    p.ovr >= 58 &&
    state.year - cr.lastAuctionYear >= 1;
  if (canAuction && Math.random() < (p.ovr >= 70 ? 0.72 : 0.45)) {
    cr.lastAuctionYear = state.year;
    queueModal({ type: "auction", data: createAuctionOffer(state) });
  } else if (!state.retired && cr.franchiseTeam && cr.franchiseYearsLeft === 0) {
    if (p.ovr >= 74 && Math.random() < 0.55) {
      queueModal({ type: "event", data: buildRetentionEvent(state, cr.franchiseTeam, cr.franchiseSalaryUsd) });
    } else {
      addLog(state, `Your ${c.franchiseLeague} contract with <strong>${cr.franchiseTeam}</strong> concluded. Entering the next auction pool!`, "neutral", c.franchiseLeague);
      cr.franchiseTeam = null;
      cr.franchiseSalaryUsd = 0;
    }
  }

  // Random injury chance
  if (!state.retired && p.age >= 16 && !p.injury && Math.random() < (p.age >= 32 ? 0.24 : 0.14)) {
    const inj = pickRandom(INJURIES);
    queueModal({ type: "event", data: buildRandomInjuryEvent(state, inj) });
  }

  // Interactive key-over pressure moment chance!
  if (!state.retired && p.suspensionYears === 0 && p.age >= 14 && Math.random() < 0.48) {
    queueModal({ type: "match", data: createKeyOverMoment(state) });
  }

  // Branching real-life event + Business management drama + Black-swan wealth-loss risks
  if (Math.random() < 0.85) {
    const ev = buildLifeEvent(state);
    if (ev) queueModal({ type: "event", data: ev });
  }
  if (p.age >= 18 && state.assets.some((a) => a.type === "Cricket Business" || a.type === "Business") && Math.random() < 0.36) {
    const be = buildBusinessEvent(state);
    if (be) queueModal({ type: "event", data: be });
  }
  if (p.age >= 20 && p.cashUsd >= 300000 && Math.random() < 0.16) {
    const wr = buildWealthRiskEvent(state);
    if (wr) queueModal({ type: "event", data: wr });
  }
  if (p.age >= 19 && (p.fame >= 12 || p.cashUsd >= 50000) && Math.random() < 0.18) {
    const le = buildLegalEvent(state);
    if (le) queueModal({ type: "event", data: le });
  }
  if (state.partner && state.partner.married && state.partner.bond < 45 && Math.random() < 0.25) {
    const dv = buildDivorceCourtEvent(state);
    if (dv) queueModal({ type: "event", data: dv });
  }
  if (p.age >= 16) {
    refreshBrandDms(state);
    if (Math.random() < 0.18) {
      const sd = buildSocialDramaEvent(state);
      if (sd) queueModal({ type: "event", data: sd });
    }
  }
  if (!state.retired && p.age >= 17 && Math.random() < 0.2) {
    const re = buildRealismEvent(state);
    if (re) queueModal({ type: "event", data: re });
  }
  if (!state.retired && p.age >= 18 && Math.random() < 0.24) {
    const dc = buildDeepCricketEvent(state);
    if (dc) queueModal({ type: "event", data: dc });
  }
  if (p.age >= 18 && (p.fame >= 15 || (state.media && state.media.secretAffair)) && Math.random() < (state.media?.secretAffair ? 0.52 : 0.22)) {
    const md = buildMediaDramaEvent(state);
    if (md) queueModal({ type: "event", data: md });
  }

  // Mandatory retirement prompt at veteran age
  if (!state.retired && p.age >= 39 && p.ovr < 74) {
    promptRetirementOffer(false);
  } else if (!state.retired && p.age >= 43) {
    retirePlayer(true);
  }

  // Natural end of life
  if (p.age >= 82 || p.health <= 6) {
    if (Math.random() < 0.45 || p.age >= 92 || p.health <= 4) {
      state.alive = false;
      addLog(state, `You passed away peacefully at age ${p.age}. Your legacy echoes in every stadium.`, "gold", "Legacy");
      queueModal({ type: "legacy" });
    }
  }

  // Ensure every year has at least one line
  if (!state.timeline.some((b) => b.age === p.age && b.year === state.year)) {
    addLog(state, `Another year of hard work in ${p.city}. You stayed focused on your craft.`, "neutral", "Life");
  }

  saveGame(state);
  renderAll();
  scrollTimelineToBottom();
  drainModalQueue();
}

function handleStageTransitions(st) {
  const p = st.player;
  const cr = st.career;
  const c = getCountry(p.countryId);

  if (st.retired || p.suspensionYears > 0) return;

  // Childhood education & cricket pathway
  if (p.age === 10 && p.stage === "gully") {
    p.stage = "school";
    cr.currentTeam = `${p.city} Public School XI`;
    addLog(st, `Selected for your <strong>School Cricket Team</strong>! Your first proper whites and leather ball.`, "good", "Promotion");
  }
  if (p.age === 14 && (p.stage === "gully" || p.stage === "school")) {
    p.stage = "academy";
    p.education = "Secondary School";
    cr.currentTeam = `${p.city} District Academy`;
    p.fame = clamp(p.fame + 3);
    addLog(st, `Admitted to <strong>${cr.currentTeam}</strong>! Coaches are sharpening your red-ball game.`, "good", "Academy");
  }
  if (p.age === 16 && p.stage === "academy" && p.ovr >= 46) {
    p.stage = "u19";
    cr.currentTeam = `${c.nationalTeam} U-19`;
    p.fame = clamp(p.fame + 6);
    addLog(st, `🎉 <strong>U-19 CALL-UP!</strong> Selected to represent <strong>${c.nationalTeam} U-19</strong>!`, "gold", "U-19");
  }
  if (p.age === 18 && !cr.domesticTeam) {
    p.stage = "domestic";
    p.education = "High School Graduate";
    cr.domesticTeam = pickRandom(c.domesticTeams);
    cr.domesticSalaryUsd = (c.contracts && c.contracts.domesticUsd) || 25000;
    cr.currentTeam = cr.domesticTeam;
    cr.agent = "RookSports Management";
    cr.agentCut = 0.1;
    p.fame = clamp(p.fame + 5);
    addLog(st, `✍️ Signed your first ${c.board} pro contract with <strong>${cr.domesticTeam}</strong> in the <strong>${c.domesticLeague}</strong> (${formatMoney(cr.domesticSalaryUsd, p.countryId)}/yr)!`, "gold", "Pro Debut");
  }

  // International debuts based on OVR & Domestic years
  const cTiers = (c.contracts && c.contracts.centralUsd) || { C: 75000, B: 160000, A: 320000, "A+": 680000 };
  if (cr.domesticTeam && p.age >= 19) {
    if (!cr.formatsActive.t20i && p.ovr >= 69 && (cr.yearsInDomestic >= 1 || cr.franchiseTeam)) {
      cr.nationalCap = true;
      cr.formatsActive.t20i = true;
      p.stage = "international";
      cr.centralContractTier = "C";
      cr.centralContractUsd = cTiers.C;
      p.fame = clamp(p.fame + 14);
      addLog(st, `🌍 <strong>T20I DEBUT!</strong> ${c.board} handed you your national cap for <strong>${c.nationalTeam}</strong>! (Grade C: ${formatMoney(cTiers.C, p.countryId)}/yr)`, "gold", "Debut");
    }
    if (!cr.formatsActive.odi && p.ovr >= 72 && cr.yearsInDomestic >= 2) {
      cr.nationalCap = true;
      cr.formatsActive.odi = true;
      p.stage = "international";
      if (!cr.centralContractTier || cr.centralContractTier === "C") {
        cr.centralContractTier = "B";
        cr.centralContractUsd = cTiers.B;
      }
      p.fame = clamp(p.fame + 12);
      addLog(st, `🌍 <strong>ODI DEBUT!</strong> Proudly wearing the ${c.nationalTeam} colors! (Grade B: ${formatMoney(cTiers.B, p.countryId)}/yr)`, "gold", "Debut");
    }
    if (!cr.formatsActive.test && p.ovr >= 75 && cr.yearsInDomestic >= 2) {
      cr.nationalCap = true;
      cr.formatsActive.test = true;
      p.stage = "international";
      cr.centralContractTier = "A";
      cr.centralContractUsd = cTiers.A;
      p.fame = clamp(p.fame + 16);
      addLog(st, `🧢 <strong>TEST CAP!</strong> Walked out in whites for <strong>${c.nationalTeam}</strong>! (${c.board} Grade A: ${formatMoney(cTiers.A, p.countryId)}/yr)`, "gold", "Test Cap");
    }
    if (p.ovr >= 86 && p.fame >= 65 && cr.nationalCap && cr.centralContractTier !== "A+") {
      cr.centralContractTier = "A+";
      cr.centralContractUsd = cTiers["A+"];
      p.stage = "legend";
      addLog(st, `👑 Upgraded to <strong>${c.board} Grade A+ Contract</strong> (${formatMoney(cTiers["A+"], p.countryId)}/yr)! You are a generational superstar.`, "gold", "Legend");
    }
  }
}

function promptRetirementOffer(forced = false) {
  queueModal({
    type: "event",
    data: {
      id: `retire_prompt_${state.year}`,
      tag: "Career Crossroads",
      title: forced ? "One Last Farewell Walk?" : "Hang Up the Boots?",
      body: `At age ${state.player.age}, selectors are eyeing younger players. You can announce a glorious farewell series or push for one more season.`,
      choices: [
        {
          label: "Announce retirement & celebrate your legacy",
          sub: "View Hall of Fame & pick a post-career path",
          apply: () => retirePlayer(false),
        },
        {
          label: "Play one more gritty season",
          sub: "Keep chasing records & franchise paychecks",
          apply: (st) => addLog(st, "You brushed off retirement talk and vowed to prove the doubters wrong one more year!", "cricket", "Veteran"),
        },
      ],
    },
  });
}

function retirePlayer(forced) {
  if (state.retired) return;
  state.retired = true;
  state.player.stage = "retired";
  state.career.domesticSalaryUsd = 0;
  state.career.franchiseSalaryUsd = 0;
  state.career.franchiseTeam = null;
  state.career.centralContractUsd = 0;
  state.career.centralContractTier = null;
  state.career.formatsActive = { test: false, odi: false, t20i: false };
  const legacy = getLegacyScore(state);
  if (legacy >= 1600) {
    state.hallOfFame = true;
    addLog(state, `🏛️ <strong>HALL OF FAME!</strong> After ${forced ? "an iconic final bow" : "your farewell speech"}, you were inducted into the <strong>Cricket Hall of Fame</strong>!`, "gold", "Immortal");
  } else {
    addLog(state, `🏏 You officially retired from professional cricket with a Legacy Score of <strong>${legacy}</strong>.`, "gold", "Retired");
  }
  queueModal({ type: "legacy" });
  saveGame(state);
  renderAll();
}

// ==================== MODAL QUEUE ====================
function queueModal(item) {
  modalQueue.push(item);
}

function drainModalQueue() {
  if (modalOpen || !modalQueue.length) return;
  const item = modalQueue.shift();
  modalOpen = true;
  if (item.type === "event") showEventModal(item.data);
  else if (item.type === "auction") showAuctionModal(item.data);
  else if (item.type === "match") showMatchModal(item.data);
  else if (item.type === "legacy") showLegacyModal();
  else if (item.type === "will") showWillReadingModal();
}

function closeEventModal() {
  $("eventBackdrop").classList.add("hidden");
  $("eventBackdrop").setAttribute("aria-hidden", "true");
  modalOpen = false;
  saveGame(state);
  renderAll();
  scrollTimelineToBottom();
  if (modalQueue.length) {
    setTimeout(drainModalQueue, 180);
  }
}

function showEventModal(ev) {
  $("eventTag").textContent = ev.tag || "Event";
  $("eventTag").className = "chip chip-sky";
  $("eventAge").textContent = `Age ${state.player.age} · ${state.year}`;
  $("eventTitle").textContent = ev.title;
  $("eventBody").innerHTML = `<p style="margin:0">${ev.body}</p>`;
  const choicesEl = $("eventChoices");
  choicesEl.innerHTML = "";
  ev.choices.forEach((ch) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "choice-btn";
    b.innerHTML = `<strong>${esc(ch.label)}</strong><span>${esc(ch.sub || "")}</span>`;
    b.addEventListener("click", () => {
      try {
        if (typeof ch.apply === "function") {
          ch.apply(state);
        } else if (typeof ch.effect === "function") {
          const msg = ch.effect(state);
          if (typeof msg === "string" && msg) {
            addLog(state, msg, ch.tone === "danger" ? "bad" : ch.tone === "emerald" ? "good" : "gold", ev.tag || "Event");
          }
        }
        syncOvr(state);
      } finally {
        closeEventModal();
      }
    });
    choicesEl.appendChild(b);
  });
  $("eventBackdrop").classList.remove("hidden");
  $("eventBackdrop").setAttribute("aria-hidden", "false");
}

function showAuctionModal(auc) {
  playGavelSound();
  const c = getCountry(state.player.countryId);
  $("eventTag").textContent = `${auc.league} Mega Auction`;
  $("eventTag").className = "chip chip-gold";
  $("eventAge").textContent = `Age ${state.player.age} · ${state.year}`;
  $("eventTitle").textContent = "Bidding War Erupts!";
  $("eventBody").innerHTML = `
    <div class="auction-card">
      <div class="chip chip-gold" style="align-self:center">GAVEL DROPPING</div>
      <div class="auction-bid">${formatMoney(auc.salaryUsd, state.player.countryId)} / yr</div>
      <div style="font-size:12.5px;color:var(--muted)">
        <strong>${esc(auc.winner)}</strong> won your ${auc.years}-year rights in the <strong>${esc(auc.leagueFull)}</strong>!
      </div>
      <div class="auction-teams">
        ${auc.bidders.map((t) => `<span class="chip chip-subtle">${esc(t)}</span>`).join("")}
      </div>
    </div>
  `;
  const choicesEl = $("eventChoices");
  choicesEl.innerHTML = "";

  const signBtn = document.createElement("button");
  signBtn.type = "button";
  signBtn.className = "choice-btn";
  signBtn.innerHTML = `<strong>Sign with ${esc(auc.winner)}</strong><span>${formatMoney(auc.salaryUsd, state.player.countryId)}/yr · ${auc.years}-year contract</span>`;
  signBtn.addEventListener("click", () => {
    state.career.franchiseTeam = auc.winner;
    state.career.franchiseSalaryUsd = auc.salaryUsd;
    state.career.franchiseYearsLeft = auc.years;
    state.player.fame = clamp(state.player.fame + 8);
    if (!state.career.nationalCap) state.player.stage = "franchise";
    addLog(state, `💰 <strong>SOLD!</strong> Signed with <strong>${auc.winner}</strong> (${auc.league}) for <strong>${formatMoney(auc.salaryUsd, state.player.countryId)}/yr</strong> (${auc.years} yrs)!`, "gold", "Auction");
    toast(`Signed by ${auc.winner}!`, "gold");
    closeEventModal();
  });
  choicesEl.appendChild(signBtn);

  const altBtn = document.createElement("button");
  altBtn.type = "button";
  altBtn.className = "choice-btn";
  altBtn.innerHTML = `<strong>Hold out for ${esc(auc.altTeam)}</strong><span>Slightly less (${formatMoney(auc.altSalaryUsd, state.player.countryId)}/yr) · better leadership role</span>`;
  altBtn.addEventListener("click", () => {
    state.career.franchiseTeam = auc.altTeam;
    state.career.franchiseSalaryUsd = auc.altSalaryUsd;
    state.career.franchiseYearsLeft = auc.years;
    state.player.happiness = clamp(state.player.happiness + 6);
    if (!state.career.nationalCap) state.player.stage = "franchise";
    if (state.player.ovr >= 74) state.career.captain.franchise = true;
    addLog(state, `Signed with <strong>${auc.altTeam}</strong> (${auc.league}) for <strong>${formatMoney(auc.altSalaryUsd, state.player.countryId)}/yr</strong>${state.career.captain.franchise ? " as franchise captain" : ""}.`, "gold", "Auction");
    closeEventModal();
  });
  choicesEl.appendChild(altBtn);

  $("eventBackdrop").classList.remove("hidden");
  $("eventBackdrop").setAttribute("aria-hidden", "false");
}

function showMatchModal(moment) {
  $("eventTag").textContent = moment.mode === "bat" ? "Clutch Chase" : "Death Over Defense";
  $("eventTag").className = "chip chip-emerald";
  $("eventAge").textContent = `Age ${state.player.age} · ${moment.venue}`;
  $("eventTitle").textContent = moment.stageName;

  const renderMatch = () => {
    const need = Math.max(0, moment.targetRuns - moment.runsScored);
    const balls = moment.ballsLog
      .map((b) => `<span class="ball-dot ${b === "4" ? "b-4" : b === "6" ? "b-6" : b === "W" ? "b-W" : b === "0" ? "b-dot" : ""}">${b}</span>`)
      .join("");

    $("eventBody").innerHTML = `
      <div class="scoreboard">
        <div class="sb-top">
          <span>${moment.mode === "bat" ? "TARGET CHASE" : "DEFEND TOTAL"}</span>
          <span>${moment.ballsLeft} balls left · ${moment.wicketsLeft} wkts</span>
        </div>
        <div class="sb-score">
          <strong>${moment.runsScored} / ${moment.targetRuns}</strong>
          <span>${moment.finished ? (moment.won ? "WON!" : "LOST") : `Need ${need} off ${moment.ballsLeft}`}</span>
        </div>
        <div class="balls-strip">${balls || `<span style="font-size:11px;color:var(--dim)">First ball coming up…</span>`}</div>
        <div class="match-feed">${esc(moment.lastFeed)}</div>
      </div>
    `;

    const choicesEl = $("eventChoices");
    choicesEl.innerHTML = "";
    if (moment.finished) {
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "choice-btn";
      doneBtn.style.borderColor = moment.won ? "var(--emerald)" : "var(--danger)";
      doneBtn.innerHTML = `<strong>${moment.won ? "Celebrate Huge Win!" : "Head Back to the Dressing Room"}</strong><span>${moment.won ? "+Form, +Fame, +Temperament" : "Shake it off & learn from the crunch over"}</span>`;
      doneBtn.addEventListener("click", () => {
        if (moment.won) {
          state.player.form = clamp(state.player.form + 10);
          state.player.fame = clamp(state.player.fame + 4);
          state.player.skills.temperament = clamp(state.player.skills.temperament + 2, 10, 99);
          state.player.happiness = clamp(state.player.happiness + 10);
          addLog(state, `🔥 <strong>CLUTCH!</strong> You won the final-over thriller at ${moment.venue} (${moment.runsScored}/${moment.targetRuns})!`, "gold", "Hero");
          toast("Clutch victory!", "good");
        } else {
          state.player.form = clamp(state.player.form - 4);
          state.player.happiness = clamp(state.player.happiness - 6);
          addLog(state, `Heartbreaker at ${moment.venue} — fell short in the final over (${moment.runsScored}/${moment.targetRuns}).`, "bad", "Match");
        }
        closeEventModal();
      });
      choicesEl.appendChild(doneBtn);
      return;
    }

    const tactics =
      moment.mode === "bat"
        ? [
            { id: "loft", label: "Go Big — Loft for SIX", sub: "High boundary chance, higher wicket risk" },
            { id: "gap", label: "Find the Gap", sub: "Balanced shot placement for 2s & 4s" },
            { id: "anchor", label: "Rotate Strike Safely", sub: "Low risk singles & twos" },
          ]
        : [
            { id: "yorker", label: "Fire a Blockhole Yorker", sub: "High dot/wicket upside, risk edge/4 if missed" },
            { id: "slower", label: "Deceptive Slower Ball", sub: "Fools big hitters, risky if picked early" },
            { id: "bouncer", label: "Hard-Length Bouncer", sub: "Squeeze scoring & draw top edges" },
          ];

    tactics.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice-btn";
      b.innerHTML = `<strong>${t.label}</strong><span>${t.sub}</span>`;
      b.addEventListener("click", () => {
        playKeyOverBall(state, moment, t.id);
        const lastBall = moment.ballsLog[moment.ballsLog.length - 1];
        if (lastBall === "W") playWicketSound();
        else if (lastBall === "4" || lastBall === "6") playBatHit(true);
        else playBatHit(false);
        renderMatch();
      });
      choicesEl.appendChild(b);
    });
  };

  renderMatch();
  $("eventBackdrop").classList.remove("hidden");
  $("eventBackdrop").setAttribute("aria-hidden", "false");
}

function showLegacyModal() {
  const legacy = getLegacyScore(state);
  const intlRuns = state.stats.test.runs + state.stats.odi.runs + state.stats.t20i.runs;
  const intlWkts = state.stats.test.wickets + state.stats.odi.wickets + state.stats.t20i.wickets;
  $("eventTag").textContent = state.hallOfFame ? "Hall of Fame Legend" : "Career Legacy";
  $("eventTag").className = "chip chip-gold";
  $("eventAge").textContent = `Age ${state.player.age}`;
  $("eventTitle").textContent = state.player.name;
  $("eventBody").innerHTML = `
    <div class="mini-stats-grid">
      <div class="stat-box"><span>Legacy Score</span><strong style="color:var(--amber)">${legacy}</strong></div>
      <div class="stat-box"><span>Net Worth</span><strong style="color:var(--emerald)">${formatMoney(getNetWorthUsd(state), state.player.countryId)}</strong></div>
      <div class="stat-box"><span>Peak OVR</span><strong>${state.career.peakOvr}</strong></div>
      <div class="stat-box"><span>INTL Runs</span><strong>${intlRuns.toLocaleString()}</strong></div>
      <div class="stat-box"><span>INTL Wkts</span><strong>${intlWkts}</strong></div>
      <div class="stat-box"><span>Trophies</span><strong>${state.career.trophies.length}</strong></div>
    </div>
    <p style="margin:4px 0 0;color:var(--muted)">${
      state.hallOfFame
        ? "Your bronze plaque now stands forever among cricket's immortals."
        : "A proud career remembered fondly by fans in " + esc(state.player.city) + "."
    }</p>
  `;
  const choicesEl = $("eventChoices");
  choicesEl.innerHTML = "";
  if (!state.alive && state.kids && state.kids.length > 0) {
    const willBtn = document.createElement("button");
    willBtn.type = "button";
    willBtn.className = "choice-btn";
    willBtn.style.borderColor = "var(--amber)";
    willBtn.innerHTML = `<strong>Read the Will &amp; Play as Your Child</strong><span>Transfer assets, heirlooms &amp; liabilities to Generation ${state.generation + 1}</span>`;
    willBtn.addEventListener("click", () => {
      modalOpen = false;
      showWillReadingModal();
    });
    choicesEl.appendChild(willBtn);
  }
  const cont = document.createElement("button");
  cont.type = "button";
  cont.className = "choice-btn";
  cont.innerHTML = `<strong>${state.alive ? "Continue Life After Cricket" : "Start a Brand-New Career"}</strong><span>${state.alive ? "Choose commentary, coaching, or business" : "Create your next cricket legend"}</span>`;
  cont.addEventListener("click", () => {
    if (!state.alive) {
      closeEventModal();
      clearSavedGame();
      location.reload();
    } else {
      closeEventModal();
      openSheet("career");
    }
  });
  choicesEl.appendChild(cont);

  if (state.alive) {
    const exp = document.createElement("button");
    exp.type = "button";
    exp.className = "choice-btn";
    exp.innerHTML = `<strong>Export Career Save (.json)</strong><span>Download your full record book</span>`;
    exp.addEventListener("click", () => exportSaveJson(state));
    choicesEl.appendChild(exp);
  }
  $("eventBackdrop").classList.remove("hidden");
  $("eventBackdrop").setAttribute("aria-hidden", "false");
}

function showWillReadingModal() {
  ensureEstateFields(state);
  const settlement = computeEstateSettlement(state);
  const cid = state.player.countryId;
  modalOpen = true;
  $("eventTag").textContent = "Last Will & Testament";
  $("eventTag").className = "chip chip-gold";
  $("eventAge").textContent = `Generation ${state.generation} → ${state.generation + 1}`;
  $("eventTitle").textContent = `Estate of ${state.player.name}`;
  $("eventBody").innerHTML = `
    <div class="mini-stats-grid">
      <div class="stat-box"><span>Total Assets</span><strong style="color:var(--emerald)">${formatMoney(settlement.totalAssetsValue, cid)}</strong></div>
      ${settlement.empireValue > 0 ? `<div class="stat-box"><span>Empire Value</span><strong style="color:var(--sky)">${formatMoney(settlement.empireValue, cid)}</strong></div>` : ""}
      <div class="stat-box"><span>Liabilities</span><strong style="color:var(--danger)">-${formatMoney(settlement.totalLiabilities, cid)}</strong></div>
      <div class="stat-box"><span>Estate Tax (${Math.round(settlement.taxRate * 100)}%)</span><strong style="color:var(--amber)">-${formatMoney(settlement.estateTax, cid)}</strong></div>
      ${settlement.charityAmount > 0 ? `<div class="stat-box"><span>Charity (${settlement.charityPct}%)</span><strong>-${formatMoney(settlement.charityAmount, cid)}</strong></div>` : ""}
      <div class="stat-box"><span>Net Estate</span><strong style="color:${settlement.distributable >= 0 ? "var(--emerald)" : "var(--danger)"}">${formatMoney(settlement.distributable, cid)}</strong></div>
    </div>
    <p style="margin:4px 0 0;font-size:12.5px;color:var(--muted)">
      Will Mode: <strong>${state.will.mode === "primary" ? "Primary Heir (75%)" : state.will.mode === "charity" ? `Charity (${settlement.charityPct}%) + Split` : "Equal Split"}</strong>
      ${state.will.hasTrust ? " · Estate Trust Active (Tax reduced!)" : ""}.
      Choose which child you want to continue living &amp; playing as:
    </p>
  `;
  const choicesEl = $("eventChoices");
  choicesEl.innerHTML = "";
  settlement.shares.forEach((sh) => {
    const r = getRole(sh.role);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "choice-btn";
    b.style.borderColor = "var(--emerald)";
    b.innerHTML = `<strong>Play as ${esc(sh.name)} (Age ${sh.age} · ${r.name})</strong><span>Inherits ${sh.pct}% (${formatMoney(sh.netShareUsd, cid)} net)${sh.playsCricket ? " · Cricket Prodigy" : ""}</span>`;
    b.addEventListener("click", () => {
      continueAsChild(state, sh.kidIndex);
      closeSheet();
      closeEventModal();
      toast(`Welcome, Gen ${state.generation}: ${state.player.name}!`, "gold");
    });
    choicesEl.appendChild(b);
  });
  if (state.alive) {
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "choice-btn";
    cancel.innerHTML = `<strong>Wait — Keep Playing as ${esc(state.player.name)}</strong><span>You can hand over later anytime</span>`;
    cancel.addEventListener("click", () => closeEventModal());
    choicesEl.appendChild(cancel);
  }
  $("eventBackdrop").classList.remove("hidden");
  $("eventBackdrop").setAttribute("aria-hidden", "false");
}

// ==================== BOTTOM DOCK SHEETS ====================
function openSheet(panel) {
  activePanel = panel;
  document.querySelectorAll(".dock-btn, .pill-nav, .bl-mod-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.panel === panel);
  });
  renderSheetPanel(panel);
  $("sheetBackdrop").classList.remove("hidden");
  $("sheetBackdrop").setAttribute("aria-hidden", "false");
}

function closeSheet() {
  activePanel = null;
  document.querySelectorAll(".dock-btn, .pill-nav, .bl-mod-btn").forEach((b) => b.classList.remove("active"));
  $("sheetBackdrop").classList.add("hidden");
  $("sheetBackdrop").setAttribute("aria-hidden", "true");
}

function useActionOnce(key) {
  if (state.flags.usedActionsThisYear[key]) return false;
  state.flags.usedActionsThisYear[key] = true;
  return true;
}

function renderSheetPanel(panel) {
  const body = $("sheetBody");
  const title = $("sheetTitle");
  const p = state.player;
  const c = getCountry(p.countryId);

  if (["empire", "streaming", "labs", "zocial", "world"].includes(panel)) {
    renderEmpirePanel(panel, { state, body, title, toast, renderAll, useActionOnce });
    return;
  }

  if (panel === "royalty") {
    const ry = ensureRoyaltyFields(state);
    title.textContent = ry.isRoyal ? `👑 ${ry.houseName}` : "👑 Indian Royalty & Princely Houses";
    if (!ry.isRoyal) {
      body.innerHTML = `
        <div class="panel-section">
          <h3>Enter an Indian Royal Dynasty</h3>
          <div class="log-entry">You were born a commoner, but you can still marry into one of India's historic Princely Houses (Jaipur, Mewar, Jodhpur, Pataudi, Mysore, Baroda)!</div>
          <div class="action-list" style="margin-top:10px">
            <button class="action-row" id="marryRoyalBtn" ${p.age < 18 ? "disabled" : ""}>
              <div class="action-row-main"><strong>Arrange Royal Alliance Marriage</strong><span>Marry a Rajkumari / Nawabzadi &amp; inherit a Palace Title</span></div>
              <div class="action-row-meta">${p.age < 18 ? "Age 18+" : "Propose 👑"}</div>
            </button>
          </div>
        </div>`;
      const mrb = $("marryRoyalBtn");
      if (mrb) mrb.onclick = () => {
        const r = marryIntoRoyalty(state);
        toast(r.msg, "gold");
        addLog(state, r.msg, "gold", "Royalty");
        saveGame(state); renderAll();
      };
      return;
    }
    body.innerHTML = `
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Title</span><strong>${esc(ry.title)}</strong></div>
        <div class="stat-box"><span>Prestige</span><strong style="color:var(--gold)">${ry.prestige}%</strong></div>
        <div class="stat-box"><span>Trust Yield</span><strong style="color:var(--emerald)">${formatMoney(ry.heritageIncomeUsd, p.countryId)}/yr</strong></div>
      </div>
      <div class="panel-section">
        <h3>🏰 ${esc(ry.palaceName)} (Approval: ${ry.publicApproval}%)</h3>
        <div class="action-list">
          <button class="action-row" id="durbarBtn" ${state.flags.usedActionsThisYear.durbar ? "disabled" : ""}>
            <div class="action-row-main"><strong>Host Grand Dasara / Diwali Durbar</strong><span>Public Approval +9% · Prestige +5%</span></div>
            <div class="action-row-meta">${state.flags.usedActionsThisYear.durbar ? "Hosted" : formatMoney(120000, p.countryId)}</div>
          </button>
          <button class="action-row" id="palaceHotelBtn" ${ry.hotelConverted ? "disabled" : ""}>
            <div class="action-row-main"><strong>Convert Wing to 7-Star Heritage Palace Hotel</strong><span>Adds +${formatMoney(2200000, p.countryId)}/yr passive income</span></div>
            <div class="action-row-meta">${ry.hotelConverted ? "Operating ✓" : formatMoney(3500000, p.countryId)}</div>
          </button>
          <button class="action-row" id="poloCupBtn" ${state.flags.usedActionsThisYear.polo ? "disabled" : ""}>
            <div class="action-row-main"><strong>Host Royal Polo &amp; Maharaja Cricket Cup</strong><span>Prestige +7% · Fame +6 · Rep +5</span></div>
            <div class="action-row-meta">${state.flags.usedActionsThisYear.polo ? "Hosted" : formatMoney(280000, p.countryId)}</div>
          </button>
          <button class="action-row" id="royalMuseumBtn" ${ry.museumOpen ? "disabled" : ""}>
            <div class="action-row-main"><strong>Open Royal Museum &amp; Vintage Car Concours</strong><span>Adds +${formatMoney(780000, p.countryId)}/yr ticket revenue</span></div>
            <div class="action-row-meta">${ry.museumOpen ? "Open ✓" : formatMoney(900000, p.countryId)}</div>
          </button>
          <button class="action-row" id="royalDocuBtn" ${ry.docuseriesSold ? "disabled" : ""}>
            <div class="action-row-main"><strong>Netflix "Fabulous Lives of Indian Royals"</strong><span>Streaming docuseries payout + Fame +12</span></div>
            <div class="action-row-meta">${ry.docuseriesSold ? "Released ✓" : "+" + formatMoney(1600000, p.countryId)}</div>
          </button>
          <button class="action-row" id="royalPolBtn" ${p.age < 25 || ry.royalMpRole === "Chief Minister / Cabinet Minister" ? "disabled" : ""}>
            <div class="action-row-main"><strong>Contest Elections as Royal Scion</strong><span>${ry.royalMpRole ? `Current: ${esc(ry.royalMpRole)}` : "Run for MP / Chief Minister (78% dynasty wave)"}</span></div>
            <div class="action-row-meta">${ry.royalMpRole === "Chief Minister / Cabinet Minister" ? "CM ✓" : formatMoney(200000, p.countryId)}</div>
          </button>
          <button class="action-row" id="annadanamBtn" ${state.flags.usedActionsThisYear.annadanam ? "disabled" : ""}>
            <div class="action-row-main"><strong>Royal Annadanam &amp; Temple Heritage Trust</strong><span>Public Approval +10% · Reputation +7</span></div>
            <div class="action-row-meta">${state.flags.usedActionsThisYear.annadanam ? "Funded" : formatMoney(85000, p.countryId)}</div>
          </button>
          ${ry.isReigningMonarch && state.kids.length > 0 ? `<button class="action-row" id="abdicateBtn">
            <div class="action-row-main"><strong style="color:var(--amber)">Abdicate Throne to Your Heir</strong><span>Step down &amp; give the Gaddi to ${esc(state.kids[0].name)}</span></div>
            <div class="action-row-meta">Abdicate</div>
          </button>` : ""}
          ${!state.partner ? `<button class="action-row" id="marryRoyalBtn2" ${p.age < 18 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Royal Alliance Marriage</strong><span>Marry into a sister Princely House</span></div>
            <div class="action-row-meta">Alliance 👑</div>
          </button>` : ""}
        </div>
      </div>
      <div class="panel-section">
        <h3>💎 Royal Toshakhana (Crown Treasures: ${ry.treasures.length})</h3>
        <div class="action-list">
          ${ROYAL_TREASURES.map((tr) => {
            const owned = ry.treasures.includes(tr.name);
            return `<button class="action-row" data-roytr="${tr.id}" ${owned || p.cashUsd < tr.costUsd ? "disabled" : ""}>
              <div class="action-row-main"><strong>${tr.name}</strong><span>Prestige +${tr.prestige}%</span></div>
              <div class="action-row-meta">${owned ? "In Vault ✓" : formatMoney(tr.costUsd, p.countryId)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>`;
    const db = $("durbarBtn");
    if (db) db.onclick = () => {
      if (!useActionOnce("durbar")) return;
      const r = hostRoyalDurbar(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Royalty");
      saveGame(state); renderAll();
    };
    const phb = $("palaceHotelBtn");
    if (phb) phb.onclick = () => {
      const r = convertPalaceHotel(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Palace");
      saveGame(state); renderAll();
    };
    const pcb = $("poloCupBtn");
    if (pcb) pcb.onclick = () => {
      if (!useActionOnce("polo")) return;
      const r = launchRoyalPoloCup(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Polo");
      saveGame(state); renderAll();
    };
    const rmus = $("royalMuseumBtn");
    if (rmus) rmus.onclick = () => {
      const r = openRoyalMuseum(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Museum");
      saveGame(state); renderAll();
    };
    const rdoc = $("royalDocuBtn");
    if (rdoc) rdoc.onclick = () => {
      const r = signRoyalDocuseries(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Netflix");
      saveGame(state); renderAll();
    };
    const rpol = $("royalPolBtn");
    if (rpol) rpol.onclick = () => {
      const r = runRoyalPolitics(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      addLog(state, r.msg, r.ok ? "gold" : "bad", "Politics");
      saveGame(state); renderAll();
    };
    const ann = $("annadanamBtn");
    if (ann) ann.onclick = () => {
      if (!useActionOnce("annadanam")) return;
      const r = hostRoyalAnnadanam(state);
      toast(r.msg, r.ok ? "good" : "bad");
      if (r.ok) addLog(state, r.msg, "good", "Trust");
      saveGame(state); renderAll();
    };
    const abd = $("abdicateBtn");
    if (abd) abd.onclick = () => {
      const r = abdicateThroneToChild(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Abdication");
      saveGame(state); renderAll();
    };
    const mrb2 = $("marryRoyalBtn2");
    if (mrb2) mrb2.onclick = () => {
      const r = marryIntoRoyalty(state);
      toast(r.msg, "gold");
      addLog(state, r.msg, "gold", "Royalty");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-roytr]").forEach((btn) => {
      btn.onclick = () => {
        const r = buyRoyalTreasure(state, btn.dataset.roytr);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Toshakhana");
        saveGame(state); renderAll();
      };
    });
    return;
  }

  if (panel === "mod") {
    renderModMenu({
      state,
      body,
      title,
      toast,
      renderAll,
      closeSheet,
      queueAuction: () => {
        queueModal({ type: "auction", data: createAuctionOffer(state) });
        drainModalQueue();
      },
      queueMatch: () => {
        queueModal({ type: "match", data: createKeyOverMoment(state) });
        drainModalQueue();
      },
      openWill: () => showWillReadingModal(),
    });
    return;
  }

  if (panel === "activities") {
    title.textContent = "Real-Life Cricketer Activities";
    const ec = ensureEconomy(state);
    body.innerHTML = `
      <div class="panel-section">
        <h3>Year-Round Routine, Press, Wellness &amp; Off-Field Life</h3>
        <p style="margin:0;font-size:12px;color:var(--muted)">
          Stay sharp between seasons with recovery, video study, fan meets, podcasts, golf, tax planning &amp; more.
          ${state.career.hasTaxAdvisor ? `<strong style="color:var(--emerald)">Tax Advisor Active (-15% tax)</strong>` : ""}
        </p>
        <div class="action-list">
          ${CRICKETER_ACTIVITIES.map((act) => {
            const cost = act.costUsd ? getInflationAdjustedCost(act.costUsd, state) : 0;
            const used = !!state.flags.usedActionsThisYear[act.id];
            const ownedEver = act.onceEverFlag && !!state.career[act.onceEverFlag];
            const lockedAge = act.minAge && p.age < act.minAge;
            const lockedFame = act.minFame && p.fame < act.minFame;
            const lockedInj = act.onlyIfInjured && !p.injury;
            const lockedCash = cost > 0 && p.cashUsd < cost;
            const dis = used || ownedEver || lockedAge || lockedFame || lockedInj || lockedCash;
            let meta = cost > 0 ? formatMoney(cost, p.countryId) : "Free";
            if (ownedEver) meta = "Active ✓";
            else if (used) meta = "Done";
            else if (lockedInj) meta = "Healthy";
            else if (lockedAge) meta = `Age ${act.minAge}+`;
            else if (lockedFame) meta = `${act.minFame} Fame`;
            return `<button class="action-row" data-act="${act.id}" ${dis ? "disabled" : ""}>
              <div class="action-row-main">
                <strong>${esc(act.name)} <span class="chip chip-subtle" style="margin-left:4px">${esc(act.cat)}</span></strong>
                <span>${esc(act.desc)}</span>
              </div>
              <div class="action-row-meta">${meta}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
      <div class="panel-section">
        <h3>🎙️ Media, Press Conferences &amp; Legacy</h3>
        <div class="action-list">
          <button class="action-row" id="pressConfBtn" ${state.flags.usedActionsThisYear.press_conf ? "disabled" : ""}>
            <div class="action-row-main"><strong>Hold Live Press Conference</strong><span>Answer tough media questions (Diplomatic / Fiery / Humorous / Arrogant)</span></div>
            <div class="action-row-meta">${state.flags.usedActionsThisYear.press_conf ? "Done" : "Speak"}</div>
          </button>
          <button class="action-row" id="memoirBtn" ${state.v12?.memoirPublished || p.fame < 35 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Publish Tell-All Autobiography</strong><span>Massive book advance, Fame +12 (hurts dressing room!)</span></div>
            <div class="action-row-meta">${state.v12?.memoirPublished ? "Published" : p.fame < 35 ? "35+ Fame" : "Publish"}</div>
          </button>
          <button class="action-row" id="biopicBtn" ${state.v12?.biopicSold || p.fame < 55 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Sell Bollywood / Netflix Biopic Rights</strong><span>Blockbuster upfront payout + Fame +14</span></div>
            <div class="action-row-meta">${state.v12?.biopicSold ? "Sold" : p.fame < 55 ? "55+ Fame" : "Sign Deal"}</div>
          </button>
        </div>
      </div>
      <div class="panel-section">
        <h3>🧘 Wellness, Ayurveda &amp; Health Insurance</h3>
        <div class="action-list">
          ${(() => {
            const le = ensureLifeExpFields(state);
            return `
              <button class="action-row" id="healthInsBtn">
                <div class="action-row-main"><strong>Health Insurance Plan (${le.hasHealthInsurance ? "Active ✓" : "Inactive"})</strong><span>$6,000/yr · Covers 85% of medical bills</span></div>
                <div class="action-row-meta">${le.hasHealthInsurance ? "Cancel" : "Enroll"}</div>
              </button>
              ${le.medicalCondition ? `<button class="action-row" id="treatMedBtn">
                <div class="action-row-main"><strong style="color:var(--danger)">Treat: ${esc(le.medicalCondition)}</strong><span>Specialist hospital treatment (Health +12)</span></div>
                <div class="action-row-meta">Treat Now</div>
              </button>` : ""}
            `;
          })()}
          <button class="action-row" data-well="yoga"><div class="action-row-main"><strong>Rishikesh Yoga &amp; Ayurveda Retreat</strong><span>Health +8, Happiness +8</span></div><div class="action-row-meta">${formatMoney(18000, p.countryId)}</div></button>
          <button class="action-row" data-well="therapy"><div class="action-row-main"><strong>Confidential Therapy Session</strong><span>Clear burnout · Happiness +10</span></div><div class="action-row-meta">${formatMoney(12000, p.countryId)}</div></button>
          <button class="action-row" data-well="cosmetic"><div class="action-row-main"><strong>Celebrity Grooming &amp; Hair Restoration</strong><span>Fame +4, Happiness +6</span></div><div class="action-row-meta">${formatMoney(35000, p.countryId)}</div></button>
          <button class="action-row" data-well="longevity"><div class="action-row-main"><strong>Stem-Cell Longevity Clinic</strong><span>Health +14 · Slow aging</span></div><div class="action-row-meta">${formatMoney(140000, p.countryId)}</div></button>
        </div>
      </div>
      <div class="panel-section">
        <h3>🕵️ Underworld &amp; High-Risk Hustles</h3>
        <div class="action-list">
          ${(() => {
            const ip = ensureIndianPackFields(state);
            if (ip.jailYearsLeft > 0) {
              return `<div class="log-entry bad">⛓️ Locked up in <strong>${esc(ip.prisonName)}</strong> (${ip.jailYearsLeft} yrs left)</div>
                <button class="action-row" id="bailLawyerBtn"><div class="action-row-main"><strong>Hire Senior Supreme Court Advocate</strong><span>File urgent bail plea (65% success)</span></div><div class="action-row-meta">${formatMoney(180000, p.countryId)}</div></button>
                <button class="action-row" id="jailBreakBtn"><div class="action-row-main"><strong>Bribe Guards &amp; Escape Prison</strong><span>45% escape odds · +3 yrs if caught</span></div><div class="action-row-meta">${formatMoney(95000, p.countryId)}</div></button>`;
            }
            return INDIAN_CRIMES.map((cr) => `<button class="action-row" data-crime="${cr.id}">
              <div class="action-row-main"><strong>${cr.name}</strong><span>Payout ${formatMoney(cr.payoutUsd, p.countryId)} · ${Math.round(cr.risk * 100)}% raid risk</span></div>
              <div class="action-row-meta" style="color:var(--danger)">Risk It</div>
            </button>`).join("") + HIRED_CRIMINALS.map((hc) => `<button class="action-row" data-hirecrim="${hc.id}" ${p.cashUsd < hc.costUsd ? "disabled" : ""}>
              <div class="action-row-main"><strong>🕶️ ${hc.name}</strong><span>${hc.desc}</span></div>
              <div class="action-row-meta" style="color:var(--danger)">${formatMoney(hc.costUsd, p.countryId)}</div>
            </button>`).join("");
          })()}
        </div>
      </div>
    `;
    const pcBtn = $("pressConfBtn");
    if (pcBtn) pcBtn.onclick = () => {
      if (!useActionOnce("press_conf")) return;
      const qObj = pickRandom(PRESS_QUESTIONS);
      closeSheet();
      queueModal({
        type: "event",
        data: {
          title: "Live Press Conference",
          subtitle: "Post-Match Media Briefing",
          body: qObj.q,
          choices: [
            { label: "Diplomatic Answer", tone: "emerald", effect: (st) => answerPressConference(st, qObj, "diplomatic") },
            { label: "Fiery Clapback", tone: "danger", effect: (st) => answerPressConference(st, qObj, "fiery") },
            { label: "Humorous Quip", tone: "gold", effect: (st) => answerPressConference(st, qObj, "humorous") },
            { label: "Arrogant Flex", tone: "danger", effect: (st) => answerPressConference(st, qObj, "arrogant") },
          ],
        },
      });
      drainModalQueue();
    };
    const mBtn2 = $("memoirBtn");
    if (mBtn2) mBtn2.onclick = () => {
      const r = publishAutobiography(state, true);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Memoir");
      saveGame(state); renderAll();
    };
    const bpBtn = $("biopicBtn");
    if (bpBtn) bpBtn.onclick = () => {
      const r = sellBiopicRights(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Biopic");
      saveGame(state); renderAll();
    };
    const hib = $("healthInsBtn");
    if (hib) hib.onclick = () => {
      const r = toggleHealthInsurance(state);
      toast(r.msg, "good");
      saveGame(state); renderAll();
    };
    const tmb = $("treatMedBtn");
    if (tmb) tmb.onclick = () => {
      const r = treatMedicalCondition(state);
      toast(r.msg, r.ok ? "good" : "bad");
      if (r.ok) addLog(state, r.msg, "good", "Medical");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-well]").forEach((btn) => {
      btn.onclick = () => {
        const r = doWellnessTreatment(state, btn.dataset.well);
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, r.msg, "good", "Wellness");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-crime]").forEach((btn) => {
      btn.onclick = () => {
        const r = commitCrimeAction(state, btn.dataset.crime);
        toast(r.msg, r.ok ? "gold" : "bad");
        addLog(state, r.msg, r.ok ? "gold" : "bad", "Underworld");
        saveGame(state); renderAll();
      };
    });
    const blb = $("bailLawyerBtn");
    if (blb) blb.onclick = () => {
      const r = hireBailLawyer(state);
      toast(r.msg, r.ok ? "good" : "bad");
      addLog(state, r.msg, r.ok ? "good" : "bad", "Court");
      saveGame(state); renderAll();
    };
    const jbb = $("jailBreakBtn");
    if (jbb) jbb.onclick = () => {
      const r = attemptPrisonBreak(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      addLog(state, r.msg, r.ok ? "gold" : "bad", "Prison");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-hirecrim]").forEach((btn) => {
      btn.onclick = () => {
        const r = hireCriminalAction(state, btn.dataset.hirecrim);
        toast(r.msg, r.ok ? "gold" : "bad");
        addLog(state, r.msg, r.ok ? "gold" : "bad", "Syndicate");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = CRICKETER_ACTIVITIES.find((x) => x.id === btn.dataset.act);
        if (!act || !useActionOnce(act.id)) return;
        const cost = act.costUsd ? getInflationAdjustedCost(act.costUsd, state) : 0;
        if (cost > 0) p.cashUsd -= cost;
        const res = act.run(state);
        syncOvr(state);
        toast(res.msg, res.tone || "good");
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  if (panel === "career") {
    const ac = ensureAltCareerFields(state);
    if (ac.track !== "cricket") {
      const trInfo = ALT_CAREER_TRACKS[ac.track] || ALT_CAREER_TRACKS.ceo;
      title.textContent = `${trInfo.icon} ${trInfo.name} Career`;
      body.innerHTML = `
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Role</span><strong>${esc(ac.jobTitle || trInfo.name)}</strong></div>
          <div class="stat-box"><span>Salary</span><strong style="color:var(--emerald)">${formatMoney(ac.salaryUsd, p.countryId)}/yr</strong></div>
          <div class="stat-box"><span>Degree</span><strong>${esc(ac.degree || "None")}</strong></div>
        </div>
        ${ac.track === "actor" ? `
          <div class="panel-section">
            <h3>🎬 Audition for Movies (Acting Craft: ${ac.actingSkill})</h3>
            <div class="action-list">
              ${MOVIE_SCRIPTS.map((sc) => `<button class="action-row" data-audition="${sc.id}" ${p.fame < sc.minFame ? "disabled" : ""}>
                <div class="action-row-main"><strong>${sc.name}</strong><span>Pay ~${formatMoney(sc.basePayUsd, p.countryId)} + backend bonus</span></div>
                <div class="action-row-meta">${p.fame < sc.minFame ? `Fame ${sc.minFame}+` : "Audition"}</div>
              </button>`).join("")}
            </div>
            ${ac.films.length ? `<div class="trophy-grid" style="margin-top:8px">${ac.films.slice(0, 6).map((f) => `<span class="chip ${f.hit ? "chip-gold" : "chip-subtle"}">🎬 ${esc(f.title)} (${formatMoney(f.boxOfficeUsd, p.countryId)})</span>`).join("")}</div>` : ""}
          </div>
        ` : ""}
        ${ac.track === "producer" ? `
          <div class="panel-section">
            <h3>🎥 ${esc(ac.studioName || "Film Studio")} (Val: ${formatMoney(ac.studioValUsd, p.countryId)})</h3>
            <div class="action-list">
              ${MOVIE_SCRIPTS.map((sc) => `<button class="action-row" data-produce="${sc.id}" ${p.cashUsd < sc.budgetUsd ? "disabled" : ""}>
                <div class="action-row-main"><strong>Greenlight ${sc.name}</strong><span>Budget: ${formatMoney(sc.budgetUsd, p.countryId)} · High Box Office ROI</span></div>
                <div class="action-row-meta">Produce</div>
              </button>`).join("")}
            </div>
            ${ac.films.length ? `<div class="trophy-grid" style="margin-top:8px">${ac.films.slice(0, 6).map((f) => `<span class="chip ${f.hit ? "chip-gold" : "chip-subtle"}">🎥 ${esc(f.title)} (${formatMoney(f.boxOfficeUsd, p.countryId)})</span>`).join("")}</div>` : ""}
          </div>
        ` : ""}
        ${ac.track === "musician" ? `
          <div class="panel-section">
            <h3>🎤 Recording Studio &amp; World Tours (Skill: ${ac.musicSkill})</h3>
            <div class="action-list">
              <button class="action-row" id="dropAlbumBtn" ${p.cashUsd < 35000 ? "disabled" : ""}>
                <div class="action-row-main"><strong>Record &amp; Drop Studio Album</strong><span>Production cost ${formatMoney(35000, p.countryId)} · Royalties + Fame</span></div>
                <div class="action-row-meta">Release</div>
              </button>
              <button class="action-row" id="worldTourBtn" ${p.cashUsd < 180000 ? "disabled" : ""}>
                <div class="action-row-main"><strong>Launch Stadium World Tour</strong><span>Tour cost ${formatMoney(180000, p.countryId)} · Massive revenue &amp; Grammy odds</span></div>
                <div class="action-row-meta">Tour</div>
              </button>
            </div>
          </div>
        ` : ""}
        ${["ceo", "doctor", "lawyer", "pilot", "scientist", "architect", "chef", "military", "creator"].includes(ac.track) ? `
          <div class="panel-section">
            <h3>💼 Professional Ladder &amp; Performance (${ac.performance}%)</h3>
            <div class="action-list">
              <button class="action-row" id="seekPromoBtn">
                <div class="action-row-main"><strong>Apply for Promotion</strong><span>Current: ${esc(ac.jobTitle)} (${formatMoney(ac.salaryUsd, p.countryId)}/yr)</span></div>
                <div class="action-row-meta">Promote</div>
              </button>
              <button class="action-row" id="overtimeBtn" ${state.flags.usedActionsThisYear.overtime ? "disabled" : ""}>
                <div class="action-row-main"><strong>Work Overtime</strong><span>Boost Performance +12% &amp; Exec Skill +4 (Health -4)</span></div>
                <div class="action-row-meta">${state.flags.usedActionsThisYear.overtime ? "Done" : "Hustle"}</div>
              </button>
              ${p.age >= 55 && !ac.pensionUsd ? `<button class="action-row" id="pensionRetireBtn">
                <div class="action-row-main"><strong>Retire with Lifetime Pension</strong><span>Receive 45% of salary every year for life</span></div>
                <div class="action-row-meta">Retire</div>
              </button>` : ""}
            </div>
          </div>
        ` : ""}
        ${ac.track === "lawyer" ? (() => {
          const cd = ensureDeepCareerFields(state);
          return `<div class="panel-section">
            <h3>⚖️ Courtroom Trials &amp; Cases (${cd.casesWon}W – ${cd.casesLost}L)</h3>
            <div class="action-list">
              ${LEGAL_CASES.map((cs) => `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:155px"><strong>${cs.name}</strong><span>Fee: ${formatMoney(cs.feeUsd, p.countryId)} · Rep +${cs.repGain}</span></div>
                <div style="display:flex;gap:5px">
                  <button class="btn btn-sm btn-emerald" data-case="${cs.id}" data-strat="cross">Argue Trial</button>
                  <button class="btn btn-sm btn-gold" data-case="${cs.id}" data-strat="settle">Settle</button>
                </div>
              </div>`).join("")}
            </div>
          </div>`;
        })() : ""}
        ${ac.track === "doctor" ? (() => {
          const cd = ensureDeepCareerFields(state);
          return `<div class="panel-section">
            <h3>🩺 High-Stakes Surgeries (${cd.surgeriesDone} Done)</h3>
            <div class="action-list">
              ${SURGERIES_LIST.map((sg) => `<button class="action-row" data-surg="${sg.id}">
                <div class="action-row-main"><strong>${sg.name}</strong><span>Merit Bonus +${formatMoney(sg.bonusUsd, p.countryId)} · Rep +${sg.rep}</span></div>
                <div class="action-row-meta">Operate</div>
              </button>`).join("")}
              <button class="action-row" id="openClinicBtn" ${cd.privateClinic ? "disabled" : ""}>
                <div class="action-row-main"><strong>Open Private Specialty Clinic</strong><span>Generates +${formatMoney(450000, p.countryId)}/yr passive income</span></div>
                <div class="action-row-meta">${cd.privateClinic ? "Owned ✓" : formatMoney(1800000, p.countryId)}</div>
              </button>
            </div>
          </div>`;
        })() : ""}
        ${ac.track === "ceo" ? `<div class="panel-section">
          <h3>🦈 CEO Boardroom &amp; M&amp;A</h3>
          <div class="action-list">
            <button class="action-row" data-ceomove="earnings"><div class="action-row-main"><strong>Host Quarterly Earnings Call</strong><span>Beat guidance for RSU stock bonus</span></div><div class="action-row-meta">Present</div></button>
            <button class="action-row" data-ceomove="ma"><div class="action-row-main"><strong>Execute Hostile M&amp;A Takeover</strong><span>Warchest ${formatMoney(750000, p.countryId)} · High synergy payout</span></div><div class="action-row-meta">Acquire</div></button>
          </div>
        </div>` : ""}
        ${["pilot", "scientist", "architect", "chef", "military", "creator", "musician"].includes(ac.track) ? `<div class="panel-section">
          <h3>⭐ Signature Career Milestone</h3>
          <div class="action-list">
            <button class="action-row" id="sigCareerBtn">
              <div class="action-row-main"><strong>Execute Signature ${esc(trInfo.name)} Action</strong><span>Checkrides, Patents, Mega-Towers, Michelin Pop-Ups, Ops, Viral Drops or 100% Masters</span></div>
              <div class="action-row-meta">Execute →</div>
            </button>
          </div>
        </div>` : ""}
        <div class="panel-section">
          <h3>🎓 University, Degrees &amp; Student Loans</h3>
          <div class="action-list">
            ${DEGREES_CATALOG.map((d) => {
              const owned = ac.degrees.includes(d.id);
              const canCash = p.cashUsd >= d.costUsd;
              return `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:155px">
                  <strong>${d.name}</strong>
                  <span>${owned ? "Graduated ✓" : `Tuition: ${formatMoney(d.costUsd, p.countryId)} (Min age ${d.minAge})`}</span>
                </div>
                ${owned ? `<span class="chip chip-emerald">Earned</span>` : `<div style="display:flex;gap:5px">
                  <button class="btn btn-sm btn-emerald" data-degree="${d.id}" data-dcost="${d.costUsd}" data-loan="0" ${!canCash || p.age < d.minAge ? "disabled" : ""}>Pay Cash</button>
                  <button class="btn btn-sm btn-gold" data-degree="${d.id}" data-dcost="${d.costUsd}" data-loan="1" ${p.age < d.minAge ? "disabled" : ""}>Student Loan</button>
                </div>`}
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <h3>🔄 Switch Real-World Career (Age &amp; Degree Gated)</h3>
          <div class="action-list">
            ${Object.values(ALT_CAREER_TRACKS).map((t) => {
              const chk = canEnterCareerTrack(state, t.id);
              return `<button class="action-row" data-switchtrack="${t.id}" ${ac.track === t.id || !chk.ok ? "disabled" : ""}>
                <div class="action-row-main"><strong>${t.icon} ${t.name}</strong><span>${chk.ok ? t.desc : `🔒 ${chk.reason}`}</span></div>
                <div class="action-row-meta">${ac.track === t.id ? "Current" : chk.ok ? "Switch" : "Locked"}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
      `;
      body.querySelectorAll("[data-audition]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = auditionForFilm(state, btn.dataset.audition);
          toast(r2.msg, r2.ok ? "gold" : "bad");
          addLog(state, r2.msg, r2.ok ? "gold" : "neutral", "Cinema");
          saveGame(state); renderAll();
        };
      });
      body.querySelectorAll("[data-produce]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = greenlightProducedMovie(state, btn.dataset.produce);
          toast(r2.msg, r2.ok ? "gold" : "bad");
          addLog(state, r2.msg, r2.ok ? "gold" : "bad", "Studio");
          saveGame(state); renderAll();
        };
      });
      const dab = $("dropAlbumBtn");
      if (dab) dab.onclick = () => {
        const r2 = releaseMusicAlbum(state, false);
        toast(r2.msg, r2.ok ? "gold" : "bad");
        if (r2.ok) addLog(state, r2.msg, "gold", "Music");
        saveGame(state); renderAll();
      };
      const wtb = $("worldTourBtn");
      if (wtb) wtb.onclick = () => {
        const r2 = releaseMusicAlbum(state, true);
        toast(r2.msg, r2.ok ? "gold" : "bad");
        if (r2.ok) addLog(state, r2.msg, "gold", "Tour");
        saveGame(state); renderAll();
      };
      const spb = $("seekPromoBtn");
      if (spb) spb.onclick = () => {
        const r2 = seekPromotion(state);
        toast(r2.msg, r2.ok ? "good" : "bad");
        if (r2.ok) addLog(state, r2.msg, "good", "Promotion");
        saveGame(state); renderAll();
      };
      const otb = $("overtimeBtn");
      if (otb) otb.onclick = () => {
        if (!useActionOnce("overtime")) return;
        const r2 = workOvertimeAction(state);
        toast(r2.msg, "good");
        saveGame(state); renderAll();
      };
      const prb = $("pensionRetireBtn");
      if (prb) prb.onclick = () => {
        const r2 = retireWithPension(state);
        toast(r2.msg, r2.ok ? "gold" : "bad");
        if (r2.ok) addLog(state, r2.msg, "gold", "Pension");
        saveGame(state); renderAll();
      };
      body.querySelectorAll("[data-case]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = argueCourtCase(state, btn.dataset.case, btn.dataset.strat);
          toast(r2.msg, r2.ok ? "gold" : "bad");
          addLog(state, r2.msg, r2.ok ? "gold" : "bad", "Courtroom");
          saveGame(state); renderAll();
        };
      });
      body.querySelectorAll("[data-surg]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = performSurgeryAction(state, btn.dataset.surg);
          toast(r2.msg, r2.ok ? "good" : "bad");
          addLog(state, r2.msg, r2.ok ? "good" : "bad", "Surgery");
          saveGame(state); renderAll();
        };
      });
      const ocb = $("openClinicBtn");
      if (ocb) ocb.onclick = () => {
        const r2 = openPrivateClinic(state);
        toast(r2.msg, r2.ok ? "gold" : "bad");
        if (r2.ok) addLog(state, r2.msg, "gold", "Hospital");
        saveGame(state); renderAll();
      };
      body.querySelectorAll("[data-ceomove]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = runCeoBoardroomAction(state, btn.dataset.ceomove);
          toast(r2.msg, r2.ok ? "gold" : "bad");
          addLog(state, r2.msg, r2.ok ? "gold" : "bad", "Boardroom");
          saveGame(state); renderAll();
        };
      });
      const scb = $("sigCareerBtn");
      if (scb) scb.onclick = () => {
        const r2 = runTrackSignatureAction(state);
        toast(r2.msg, r2.ok ? "gold" : "bad");
        if (r2.ok) addLog(state, r2.msg, "gold", "Career");
        saveGame(state); renderAll();
      };
      body.querySelectorAll("[data-degree]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = enrollDegree(state, btn.dataset.degree, Number(btn.dataset.dcost), btn.dataset.loan === "1");
          toast(r2.msg, r2.ok ? "good" : "bad");
          if (r2.ok) addLog(state, r2.msg, "good", "Education");
          saveGame(state); renderAll();
        };
      });
      body.querySelectorAll("[data-switchtrack]").forEach((btn) => {
        btn.onclick = () => {
          const r2 = switchCareerTrack(state, btn.dataset.switchtrack);
          toast(r2.msg, r2.ok ? "gold" : "bad");
          if (r2.ok) addLog(state, `🔄 ${r2.msg}`, "gold", "Career");
          saveGame(state); renderAll();
        };
      });
      return;
    }
    title.textContent = state.retired ? "Post-Career & Legacy" : "Cricket Career & Training";
    const s = p.skills;
    const skillRows = [
      ["Batting", s.batting, "fill-emerald"],
      ["Bowling", s.bowling, "fill-sky"],
      ["Fielding", s.fielding, "fill-amber"],
      ["Fitness", s.fitness, "fill-emerald"],
      ["Temperament", s.temperament, "fill-violet"],
    ]
      .map(
        ([label, val, cls]) => `
        <div class="skill-row">
          <span class="sk-name">${label}</span>
          <div class="bar-track"><div class="bar-fill ${cls}" style="width:${val}%"></div></div>
          <span class="sk-val">${val}</span>
        </div>`
      )
      .join("");

    if (state.retired) {
      const dp = ensureDeepFields(state);
      body.innerHTML = `
        <div class="panel-section">
          <h3>Active Post-Retirement Career &amp; Governance</h3>
          <p style="margin:0;font-size:12.5px;color:var(--muted)">
            Role: <strong>${esc(state.postCareer ? state.postCareer.name : "Retired Legend")}</strong>
            ${dp.governanceRole ? ` · <span class="chip chip-gold">${dp.governanceRole === "icc_chair" ? "ICC Chairman" : `${c.board} President`}</span>` : ""}
          </p>
          <div class="action-list">
            <button class="action-row" id="activeCoachBtn" ${state.flags.usedActionsThisYear.coach_season ? "disabled" : ""}>
              <div class="action-row-main"><strong>Coach &amp; Manage Matchday Tactics</strong><span>Lead a squad through the season for bonuses &amp; rep</span></div>
              <div class="action-row-meta">${state.flags.usedActionsThisYear.coach_season ? "Coached" : "Manage →"}</div>
            </button>
            <button class="action-row" id="runBoardPresBtn" ${dp.governanceRole || p.fame < 55 || p.reputation < 60 ? "disabled" : ""}>
              <div class="action-row-main"><strong>Run for ${c.board} President</strong><span>Need 55 Fame &amp; 60 Rep · +${formatMoney(350000, p.countryId)}/yr</span></div>
              <div class="action-row-meta">${dp.governanceRole === "board_pres" ? "Elected ✓" : "Elect"}</div>
            </button>
            <button class="action-row" id="runIccChairBtn" ${dp.governanceRole === "icc_chair" || p.fame < 75 || p.reputation < 70 ? "disabled" : ""}>
              <div class="action-row-main"><strong>Run for ICC Chairman</strong><span>Need 75 Fame &amp; 70 Rep · +${formatMoney(650000, p.countryId)}/yr</span></div>
              <div class="action-row-meta">${dp.governanceRole === "icc_chair" ? "Chair ✓" : "Elect"}</div>
            </button>
          </div>
        </div>
        <div class="panel-section">
          <h3>🎙️ Commentary Box &amp; 🏛️ Politics</h3>
          <div class="action-list">
            ${COMMENTARY_NETWORKS.map((net) => {
              const v12 = ensureMatchEngineFields(state);
              const active = v12.commentary?.network === net.name;
              const locked = p.fame < net.minFame || v12.commentary?.fired;
              return `<button class="action-row" data-comm="${net.id}" ${active || locked ? "disabled" : ""}>
                <div class="action-row-main"><strong>${net.name}</strong><span>TV Punditry Contract · ${formatMoney(net.salaryUsd, p.countryId)}/yr</span></div>
                <div class="action-row-meta">${active ? "On Air" : locked ? `Fame ${net.minFame}+` : "Sign"}</div>
              </button>`;
            }).join("")}
            <button class="action-row" id="runMayorBtn" ${state.v12?.politics?.role ? "disabled" : ""}>
              <div class="action-row-main"><strong>Run for City Mayor</strong><span>Campaign cost ${formatMoney(90000, p.countryId)} · ${formatMoney(140000, p.countryId)}/yr</span></div>
              <div class="action-row-meta">${state.v12?.politics?.role === "City Mayor" ? "In Office" : "Campaign"}</div>
            </button>
            <button class="action-row" id="runMpBtn" ${state.v12?.politics?.role ? "disabled" : ""}>
              <div class="action-row-main"><strong>Run for Member of Parliament</strong><span>Campaign cost ${formatMoney(250000, p.countryId)} · ${formatMoney(210000, p.countryId)}/yr</span></div>
              <div class="action-row-meta">${state.v12?.politics?.role === "Member of Parliament" ? "In Office" : "Campaign"}</div>
            </button>
            ${state.v12?.politics?.role ? `<button class="action-row" id="passBillBtn" ${state.flags.usedActionsThisYear.sports_bill ? "disabled" : ""}>
              <div class="action-row-main"><strong>Pass Youth Sports &amp; Stadium Bill</strong><span>Approval: ${state.v12.politics.approval}% · Bills: ${state.v12.politics.billsPassed}</span></div>
              <div class="action-row-meta">${state.flags.usedActionsThisYear.sports_bill ? "Passed" : "Propose"}</div>
            </button>` : ""}
          </div>
        </div>
        <div class="panel-section">
          <h3>Post-Retirement Role</h3>
          <div class="action-list">
            ${POST_CAREER_PATHS.map((job) => {
              const locked = p.fame < job.minFame;
              const current = state.postCareer && state.postCareer.id === job.id;
              return `<button class="action-row" data-postjob="${job.id}" ${locked || current ? "disabled" : ""}>
                <div class="action-row-main">
                  <strong>${job.name}</strong>
                  <span>${job.desc}${locked ? ` (Need ${job.minFame} Fame)` : ""}</span>
                </div>
                <div class="action-row-meta">${current ? "Active" : formatMoney(job.salaryUsd, p.countryId) + "/yr"}</div>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      const acb = $("activeCoachBtn");
      if (acb) acb.onclick = () => {
        if (!useActionOnce("coach_season")) return;
        const res = runCoachingSeasonAction(state);
        if (res) toast(res.msg, res.tone);
        saveGame(state); renderAll();
      };
      const rbp = $("runBoardPresBtn");
      if (rbp) rbp.onclick = () => {
        const res = runForGovernanceOffice(state, "board_pres");
        if (res) toast(res.msg, res.tone);
        saveGame(state); renderAll();
      };
      const ric = $("runIccChairBtn");
      if (ric) ric.onclick = () => {
        const res = runForGovernanceOffice(state, "icc_chair");
        if (res) toast(res.msg, res.tone);
        saveGame(state); renderAll();
      };
      body.querySelectorAll("[data-comm]").forEach((btn) => {
        btn.onclick = () => {
          const net = COMMENTARY_NETWORKS.find((x) => x.id === btn.dataset.comm);
          if (!net) return;
          const v12 = ensureMatchEngineFields(state);
          v12.commentary.network = net.name;
          v12.commentary.salaryUsd = net.salaryUsd;
          addLog(state, `🎙️ Signed TV commentary contract with <strong>${net.name}</strong> (${formatMoney(net.salaryUsd, p.countryId)}/yr).`, "good", "Punditry");
          toast(`Joined ${net.name}!`, "good");
          saveGame(state); renderAll();
        };
      });
      const rmb = $("runMayorBtn");
      if (rmb) rmb.onclick = () => {
        const r = runPoliticalCampaign(state, "mayor");
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Politics");
        saveGame(state); renderAll();
      };
      const rmpb = $("runMpBtn");
      if (rmpb) rmpb.onclick = () => {
        const r = runPoliticalCampaign(state, "parliament");
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Politics");
        saveGame(state); renderAll();
      };
      const pbb = $("passBillBtn");
      if (pbb) pbb.onclick = () => {
        if (!useActionOnce("sports_bill")) return;
        const r = passSportsBill(state);
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, r.msg, "good", "Politics");
        saveGame(state); renderAll();
      };
      body.querySelectorAll("[data-postjob]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const job = POST_CAREER_PATHS.find((j) => j.id === btn.dataset.postjob);
          state.postCareer = job;
          addLog(state, `Started a new chapter as <strong>${job.name}</strong> (${formatMoney(job.salaryUsd, p.countryId)}/yr).`, "good", "Post-Career");
          toast(`Joined as ${job.name}!`, "good");
          saveGame(state);
          renderAll();
        });
      });
      return;
    }

    const rm = ensureRealismFields(state);
    body.innerHTML = `
      <div class="brand-banner" style="background:linear-gradient(135deg,rgba(56,189,248,0.14),rgba(16,185,129,0.08))">
        <div class="brand-banner-head" style="justify-content:space-between">
          <div>
            <strong style="font-size:14.5px">${esc(c.boardFull || c.board)} (${esc(c.board)})</strong>
            <div style="font-size:11px;color:var(--muted)">Jersey <b>#${rm.jerseyNumber}</b> · ${esc(c.domesticLeague)} · ${esc(c.franchiseFull)}</div>
          </div>
          <span class="chip chip-sky">${state.career.centralContractTier ? `Grade ${state.career.centralContractTier}` : "Uncontracted"}</span>
        </div>
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Central</span><strong style="font-size:12px;color:var(--emerald)">${formatMoney(state.career.centralContractUsd || 0, p.countryId)}</strong></div>
          <div class="stat-box"><span>${esc(c.franchiseLeague)}</span><strong style="font-size:12px;color:var(--amber)">${formatMoney(state.career.franchiseSalaryUsd || 0, p.countryId)}</strong></div>
          <div class="stat-box"><span>Domestic</span><strong style="font-size:12px">${formatMoney(state.career.domesticSalaryUsd || 0, p.countryId)}</strong></div>
          <div class="stat-box"><span>Selector Trust</span><strong style="font-size:12px;color:${rm.selectorTrust >= 55 ? "var(--emerald)" : "var(--danger)"}">${rm.selectorTrust}%</strong></div>
          <div class="stat-box"><span>Chemistry</span><strong style="font-size:12px">${rm.squadChemistry}%</strong></div>
          <div class="stat-box"><span>Fatigue</span><strong style="font-size:12px;color:${rm.fatigue >= 70 ? "var(--danger)" : "var(--sky)"}">${rm.fatigue}%</strong></div>
        </div>
        <div class="trophy-grid">
          ${rm.capNumbers.test ? `<span class="chip chip-subtle">Test Cap #${rm.capNumbers.test}</span>` : ""}
          ${rm.capNumbers.odi ? `<span class="chip chip-sky">ODI Cap #${rm.capNumbers.odi}</span>` : ""}
          ${rm.capNumbers.t20i ? `<span class="chip chip-emerald">T20I Cap #${rm.capNumbers.t20i}</span>` : ""}
        </div>
        <div class="input-with-btn">
          <input id="jerseyInp" type="number" min="1" max="99" value="${rm.jerseyNumber}" placeholder="Jersey #1-99" style="max-width:120px" />
          <button class="btn btn-sm btn-sky" id="saveJerseyBtn">Set Jersey #</button>
          <button class="btn btn-sm btn-emerald" id="yoyoTestBtn" ${state.flags.usedActionsThisYear.yoyo_test ? "disabled" : ""}>${state.flags.usedActionsThisYear.yoyo_test ? "Yo-Yo Done" : "Yo-Yo Test"}</button>
        </div>
      </div>
      ${(state.career.formatsActive.test || state.career.formatsActive.odi || state.career.formatsActive.t20i) ? `<div class="panel-section">
        <h3>Manage Format Workload (Individual Retirement)</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
          ${["test", "odi", "t20i"].map((fmt) => {
            const active = state.career.formatsActive[fmt];
            return `<button class="btn btn-sm ${active ? "btn-danger" : ""}" data-retfmt="${fmt}" ${!active ? "disabled" : ""}>${active ? `Quit ${fmt.toUpperCase()}` : `${fmt.toUpperCase()} Off`}</button>`;
          }).join("")}
        </div>
      </div>` : ""}
      <div class="panel-section">
        <h3>Core Attributes (Potential: ${p.potential})</h3>
        ${skillRows}
      </div>
      <div class="panel-section">
        <h3>Yearly Training (1 per drill/year)</h3>
        <div class="action-list">
          ${[
            ["bat", "Batting Net Session", "Sharpen timing, power & spin play", "Batting +2..4"],
            ["bowl", "Bowling Spot Drills", "Improve seam, pace, line & variations", "Bowling +2..4"],
            ["fit", "Strength & Conditioning", "Boost stamina & lower injury risk", "Fitness +3 · Health +5"],
            ["mind", "Sports Psychologist", "Build composure under pressure", "Temp +3 · Form +6"],
            ["field", "High-Catching & Agility", "Reflexes, diving & throwing accuracy", "Fielding +3"],
          ]
            .map(([k, t, sub, meta]) => {
              const used = !!state.flags.usedActionsThisYear[`tr_${k}`];
              return `<button class="action-row" data-train="${k}" ${used ? "disabled" : ""}>
                <div class="action-row-main"><strong>${t}</strong><span>${sub}</span></div>
                <div class="action-row-meta">${used ? "Done" : meta}</div>
              </button>`;
            })
            .join("")}
        </div>
      </div>
      <div class="panel-section">
        <h3>Overseas T20 League Hopping (NOCs)</h3>
        <div class="action-list">
          ${EXTRA_LEAGUES.map((lg) => {
            const dp = ensureDeepFields(state);
            const played = (dp.extraLeaguesThisYear || []).includes(lg.id);
            const locked = p.ovr < lg.minOvr || p.age < 18 || p.suspensionYears > 0 || !!p.injury;
            return `<button class="action-row" data-extralg="${lg.id}" ${played || locked ? "disabled" : ""}>
              <div class="action-row-main"><strong>${lg.name}</strong><span>+${lg.matches} T20s, stats &amp; ${formatMoney(lg.payUsd, p.countryId)} (adds fatigue)</span></div>
              <div class="action-row-meta">${played ? "Played" : locked ? `OVR ${lg.minOvr}+` : "Fly & Play"}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
      <div class="panel-section">
        <h3>Live Action, Gear &amp; Technique</h3>
        <div class="action-list">
          ${(() => {
            const v12 = ensureMatchEngineFields(state);
            const dr = ensureDramaFields(state);
            const tour = v12.lastTour;
            return `
              <div class="log-entry cricket" style="margin-bottom:6px">
                <strong>Tour Pitch:</strong> ${esc(tour.venue)} — ${esc(tour.pitch)} · <strong>Dressing Room:</strong> ${dr.dressingChemistry}%
              </div>
              ${v12.technicalSlump ? `<button class="action-row" id="fixSlumpMentorBtn">
                <div class="action-row-main"><strong style="color:var(--danger)">Fix Slump: ${esc(v12.technicalSlump)}</strong><span>Hire specialist batting/bowling mentor (${formatMoney(25000, p.countryId)})</span></div>
                <div class="action-row-meta">Fix Now</div>
              </button>` : ""}
              <button class="action-row" id="clutchOverBtn" ${p.age < 15 || p.suspensionYears > 0 || state.flags.usedActionsThisYear.clutch_over ? "disabled" : ""}>
                <div class="action-row-main"><strong>Play Interactive 6-Ball Clutch Over</strong><span>Ball-by-ball tactics on ${esc(tour.pitch)} for MoTM &amp; Trophy Cabinet</span></div>
                <div class="action-row-meta">${state.flags.usedActionsThisYear.clutch_over ? "Played" : "Play Live"}</div>
              </button>
              <button class="action-row" id="upgradeWillowBtn" ${v12.gear.willow === "pro_bespoke" ? "disabled" : ""}>
                <div class="action-row-main"><strong>Upgrade Bat Willow (${esc(WILLOW_GRADES.find((w) => w.id === v12.gear.willow)?.name || "Kashmir")})</strong><span>Next grade boosts batting timing &amp; power</span></div>
                <div class="action-row-meta">${v12.gear.willow === "pro_bespoke" ? "Maxed" : "Upgrade"}</div>
              </button>
              ${BAT_SPONSORS.slice(0, 3).map((bs) => {
                const active = v12.gear.batSponsor === bs.id;
                const locked = p.fame < bs.minFame;
                return `<button class="action-row" data-batspon="${bs.id}" ${active || locked ? "disabled" : ""}>
                  <div class="action-row-main"><strong>Bat Sticker: ${bs.name}</strong><span>+${formatMoney(bs.annualUsd, p.countryId)}/yr · Form +${bs.formBonus}</span></div>
                  <div class="action-row-meta">${active ? "Signed" : locked ? `Fame ${bs.minFame}+` : "Sign"}</div>
                </button>`;
              }).join("")}
              ${!v12.dualRole && p.age >= 20 ? `<button class="action-row" id="evolveRoleBtn">
                <div class="action-row-main"><strong>Reinvent / Add Dual Role</strong><span>Become T20 Finisher, Part-Time Spin, or Backup Keeper</span></div>
                <div class="action-row-meta">Evolve</div>
              </button>` : ""}
              ${AGENT_TIERS.map((ag) => {
                const active = dr.agentTier === ag.id;
                return `<button class="action-row" data-agent="${ag.id}" ${active ? "disabled" : ""}>
                  <div class="action-row-main"><strong>Agent: ${ag.name}</strong><span>${Math.round(ag.cut * 100)}% cut · Retainer ${formatMoney(ag.feeUsd, p.countryId)}</span></div>
                  <div class="action-row-meta">${active ? "Active" : "Hire"}</div>
                </button>`;
              }).join("")}
            `;
          })()}
          <button class="action-row" id="manualMatchBtn" ${p.age < 12 || p.suspensionYears > 0 || state.flags.usedActionsThisYear.manual_match ? "disabled" : ""}>
            <div class="action-row-main"><strong>Play Crunch Over Challenge</strong><span>Test your nerves in a live 6-ball showdown!</span></div>
            <div class="action-row-meta">${state.flags.usedActionsThisYear.manual_match ? "Played" : "Play →"}</div>
          </button>
          ${p.age >= 28 ? `<button class="action-row" id="manualRetireBtn">
            <div class="action-row-main"><strong style="color:var(--danger)">Announce Retirement</strong><span>Lock in your legacy &amp; unlock post-career jobs</span></div>
            <div class="action-row-meta" style="color:var(--danger)">Retire</div>
          </button>` : ""}
        </div>
      </div>
      ${p.age >= 14 && p.age < 18 ? `<div class="panel-section">
        <h3>☕ Teen Part-Time Jobs (Age 14–17)</h3>
        <div class="action-list">
          ${TEEN_PART_TIME_JOBS.map((tj) => `<button class="action-row" data-teenjob="${tj.id}" ${ensureAltCareerFields(state).teenJob === tj.name ? "disabled" : ""}>
            <div class="action-row-main"><strong>${tj.name}</strong><span>Part-time pocket money while in school</span></div>
            <div class="action-row-meta">${ensureAltCareerFields(state).teenJob === tj.name ? "Active" : formatMoney(tj.payUsd, p.countryId) + "/yr"}</div>
          </button>`).join("")}
        </div>
      </div>` : ""}
      ${p.age >= 18 ? `<div class="panel-section">
        <h3>🔄 Switch to BitLife Alternate Career (Age &amp; Degree Gated)</h3>
        <div class="action-list">
          ${Object.values(ALT_CAREER_TRACKS).filter((t) => t.id !== "cricket").map((t) => {
            const chk = canEnterCareerTrack(state, t.id);
            return `<button class="action-row" data-pivottrack="${t.id}" ${!chk.ok ? "disabled" : ""}>
              <div class="action-row-main"><strong>${t.icon} ${t.name}</strong><span>${chk.ok ? t.desc : `🔒 ${chk.reason}`}</span></div>
              <div class="action-row-meta">${chk.ok ? "Switch →" : "Locked"}</div>
            </button>`;
          }).join("")}
        </div>
      </div>` : ""}
    `;

    body.querySelectorAll("[data-train]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.train;
        if (!useActionOnce(`tr_${k}`)) return;
        if (k === "bat") { p.skills.batting = clamp(p.skills.batting + randInt(2, 4), 10, p.potential); p.form = clamp(p.form + 4); toast("Batting nets sharpened!", "good"); }
        if (k === "bowl") { p.skills.bowling = clamp(p.skills.bowling + randInt(2, 4), 10, p.potential); p.form = clamp(p.form + 4); toast("Bowling rhythm locked in!", "good"); }
        if (k === "fit") { p.skills.fitness = clamp(p.skills.fitness + 3, 10, 99); p.health = clamp(p.health + 5); toast("Feeling faster & stronger!", "good"); }
        if (k === "mind") { p.skills.temperament = clamp(p.skills.temperament + 3, 10, 99); p.form = clamp(p.form + 6); toast("Mindset dialed in!", "good"); }
        if (k === "field") { p.skills.fielding = clamp(p.skills.fielding + 3, 10, 99); toast("Fielding razor sharp!", "good"); }
        syncOvr(state);
        saveGame(state);
        renderAll();
      });
    });

    const sj = $("saveJerseyBtn");
    if (sj) {
      sj.addEventListener("click", () => {
        const num = clamp(Math.round(Number($("jerseyInp").value) || rm.jerseyNumber), 1, 99);
        rm.jerseyNumber = num;
        toast(`Iconic Jersey #${num} locked in!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    const yt = $("yoyoTestBtn");
    if (yt) {
      yt.addEventListener("click", () => {
        if (!useActionOnce("yoyo_test")) return;
        const pass = p.skills.fitness >= 55 && p.health >= 65 && rm.fatigue < 82;
        rm.yoyoPassed = pass;
        if (pass) {
          rm.selectorTrust = clamp(rm.selectorTrust + 8);
          p.form = clamp(p.form + 4);
          addLog(state, `Passed the ${c.board} Yo-Yo Fitness Test easily! (+8 Selector Trust)`, "good", "Fitness");
          toast("Yo-Yo Test PASSED! (+8 Trust)", "good");
        } else {
          rm.selectorTrust = clamp(rm.selectorTrust - 8);
          p.happiness = clamp(p.happiness - 6);
          addLog(state, `Failed the ${c.board} Yo-Yo Fitness Test! Train Fitness &amp; reduce fatigue.`, "bad", "Fitness");
          toast("Yo-Yo Test FAILED (-8 Trust)", "bad");
        }
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-retfmt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fmt = btn.dataset.retfmt;
        state.career.formatsActive[fmt] = false;
        rm.retiredFormats[fmt] = true;
        rm.fatigue = Math.max(0, rm.fatigue - 18);
        addLog(state, `Announced retirement from <strong>${fmt.toUpperCase()} cricket</strong> to manage workload &amp; extend your career.`, "gold", "Format");
        toast(`Retired from ${fmt.toUpperCase()}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-extralg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lg = EXTRA_LEAGUES.find((x) => x.id === btn.dataset.extralg);
        const dp = ensureDeepFields(state);
        if (!lg || (dp.extraLeaguesThisYear || []).includes(lg.id)) return;
        // BCCI NOC realism: active Indian national players face strict NOC refusal!
        if (p.countryId === "IND" && state.career.nationalCap && !state.retired && Math.random() < 0.72) {
          addLog(state, `BCCI denied your NOC request to play in ${lg.name} to protect workload.`, "bad", "NOC Denied");
          dp.extraLeaguesThisYear.push(lg.id);
          toast("BCCI denied overseas NOC!", "bad");
          saveGame(state); renderAll();
          return;
        }
        dp.extraLeaguesThisYear.push(lg.id);
        const runs = Math.round(lg.matches * (p.skills.batting * 0.42) * (0.7 + Math.random() * 0.6));
        const wkts = Math.round(lg.matches * (p.skills.bowling * 0.018) * (0.6 + Math.random() * 0.8));
        state.stats.franchise.matches += lg.matches;
        state.stats.franchise.runs += runs;
        state.stats.franchise.wickets += wkts;
        p.cashUsd += lg.payUsd;
        p.careerEarningsUsd += lg.payUsd;
        p.fame = clamp(p.fame + 3);
        rm.fatigue = clamp(rm.fatigue + 12);
        addLog(state, `✈️ Overseas stint in <strong>${lg.name}</strong>: ${runs} runs, ${wkts} wkts · Earned <strong>${formatMoney(lg.payUsd, p.countryId)}</strong>!`, "cricket", "T20 Hop");
        toast(`Played ${lg.name}! +${formatMoney(lg.payUsd, p.countryId)}`, "gold");
        saveGame(state); renderAll();
      });
    });
    const fsBtn = $("fixSlumpMentorBtn");
    if (fsBtn) fsBtn.onclick = () => {
      const r = fixTechnicalSlump(state, "mentor");
      toast(r.msg, r.ok ? "good" : "bad");
      if (r.ok) addLog(state, r.msg, "good", "Technique");
      saveGame(state); renderAll();
    };
    const coBtn = $("clutchOverBtn");
    if (coBtn) coBtn.onclick = () => {
      if (!useActionOnce("clutch_over")) return;
      const scen = buildClutchMatchScenario(state);
      closeSheet();
      const renderClutchModal = () => {
        const scoreLine = scen.mode === "bat"
          ? `Runs: <b>${scen.runsScored}/${scen.targetRuns}</b> · Balls Left: <b>${scen.ballsLeft}</b> · Wkts Lost: ${scen.wicketsLost}`
          : `Target to Defend: <b>${scen.targetRuns}</b> · Conceded: <b>${scen.runsConceded}</b> · Balls Left: <b>${scen.ballsLeft}</b>`;
        $("eventTag").textContent = "6-Ball Clutch Over";
        $("eventTag").className = "chip chip-sky";
        $("eventAge").textContent = esc(scen.venue);
        $("eventTitle").textContent = scen.title;
        $("eventBody").innerHTML = `
          <p style="margin:0;font-size:13px">${scoreLine}</p>
          <div class="clutch-log">${scen.log.map((l) => `<div>${esc(l)}</div>`).join("")}</div>
        `;
        const choicesEl = $("eventChoices");
        choicesEl.innerHTML = "";
        const options = scen.finished
          ? [{ id: "done", label: "Continue", sub: scen.won ? "Claim MoTM plaque & fame" : "Return to pavilion" }]
          : scen.mode === "bat"
          ? [
              { id: "lofted", label: "Lofted Drive (4/6)", sub: "High reward, boundary or wicket risk" },
              { id: "rotate", label: "Rotate Strike (1/2)", sub: "Keep scoreboard ticking safely" },
              { id: "defend", label: "Defend / Place", sub: "Play with soft hands" },
            ]
          : [
              { id: "yorker", label: "Nail Yorker", sub: "Aim for the base of off stump" },
              { id: "bouncer", label: "Sharp Bouncer", sub: "Test the batter's hook shot" },
              { id: "slower", label: "Deceptive Slower", sub: "Take pace off the ball" },
            ];
        options.forEach((opt) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "choice-btn";
          b.innerHTML = `<strong>${esc(opt.label)}</strong><span>${esc(opt.sub)}</span>`;
          b.addEventListener("click", () => {
            if (opt.id === "done") {
              addLog(state, `${scen.won ? "🏆 WON" : "💔 LOST"} ${scen.title} at ${scen.venue}!`, scen.won ? "gold" : "bad", "Clutch");
              closeEventModal();
            } else {
              playClutchDelivery(state, scen, opt.id);
              renderClutchModal();
            }
          });
          choicesEl.appendChild(b);
        });
        $("eventBackdrop").classList.remove("hidden");
        $("eventBackdrop").setAttribute("aria-hidden", "false");
        modalOpen = true;
      };
      renderClutchModal();
    };
    const uwBtn = $("upgradeWillowBtn");
    if (uwBtn) uwBtn.onclick = () => {
      const v12 = ensureMatchEngineFields(state);
      const next = v12.gear.willow === "kashmir" ? WILLOW_GRADES[1] : WILLOW_GRADES[2];
      if (p.cashUsd < next.costUsd) return toast(`Need ${formatMoney(next.costUsd, p.countryId)}`, "bad");
      p.cashUsd -= next.costUsd;
      v12.gear.willow = next.id;
      toast(`Upgraded bat to ${next.name}!`, "good");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-batspon]").forEach((btn) => {
      btn.onclick = () => {
        const bs = BAT_SPONSORS.find((x) => x.id === btn.dataset.batspon);
        if (!bs) return;
        const v12 = ensureMatchEngineFields(state);
        v12.gear.batSponsor = bs.id;
        p.form = clamp(p.form + bs.formBonus);
        addLog(state, `🏏 Signed bat sticker deal with <strong>${bs.name}</strong> (+${formatMoney(bs.annualUsd, p.countryId)}/yr)!`, "good", "Gear");
        toast(`Signed ${bs.name}!`, "good");
        saveGame(state); renderAll();
      };
    });
    const erBtn = $("evolveRoleBtn");
    if (erBtn) erBtn.onclick = () => {
      const nextRole = p.role === "fast_bowler" || p.role === "spinner" ? "T20 Finisher" : Math.random() < 0.5 ? "Part-Time Spin" : "Backup Keeper";
      const msg = evolveDualRole(state, nextRole);
      addLog(state, `🔄 ${msg}`, "gold", "Evolution");
      toast(msg, "gold");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-agent]").forEach((btn) => {
      btn.onclick = () => {
        const r = hireAgentTier(state, btn.dataset.agent);
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, `💼 ${r.msg}`, "neutral", "Agent");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-teenjob]").forEach((btn) => {
      btn.onclick = () => {
        const r2 = takeTeenJob(state, btn.dataset.teenjob);
        toast(r2.msg, r2.ok ? "good" : "bad");
        if (r2.ok) addLog(state, `☕ ${r2.msg}`, "good", "Teen Job");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-pivottrack]").forEach((btn) => {
      btn.onclick = () => {
        const r2 = switchCareerTrack(state, btn.dataset.pivottrack);
        toast(r2.msg, r2.ok ? "gold" : "bad");
        if (r2.ok) addLog(state, `🔄 ${r2.msg}`, "gold", "Career");
        saveGame(state); renderAll();
      };
    });
    const mBtn = $("manualMatchBtn");
    if (mBtn) {
      mBtn.addEventListener("click", () => {
        if (!useActionOnce("manual_match")) return;
        closeSheet();
        queueModal({ type: "match", data: createKeyOverMoment(state) });
        drainModalQueue();
      });
    }
    const rBtn = $("manualRetireBtn");
    if (rBtn) {
      rBtn.addEventListener("click", () => {
        closeSheet();
        retirePlayer(false);
        drainModalQueue();
      });
    }
    return;
  }

  if (panel === "portfolio") {
    ensureEstateFields(state);
    ensureBusinessFields(state);
    title.textContent = "My Owned Assets & Businesses";
    const g = categorizeOwnedAssets(state.assets);
    const totalVal = state.assets.reduce((s, a) => s + (a.valueUsd || 0), 0);
    const totalDebt = getTotalLiabilitiesUsd(state);
    const nw = getNetWorthUsd(state);
    const isBillionaire = nw >= 1000000000;
    const cycle = getMarketCycle(state);

    const renderSimpleGroup = (heading, emoji, list) => {
      if (!list.length) return "";
      const sum = list.reduce((s, a) => s + (a.valueUsd || 0), 0);
      return `
        <div class="panel-section">
          <h3>${emoji} ${heading} (${list.length} · ${formatMoney(sum, p.countryId)})</h3>
          <div class="action-list">
            ${list.map((a) => {
              const linked = state.liabilities.find((l) => l.linkedAssetUid === a.uid);
              const cost = a.purchasePriceUsd || a.costUsd || a.valueUsd;
              const chgPct = cost > 0 ? Math.round(((a.valueUsd - cost) / cost) * 100) : 0;
              return `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:160px">
                  <strong>${esc(a.name)}</strong>
                  <span>Value <b>${formatMoney(a.valueUsd, p.countryId)}</b> (${chgPct >= 0 ? "+" : ""}${chgPct}%)${a.upkeepUsd ? ` · Upkeep ${formatMoney(a.upkeepUsd, p.countryId)}/yr` : ""}${a.annualIncomeUsd ? ` · Yield +${formatMoney(a.annualIncomeUsd, p.countryId)}/yr` : ""}${linked ? ` · Debt: ${formatMoney(linked.balanceUsd, p.countryId)}` : ""}</span>
                </div>
                <button class="btn btn-sm btn-danger" data-pf-sell="${a.uid}">Sell</button>
              </div>`;
            }).join("")}
          </div>
        </div>
      `;
    };

    const bizHtml = g.businesses.length
      ? `<div class="panel-section">
          <h3>🏢 Owned Businesses &amp; Staff Management (${g.businesses.length})</h3>
          <div class="action-list">
            ${g.businesses.map((b) => {
              const linked = state.liabilities.find((l) => l.linkedAssetUid === b.uid);
              const expCost = Math.round((b.costUsd || 200000) * 0.65 * (b.level || 1));
              const staffCost = 14000;
              const gmCost = 45000;
              const bonusCost = Math.max(8000, Math.round((b.staffCount || 4) * 1800));
              return `<div class="brand-banner" style="padding:11px 12px;gap:7px">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                  <div>
                    <strong style="font-size:14px">${esc(b.name)} <span class="chip chip-sky">Lv.${b.level || 1}/5</span></strong>
                    <div style="font-size:11.5px;color:var(--muted)">
                      Val ${formatMoney(b.valueUsd, p.countryId)} · Profit <b style="color:${b.annualIncomeUsd >= 0 ? "var(--emerald)" : "var(--danger)"}">${formatMoney(b.annualIncomeUsd || 0, p.countryId)}/yr</b>
                      ${linked ? ` · Loan ${formatMoney(linked.balanceUsd, p.countryId)}` : ""}
                    </div>
                    <div style="font-size:11px;color:var(--bl-teal);font-weight:700;margin-top:2px">
                      Staff: ${b.staffCount || 4} · Morale: ${b.morale || 75}% · GM: ${b.managerHired ? "Hired ✓" : "None"}
                    </div>
                  </div>
                  <button class="btn btn-sm btn-danger" data-pf-sell="${b.uid}">Sell</button>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap">
                  <button class="btn btn-sm btn-emerald" data-biz-staff="${b.uid}" ${p.cashUsd < staffCost ? "disabled" : ""}>+4 Staff (${formatMoney(staffCost, p.countryId)})</button>
                  <button class="btn btn-sm btn-sky" data-biz-bonus="${b.uid}" ${p.cashUsd < bonusCost ? "disabled" : ""}>Bonus (${formatMoney(bonusCost, p.countryId)})</button>
                  ${!b.managerHired ? `<button class="btn btn-sm btn-gold" data-biz-gm="${b.uid}" ${p.cashUsd < gmCost ? "disabled" : ""}>Hire GM (${formatMoney(gmCost, p.countryId)})</button>` : ""}
                  ${(b.level || 1) < 5 ? `<button class="btn btn-sm btn-primary" data-biz-expand="${b.uid}" ${p.cashUsd < expCost ? "disabled" : ""}>Expand Lv.${(b.level || 1) + 1} (${formatMoney(expCost, p.countryId)})</button>` : `<span class="chip chip-gold">Max Lv.5</span>`}
                </div>
              </div>`;
            }).join("")}
          </div>
        </div>`
      : "";

    body.innerHTML = `
      ${isBillionaire ? `<div class="brand-banner" style="background:#fff9e6;border-color:#eab308;text-align:center"><strong style="color:#854d0e;font-size:14px">👑 BILLIONAIRE CRICKET DYNASTY</strong></div>` : ""}
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Total Assets</span><strong style="color:var(--emerald)">${formatMoney(totalVal, p.countryId)}</strong></div>
        <div class="stat-box"><span>Liabilities</span><strong style="color:${totalDebt > 0 ? "var(--danger)" : "var(--muted)"}">${formatMoney(totalDebt, p.countryId)}</strong></div>
        <div class="stat-box"><span>Net Worth</span><strong>${formatMoney(nw, p.countryId)}</strong></div>
      </div>
      ${(state.empire && state.empire.ownedTeams && state.empire.ownedTeams.length) ? `<div class="panel-section">
        <h3>🏆 Owned League Franchise Teams (${state.empire.ownedTeams.length})</h3>
        <div class="action-list">
          ${state.empire.ownedTeams.map((tm) => `<div class="action-row" style="cursor:default">
            <div class="action-row-main">
              <strong>${esc(tm.name)} <span class="chip chip-sky">${esc(tm.league)}</span></strong>
              <span>Stake: ${tm.stakePct}% · Val ${formatMoney(tm.valuationUsd, p.countryId)} · +${formatMoney(Math.round(tm.annualProfitUsd * tm.stakePct / 100), p.countryId)}/yr</span>
            </div>
            <span class="chip chip-gold">Owner</span>
          </div>`).join("")}
        </div>
      </div>` : ""}
      ${state.assets.length === 0 && !(state.empire?.ownedTeams?.length)
        ? `<div class="log-entry">You don't own any assets yet. Head to <strong>Assets → Cars / Homes / Jets / Yachts / Businesses</strong> to start building your fortune!</div>`
        : `${renderSimpleGroup("Cars Garage", "🚗", g.cars)}
           ${renderSimpleGroup("Villas, Homes & Palaces", "🏰", g.homes)}
           ${renderSimpleGroup("Private Jets Hangar", "✈️", g.jets)}
           ${renderSimpleGroup("Superyachts Marina", "🛥️", g.yachts)}
           ${renderSimpleGroup("Watches, Art & Collectibles", "⌚", g.watchesAndCollectibles)}
           ${renderSimpleGroup("Ultra Luxury", "💎", g.ultraLuxury)}
           ${bizHtml}
           ${renderSimpleGroup("Investments & Grounds", "📈", g.investments)}`}
      <button class="btn btn-sky" id="goShopFromPf">Shop Cars, Homes &amp; Businesses →</button>
    `;

    const gs = body.querySelector("#goShopFromPf");
    if (gs) gs.addEventListener("click", () => { moneySubTab = "cars"; openSheet("money"); });

    body.querySelectorAll("[data-pf-sell]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.pfSell;
        const a = state.assets.find((x) => x.uid === uid);
        if (!a) return;
        const linked = state.liabilities.find((l) => l.linkedAssetUid === uid);
        const payoff = linked ? linked.balanceUsd : 0;
        p.cashUsd += a.valueUsd - payoff;
        state.assets = state.assets.filter((x) => x.uid !== uid);
        if (linked) state.liabilities = state.liabilities.filter((l) => l.uid !== linked.uid);
        addLog(state, `Sold <strong>${a.name}</strong> for ${formatMoney(a.valueUsd, p.countryId)}${payoff ? ` (settled ${formatMoney(payoff, p.countryId)} debt)` : ""}.`, "good", "Sold");
        toast(`Sold ${a.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-biz-staff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = state.assets.find((x) => x.uid === btn.dataset.bizStaff);
        if (!b || p.cashUsd < 14000) return;
        p.cashUsd -= 14000;
        b.staffCount = (b.staffCount || 4) + 4;
        recalcBusinessProfit(b, cycle.bizMult);
        toast(`Hired +4 staff at ${b.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-biz-bonus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = state.assets.find((x) => x.uid === btn.dataset.bizBonus);
        if (!b) return;
        const cost = Math.max(8000, Math.round((b.staffCount || 4) * 1800));
        if (p.cashUsd < cost) return;
        p.cashUsd -= cost;
        b.morale = clamp((b.morale || 75) + 18);
        recalcBusinessProfit(b, cycle.bizMult);
        toast(`Staff morale jumped to ${b.morale}%!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-biz-gm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = state.assets.find((x) => x.uid === btn.dataset.bizGm);
        if (!b || p.cashUsd < 45000) return;
        p.cashUsd -= 45000;
        b.managerHired = true;
        b.morale = clamp((b.morale || 75) + 8);
        recalcBusinessProfit(b, cycle.bizMult);
        toast(`Hired GM at ${b.name} (+20% profit)!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-biz-expand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = state.assets.find((x) => x.uid === btn.dataset.bizExpand);
        if (!b || (b.level || 1) >= 5) return;
        const expCost = Math.round((b.costUsd || 200000) * 0.65 * (b.level || 1));
        if (p.cashUsd < expCost) return;
        p.cashUsd -= expCost;
        b.level = (b.level || 1) + 1;
        b.valueUsd = Math.round(b.valueUsd * 1.45);
        recalcBusinessProfit(b, cycle.bizMult);
        addLog(state, `🚀 Expanded <strong>${b.name}</strong> to <strong>Lv.${b.level}</strong>! Annual profit &amp; valuation surged.`, "gold", "Expansion");
        toast(`${b.name} expanded to Lv.${b.level}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  if (panel === "money") {
    ensureEstateFields(state);
    title.textContent = "Money, Cars, Homes & Economy";
    const inc = getAnnualIncomeBreakdown(state);
    const totalDebt = getTotalLiabilitiesUsd(state);
    const ec = ensureEconomy(state);
    const cycle = getMarketCycle(state);
    const allBuyable = [...REAL_CARS, ...REAL_HOMES, ...REAL_JETS, ...REAL_YACHTS, ...ASSETS_CATALOG, ...EXTRA_LUXURY_ASSETS, ...LUXURY_EMPIRE_EXTRAS, ...CRICKET_BUSINESSES];
    const priceOf = (raw) => getInflationAdjustedCost(raw.costUsd, state);

    const subTabs = `
      <div class="empire-strip" style="padding:2px 0;border-bottom:none;background:transparent">
        ${[
          ["cashflow", "Cashflow"],
          ["stocks", "Stocks"],
          ["cars", "Cars"],
          ["homes", "Villas & Homes"],
          ["jets", "Jets"],
          ["yachts", "Yachts"],
          ["businesses", "Businesses"],
          ["earn", "Earn"],
          ["spend", "Lifestyle"],
        ]
          .map(
            ([id, label]) =>
              `<button type="button" class="pill-nav${moneySubTab === id ? " active" : ""}" data-msub="${id}">${label}</button>`
          )
          .join("")}
        <button type="button" class="pill-nav" id="openPfFromMoney">🗂️ Owned (${state.assets.length})</button>
      </div>
    `;

    const renderCatalogRow = (a) => {
      const cost = priceOf(a);
      const owned = state.assets.filter((x) => x.id === a.id).length;
      const cantAffordCash = p.cashUsd < cost;
      const canFinance = p.age >= 18 && cost >= 40000 && a.type !== "Investment";
      const downUsd = Math.round(cost * 0.2);
      return `<div class="action-row" style="cursor:default;flex-wrap:wrap">
        <div class="action-row-main" style="flex:1;min-width:160px">
          <strong>${a.name}${owned ? ` (×${owned})` : ""}</strong>
          <span>${a.type}${a.annualIncomeUsd ? ` · +${formatMoney(Math.round(a.annualIncomeUsd * cycle.bizMult), p.countryId)}/yr` : ""}${a.upkeepUsd ? ` · Upkeep ${formatMoney(Math.round(a.upkeepUsd * ec.cpi), p.countryId)}/yr` : ""}${a.fitnessBonus ? " · +Recovery" : ""} · ${formatMoney(cost, p.countryId)}</span>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm btn-emerald" data-asset="${a.id}" ${cantAffordCash ? "disabled" : ""}>Cash</button>
          ${canFinance ? `<button class="btn btn-sm btn-gold" data-finance="${a.id}" ${p.cashUsd < downUsd ? "disabled" : ""}>Loan (${formatMoney(downUsd, p.countryId)})</button>` : ""}
        </div>
      </div>`;
    };

    let sectionHtml = "";
    if (moneySubTab === "cashflow") {
      sectionHtml = `
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Economy</span><strong style="color:${cycle.color};font-size:12.5px">${cycle.name}</strong></div>
          <div class="stat-box"><span>Inflation / CPI</span><strong style="font-size:12.5px">${(ec.inflationRate * 100).toFixed(1)}% · ${ec.cpi.toFixed(2)}×</strong></div>
          <div class="stat-box"><span>Income Tax</span><strong style="color:var(--amber);font-size:12.5px">${inc.effTaxRate}% Eff.</strong></div>
        </div>
        <div class="panel-section">
          <h3>Annual Cashflow (Net: ${formatMoney(inc.net, p.countryId)}/yr)</h3>
          <div class="table-scroll">
            <table class="data-table">
              <tbody>
                <tr><td>Domestic (${c.domesticLeague})</td><td>${formatMoney(inc.domestic, p.countryId)}</td></tr>
                <tr><td>Franchise (${c.franchiseLeague})</td><td>${formatMoney(inc.franchise, p.countryId)}</td></tr>
                <tr><td>${esc(c.board)} Central (${state.career.centralContractTier || "—"})</td><td>${formatMoney(inc.central, p.countryId)}</td></tr>
                <tr><td>Brand Sponsors (${state.career.sponsors.length})</td><td>${formatMoney(inc.sponsors, p.countryId)}</td></tr>
                ${inc.socialIncome > 0 ? `<tr><td>Social Media Creator Ads</td><td style="color:var(--emerald)">${formatMoney(inc.socialIncome, p.countryId)}</td></tr>` : ""}
                <tr><td>Businesses &amp; Assets</td><td>${formatMoney(inc.assets, p.countryId)}</td></tr>
                <tr><td>Empire Profit (Team/Stream)</td><td style="color:${inc.empireProfit >= 0 ? "var(--emerald)" : "var(--danger)"}">${formatMoney(inc.empireProfit, p.countryId)}</td></tr>
                ${inc.spouseIncome > 0 ? `<tr><td>Spouse (${esc(state.partner.job)})</td><td style="color:var(--emerald)">${formatMoney(inc.spouseIncome, p.countryId)}</td></tr>` : ""}
                ${state.retired ? `<tr><td>Post-Career Salary</td><td>${formatMoney(inc.postCareer, p.countryId)}</td></tr>` : ""}
                <tr><td>Progressive Income Tax (${inc.effTaxRate}%)</td><td style="color:var(--danger)">-${formatMoney(inc.incomeTax, p.countryId)}</td></tr>
                <tr><td>Loan / Mortgage EMIs</td><td style="color:var(--danger)">-${formatMoney(inc.debtPayments, p.countryId)}</td></tr>
                <tr><td>Agent / Upkeep / Living (CPI)</td><td style="color:var(--danger)">-${formatMoney(inc.agentFee + inc.upkeep + inc.living, p.countryId)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="panel-section">
          <h3>Liabilities &amp; Loans</h3>
          <div class="action-list">
            ${state.liabilities.length
              ? state.liabilities
                  .map(
                    (l) => `<div class="action-row" style="cursor:default">
                      <div class="action-row-main">
                        <strong>${esc(l.name)}</strong>
                        <span>${l.type} · ${Math.round((l.rate || 0.06) * 100)}% APR · EMI ${formatMoney(l.annualPaymentUsd, p.countryId)}/yr</span>
                      </div>
                      <button class="btn btn-sm btn-emerald" data-paydebt="${l.uid}" ${p.cashUsd < l.balanceUsd ? "disabled" : ""}>Pay ${formatMoney(l.balanceUsd, p.countryId)}</button>
                    </div>`
                  )
                  .join("")
              : `<div class="log-entry">Debt-free! Mortgages &amp; loans appear here and transfer to your heirs if unpaid.</div>`}
            ${p.age >= 18 ? `<button class="action-row" id="takeLoanBtn">
              <div class="action-row-main"><strong>Take Personal Bank Loan</strong><span>Instant ${formatMoney(100000, p.countryId)} cash · 8% APR (Transfers in estate!)</span></div>
              <div class="action-row-meta" style="color:var(--amber)">Borrow</div>
            </button>` : ""}
          </div>
        </div>
        ${state.assets.length ? `<div class="panel-section">
          <h3>Owned Cars, Homes &amp; Businesses (${state.assets.length})</h3>
          <div class="action-list">
            ${state.assets
              .map((a) => {
                const linked = state.liabilities.find((l) => l.linkedAssetUid === a.uid);
                return `<div class="action-row" style="cursor:default">
                  <div class="action-row-main">
                    <strong>${esc(a.name)}</strong>
                    <span>Value ${formatMoney(a.valueUsd, p.countryId)}${a.annualIncomeUsd ? ` · +${formatMoney(a.annualIncomeUsd, p.countryId)}/yr` : ""}${linked ? ` · Loan: ${formatMoney(linked.balanceUsd, p.countryId)}` : ""}</span>
                  </div>
                  <button class="btn btn-sm btn-danger" data-sellasset="${a.uid}">Sell</button>
                </div>`;
              })
              .join("")}
          </div>
        </div>` : ""}
      `;
    } else if (moneySubTab === "stocks") {
      const prices = ensureStockPrices(state);
      const dp = ensureDeepFields(state);
      const portVal = getPortfolioStockValueUsd(state);
      const allTickers = [...STOCK_TICKERS];
      if (state.empire?.streaming?.isPublic) {
        allTickers.unshift({
          ticker: state.empire.streaming.ticker,
          name: `${state.empire.streaming.name} (Your IPO!)`,
          basePrice: 10,
          divYield: 0.02,
        });
      }
      sectionHtml = `
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Stock Portfolio</span><strong style="color:var(--emerald)">${formatMoney(portVal, p.countryId)}</strong></div>
          <div class="stat-box"><span>Market Cycle</span><strong style="color:${cycle.color};font-size:12px">${cycle.name}</strong></div>
          <div class="stat-box"><span>Foundation</span><strong style="font-size:12px">${dp.foundation ? formatMoney(dp.foundation.endowmentUsd, p.countryId) : "None"}</strong></div>
        </div>
        <div class="panel-section">
          <h3>📈 Live Stock &amp; Crypto Exchange</h3>
          <div class="action-list">
            ${allTickers.map((stItem) => {
              const px = prices[stItem.ticker] || stItem.basePrice;
              const held = dp.stocks[stItem.ticker] || { shares: 0, avgCostUsd: px };
              const bundleCost = Math.round(px * 100);
              const val = Math.round(held.shares * px);
              return `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:155px">
                  <strong>$${esc(stItem.ticker)} · ${esc(stItem.name)}</strong>
                  <span>Price: <b>${formatMoney(px, p.countryId)}</b> · Own ${held.shares} (${formatMoney(val, p.countryId)})</span>
                </div>
                <div style="display:flex;gap:5px">
                  <button class="btn btn-sm btn-emerald" data-buy-stk="${stItem.ticker}" ${p.cashUsd < bundleCost ? "disabled" : ""}>+100 (${formatMoney(bundleCost, p.countryId)})</button>
                  <button class="btn btn-sm btn-danger" data-sell-stk="${stItem.ticker}" ${held.shares <= 0 ? "disabled" : ""}>Sell All</button>
                </div>
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <h3>🔨 VIP Collector &amp; Estate Auctions</h3>
          <div class="action-list">
            ${VIP_AUCTIONS.map((vip) => {
              const cost = getInflationAdjustedCost(vip.basePriceUsd, state);
              const owned = state.assets.some((a) => a.id === vip.id);
              return `<button class="action-row" data-vip-buy="${vip.id}" ${owned || p.cashUsd < cost ? "disabled" : ""}>
                <div class="action-row-main"><strong>${vip.name}</strong><span>${vip.type} · Rare collectible</span></div>
                <div class="action-row-meta">${owned ? "Owned ✓" : formatMoney(cost, p.countryId)}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <h3>❤️ Family Charitable Foundation</h3>
          ${!dp.foundation ? `<button class="action-row" id="foundCharityBtn" ${p.cashUsd < 250000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Launch ${esc(p.name.split(" ").pop())} Cricket Foundation</strong><span>Build rural stadiums &amp; scholarships (+12 Rep, +8 Fame)</span></div>
            <div class="action-row-meta">${formatMoney(250000, p.countryId)}</div>
          </button>` : `<button class="action-row" id="donateCharityBtn" ${p.cashUsd < 100000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>${esc(dp.foundation.name)} (${dp.foundation.projectsBuilt} projects)</strong><span>Donate ${formatMoney(100000, p.countryId)} to expand rural academies</span></div>
            <div class="action-row-meta">Donate</div>
          </button>`}
        </div>
        ${(() => {
          const ew = ensureEmpireWorldFields(state);
          return `
            <div class="panel-section">
              <h3>🏦 Private Banking &amp; Family Office</h3>
              <div class="action-list">
                <button class="action-row" id="toggleBankBtn">
                  <div class="action-row-main"><strong>Banking Mode: ${ew.bankingMode === "offshore" ? "Offshore Vault (-25% tax, audit risk)" : "Onshore Standard"}</strong><span>Tap to switch wealth structuring</span></div>
                  <div class="action-row-meta">Switch</div>
                </button>
                <button class="action-row" id="activateFoBtn" ${ew.familyOfficeActive || getNetWorthUsd(state) < 100000000 ? "disabled" : ""}>
                  <div class="action-row-main"><strong>Establish Private Family Office</strong><span>Unlocks at $100M Net Worth · Institutional wealth protection</span></div>
                  <div class="action-row-meta">${ew.familyOfficeActive ? "Active ✓" : "$100M+"}</div>
                </button>
              </div>
            </div>
            <div class="panel-section">
              <h3>🚀 Venture Capital &amp; Angel Startups</h3>
              <div class="action-list">
                ${VC_STARTUPS.map((stItem) => `<button class="action-row" data-vc="${stItem.id}" ${p.cashUsd < stItem.askUsd ? "disabled" : ""}>
                  <div class="action-row-main"><strong>${stItem.name} (${stItem.sector})</strong><span>High-risk angel round (10% 50x unicorn exit!)</span></div>
                  <div class="action-row-meta">${formatMoney(stItem.askUsd, p.countryId)}</div>
                </button>`).join("")}
              </div>
            </div>
            <div class="panel-section">
              <h3>🏟️ Sister Franchises, Dynasty Academy &amp; Luxury Hobbies</h3>
              <div class="action-list">
                ${SISTER_FRANCHISES.map((fr) => {
                  const owned = ew.sisterFranchises.some((x) => x.id === fr.id);
                  return `<button class="action-row" data-sisfran="${fr.id}" ${owned || p.cashUsd < fr.costUsd ? "disabled" : ""}>
                    <div class="action-row-main"><strong>${fr.name}</strong><span>+${formatMoney(fr.annualUsd, p.countryId)}/yr · Global conglomerate</span></div>
                    <div class="action-row-meta">${owned ? "Owned ✓" : formatMoney(fr.costUsd, p.countryId)}</div>
                  </button>`;
                }).join("")}
                ${LUXURY_HOBBIES.map((hb) => {
                  const owned = ew.luxuryHobbies.some((x) => x.id === hb.id);
                  return `<button class="action-row" data-hobby="${hb.id}" ${owned || p.cashUsd < hb.costUsd ? "disabled" : ""}>
                    <div class="action-row-main"><strong>${hb.name}</strong><span>Fame +${hb.fame} · Net ${formatMoney(hb.annualUsd, p.countryId)}/yr</span></div>
                    <div class="action-row-meta">${owned ? "Owned ✓" : formatMoney(hb.costUsd, p.countryId)}</div>
                  </button>`;
                }).join("")}
                <button class="action-row" id="upgradeAcadBtn" ${ew.academyLevel >= 5 ? "disabled" : ""}>
                  <div class="action-row-main"><strong>Dynasty Cricket Academy (Lv.${ew.academyLevel}/5)</strong><span>Produces wonderkids &amp; +${formatMoney(180000, p.countryId)}/yr per level</span></div>
                  <div class="action-row-meta">${ew.academyLevel >= 5 ? "Maxed" : formatMoney((ew.academyLevel + 1) * 1200000, p.countryId)}</div>
                </button>
                <button class="action-row" id="stadiumStandBtn" ${ew.stadiumStandName ? "disabled" : ""}>
                  <div class="action-row-main"><strong>Buy Stadium Stand Naming Rights</strong><span>Name an international pavilion after your family</span></div>
                  <div class="action-row-meta">${ew.stadiumStandName ? "Named ✓" : formatMoney(8000000, p.countryId)}</div>
                </button>
              </div>
            </div>
            ${(() => {
              const ip = ensureIndianPackFields(state);
              const stageLabels = ["", "Seed Stage (Raise Series A)", "Series A (Raise Series B)", "Unicorn (Ring NSE/BSE IPO Bell!)"];
              return `
                <div class="panel-section">
                  <h3>🏠 Indian Real Estate Landlord &amp; Flipping</h3>
                  <div class="action-list">
                    ${RENTAL_PROPERTIES.map((rp) => `<button class="action-row" data-buyrent="${rp.id}" ${p.cashUsd < rp.costUsd ? "disabled" : ""}>
                      <div class="action-row-main"><strong>${rp.name}</strong><span>Rent: +${formatMoney(rp.rentUsd, p.countryId)}/yr</span></div>
                      <div class="action-row-meta">${formatMoney(rp.costUsd, p.countryId)}</div>
                    </button>`).join("")}
                    ${ip.rentals.map((r) => `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                      <div class="action-row-main" style="flex:1;min-width:155px">
                        <strong>${esc(r.name)}</strong>
                        <span>Val: ${formatMoney(r.valueUsd, p.countryId)} · Rent ${formatMoney(r.rentUsd, p.countryId)}/yr</span>
                      </div>
                      <div style="display:flex;gap:5px">
                        ${!r.renovated ? `<button class="btn btn-sm btn-gold" data-renorent="${r.uid}">Renovate (+32%)</button>` : ""}
                        <button class="btn btn-sm btn-emerald" data-fliprent="${r.uid}">Flip / Sell</button>
                      </div>
                    </div>`).join("")}
                  </div>
                </div>
                <div class="panel-section">
                  <h3>🦄 Interactive Indian Startup Builder</h3>
                  <div class="action-list">
                    ${!ip.startup ? STARTUP_IDEAS.map((stI) => `<button class="action-row" data-launchst="${stI.id}" ${p.cashUsd < stI.seedCostUsd ? "disabled" : ""}>
                      <div class="action-row-main"><strong>Launch ${stI.name}</strong><span>Seed round · Grow to Shark Tank &amp; NSE IPO</span></div>
                      <div class="action-row-meta">${formatMoney(stI.seedCostUsd, p.countryId)}</div>
                    </button>`).join("") : `<button class="action-row" id="growStartupBtn">
                      <div class="action-row-main"><strong>${esc(ip.startup.name)} (${ip.startup.equityPct}% equity)</strong><span>Val: ${formatMoney(ip.startup.valuationUsd, p.countryId)} · Next: ${stageLabels[ip.startup.stage] || "IPO"}</span></div>
                      <div class="action-row-meta" style="color:var(--emerald)">Scale Up →</div>
                    </button>`}
                  </div>
                </div>
                ${(() => {
                  const le = ensureLifeExpFields(state);
                  const secRating = getSecurityRating(state);
                  return `
                    <div class="panel-section">
                      <h3>🛡️ VIP Staff, Drivers &amp; Bodyguards (Security: ${secRating}% · CIBIL: ${le.creditScore})</h3>
                      <div class="action-list">
                        ${STAFF_CATALOG.map((stf) => {
                          const hired = le.staff.includes(stf.id);
                          return `<button class="action-row" data-staff="${stf.id}">
                            <div class="action-row-main"><strong>${stf.name}</strong><span>${stf.desc}</span></div>
                            <div class="action-row-meta">${hired ? "Hired ✓ (Fire)" : formatMoney(stf.annualUsd, p.countryId) + "/yr"}</div>
                          </button>`;
                        }).join("")}
                      </div>
                    </div>
                    <div class="panel-section">
                      <h3>🚙 Armored &amp; Security Convoy Vehicles</h3>
                      <div class="action-list">
                        ${SECURITY_VEHICLES.map((vh) => {
                          const owned = le.securityVehicles.some((v) => v.id === vh.id);
                          return `<button class="action-row" data-secveh="${vh.id}" ${owned || p.cashUsd < vh.costUsd ? "disabled" : ""}>
                            <div class="action-row-main"><strong>${vh.name}</strong><span>Security +${vh.securityPts}% · Upkeep ${formatMoney(vh.upkeepUsd, p.countryId)}/yr</span></div>
                            <div class="action-row-meta">${owned ? "Owned ✓" : formatMoney(vh.costUsd, p.countryId)}</div>
                          </button>`;
                        }).join("")}
                      </div>
                    </div>
                  `;
                })()}
              `;
            })()}
          `;
        })()}
      `;
    } else if (moneySubTab === "cars") {
      sectionHtml = `
        <div class="panel-section">
          <h3>Real-Life Car Showroom (${REAL_CARS.length})</h3>
          <p style="margin:0;font-size:12px;color:var(--muted)">From hatchbacks, mid-range SUVs &amp; Mustang GT to Porsche, G-Wagon, Ferrari, Lamborghini, Rolls-Royce, Koenigsegg, Pagani, Bugatti &amp; Boat Tail. Prices adjust with inflation (CPI ${ec.cpi.toFixed(2)}×).</p>
          <div class="action-list">${REAL_CARS.map(renderCatalogRow).join("")}</div>
        </div>
      `;
    } else if (moneySubTab === "homes") {
      sectionHtml = `
        <div class="panel-section">
          <h3>Villas, Homes, Penthouses &amp; Palaces (${REAL_HOMES.length})</h3>
          <p style="margin:0;font-size:12px;color:var(--muted)">Climb from a Studio Flat to Glass Cliff Villas, Dubai Palm Villas, Bel-Air Mansions &amp; a <strong>Monaco Sea-Cliff Palace</strong>! Market: <strong style="color:${cycle.color}">${cycle.name}</strong>.</p>
          <div class="action-list">${REAL_HOMES.map(renderCatalogRow).join("")}</div>
        </div>
      `;
    } else if (moneySubTab === "jets") {
      sectionHtml = `
        <div class="panel-section">
          <h3>✈️ Private Jets Hangar (${REAL_JETS.length})</h3>
          <p style="margin:0;font-size:12px;color:var(--muted)">Fly directly to World Cups &amp; overseas T20 leagues — from Citation CJ4 to Gulfstream G800 &amp; Airbus ACJ320neo VIP Airliner!</p>
          <div class="action-list">${REAL_JETS.map(renderCatalogRow).join("")}</div>
        </div>
      `;
    } else if (moneySubTab === "yachts") {
      sectionHtml = `
        <div class="panel-section">
          <h3>🛥️ Superyachts &amp; Megayachts (${REAL_YACHTS.length})</h3>
          <p style="margin:0;font-size:12px;color:var(--muted)">From Sunseeker 76 to Lürssen 85M Megayacht &amp; a Custom 120M Billionaire Gigayacht!</p>
          <div class="action-list">${REAL_YACHTS.map(renderCatalogRow).join("")}</div>
        </div>
      `;
    } else if (moneySubTab === "businesses") {
      sectionHtml = `
        <div class="panel-section">
          <h3>Cricket Ecosystem Businesses (12)</h3>
          <p style="margin:0;font-size:12px;color:var(--muted)">Build off-field wealth across bats, clinics, analytics, hospitality, media &amp; gaming. Buy outright or finance with 20% down!</p>
          <div class="action-list">${CRICKET_BUSINESSES.map((raw) => renderCatalogRow(localizeBusiness(raw, p.countryId))).join("")}</div>
        </div>
      `;
    } else if (moneySubTab === "earn") {
      sectionHtml = `
        <div class="panel-section">
          <h3>Active Ways to Earn (Side Hustles &amp; Gigs)</h3>
          <div class="action-list">
            ${EARN_GIGS.map((raw) => {
              const g = localizeGig(raw, p.countryId);
              const doneYear = !!state.flags.usedActionsThisYear[`gig_${g.id}`];
              const doneEver = g.onceEver && !!state.career.milestones[`gig_${g.id}`];
              const lockedFame = g.minFame && p.fame < g.minFame;
              const lockedAge = g.minAge && p.age < g.minAge;
              const lockedCash = g.costUsd && p.cashUsd < g.costUsd;
              const dis = doneYear || doneEver || lockedFame || lockedAge || lockedCash;
              return `<button class="action-row" data-gig="${g.id}" ${dis ? "disabled" : ""}>
                <div class="action-row-main">
                  <strong>${g.name}</strong>
                  <span>${g.desc}${lockedFame ? ` (Need ${g.minFame} Fame)` : ""}${lockedAge ? ` (Age ${g.minAge}+)` : ""}</span>
                </div>
                <div class="action-row-meta">${doneEver ? "Done ✓" : doneYear ? "This Yr" : g.costUsd ? `Stake ${formatMoney(g.costUsd, p.countryId)}` : "Earn →"}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <h3>Endorsement Deals (Fame: ${p.fame})</h3>
          <div class="action-list">
            ${BRAND_DEALS.map((d) => {
              const signed = state.career.sponsors.some((sp) => sp.id === d.id);
              const locked = p.fame < d.minFame;
              return `<button class="action-row" data-sponsor="${d.id}" ${signed || locked ? "disabled" : ""}>
                <div class="action-row-main">
                  <strong>${d.name} · ${d.tier}</strong>
                  <span>${d.desc}${locked ? ` (Need ${d.minFame} Fame)` : ""}</span>
                </div>
                <div class="action-row-meta">${signed ? "Active" : formatMoney(d.annualUsd, p.countryId) + "/yr"}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
      `;
    } else {
      const luxList = [...EXTRA_LUXURY_ASSETS, ...LUXURY_EMPIRE_EXTRAS, ...ASSETS_CATALOG.filter((a) => a.type === "Investment" || a.type === "Performance" || a.type === "Business")];
      sectionHtml = `
        <div class="panel-section">
          <h3>Lifestyle Spending (Annual Experiences)</h3>
          <div class="action-list">
            ${LIFESTYLE_SPENDING.map((raw) => {
              const sp = localizeSpend(raw, p.countryId);
              const cost = priceOf(sp);
              const used = !!state.flags.usedActionsThisYear[`sp_${sp.id}`];
              const cant = p.cashUsd < cost;
              return `<button class="action-row" data-spend="${sp.id}" ${used || cant ? "disabled" : ""}>
                <div class="action-row-main"><strong>${sp.name}</strong><span>${sp.desc}</span></div>
                <div class="action-row-meta" style="color:var(--amber)">${used ? "Done" : formatMoney(cost, p.countryId)}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <h3>Collectibles, Jets, Yachts &amp; Investments</h3>
          <div class="action-list">${luxList.map(renderCatalogRow).join("")}</div>
        </div>
      `;
    }

    body.innerHTML = `
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Cash</span><strong style="color:${p.cashUsd >= 0 ? "var(--emerald)" : "var(--danger)"}">${formatMoney(p.cashUsd, p.countryId)}</strong></div>
        <div class="stat-box"><span>Liabilities</span><strong style="color:${totalDebt > 0 ? "var(--danger)" : "var(--muted)"}">${formatMoney(totalDebt, p.countryId)}</strong></div>
        <div class="stat-box"><span>Net Worth</span><strong>${formatMoney(getNetWorthUsd(state), p.countryId)}</strong></div>
      </div>
      ${subTabs}
      ${sectionHtml}
    `;

    body.querySelectorAll("[data-msub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        moneySubTab = btn.dataset.msub;
        renderSheetPanel("money");
      });
    });
    const opf = body.querySelector("#openPfFromMoney");
    if (opf) opf.addEventListener("click", () => openSheet("portfolio"));
    const tbb = body.querySelector("#toggleBankBtn");
    if (tbb) tbb.onclick = () => {
      const ew = ensureEmpireWorldFields(state);
      ew.bankingMode = ew.bankingMode === "onshore" ? "offshore" : "onshore";
      toast(`Switched to ${ew.bankingMode} banking`, "gold");
      saveGame(state); renderAll();
    };
    const afb = body.querySelector("#activateFoBtn");
    if (afb) afb.onclick = () => {
      const ew = ensureEmpireWorldFields(state);
      ew.familyOfficeActive = true;
      addLog(state, "🏦 Established your institutional <strong>Private Family Office</strong>!", "gold", "Empire");
      toast("Family Office Active!", "gold");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-vc]").forEach((btn) => {
      btn.onclick = () => {
        const r = investVcStartup(state, btn.dataset.vc);
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, r.msg, "good", "VC");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-sisfran]").forEach((btn) => {
      btn.onclick = () => {
        const r = buySisterFranchise(state, btn.dataset.sisfran);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Empire");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-hobby]").forEach((btn) => {
      btn.onclick = () => {
        const r = buyLuxuryHobby(state, btn.dataset.hobby);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Luxury");
        saveGame(state); renderAll();
      };
    });
    const uab = body.querySelector("#upgradeAcadBtn");
    if (uab) uab.onclick = () => {
      const r = buildOrUpgradeAcademy(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Academy");
      saveGame(state); renderAll();
    };
    const ssb = body.querySelector("#stadiumStandBtn");
    if (ssb) ssb.onclick = () => {
      const r = sponsorStadiumStand(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Legacy");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-buyrent]").forEach((btn) => {
      btn.onclick = () => {
        const r = buyRentalProperty(state, btn.dataset.buyrent);
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, r.msg, "good", "Property");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-renorent]").forEach((btn) => {
      btn.onclick = () => {
        const r = renovateAndFlipRental(state, btn.dataset.renorent, false);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Property");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-fliprent]").forEach((btn) => {
      btn.onclick = () => {
        const r = renovateAndFlipRental(state, btn.dataset.fliprent, true);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Property");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-launchst]").forEach((btn) => {
      btn.onclick = () => {
        const r = launchOrGrowStartup(state, btn.dataset.launchst);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Startup");
        saveGame(state); renderAll();
      };
    });
    const gsb = body.querySelector("#growStartupBtn");
    if (gsb) gsb.onclick = () => {
      const r = launchOrGrowStartup(state);
      toast(r.msg, r.ok ? "gold" : "bad");
      if (r.ok) addLog(state, r.msg, "gold", "Startup");
      saveGame(state); renderAll();
    };
    body.querySelectorAll("[data-staff]").forEach((btn) => {
      btn.onclick = () => {
        const r = hireOrFireStaff(state, btn.dataset.staff);
        toast(r.msg, "good");
        addLog(state, r.msg, "neutral", "Staff");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-secveh]").forEach((btn) => {
      btn.onclick = () => {
        const r = buySecurityVehicle(state, btn.dataset.secveh);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Security");
        saveGame(state); renderAll();
      };
    });

    body.querySelectorAll("[data-buy-stk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tk = btn.dataset.buyStk;
        const prices = ensureStockPrices(state);
        const dp = ensureDeepFields(state);
        const px = prices[tk] || 100;
        const cost = Math.round(px * 100);
        if (p.cashUsd < cost) return;
        p.cashUsd -= cost;
        const cur = dp.stocks[tk] || { shares: 0, avgCostUsd: px };
        cur.shares += 100;
        dp.stocks[tk] = cur;
        toast(`Bought 100 shares of $${tk}!`, "good");
        saveGame(state); renderAll();
      });
    });
    body.querySelectorAll("[data-sell-stk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tk = btn.dataset.sellStk;
        const prices = ensureStockPrices(state);
        const dp = ensureDeepFields(state);
        const held = dp.stocks[tk];
        if (!held || held.shares <= 0) return;
        const proceeds = Math.round(held.shares * (prices[tk] || 0));
        p.cashUsd += proceeds;
        delete dp.stocks[tk];
        toast(`Sold $${tk} for ${formatMoney(proceeds, p.countryId)}!`, "gold");
        saveGame(state); renderAll();
      });
    });
    body.querySelectorAll("[data-vip-buy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const vip = VIP_AUCTIONS.find((x) => x.id === btn.dataset.vipBuy);
        if (!vip) return;
        const cost = getInflationAdjustedCost(vip.basePriceUsd, state);
        if (p.cashUsd < cost) return;
        p.cashUsd -= cost;
        state.assets.push({ ...vip, uid: `vip_${Date.now()}`, costUsd: cost, valueUsd: cost, purchasePriceUsd: cost });
        p.fame = clamp(p.fame + vip.fame);
        p.happiness = clamp(p.happiness + vip.happy);
        playGavelSound();
        addLog(state, `🔨 Won VIP auction for <strong>${vip.name}</strong> (${formatMoney(cost, p.countryId)})!`, "gold", "Auction");
        toast(`Won ${vip.name}!`, "gold");
        saveGame(state); renderAll();
      });
    });
    const fch = body.querySelector("#foundCharityBtn");
    if (fch) fch.onclick = () => {
      if (p.cashUsd < 250000) return;
      p.cashUsd -= 250000;
      const dp = ensureDeepFields(state);
      dp.foundation = { name: `${p.name.split(" ").pop()} Cricket Foundation`, endowmentUsd: 250000, projectsBuilt: 1 };
      p.reputation = clamp(p.reputation + 12);
      p.fame = clamp(p.fame + 8);
      addLog(state, `❤️ Launched the <strong>${dp.foundation.name}</strong>!`, "gold", "Foundation");
      toast("Foundation launched!", "gold");
      saveGame(state); renderAll();
    };
    const dch = body.querySelector("#donateCharityBtn");
    if (dch) dch.onclick = () => {
      if (p.cashUsd < 100000) return;
      p.cashUsd -= 100000;
      const dp = ensureDeepFields(state);
      dp.foundation.endowmentUsd += 100000;
      dp.foundation.projectsBuilt++;
      p.reputation = clamp(p.reputation + 6);
      p.happiness = clamp(p.happiness + 10);
      toast("Funded new youth stadium project!", "gold");
      saveGame(state); renderAll();
    };

    const loanBtn = $("takeLoanBtn");
    if (loanBtn) {
      loanBtn.addEventListener("click", () => {
        const amt = 100000;
        p.cashUsd += amt;
        state.liabilities.push({
          uid: `loan_${Date.now()}`,
          name: "Personal Bank Loan",
          type: "Unsecured Loan",
          balanceUsd: amt,
          rate: 0.08,
          annualPaymentUsd: Math.round(amt * 0.18),
          linkedAssetUid: null,
        });
        addLog(state, `Took a <strong>${formatMoney(amt, p.countryId)}</strong> personal bank loan (8% APR).`, "bad", "Loan");
        toast("Loan added to cash & liabilities", "gold");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-paydebt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const l = state.liabilities.find((x) => x.uid === btn.dataset.paydebt);
        if (!l || p.cashUsd < l.balanceUsd) return;
        p.cashUsd -= l.balanceUsd;
        state.liabilities = state.liabilities.filter((x) => x.uid !== l.uid);
        addLog(state, `Paid off <strong>${l.name}</strong> in full (${formatMoney(l.balanceUsd, p.countryId)}).`, "good", "Debt Free");
        toast(`Paid off ${l.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-sellasset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.sellasset;
        const a = state.assets.find((x) => x.uid === uid);
        if (!a) return;
        const linked = state.liabilities.find((l) => l.linkedAssetUid === uid);
        const payoff = linked ? linked.balanceUsd : 0;
        p.cashUsd += a.valueUsd - payoff;
        state.assets = state.assets.filter((x) => x.uid !== uid);
        if (linked) state.liabilities = state.liabilities.filter((l) => l.uid !== linked.uid);
        addLog(state, `Sold <strong>${a.name}</strong> for ${formatMoney(a.valueUsd, p.countryId)}${payoff ? ` (settled ${formatMoney(payoff, p.countryId)} loan)` : ""}.`, "good", "Sold");
        toast(`Sold ${a.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-gig]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = EARN_GIGS.find((x) => x.id === btn.dataset.gig);
        if (!g || !useActionOnce(`gig_${g.id}`)) return;
        if (g.onceEver) state.career.milestones[`gig_${g.id}`] = true;
        const res = g.run(state);
        toast(res.msg, res.tone || "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-spend]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sp = LIFESTYLE_SPENDING.find((x) => x.id === btn.dataset.spend);
        if (!sp || !useActionOnce(`sp_${sp.id}`)) return;
        const cost = priceOf(sp);
        if (p.cashUsd < cost) return;
        p.cashUsd -= cost;
        const res = sp.run(state);
        syncOvr(state);
        toast(res.msg, res.tone || "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-sponsor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = BRAND_DEALS.find((x) => x.id === btn.dataset.sponsor);
        state.career.sponsors.push({ id: d.id, name: d.name, annualUsd: d.annualUsd, yearsLeft: d.years });
        p.fame = clamp(p.fame + 3);
        addLog(state, `Signed <strong>${d.name}</strong> endorsement (${formatMoney(d.annualUsd, p.countryId)}/yr for ${d.years} yrs)!`, "gold", "Sponsor");
        toast(`Signed ${d.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-asset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = allBuyable.find((x) => x.id === btn.dataset.asset);
        if (!a) return;
        const cost = priceOf(a);
        if (p.cashUsd < cost) return;
        p.cashUsd -= cost;
        state.assets.push({ ...a, uid: `ast_${Date.now()}_${a.id}`, valueUsd: cost, purchasePriceUsd: cost });
        ensureBusinessFields(state);
        p.happiness = clamp(p.happiness + (a.happy || 0));
        p.fame = clamp(p.fame + (a.fame || 0));
        addLog(state, `Purchased <strong>${a.name}</strong> in full for ${formatMoney(cost, p.countryId)}.`, "good", a.type);
        toast(`Bought ${a.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-finance]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = allBuyable.find((x) => x.id === btn.dataset.finance);
        if (!a) return;
        const cost = priceOf(a);
        const down = Math.round(cost * 0.2);
        const loanBal = cost - down;
        if (p.cashUsd < down) return;
        const uid = `ast_${Date.now()}_${a.id}`;
        p.cashUsd -= down;
        state.assets.push({ ...a, uid, valueUsd: cost, purchasePriceUsd: cost });
        ensureBusinessFields(state);
        state.liabilities.push({
          uid: `mrt_${Date.now()}`,
          name: `${a.name} ${a.type === "Property" ? "Mortgage" : "Loan"}`,
          type: a.type === "Property" ? "Mortgage" : "Business/Asset Loan",
          balanceUsd: loanBal,
          rate: 0.06,
          annualPaymentUsd: Math.round(loanBal * 0.12),
          linkedAssetUid: uid,
        });
        p.happiness = clamp(p.happiness + (a.happy || 0));
        p.fame = clamp(p.fame + (a.fame || 0));
        addLog(state, `Financed <strong>${a.name}</strong> (${formatMoney(down, p.countryId)} down, ${formatMoney(loanBal, p.countryId)} loan).`, "gold", "Mortgage");
        toast(`Financed ${a.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  if (panel === "relations") {
    ensureEstateFields(state);
    ensureLegalFields(state);
    title.textContent = "Relationships, Legal & Will";
    const settlement = computeEstateSettlement(state);
    const lg = state.legal;
    body.innerHTML = `
      <div class="panel-section">
        <h3>Family &amp; Circle</h3>
        <div class="action-list">
          ${state.relationships
            .map(
              (rel) => `<div class="action-row" style="cursor:default">
                <div class="action-row-main">
                  <strong>${esc(rel.name)} ${rel.alive ? "" : "(Passed)"}</strong>
                  <span>${rel.role} · Age ${rel.age} · Bond ${rel.bond}%</span>
                </div>
                ${rel.alive ? `<button class="btn btn-sm btn-emerald" data-bond="${rel.id}">Spend Time</button>` : ""}
              </div>`
            )
            .join("")}
          ${state.partner
            ? `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:160px">
                  <strong>${esc(state.partner.name)} (${state.partner.married ? "Spouse" : "Partner"})${state.partner.isCelebrity ? ` <span class="chip chip-gold">Star</span>` : ""}</strong>
                  <span>${esc(state.partner.job)} · ${state.partner.yearsTogether} yrs · Bond ${state.partner.bond}%${state.partner.married && state.partner.incomeUsd ? ` · +${formatMoney(state.partner.incomeUsd, p.countryId)}/yr` : ""}</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button class="btn btn-sm btn-gold" id="dateNightBtn">Date</button>
                  ${!state.partner.married && !lg.prenupSigned ? `<button class="btn btn-sm btn-sky" id="prenupBtn">Prenup</button>` : ""}
                  ${!state.partner.married && state.partner.bond >= 70 ? `<button class="btn btn-sm btn-emerald" id="quickProposeBtn">Marry</button>` : ""}
                  <button class="btn btn-sm btn-danger" id="breakupBtn">${state.partner.married ? "Divorce" : "Break Up"}</button>
                </div>
              </div>`
            : `<div class="log-entry">Single right now. Date someone normal, a pop/sports/tech celeb, or a ${esc(getCountryFlavor(p.countryId).filmIndustry)} star below!</div>`}
          ${state.kids
            .map(
              (k, kIdx) => `<div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:150px">
                  <strong>${esc(k.name)}</strong>
                  <span>Child · Age ${k.age} · ${getRole(k.role || "allrounder").name}${k.playsCricket ? " · Cricket" : ""}${k.bonusSkill ? ` (+${k.bonusSkill} skill)` : ""}</span>
                </div>
                ${k.age >= 6 && k.age <= 18 ? `<div style="display:flex;gap:5px">
                  <button class="btn btn-sm btn-emerald" data-train-kid="${kIdx}" ${state.flags.usedActionsThisYear[`tk_${kIdx}`] ? "disabled" : ""}>Coach</button>
                  <button class="btn btn-sm btn-sky" data-role-kid="${kIdx}">Role</button>
                </div>` : `<div class="action-row-meta">Heir</div>`}
              </div>`
            )
            .join("")}
          ${state.partner && state.partner.married && p.age <= 44 && state.kids.length < 4 ? `<button class="action-row" id="tryBabyBtn" ${state.flags.usedActionsThisYear.try_baby ? "disabled" : ""}>
            <div class="action-row-main"><strong>Try for a Baby</strong><span>Grow your family &amp; next cricket generation</span></div>
            <div class="action-row-meta">${state.flags.usedActionsThisYear.try_baby ? "Tried" : "Family"}</div>
          </button>` : ""}
          ${p.age >= 24 && state.kids.length < 4 ? `<button class="action-row" id="adoptKidBtn" ${p.cashUsd < 15000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Adopt a Child</strong><span>Welcome an heir into the family (${formatMoney(15000, p.countryId)})</span></div>
            <div class="action-row-meta">Adopt</div>
          </button>` : ""}
        </div>
      </div>
      ${!state.partner && p.age >= 18 ? (() => {
        const fl = getCountryFlavor(p.countryId);
        const stars = fl.celebrityInterests || [];
        return `<div class="panel-section">
          <h3>Date Someone Normal (Everyday Life)</h3>
          <div class="action-list">
            <button class="action-row" id="dateNormalBtn" ${state.flags.usedActionsThisYear.date_normal ? "disabled" : ""}>
              <div class="action-row-main">
                <strong>Meet a Grounded Local Match</strong>
                <span>Doctor, Architect, Lawyer, Pilot, Engineer &amp; more · Loyal &amp; low drama</span>
              </div>
              <div class="action-row-meta">${state.flags.usedActionsThisYear.date_normal ? "Met" : "Match →"}</div>
            </button>
          </div>
        </div>
        <div class="panel-section">
          <h3>Other Celebrities (Music, Sports, Fashion &amp; Tech)</h3>
          <div class="action-list">
            ${OTHER_CELEB_ARCHETYPES.map((arch, idx) => {
              const reqFame = Math.max(12, arch.fame - 55);
              const locked = p.fame < reqFame || !!state.flags.usedActionsThisYear[`oceleb_${idx}`];
              return `<button class="action-row" data-oceleb="${idx}" ${locked ? "disabled" : ""}>
                <div class="action-row-main">
                  <strong>${esc(arch.role)} <span class="chip chip-sky">${esc(arch.hit)}</span></strong>
                  <span>${formatMoney(arch.incomeUsd, p.countryId)}/yr · ${p.fame < reqFame ? `Need ${reqFame} Fame` : "High-profile romance"}</span>
                </div>
                <div class="action-row-meta">${state.flags.usedActionsThisYear[`oceleb_${idx}`] ? "Asked" : "Meet"}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <h3>${esc(fl.filmIndustry)} Actors &amp; Actresses</h3>
          <div class="action-list">
            ${stars.map((star, idx) => {
              const reqFame = Math.max(15, star.fame - 58);
              const chance = clamp(Math.round(45 + (p.fame - reqFame) * 1.4 + (p.reputation - 50) * 0.4), 22, 92);
              const locked = p.fame < reqFame || !!state.flags.usedActionsThisYear[`star_${idx}`];
              return `<button class="action-row" data-celeb="${idx}" ${locked ? "disabled" : ""}>
                <div class="action-row-main">
                  <strong>${esc(star.name)} <span class="chip chip-gold">${esc(star.hit)}</span></strong>
                  <span>${esc(star.role)} · ${formatMoney(star.incomeUsd, p.countryId)}/yr · ${p.fame < reqFame ? `Need ${reqFame} Fame` : `${chance}% vibe`}</span>
                </div>
                <div class="action-row-meta">${state.flags.usedActionsThisYear[`star_${idx}`] ? "Asked" : "Ask Out"}</div>
              </button>`;
            }).join("")}
          </div>
        </div>`;
      })() : ""}
      <div class="panel-section">
        <h3>Legal &amp; Court Record</h3>
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Prenup</span><strong style="font-size:12px;color:${lg.prenupSigned ? "var(--emerald)" : "var(--muted)"}">${lg.prenupSigned ? "Signed ✓" : "None"}</strong></div>
          <div class="stat-box"><span>Cases W/L</span><strong style="font-size:12px">${lg.lawsuitsWon} / ${lg.lawsuitsLost}</strong></div>
          <div class="stat-box"><span>Divorces</span><strong style="font-size:12px;color:${lg.divorceCount ? "var(--danger)" : "var(--muted)"}">${lg.divorceCount}</strong></div>
        </div>
        ${lg.record.length ? `<div class="action-list">${lg.record.slice(0, 4).map((rec) => `<div class="log-entry ${rec.amountUsd >= 0 ? "good" : "bad"}"><span class="log-tag">${rec.year}</span><strong>${esc(rec.title)}</strong> — ${esc(rec.outcome)}${rec.amountUsd ? ` (${rec.amountUsd > 0 ? "+" : ""}${formatMoney(rec.amountUsd, p.countryId)})` : ""}</div>`).join("")}</div>` : `<div class="log-entry">Clean legal record.</div>`}
      </div>
      ${p.age >= 24 ? `<div class="panel-section">
        <h3>✈️ Relocate Family &amp; Tax Residency</h3>
        <div class="action-list">
          ${RELOCATE_HUBS.map((hub) => {
            const current = p.city === hub.city;
            return `<button class="action-row" data-relocate="${hub.city}" ${current || p.cashUsd < hub.costUsd ? "disabled" : ""}>
              <div class="action-row-main"><strong>Move to ${hub.city} (${hub.countryId})</strong><span>${hub.desc} · Tax ${Math.round(hub.taxMult * 100)}%</span></div>
              <div class="action-row-meta">${current ? "Home ✓" : formatMoney(hub.costUsd, p.countryId)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>` : ""}
      <div class="panel-section">
        <h3>Last Will &amp; Testament</h3>
        <div class="log-entry">
          Projected Net Estate: <strong>${formatMoney(settlement.distributable, p.countryId)}</strong>
          (Tax ${Math.round(settlement.taxRate * 100)}%: ${formatMoney(settlement.estateTax, p.countryId)} · Liabilities: ${formatMoney(settlement.totalLiabilities, p.countryId)})
        </div>
        <div class="action-list">
          <button class="action-row" data-will="equal">
            <div class="action-row-main"><strong>Equal Split Among Children</strong><span>Every child receives an equal share of assets, cash &amp; debts</span></div>
            <div class="action-row-meta">${state.will.mode === "equal" ? "Active ✓" : "Set"}</div>
          </button>
          ${state.kids.length >= 2 ? state.kids.map((k, idx) => `
            <button class="action-row" data-primary="${idx}">
              <div class="action-row-main"><strong>Favor ${esc(k.name)} (75% Primary Heir)</strong><span>${esc(k.name)} inherits most assets (may upset siblings!)</span></div>
              <div class="action-row-meta">${state.will.mode === "primary" && state.will.primaryKidIndex === idx ? "Active ✓" : "Set"}</div>
            </button>`).join("") : ""}
          <button class="action-row" data-will="charity">
            <div class="action-row-main"><strong>Donate 30% to Cricket Charity</strong><span>Boost legacy &amp; split remaining 70% among children</span></div>
            <div class="action-row-meta">${state.will.mode === "charity" ? "Active ✓" : "Set"}</div>
          </button>
          <button class="action-row" id="trustBtn" ${state.will.hasTrust || p.cashUsd < 45000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Create Family Estate Trust</strong><span>Slashes estate tax from 12% down to 4%</span></div>
            <div class="action-row-meta">${state.will.hasTrust ? "Active ✓" : formatMoney(45000, p.countryId)}</div>
          </button>
          ${state.retired && p.age >= 45 && state.kids.length > 0 ? `<button class="action-row" id="handoverBtn">
            <div class="action-row-main"><strong style="color:var(--amber)">Pass Legacy &amp; Play as Child Now</strong><span>Preview Will settlement &amp; switch to Generation ${state.generation + 1}</span></div>
            <div class="action-row-meta" style="color:var(--amber)">Switch →</div>
          </button>` : ""}
        </div>
      </div>
      <div class="panel-section">
        <h3>💘 Dating App &amp; Big Fat Indian Wedding</h3>
        <div class="action-list">
          ${!state.partner ? DATING_PROFILES.map((dp2, idx) => `<button class="action-row" data-matchprof="${idx}">
            <div class="action-row-main"><strong>${dp2.name} (${dp2.job})</strong><span>${dp2.vibe} · Net Worth ${formatMoney(dp2.netWorthUsd, p.countryId)}</span></div>
            <div class="action-row-meta" style="color:var(--emerald)">Swipe ♥</div>
          </button>`).join("") : !state.partner.married ? `
            <button class="action-row" data-wed="court"><div class="action-row-main"><strong>Simple Court Marriage</strong><span>Minimalist ceremony</span></div><div class="action-row-meta">${formatMoney(5000, p.countryId)}</div></button>
            <button class="action-row" data-wed="goa"><div class="action-row-main"><strong>Goa Sunset Beach Wedding</strong><span>2-day destination bash (+6 Fame)</span></div><div class="action-row-meta">${formatMoney(220000, p.countryId)}</div></button>
            <button class="action-row" data-wed="palace"><div class="action-row-main"><strong>Udaipur Royal Palace Wedding</strong><span>Big Fat Royal Wedding (+12 Fame)</span></div><div class="action-row-meta">${formatMoney(850000, p.countryId)}</div></button>
          ` : `<div class="log-entry good">💍 Happily married to <strong>${esc(state.partner.name)}</strong>!</div>`}
        </div>
      </div>
      <div class="panel-section">
        <h3>⚖️ Retain Personal Legal Team</h3>
        <div class="action-list">
          ${RETAINED_LAWYERS.map((lw) => {
            const cd = ensureDeepCareerFields(state);
            const hired = cd.retainedLawyers.includes(lw.id);
            return `<button class="action-row" data-retlw="${lw.id}" ${hired || p.cashUsd < lw.annualUsd ? "disabled" : ""}>
              <div class="action-row-main"><strong>${lw.name}</strong><span>${lw.desc}</span></div>
              <div class="action-row-meta">${hired ? "Retained ✓" : formatMoney(lw.annualUsd, p.countryId) + "/yr"}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
      <div class="panel-section">
        <h3>Lifestyle &amp; Recovery</h3>
        <div class="action-list">
          <button class="action-row" data-life="spa" ${state.flags.usedActionsThisYear.life_spa || p.cashUsd < 1500 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Cryo &amp; Physio Spa Retreat</strong><span>Instant recovery &amp; stress relief</span></div>
            <div class="action-row-meta">${formatMoney(1500, p.countryId)}</div>
          </button>
          <button class="action-row" data-life="vac" ${state.flags.usedActionsThisYear.life_vac || p.cashUsd < 5000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Luxury Holiday</strong><span>Massive happiness &amp; family bond boost</span></div>
            <div class="action-row-meta">${formatMoney(5000, p.countryId)}</div>
          </button>
          <button class="action-row" data-life="pr" ${state.flags.usedActionsThisYear.life_pr || p.cashUsd < 8000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>PR &amp; Media Campaign</strong><span>Boost public image &amp; fame</span></div>
            <div class="action-row-meta">${formatMoney(8000, p.countryId)}</div>
          </button>
          <button class="action-row" data-life="agent" ${!state.career.agent || state.career.agentCut <= 0.06 || p.fame < 35 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Negotiate Lower Agent Fee</strong><span>Drop agent cut to 6% (Need 35 Fame)</span></div>
            <div class="action-row-meta">Currently ${Math.round(state.career.agentCut * 100)}%</div>
          </button>
        </div>
      </div>
    `;
    const tb = $("tryBabyBtn");
    if (tb) {
      tb.addEventListener("click", () => {
        if (!useActionOnce("try_baby")) return;
        const kName = pickRandom(c.firstNames);
        state.kids.push({ uid: `kid_${state.generation}_${state.kids.length}_${Date.now()}`, name: kName, age: 0, playsCricket: Math.random() < 0.78, role: pickRandom(ROLES).id, bond: 95 });
        p.happiness = clamp(p.happiness + 20);
        addLog(state, `👶 Joy! You and <strong>${state.partner.name}</strong> welcomed <strong>${kName}</strong> into the family!`, "gold", "Family");
        toast(`Welcome, ${kName}!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    const ab = $("adoptKidBtn");
    if (ab) {
      ab.addEventListener("click", () => {
        if (p.cashUsd < 15000) return;
        p.cashUsd -= 15000;
        const kName = pickRandom(c.firstNames);
        const kAge = randInt(2, 9);
        state.kids.push({ uid: `kid_${state.generation}_${state.kids.length}_${Date.now()}`, name: kName, age: kAge, playsCricket: true, role: pickRandom(ROLES).id, bond: 88 });
        p.happiness = clamp(p.happiness + 18);
        addLog(state, `👨‍👧 You adopted <strong>${kName}</strong> (Age ${kAge}), who already dreams of wearing your jersey!`, "gold", "Family");
        toast(`Adopted ${kName}!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    const dnb = $("dateNormalBtn");
    if (dnb) {
      dnb.addEventListener("click", () => {
        if (!useActionOnce("date_normal")) return;
        const fl = getCountryFlavor(p.countryId);
        const pick = pickRandom(NORMAL_PARTNER_JOBS);
        const nName = `${pickRandom(fl.romanticNames)} ${pickRandom(c.lastNames)}`;
        state.partner = {
          name: nName,
          job: pick.job,
          bond: randInt(74, 88),
          married: false,
          yearsTogether: 0,
          isCelebrity: false,
          incomeUsd: pick.incomeUsd,
        };
        p.happiness = clamp(p.happiness + 16);
        addLog(state, `❤️ You started dating <strong>${esc(nName)}</strong> (${esc(pick.job)}) — genuine, grounded love away from the cameras!`, "good", "Love");
        toast(`Dating ${nName}!`, "good");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-oceleb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.oceleb);
        const arch = OTHER_CELEB_ARCHETYPES[idx];
        if (!arch || !useActionOnce(`oceleb_${idx}`)) return;
        const fl = getCountryFlavor(p.countryId);
        const nName = `${pickRandom(fl.romanticNames)} ${pickRandom(c.lastNames)}`;
        state.partner = {
          name: nName,
          job: arch.role,
          bond: 78,
          married: false,
          yearsTogether: 0,
          isCelebrity: true,
          starFame: arch.fame,
          incomeUsd: arch.incomeUsd,
        };
        p.fame = clamp(p.fame + 7);
        p.happiness = clamp(p.happiness + 18);
        if (state.empire && state.empire.social) state.empire.social.followers += randInt(90000, 220000);
        addLog(state, `⭐ Started dating <strong>${esc(nName)}</strong> (${esc(arch.role)} · ${esc(arch.hit)})!`, "gold", "Celebrity");
        toast(`Dating ${nName}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    const qp = $("quickProposeBtn");
    if (qp) {
      qp.addEventListener("click", () => {
        state.partner.married = true;
        state.partner.bond = clamp(state.partner.bond + 16);
        const cost = Math.min(35000, Math.max(0, Math.round(p.cashUsd * 0.2)));
        p.cashUsd -= cost;
        p.happiness = clamp(p.happiness + 24);
        p.fame = clamp(p.fame + (state.partner.isCelebrity ? 12 : 4));
        if (state.partner.isCelebrity && state.empire?.social) state.empire.social.followers += randInt(200000, 500000);
        addLog(state, `💍 You married <strong>${esc(state.partner.name)}</strong>${state.partner.isCelebrity ? " in a blockbuster celebrity wedding!" : " surrounded by family and teammates!"}`, "gold", "Wedding");
        toast(`Married ${state.partner.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-train-kid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.trainKid);
        if (!useActionOnce(`tk_${idx}`)) return;
        const msg = trainChildSkill(state, idx, "cricket");
        if (msg) toast(msg, "good");
        saveGame(state); renderAll();
      });
    });
    body.querySelectorAll("[data-role-kid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.roleKid);
        const msg = trainChildSkill(state, idx, "role");
        if (msg) toast(msg, "sky");
        saveGame(state); renderAll();
      });
    });
    body.querySelectorAll("[data-relocate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hub = RELOCATE_HUBS.find((x) => x.city === btn.dataset.relocate);
        if (!hub || p.cashUsd < hub.costUsd) return;
        p.cashUsd -= hub.costUsd;
        p.city = hub.city;
        const dp = ensureDeepFields(state);
        dp.taxMult = hub.taxMult;
        p.happiness = clamp(p.happiness + 12);
        addLog(state, `✈️ Relocated family residence to <strong>${hub.city}</strong> (${Math.round(hub.taxMult * 100)}% tax regime)!`, "gold", "Relocated");
        toast(`Moved to ${hub.city}!`, "gold");
        saveGame(state); renderAll();
      });
    });
    const prn = $("prenupBtn");
    if (prn) {
      prn.addEventListener("click", () => {
        ensureLegalFields(state);
        if (p.cashUsd < 10000) return toast("Need " + formatMoney(10000, p.countryId) + " legal fee", "bad");
        p.cashUsd -= 10000;
        state.legal.prenupSigned = true;
        state.partner.bond = clamp(state.partner.bond - (state.partner.isCelebrity ? 3 : 7));
        addLog(state, `Signed a <strong>Prenuptial Agreement</strong> with ${esc(state.partner.name)} protecting your assets &amp; businesses.`, "good", "Prenup");
        toast("Prenup signed! Assets protected.", "gold");
        saveGame(state);
        renderAll();
      });
    }
    const bb = $("breakupBtn");
    if (bb) {
      bb.addEventListener("click", () => {
        const wasMarried = state.partner.married;
        const oldName = state.partner.name;
        if (wasMarried) {
          const dv = buildDivorceCourtEvent(state);
          closeSheet();
          queueModal({ type: "event", data: dv });
          drainModalQueue();
          return;
        }
        addLog(state, `You and <strong>${esc(oldName)}</strong> went your separate ways.`, "neutral", "Break Up");
        state.partner = null;
        p.happiness = clamp(p.happiness - 10);
        toast(`Split with ${oldName}.`, "neutral");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-celeb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.celeb);
        const fl = getCountryFlavor(p.countryId);
        const star = (fl.celebrityInterests || [])[idx];
        if (!star || !useActionOnce(`star_${idx}`)) return;
        const reqFame = Math.max(15, star.fame - 58);
        const chance = clamp(0.45 + (p.fame - reqFame) * 0.014 + (p.reputation - 50) * 0.004, 0.22, 0.92);
        if (Math.random() < chance) {
          state.partner = {
            name: star.name,
            job: star.role,
            bond: 80,
            married: false,
            yearsTogether: 0,
            isCelebrity: true,
            starFame: star.fame,
            incomeUsd: star.incomeUsd,
          };
          p.fame = clamp(p.fame + 9);
          p.happiness = clamp(p.happiness + 20);
          if (state.empire && state.empire.social) state.empire.social.followers += randInt(120000, 300000);
          addLog(state, `⭐ <strong>POWER COUPLE!</strong> You started dating ${esc(fl.filmIndustry)} star <strong>${esc(star.name)}</strong> (${esc(star.role)})!`, "gold", "Celebrity");
          toast(`${star.name} said YES!`, "gold");
        } else {
          p.happiness = clamp(p.happiness - 4);
          toast(`${star.name} smiled & declined for now.`, "neutral");
        }
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-will]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.will.mode = btn.dataset.will;
        state.will.charityPct = btn.dataset.will === "charity" ? 30 : 0;
        toast("Last Will updated!", "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-primary]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.will.mode = "primary";
        state.will.primaryKidIndex = Number(btn.dataset.primary);
        state.will.charityPct = 0;
        toast("Primary heir updated in your Will!", "gold");
        saveGame(state);
        renderAll();
      });
    });
    const trustBtn = $("trustBtn");
    body.querySelectorAll("[data-retlw]").forEach((btn) => {
      btn.onclick = () => {
        const r = retainPersonalLawyer(state, btn.dataset.retlw);
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, r.msg, "good", "Legal");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-matchprof]").forEach((btn) => {
      btn.onclick = () => {
        const r = matchDatingProfile(state, Number(btn.dataset.matchprof));
        toast(r.msg, r.ok ? "good" : "bad");
        if (r.ok) addLog(state, r.msg, "good", "Dating");
        saveGame(state); renderAll();
      };
    });
    body.querySelectorAll("[data-wed]").forEach((btn) => {
      btn.onclick = () => {
        const r = hostIndianWedding(state, btn.dataset.wed);
        toast(r.msg, r.ok ? "gold" : "bad");
        if (r.ok) addLog(state, r.msg, "gold", "Wedding");
        saveGame(state); renderAll();
      };
    });
    if (trustBtn) {
      trustBtn.addEventListener("click", () => {
        if (p.cashUsd < 45000) return;
        p.cashUsd -= 45000;
        state.will.hasTrust = true;
        addLog(state, "Established a <strong>Family Estate Trust</strong>, slashing future inheritance tax to 4%.", "good", "Estate");
        toast("Estate Trust created!", "good");
        saveGame(state);
        renderAll();
      });
    }
    const ho = $("handoverBtn");
    if (ho) {
      ho.addEventListener("click", () => {
        closeSheet();
        showWillReadingModal();
      });
    }
    body.querySelectorAll("[data-bond]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rel = state.relationships.find((r) => r.id === btn.dataset.bond);
        if (!rel || !useActionOnce(`bond_${rel.id}`)) return toast("Already caught up this year!", "neutral");
        rel.bond = clamp(rel.bond + 10);
        p.happiness = clamp(p.happiness + 6);
        toast(`Spent quality time with ${rel.name}`, "good");
        saveGame(state);
        renderAll();
      });
    });
    const dn = $("dateNightBtn");
    if (dn) {
      dn.addEventListener("click", () => {
        if (!useActionOnce("date_night")) return toast("Already planned a special date this year!", "neutral");
        state.partner.bond = clamp(state.partner.bond + 12);
        p.happiness = clamp(p.happiness + 10);
        toast(`Lovely evening with ${state.partner.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-life]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.life;
        if (k === "spa" && useActionOnce("life_spa")) { p.cashUsd -= 1500; p.health = clamp(p.health + 12); p.happiness = clamp(p.happiness + 5); toast("Feeling refreshed!", "good"); }
        if (k === "vac" && useActionOnce("life_vac")) { p.cashUsd -= 5000; p.happiness = clamp(p.happiness + 18); p.health = clamp(p.health + 6); if (state.partner) state.partner.bond = clamp(state.partner.bond + 10); toast("Unforgettable vacation!", "gold"); }
        if (k === "pr" && useActionOnce("life_pr")) { p.cashUsd -= 8000; p.fame = clamp(p.fame + 7); p.reputation = clamp(p.reputation + 8); toast("Trending positively everywhere!", "good"); }
        if (k === "agent") { state.career.agentCut = 0.06; toast("Agent fee lowered to 6%!", "gold"); }
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  if (panel === "stats") {
    title.textContent = "Career Statistics & Legacy";
    const rows = [
      ["Test", state.stats.test],
      ["ODI", state.stats.odi],
      ["T20I", state.stats.t20i],
      [c.franchiseLeague, state.stats.franchise],
      ["Domestic", state.stats.domestic],
    ];
    const fmtRow = (label, st) => `
      <tr>
        <td>${label}</td>
        <td>${st.matches}</td>
        <td>${st.runs.toLocaleString()}</td>
        <td>${getBattingAverage(st)}</td>
        <td>${getStrikeRate(st)}</td>
        <td>${st.highest}</td>
        <td>${st.hundreds}/${st.fifties}</td>
        <td>${st.wickets}</td>
        <td>${st.bestWkts ? `${st.bestWkts}/${st.bestRuns}` : "—"}</td>
        <td>${getEconomy(st)}</td>
      </tr>`;

    body.innerHTML = `
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Legacy Score</span><strong style="color:var(--amber)">${getLegacyScore(state)}</strong></div>
        <div class="stat-box"><span>Reputation</span><strong>${p.reputation}/100</strong></div>
        <div class="stat-box"><span>ICC Bat / Bowl</span><strong>${state.career.iccRank.bat ? "#" + state.career.iccRank.bat : "—"} / ${state.career.iccRank.bowl ? "#" + state.career.iccRank.bowl : "—"}</strong></div>
      </div>
      ${(() => {
        const rm = ensureRealismFields(state);
        return `<div class="mini-stats-grid">
          <div class="stat-box"><span>Home / Away Runs</span><strong style="font-size:12px">${rm.homeRuns.toLocaleString()} / ${rm.awayRuns.toLocaleString()}</strong></div>
          <div class="stat-box"><span>Home / Away Wkts</span><strong style="font-size:12px">${rm.homeWkts} / ${rm.awayWkts}</strong></div>
          <div class="stat-box"><span>Dropped / Recall</span><strong style="font-size:12px">${rm.timesDropped} / ${rm.timesRecalled}</strong></div>
        </div>`;
      })()}
      <div class="panel-section">
        <h3>Career Record Book</h3>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr><th>Format</th><th>M</th><th>Runs</th><th>Avg</th><th>SR</th><th>HS</th><th>100/50</th><th>Wkt</th><th>BB</th><th>Eco</th></tr>
            </thead>
            <tbody>${rows.map(([l, s]) => fmtRow(l, s)).join("")}</tbody>
          </table>
        </div>
      </div>
      ${(() => {
        const dp = ensureDeepFields(state);
        const nem = dp.nemesis;
        const unlockedCount = Object.keys(dp.unlockedAch || {}).length;
        return `
          <div class="panel-section">
            <h3>⚔️ Career Nemesis</h3>
            <div class="log-entry cricket"><strong>${esc(nem.name)}</strong> (${nem.country} · ${esc(nem.role)}) — Head-to-Head: <b>${nem.wins}W – ${nem.losses}L</b> (${nem.duels} duels)</div>
          </div>
          <div class="panel-section">
            <h3>🌍 All-Time World Records</h3>
            <div class="action-list">
              ${WORLD_RECORDS.map((rec) => {
                const cur = rec.getVal(state);
                const pct = clamp(Math.round((cur / rec.target) * 100), 0, 100);
                const broken = !!dp.brokenRecords[rec.id];
                return `<div class="skill-row" style="grid-template-columns:130px 1fr 66px">
                  <span class="sk-name">${esc(rec.name)}</span>
                  <div class="bar-track"><div class="bar-fill ${broken ? "fill-amber" : "fill-bl-green"}" style="width:${pct}%"></div></div>
                  <span class="sk-val">${broken ? "👑 #1" : `${pct}%`}</span>
                </div>`;
              }).join("")}
            </div>
          </div>
          <div class="panel-section">
            <h3>🏅 Achievements (${unlockedCount}/${ACHIEVEMENTS.length})</h3>
            <div class="trophy-grid">
              ${ACHIEVEMENTS.map((a) => {
                const ok = !!dp.unlockedAch[a.id];
                return `<span class="chip ${ok ? "chip-gold" : "chip-subtle"}" title="${esc(a.desc)}">${ok ? "✓" : "○"} ${esc(a.name)}</span>`;
              }).join("")}
            </div>
          </div>
        `;
      })()}
      ${(() => {
        const me = ensureMatchEngineFields(state);
        const ew = ensureEmpireWorldFields(state);
        const le = ensureLifeExpFields(state);
        const cd = ensureDeepCareerFields(state);
        const ry = ensureRoyaltyFields(state);
        const rv = ew.rivalProdigy;
        return `
          <div class="panel-section">
            <h3>📜 Life Legacy Summary</h3>
            <div class="mini-stats-grid">
              <div class="stat-box"><span>CIBIL Score</span><strong>${le.creditScore}</strong></div>
              <div class="stat-box"><span>Security</span><strong>${getSecurityRating(state)}%</strong></div>
              <div class="stat-box"><span>Court W-L</span><strong>${cd.casesWon}-${cd.casesLost}</strong></div>
            </div>
            ${ry.isRoyal ? `<div class="log-entry gold" style="margin-top:6px">👑 <strong>${esc(ry.title)}</strong> of ${esc(ry.houseName)} · Prestige ${ry.prestige}%</div>` : ""}
          </div>
          <div class="panel-section">
            <h3>🥇 AI Rival Prodigy, State Honors &amp; Olympics</h3>
            <div class="log-entry cricket">
              <strong>Era Rival:</strong> ${esc(rv.name)} (${rv.country} · OVR ${rv.ovr}) — ${rv.intlRuns} Runs, ${rv.intlWkts} Wkts · <strong>Your H2H:</strong> ${rv.h2hWins}W / ${rv.h2hMeetings}
            </div>
            <div class="trophy-grid" style="margin-top:8px">
              <span class="chip chip-gold">🥇 Olympic Gold: ${me.olympicMedals.gold}</span>
              <span class="chip chip-subtle">🥈 Silver: ${me.olympicMedals.silver}</span>
              <span class="chip chip-subtle">🥉 Bronze: ${me.olympicMedals.bronze}</span>
              ${ew.bronzeStatue ? `<span class="chip chip-gold">🗿 Stadium Bronze Statue</span>` : ""}
              ${ew.stadiumStandName ? `<span class="chip chip-sky">🏟️ ${esc(ew.stadiumStandName)}</span>` : ""}
              ${ew.stateHonors.map((h) => `<span class="chip chip-gold">🎖️ ${esc(h)}</span>`).join("")}
            </div>
            ${me.trophyCabinet.length ? `<div class="trophy-grid" style="margin-top:8px">
              ${me.trophyCabinet.slice(0, 8).map((tc) => `<span class="chip chip-emerald">🏏 ${esc(tc.item)} (${tc.year})</span>`).join("")}
            </div>` : ""}
          </div>
        `;
      })()}
      <div class="panel-section">
        <h3>Trophies (${state.career.trophies.length}) &amp; Awards (${state.career.awards.length})</h3>
        <div class="trophy-grid">
          ${state.career.trophies.map((t) => `<span class="chip chip-gold">🏆 ${esc(t.name)} (${t.year})</span>`).join("")}
          ${state.career.awards.map((a) => `<span class="chip chip-sky">⭐ ${esc(a.name)} (${a.year})</span>`).join("")}
          ${!state.career.trophies.length && !state.career.awards.length ? `<span style="font-size:12px;color:var(--dim)">No silverware yet. Keep climbing!</span>` : ""}
        </div>
      </div>
      ${state.heirlooms && state.heirlooms.length ? `<div class="panel-section">
        <h3>Family Heirlooms (${state.heirlooms.length})</h3>
        <div class="trophy-grid">
          ${state.heirlooms.map((h) => `<span class="chip chip-violet">🏏 ${esc(h.name)} (Gen ${h.fromGen})</span>`).join("")}
        </div>
      </div>` : ""}
      ${state.dynasty && state.dynasty.length ? `<div class="panel-section">
        <h3>Family Dynasty Tree (Gen 1–${state.generation})</h3>
        <div class="action-list">
          ${state.dynasty.map((d) => `<div class="action-row" style="cursor:default">
            <div class="action-row-main">
              <strong>Gen ${d.generation}: ${esc(d.name)}${d.hallOfFame ? " 🏛️" : ""}</strong>
              <span>Died age ${d.ageAtDeath} · ${d.intlRuns.toLocaleString()}r / ${d.intlWkts}w · ${d.trophies} trophies · Net ${formatMoney(d.netWorthAtDeath, d.countryId)}</span>
            </div>
            <div class="action-row-meta">→ ${esc(d.heirName)}</div>
          </div>`).join("")}
        </div>
      </div>` : ""}
    `;
    return;
  }

  if (panel === "settings") {
    title.textContent = "Menu, Saved Lives & Slots";
    const slots = listSaveSlots();
    body.innerHTML = `
      <div class="panel-section">
        <h3>Current Career (Gen ${state.generation} · ${esc(state.player.name)})</h3>
        <div class="action-list">
          <button class="action-row" id="soundToggleBtn"><div class="action-row-main"><strong>${isSoundEnabled() ? "🔊 Sound Effects: ON" : "🔇 Sound Effects: OFF"}</strong><span>Bat hits, wickets, auction gavel &amp; fanfare</span></div><div class="action-row-meta">Toggle</div></button>
          <button class="action-row" id="openModFromSettings"><div class="action-row-main"><strong style="color:#5b21b6">🛠️ Open Mod Menu (God Mode)</strong><span>Control cash, stats, skills, trophies, social &amp; economy</span></div><div class="action-row-meta">Open →</div></button>
          <button class="action-row" id="saveSlotBtn"><div class="action-row-main"><strong>💾 Save / Update Current Slot</strong><span>Keep your progress safe in Saved Lives</span></div><div class="action-row-meta">Save</div></button>
          <button class="action-row" id="saveNewSlotBtn"><div class="action-row-main"><strong>➕ Save As Brand-New Slot</strong><span>Keep a snapshot backup before big decisions!</span></div><div class="action-row-meta">Backup</div></button>
          <button class="action-row" id="startFreshBtn"><div class="action-row-main"><strong style="color:var(--bl-teal)">🆕 Save &amp; Start Fresh New Game</strong><span>Saves this dynasty safely, then opens Create Screen!</span></div><div class="action-row-meta">New →</div></button>
        </div>
      </div>
      <div class="panel-section">
        <h3>Saved Lives &amp; Dynasties (${slots.length}/12)</h3>
        <div class="action-list">
          ${slots.length
            ? slots.map((sl) => `
              <div class="action-row" style="cursor:default;flex-wrap:wrap">
                <div class="action-row-main" style="flex:1;min-width:155px">
                  <strong>${esc(sl.label)}${state.slotId === sl.slotId ? ` <span class="chip chip-emerald">Active</span>` : ""}</strong>
                  <span>Age ${sl.age} · ${getCountry(sl.countryId).code} · ${STAGE_LABELS[sl.stage] || "Career"} · Net ${formatMoney(sl.netWorthUsd || 0, sl.countryId)} · 🏆 ${sl.trophies || 0}</span>
                </div>
                <div style="display:flex;gap:5px">
                  <button class="btn btn-sm btn-emerald" data-slot-load="${sl.slotId}">Load</button>
                  <button class="btn btn-sm btn-danger" data-slot-del="${sl.slotId}">Del</button>
                </div>
              </div>`).join("")
            : `<div class="log-entry">No saved slots yet. Tap <strong>Save / Update Current Slot</strong> above to save this player before starting another game!</div>`}
        </div>
      </div>
      <div class="panel-section">
        <h3>File Backup (.json)</h3>
        <div class="action-list">
          <button class="action-row" id="exportSaveBtn"><div class="action-row-main"><strong>Export Save (.json)</strong><span>Download backup file to your device</span></div><div class="action-row-meta">Export</div></button>
          <button class="action-row" id="importSaveBtn"><div class="action-row-main"><strong>Import Save (.json)</strong><span>Load any exported dynasty file</span></div><div class="action-row-meta">Import</div></button>
        </div>
      </div>
    `;
    $("soundToggleBtn").onclick = () => { setSoundEnabled(!isSoundEnabled()); renderSheetPanel("settings"); };
    $("openModFromSettings").onclick = () => openSheet("mod");
    $("saveSlotBtn").onclick = () => {
      saveGame(state);
      saveToSlot(state);
      toast(`Saved ${state.player.name} (Gen ${state.generation})!`, "good");
      renderSheetPanel("settings");
    };
    $("saveNewSlotBtn").onclick = () => {
      const label = prompt("Name this save slot:", `${state.player.name} (Gen ${state.generation}, Age ${state.player.age})`) || "";
      saveAsNewSlot(state, label);
      saveGame(state);
      toast("Created new backup save slot!", "gold");
      renderSheetPanel("settings");
    };
    $("startFreshBtn").onclick = () => {
      saveToSlot(state);
      saveGame(state);
      closeSheet();
      $("gameScreen").classList.remove("active");
      $("startScreen").classList.add("active");
      initStartScreen();
      toast("Current life saved! Create a fresh cricketer.", "good");
    };
    body.querySelectorAll("[data-slot-load]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const loaded = loadFromSlot(btn.dataset.slotLoad);
        if (!loaded) return toast("Could not load slot.", "bad");
        state = ensureEstateFields(loaded);
        syncOvr(state);
        saveGame(state);
        closeSheet();
        renderAll();
        scrollTimelineToBottom();
        toast(`Loaded ${state.player.name} (Gen ${state.generation})!`, "gold");
      });
    });
    body.querySelectorAll("[data-slot-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        deleteSlot(btn.dataset.slotDel);
        toast("Save slot deleted.", "neutral");
        renderSheetPanel("settings");
      });
    });
    $("exportSaveBtn").onclick = () => { exportSaveJson(state); toast("Save exported!", "good"); };
    $("importSaveBtn").onclick = () => $("importFileInput").click();
  }
}

// ==================== GLOBAL EVENTS & BOOT ====================
function bindGlobalControls() {
  $("ageUpBtn").addEventListener("click", ageUp);
  $("settingsBtn").addEventListener("click", () => openSheet("settings"));
  $("sheetClose").addEventListener("click", closeSheet);
  $("sheetBackdrop").addEventListener("click", (e) => {
    if (e.target === $("sheetBackdrop")) closeSheet();
  });

  document.querySelectorAll(".dock-btn, .pill-nav, .bl-info-btn, .bl-mod-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.dataset.panel;
      if (!panel) return;
      if (activePanel === panel) closeSheet();
      else openSheet(panel);
    });
  });

  $("importFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !parsed.player || !parsed.career || !parsed.stats) {
          throw new Error("Invalid save format");
        }
        state = ensureEstateFields(parsed);
        syncOvr(state);
        saveGame(state);
        closeSheet();
        enterGameScreen();
        toast("Save imported!", "good");
      } catch {
        toast("Invalid save file.", "bad");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activePanel && !modalOpen) closeSheet();
    if (e.key === "Enter" && state && state.alive && !modalOpen && !activePanel && $("gameScreen").classList.contains("active")) {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "BUTTON" || tag === "INPUT" || tag === "SELECT") return;
      e.preventDefault();
      ageUp();
    }
  });
}

initStartScreen();
bindGlobalControls();
