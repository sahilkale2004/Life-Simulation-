// Built-in Mod Menu / God Mode — total control over stats, money, career, empire, social, family & economy
import { ROLES, clamp, formatMoney, getCountry, pickRandom } from "./data.js";
import { addLog, getNetWorthUsd, saveGame, syncOvr } from "./state.js";
import {
  MASTERY_SKILLS,
  SERVER_REGIONS,
  SOCIAL_PLATFORMS,
  ensureEmpireFields,
  getTotalSocialFollowers,
} from "./empire.js";
import { MARKET_CYCLES, ensureEconomy } from "./economy.js";

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderModMenu({
  state,
  body,
  title,
  toast,
  renderAll,
  closeSheet,
  queueAuction,
  queueMatch,
  openWill,
}) {
  ensureEmpireFields(state);
  ensureEconomy(state);
  const p = state.player;
  const c = getCountry(p.countryId);
  const cid = p.countryId;
  const ec = state.economy;
  const s = p.skills;

  title.textContent = "🛠️ Mod Menu (God Mode)";

  body.innerHTML = `
    <div class="brand-banner" style="background:linear-gradient(135deg,rgba(167,139,250,0.22),rgba(16,185,129,0.12));border-color:rgba(167,139,250,0.45)">
      <div class="brand-banner-head" style="justify-content:space-between">
        <div>
          <strong style="font-size:15px">Instant Control Panel</strong>
          <div style="font-size:11px;color:var(--muted)">Edit stats, cash, contracts, trophies, social, economy &amp; family live.</div>
        </div>
        <button type="button" class="btn btn-sm btn-gold" id="modGodPreset">⚡ God Preset</button>
      </div>
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Cash</span><strong style="color:var(--emerald)">${formatMoney(p.cashUsd, cid)}</strong></div>
        <div class="stat-box"><span>OVR</span><strong style="color:var(--sky)">${p.ovr}</strong></div>
        <div class="stat-box"><span>Net Worth</span><strong>${formatMoney(getNetWorthUsd(state), cid)}</strong></div>
      </div>
    </div>

    <div class="panel-section">
      <h3>Money &amp; Economy</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
        <button type="button" class="btn btn-sm btn-emerald" data-addcash="100000">+${formatMoney(100000, cid)}</button>
        <button type="button" class="btn btn-sm btn-emerald" data-addcash="1000000">+${formatMoney(1000000, cid)}</button>
        <button type="button" class="btn btn-sm btn-emerald" data-addcash="10000000">+${formatMoney(10000000, cid)}</button>
        <button type="button" class="btn btn-sm btn-gold" data-addcash="100000000">+${formatMoney(100000000, cid)}</button>
        <button type="button" class="btn btn-sm btn-danger" id="modZeroCash">Set Cash $0</button>
        <button type="button" class="btn btn-sm btn-sky" id="modClearDebt">Clear Debts</button>
      </div>
      <div class="input-with-btn">
        <input id="modCustomCash" type="number" placeholder="Custom cash USD (e.g. 5000000)" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid var(--line-2);background:var(--surface);color:var(--text);font-size:12.5px" />
        <button type="button" class="btn btn-sm btn-primary" id="modSetCashBtn">Set</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
        ${MARKET_CYCLES.map((m) => `<button type="button" class="btn btn-sm ${ec.cycleId === m.id ? "btn-primary" : ""}" data-cycle="${m.id}">${m.name}</button>`).join("")}
      </div>
      <button type="button" class="action-row" id="modResetCpi">
        <div class="action-row-main"><strong>Reset Inflation (CPI = 1.00×)</strong><span>Current CPI: ${ec.cpi.toFixed(2)}× · Tax Advisor: ${state.career.hasTaxAdvisor ? "ON" : "OFF"}</span></div>
        <div class="action-row-meta">Reset</div>
      </button>
    </div>

    <div class="panel-section">
      <h3>One-Tap Player Boosts</h3>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
        <button type="button" class="btn btn-sm btn-emerald" id="modMaxVitals">Max Vitals (100)</button>
        <button type="button" class="btn btn-sm btn-sky" id="modMaxSkills">Max Skills (99)</button>
        <button type="button" class="btn btn-sm btn-gold" id="modMaxLabs">Max 12 Labs (99)</button>
        <button type="button" class="btn btn-sm btn-emerald" id="modHealAll">Clear Injury &amp; Ban</button>
      </div>
    </div>

    <div class="panel-section">
      <h3>Live Vitals, Age &amp; Reputation</h3>
      ${[
        ["age", "Age", p.age, 5, 90],
        ["health", "Health / Fitness", p.health, 5, 100],
        ["happiness", "Happiness", p.happiness, 0, 100],
        ["form", "Form", p.form, 0, 100],
        ["discipline", "Discipline", p.discipline, 0, 100],
        ["fame", "Fame", p.fame, 0, 100],
        ["reputation", "Reputation", p.reputation, 0, 100],
        ["potential", "Potential", p.potential, 50, 99],
      ]
        .map(
          ([k, label, val, min, max]) => `
        <div class="skill-row" style="grid-template-columns:110px 1fr 38px">
          <span class="sk-name">${label}</span>
          <input type="range" min="${min}" max="${max}" value="${Math.round(val)}" data-stat="${k}" style="accent-color:#22c55e;width:100%" />
          <span class="sk-val" id="mv_${k}">${Math.round(val)}</span>
        </div>`
        )
        .join("")}
    </div>

    <div class="panel-section">
      <h3>Cricket Skill Sliders</h3>
      ${[
        ["batting", "Batting", s.batting],
        ["bowling", "Bowling", s.bowling],
        ["fielding", "Fielding", s.fielding],
        ["fitness", "Physique", s.fitness],
        ["temperament", "Temperament", s.temperament],
      ]
        .map(
          ([k, label, val]) => `
        <div class="skill-row" style="grid-template-columns:110px 1fr 38px">
          <span class="sk-name">${label}</span>
          <input type="range" min="10" max="99" value="${Math.round(val)}" data-skill="${k}" style="accent-color:#38bdf8;width:100%" />
          <span class="sk-val" id="msk_${k}">${Math.round(val)}</span>
        </div>`
        )
        .join("")}
    </div>

    <div class="panel-section">
      <h3>Career, Contracts, Trophies &amp; Stats</h3>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
        <button type="button" class="btn btn-sm btn-gold" id="modUnlockIntl">All 3 INTL Formats</button>
        <button type="button" class="btn btn-sm btn-gold" id="modGradeAPlus">Grade A+ Contract</button>
        <button type="button" class="btn btn-sm btn-sky" id="modCaptain">Make INTL Captain</button>
        <button type="button" class="btn btn-sm btn-emerald" id="modUnretire">Un-Retire / Active</button>
        <button type="button" class="btn btn-sm btn-gold" id="modTriggerAuc">Trigger Auction</button>
        <button type="button" class="btn btn-sm btn-emerald" id="modTriggerMatch">Play Crunch Over</button>
        <button type="button" class="btn btn-sm btn-sky" id="modAddRuns">+1,000 Test/ODI Runs</button>
        <button type="button" class="btn btn-sm btn-sky" id="modAddWkts">+50 INTL Wickets</button>
        <button type="button" class="btn btn-sm btn-gold" id="modAddOdiWc">+ODI World Cup</button>
        <button type="button" class="btn btn-sm btn-gold" id="modAddT20Wc">+T20 World Cup</button>
        <button type="button" class="btn btn-sm btn-gold" id="modAddWtc">+WTC Mace</button>
        <button type="button" class="btn btn-sm btn-gold" id="modAddHof">Toggle Hall of Fame</button>
      </div>
    </div>

    <div class="panel-section">
      <h3>Social Media &amp; Empire Cheats</h3>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
        <button type="button" class="btn btn-sm btn-sky" id="modSocBoost">+1M Social Followers</button>
        <button type="button" class="btn btn-sm btn-emerald" id="modSocAll">Verify &amp; Monetize All</button>
        <button type="button" class="btn btn-sm btn-gold" id="modBoostFranchise" ${state.empire.franchise ? "" : "disabled"}>Boost Franchise</button>
        <button type="button" class="btn btn-sm btn-gold" id="modBoostStream" ${state.empire.streaming ? "" : "disabled"}>Boost Streaming</button>
      </div>
    </div>

    <div class="panel-section">
      <h3>Family, Estate &amp; Dynasty</h3>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
        <button type="button" class="btn btn-sm btn-emerald" id="modMaxBonds">Max Family Bonds</button>
        <button type="button" class="btn btn-sm btn-sky" id="modAddKid">+Add Child / Heir</button>
        <button type="button" class="btn btn-sm btn-gold" id="modTrustTax">Trust + Tax Advisor</button>
        <button type="button" class="btn btn-sm btn-gold" id="modOpenWill" ${state.kids.length ? "" : "disabled"}>Read Will / Switch</button>
      </div>
    </div>
  `;

  // ---------- Wire controls ----------
  const apply = (msg, tone = "good") => {
    syncOvr(state);
    saveGame(state);
    renderAll();
    if (msg) toast(msg, tone);
  };

  // God Preset
  body.querySelector("#modGodPreset").addEventListener("click", () => {
    p.cashUsd = Math.max(p.cashUsd, 500000000);
    p.health = 100; p.happiness = 100; p.form = 100; p.discipline = 100; p.fame = 100; p.reputation = 100; p.potential = 99;
    p.injury = null; p.suspensionYears = 0; state.retired = false; state.alive = true;
    p.skills = { batting: 99, bowling: 99, fielding: 99, fitness: 99, temperament: 99 };
    MASTERY_SKILLS.forEach((m) => { state.empire.mastery[m.id] = 99; });
    state.career.nationalCap = true;
    state.career.formatsActive = { test: true, odi: true, t20i: true };
    state.career.centralContractTier = "A+";
    state.career.centralContractUsd = (c.contracts && c.contracts.centralUsd && c.contracts.centralUsd["A+"]) || 680000;
    state.career.captain.international = true;
    state.career.captain.franchise = true;
    state.career.hasTaxAdvisor = true;
    state.career.hasCoachBadge = true;
    state.will.hasTrust = true;
    state.liabilities = [];
    p.stage = "legend";
    SOCIAL_PLATFORMS.forEach((pl) => {
      state.empire.social.accounts[pl.id] = { active: true, followers: 5000000, verified: true, monetized: true, posts: 25 };
    });
    state.empire.social.followers = getTotalSocialFollowers(state);
    state.empire.social.verified = true;
    state.empire.social.hasSocialManager = true;
    addLog(state, "⚡ <strong>GOD MODE ACTIVATED:</strong> Peak Legend status unlocked!", "gold", "Mod Menu");
    apply("God Preset activated! ⚡", "gold");
  });

  // Money buttons
  body.querySelectorAll("[data-addcash]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const amt = Number(btn.dataset.addcash);
      p.cashUsd += amt;
      p.careerEarningsUsd += amt;
      apply(`Added ${formatMoney(amt, cid)}!`, "gold");
    });
  });
  body.querySelector("#modZeroCash").addEventListener("click", () => { p.cashUsd = 0; apply("Cash reset to 0."); });
  body.querySelector("#modClearDebt").addEventListener("click", () => { state.liabilities = []; apply("All debts cleared!", "good"); });
  body.querySelector("#modSetCashBtn").addEventListener("click", () => {
    const val = Number(body.querySelector("#modCustomCash").value);
    if (!Number.isFinite(val)) return toast("Enter a valid number", "bad");
    p.cashUsd = Math.round(val);
    apply(`Cash set to ${formatMoney(p.cashUsd, cid)}`, "gold");
  });
  body.querySelectorAll("[data-cycle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ec.cycleId = btn.dataset.cycle;
      ec.inflationRate = ec.cycleId === "bull" ? 0.041 : ec.cycleId === "recession" ? 0.018 : ec.cycleId === "slow" ? 0.028 : 0.032;
      apply(`Market switched to ${ec.cycleId.toUpperCase()}`, "sky");
    });
  });
  body.querySelector("#modResetCpi").addEventListener("click", () => { ec.cpi = 1.0; apply("CPI reset to 1.00×"); });

  // Quick boosts
  body.querySelector("#modMaxVitals").addEventListener("click", () => {
    p.health = 100; p.happiness = 100; p.form = 100; p.discipline = 100; p.fame = 100; p.reputation = 100; p.potential = 99;
    apply("All vitals & fame maxed!", "gold");
  });
  body.querySelector("#modMaxSkills").addEventListener("click", () => {
    p.potential = 99;
    p.skills = { batting: 99, bowling: 99, fielding: 99, fitness: 99, temperament: 99 };
    apply("All cricket skills maxed (99)!", "gold");
  });
  body.querySelector("#modMaxLabs").addEventListener("click", () => {
    MASTERY_SKILLS.forEach((m) => { state.empire.mastery[m.id] = 99; });
    apply("All 12 Mastery Labs set to 99!", "gold");
  });
  body.querySelector("#modHealAll").addEventListener("click", () => {
    p.injury = null; p.suspensionYears = 0; p.health = Math.max(p.health, 95);
    apply("Injuries & bans cleared!", "good");
  });

  // Live stat sliders (update smoothly without closing sheet)
  body.querySelectorAll("[data-stat]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.stat;
      const v = Number(inp.value);
      p[k] = v;
      const lbl = body.querySelector(`#mv_${k}`);
      if (lbl) lbl.textContent = v;
    });
    inp.addEventListener("change", () => apply());
  });
  body.querySelectorAll("[data-skill]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.skill;
      const v = Number(inp.value);
      p.skills[k] = v;
      if (v > p.potential) p.potential = v;
      const lbl = body.querySelector(`#msk_${k}`);
      if (lbl) lbl.textContent = v;
    });
    inp.addEventListener("change", () => apply());
  });

  // Career buttons
  body.querySelector("#modUnlockIntl").addEventListener("click", () => {
    state.career.nationalCap = true;
    state.career.formatsActive = { test: true, odi: true, t20i: true };
    if (!state.career.domesticTeam) state.career.domesticTeam = pickRandom(c.domesticTeams);
    p.stage = "international";
    apply("All 3 International formats unlocked!", "gold");
  });
  body.querySelector("#modGradeAPlus").addEventListener("click", () => {
    state.career.centralContractTier = "A+";
    state.career.centralContractUsd = (c.contracts && c.contracts.centralUsd && c.contracts.centralUsd["A+"]) || 680000;
    p.stage = "legend";
    apply(`Upgraded to ${c.board} Grade A+ contract!`, "gold");
  });
  body.querySelector("#modCaptain").addEventListener("click", () => {
    state.career.captain.international = true;
    state.career.captain.franchise = true;
    apply("Named Captain!", "gold");
  });
  body.querySelector("#modUnretire").addEventListener("click", () => {
    state.retired = false;
    state.alive = true;
    if (p.stage === "retired") p.stage = state.career.nationalCap ? "international" : "domestic";
    apply("Back in active career!", "good");
  });
  body.querySelector("#modTriggerAuc").addEventListener("click", () => { closeSheet(); queueAuction(); });
  body.querySelector("#modTriggerMatch").addEventListener("click", () => { closeSheet(); queueMatch(); });
  body.querySelector("#modAddRuns").addEventListener("click", () => {
    state.stats.test.runs += 500; state.stats.test.hundreds += 2;
    state.stats.odi.runs += 500; state.stats.odi.hundreds += 2;
    apply("+1,000 INTL Runs & 4×100s added!", "good");
  });
  body.querySelector("#modAddWkts").addEventListener("click", () => {
    state.stats.test.wickets += 25; state.stats.test.fiveWkts += 2;
    state.stats.odi.wickets += 25;
    apply("+50 INTL Wickets added!", "good");
  });
  body.querySelector("#modAddOdiWc").addEventListener("click", () => {
    state.career.trophies.push({ year: state.year, name: "ICC ODI World Cup", tier: "world" });
    apply("Added ICC ODI World Cup trophy!", "gold");
  });
  body.querySelector("#modAddT20Wc").addEventListener("click", () => {
    state.career.trophies.push({ year: state.year, name: "ICC T20 World Cup", tier: "world" });
    apply("Added ICC T20 World Cup trophy!", "gold");
  });
  body.querySelector("#modAddWtc").addEventListener("click", () => {
    state.career.trophies.push({ year: state.year, name: "ICC World Test Mace", tier: "world" });
    apply("Added WTC Mace!", "gold");
  });
  body.querySelector("#modAddHof").addEventListener("click", () => {
    state.hallOfFame = !state.hallOfFame;
    apply(`Hall of Fame: ${state.hallOfFame ? "INDUCTED" : "Removed"}`, "gold");
  });

  // Social & Empire cheats
  body.querySelector("#modSocBoost").addEventListener("click", () => {
    SOCIAL_PLATFORMS.forEach((pl) => {
      const a = state.empire.social.accounts[pl.id];
      if (a && a.active) a.followers += 1000000;
    });
    state.empire.social.followers = getTotalSocialFollowers(state);
    apply("+1M followers on every active platform!", "gold");
  });
  body.querySelector("#modSocAll").addEventListener("click", () => {
    SOCIAL_PLATFORMS.forEach((pl) => {
      const a = state.empire.social.accounts[pl.id];
      state.empire.social.accounts[pl.id] = {
        active: true,
        followers: Math.max((a && a.followers) || 0, 500000),
        verified: true,
        monetized: true,
        posts: Math.max((a && a.posts) || 0, 5),
      };
    });
    state.empire.social.followers = getTotalSocialFollowers(state);
    state.empire.social.verified = true;
    state.empire.social.hasSocialManager = true;
    apply("All 4 social accounts verified & monetized!", "gold");
  });
  const bf = body.querySelector("#modBoostFranchise");
  if (bf) {
    bf.addEventListener("click", () => {
      const fr = state.empire.franchise;
      fr.coachLevel = 5; fr.valuationUsd += 50000000; fr.titles++; fr.winPct = 82; fr.annualProfitUsd += 5000000;
      apply("Franchise supercharged (+$50M val)!", "gold");
    });
  }
  const bs = body.querySelector("#modBoostStream");
  if (bs) {
    bs.addEventListener("click", () => {
      const st = state.empire.streaming;
      st.subs += 5000000;
      st.servers = SERVER_REGIONS.map((r) => r.id);
      st.valuationUsd += 80000000;
      st.annualProfitUsd += 8000000;
      apply("Streaming network maxed (+5M subs, all servers)!", "gold");
    });
  }

  // Family & Dynasty cheats
  body.querySelector("#modMaxBonds").addEventListener("click", () => {
    state.relationships.forEach((r) => { r.bond = 100; });
    if (state.partner) state.partner.bond = 100;
    state.kids.forEach((k) => { k.bond = 100; });
    apply("All family & partner bonds set to 100%!", "good");
  });
  body.querySelector("#modAddKid").addEventListener("click", () => {
    const kName = pickRandom(c.firstNames);
    state.kids.push({
      uid: `kid_${state.generation}_${state.kids.length}_${Date.now()}`,
      name: kName,
      age: 18,
      playsCricket: true,
      role: pickRandom(ROLES).id,
      bond: 95,
    });
    apply(`Added heir: ${kName} (Age 18)!`, "gold");
  });
  body.querySelector("#modTrustTax").addEventListener("click", () => {
    state.will.hasTrust = true;
    state.career.hasTaxAdvisor = true;
    apply("Estate Trust (4%) & Tax Advisor (-15%) enabled!", "gold");
  });
  const ow = body.querySelector("#modOpenWill");
  if (ow) {
    ow.addEventListener("click", () => { closeSheet(); openWill(); });
  }
}
