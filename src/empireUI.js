// UI renderers for all Actor Empire -> Cricket Empire panels
import { clamp, formatMoney, getCountry, pickRandom, randInt } from "./data.js";
import { addLog, getNetWorthUsd, saveGame, syncOvr } from "./state.js";
import { getCountryFlavor, localizeGalas } from "./countryFlavor.js";
import {
  POST_TYPES,
  ensureRealisticSocial,
  getEarnedPlayButtons,
  publishRealisticPost,
  refreshBrandDms,
} from "./socialSim.js";
import { addTabloidHeadline, ensureMediaFields } from "./mediaDrama.js";
import {
  AGENT_TIERS,
  AWARDS_GALAS,
  EXEC_ROLES,
  FRANCHISE_STRATEGIES,
  MASTERY_SKILLS,
  ORIGINALS_CATALOG,
  POSTER_THEMES,
  RIGHTS_AUCTIONS,
  RIVAL_CLUBS_TO_BUY,
  SERVER_REGIONS,
  SOCIAL_PLATFORMS,
  STREAMING_UNLOCK,
  ensureEmpireFields,
  estimateBrandPostPayUsd,
  generateTrialOffers,
  getAgentTier,
  getEmpireValuationUsd,
  getFameTier,
  getLifestyleTier,
  getMasteryAverage,
  getRealLeagueTeamsForBuyout,
  getSocialAnnualIncomeUsd,
  getTotalSocialFollowers,
  publishZocialPost,
  pushWorldNews,
} from "./empire.js";

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const BRAND_COLORS = ["#10b981", "#f59e0b", "#38bdf8", "#f43f5e", "#a78bfa", "#fb923c"];

export function renderEmpirePanel(panel, { state, body, title, toast, renderAll, useActionOnce }) {
  ensureEmpireFields(state);
  const p = state.player;
  const e = state.empire;
  const c = getCountry(p.countryId);
  const cid = p.countryId;

  // ==================== 1. FRANCHISE EMPIRE & AGENTS ====================
  if (panel === "empire") {
    title.textContent = "Cricket Franchise Empire";
    const fr = e.franchise;
    const activeAgent = getAgentTier(state);

    let html = `
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Empire Value</span><strong style="color:var(--emerald)">${formatMoney(getEmpireValuationUsd(state), cid)}</strong></div>
        <div class="stat-box"><span>Current Agent</span><strong style="font-size:12px">${esc(activeAgent.name.split(" ")[0])}</strong></div>
        <div class="stat-box"><span>Net Worth</span><strong>${formatMoney(getNetWorthUsd(state), cid)}</strong></div>
      </div>
    `;

    if (!fr) {
      const costUsd = 1500000;
      const canBuy = p.cashUsd >= costUsd;
      html += `
        <div class="panel-section">
          <h3>Found Your Own Franchise Team</h3>
          <div class="log-entry">
            Own a cricket club like a Hollywood studio! Pick your name, city, colors, strategy, coach, and buy rival sister-clubs globally.
            Cost: <strong>${formatMoney(costUsd, cid)}</strong> (Passes down to your children!).
          </div>
          <label class="field"><span>Franchise Name</span><input id="frNameInput" type="text" maxlength="26" value="${esc(p.city)} Royals" /></label>
          <div class="color-swatches" id="frColors">
            ${BRAND_COLORS.map((col, idx) => `<button type="button" class="swatch-btn${idx === 0 ? " selected" : ""}" data-col="${col}" style="background:${col}"></button>`).join("")}
          </div>
          <button class="btn btn-primary" id="foundFranchiseBtn" ${canBuy ? "" : "disabled"}>
            ${canBuy ? `Found Franchise (${formatMoney(costUsd, cid)})` : `Need ${formatMoney(costUsd, cid)} Cash`}
          </button>
        </div>
      `;
    } else {
      html += `
        <div class="brand-banner" style="background:linear-gradient(135deg,${fr.color}33,#0c131d)">
          <div class="brand-banner-head">
            <div class="brand-logo-sq" style="background:${fr.color}">${esc(fr.name.slice(0, 2).toUpperCase())}</div>
            <div>
              <strong style="font-size:16px">${esc(fr.name)}</strong>
              <div style="font-size:11.5px;color:var(--muted)">${esc(fr.city)} · ${fr.seasons} Season(s) · ${fr.titles} Title(s) · Coach Lv.${fr.coachLevel}</div>
            </div>
          </div>
          <div class="mini-stats-grid">
            <div class="stat-box"><span>Valuation</span><strong style="color:var(--emerald)">${formatMoney(fr.valuationUsd, cid)}</strong></div>
            <div class="stat-box"><span>Win %</span><strong>${fr.winPct}%</strong></div>
            <div class="stat-box"><span>Profit / Yr</span><strong style="color:${fr.annualProfitUsd >= 0 ? "var(--emerald)" : "var(--danger)"}">${formatMoney(fr.annualProfitUsd, cid)}</strong></div>
          </div>
        </div>
        <div class="panel-section">
          <h3>Team Strategy &amp; Upgrades</h3>
          <div class="action-list">
            ${FRANCHISE_STRATEGIES.map((st) => `
              <button class="action-row" data-strat="${st.id}">
                <div class="action-row-main"><strong>${st.name}</strong><span>${st.desc}</span></div>
                <div class="action-row-meta">${fr.strategy === st.id ? "Active ✓" : "Select"}</div>
              </button>`).join("")}
            <button class="action-row" id="upgradeCoachBtn" ${p.cashUsd < 350000 || fr.coachLevel >= 5 ? "disabled" : ""}>
              <div class="action-row-main"><strong>Upgrade Head Coach (Lv.${fr.coachLevel}/5)</strong><span>Boosts win probability every season</span></div>
              <div class="action-row-meta">${fr.coachLevel >= 5 ? "Max" : formatMoney(350000, cid)}</div>
            </button>
            <button class="action-row" id="raiseBudgetBtn" ${p.cashUsd < 400000 ? "disabled" : ""}>
              <div class="action-row-main"><strong>Expand Squad Wage Budget</strong><span>Sign stronger overseas stars (+400K budget)</span></div>
              <div class="action-row-meta">${formatMoney(400000, cid)}</div>
            </button>
          </div>
        </div>
        <div class="panel-section">
          <h3>Acquire Sister Franchises (${(fr.subsidiaries || []).length})</h3>
          <div class="action-list">
            ${RIVAL_CLUBS_TO_BUY.map((club) => {
              const owned = (fr.subsidiaries || []).some((s) => s.id === club.id);
              return `<button class="action-row" data-buyclub="${club.id}" ${owned || p.cashUsd < club.costUsd ? "disabled" : ""}>
                <div class="action-row-main"><strong>${club.name} (${club.league})</strong><span>+${formatMoney(club.annualRevUsd, cid)}/yr revenue</span></div>
                <div class="action-row-meta">${owned ? "Owned ✓" : formatMoney(club.costUsd, cid)}</div>
              </button>`;
            }).join("")}
          </div>
        </div>
      `;
    }

    html += `
      <div class="panel-section">
        <h3>🏆 Buy Out Real League Franchise Teams</h3>
        <p style="margin:0;font-size:12px;color:var(--muted)">
          Acquire a <strong>51% majority stake</strong> or <strong>100% full buyout</strong> of real franchises across IPL, SA20, The Hundred, BBL, PSL, CPL, LPL &amp; Super Smash!
        </p>
        <div class="action-list">
          ${getRealLeagueTeamsForBuyout(cid).map((tm) => {
            const owned = (e.ownedTeams || []).find((x) => x.id === tm.id);
            const stake51 = Math.round(tm.valuationUsd * 0.51);
            return `<div class="action-row" style="cursor:default;flex-wrap:wrap">
              <div class="action-row-main" style="flex:1;min-width:155px">
                <strong>${esc(tm.name)} <span class="chip chip-sky">${esc(tm.league)}</span>${owned ? ` <span class="chip chip-gold">${owned.stakePct}% Owned</span>` : ""}</strong>
                <span>Val ${formatMoney(tm.valuationUsd, cid)} · Profit +${formatMoney(tm.annualProfitUsd, cid)}/yr</span>
              </div>
              <div style="display:flex;gap:5px">
                ${!owned ? `<button class="btn btn-sm btn-gold" data-buy51="${tm.id}" ${p.cashUsd < stake51 ? "disabled" : ""}>51% (${formatMoney(stake51, cid)})</button>` : ""}
                ${(!owned || owned.stakePct < 100) ? `<button class="btn btn-sm btn-emerald" data-buy100="${tm.id}" ${p.cashUsd < (owned ? tm.valuationUsd - Math.round(tm.valuationUsd * 0.51) : tm.valuationUsd) ? "disabled" : ""}>${owned ? "Full 100%" : `100% (${formatMoney(tm.valuationUsd, cid)})`}</button>` : `<span class="chip chip-emerald">Full Owner</span>`}
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>Agents &amp; Talent Management</h3>
        <div class="action-list">
          ${AGENT_TIERS.map((ag) => {
            const locked = p.fame < ag.minFame;
            const current = activeAgent.id === ag.id;
            return `<button class="action-row" data-agenttier="${ag.id}" ${locked || current ? "disabled" : ""}>
              <div class="action-row-main">
                <strong>${ag.name} (${Math.round(ag.cut * 100)}% cut)</strong>
                <span>${ag.desc}${locked ? ` (Need ${ag.minFame} Fame)` : ""}</span>
              </div>
              <div class="action-row-meta">${current ? "Signed ✓" : "Sign"}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    body.innerHTML = html;

    let chosenCol = BRAND_COLORS[0];
    body.querySelectorAll("#frColors .swatch-btn").forEach((sw) => {
      sw.addEventListener("click", () => {
        chosenCol = sw.dataset.col;
        body.querySelectorAll("#frColors .swatch-btn").forEach((x) => x.classList.remove("selected"));
        sw.classList.add("selected");
      });
    });

    const fBtn = body.querySelector("#foundFranchiseBtn");
    if (fBtn) {
      fBtn.addEventListener("click", () => {
        if (p.cashUsd < 1500000) return;
        const name = (body.querySelector("#frNameInput").value || `${p.city} Royals`).trim();
        p.cashUsd -= 1500000;
        e.franchise = {
          name,
          color: chosenCol,
          city: p.city,
          strategy: "power",
          budgetUsd: 1600000,
          coachLevel: 1,
          seasons: 0,
          titles: 0,
          winPct: 50,
          valuationUsd: 1800000,
          annualProfitUsd: 240000,
          subsidiaries: [],
        };
        p.fame = clamp(p.fame + 10);
        addLog(state, `🏢 <strong>FRANCHISE OWNER!</strong> You founded <strong>${name}</strong> based in ${p.city}!`, "gold", "Empire");
        pushWorldNews(state, "Empire", `${p.name} shocked the market by launching franchise ${name}!`);
        toast(`Founded ${name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-strat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        e.franchise.strategy = btn.dataset.strat;
        toast("Franchise strategy updated!", "good");
        saveGame(state);
        renderAll();
      });
    });
    const uc = body.querySelector("#upgradeCoachBtn");
    if (uc) {
      uc.addEventListener("click", () => {
        if (p.cashUsd < 350000) return;
        p.cashUsd -= 350000;
        e.franchise.coachLevel++;
        toast(`Coach upgraded to Lv.${e.franchise.coachLevel}!`, "good");
        saveGame(state);
        renderAll();
      });
    }
    const rb = body.querySelector("#raiseBudgetBtn");
    if (rb) {
      rb.addEventListener("click", () => {
        if (p.cashUsd < 400000) return;
        p.cashUsd -= 400000;
        e.franchise.budgetUsd += 400000;
        e.franchise.valuationUsd += 350000;
        toast("Squad budget expanded!", "good");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-buyclub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const club = RIVAL_CLUBS_TO_BUY.find((x) => x.id === btn.dataset.buyclub);
        if (!club || p.cashUsd < club.costUsd) return;
        p.cashUsd -= club.costUsd;
        e.franchise.subsidiaries = e.franchise.subsidiaries || [];
        e.franchise.subsidiaries.push(club);
        e.franchise.valuationUsd += club.costUsd;
        addLog(state, `🌍 Acquired sister franchise <strong>${club.name} (${club.league})</strong>!`, "gold", "Empire");
        toast(`Bought ${club.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-buy51]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tm = getRealLeagueTeamsForBuyout(cid).find((x) => x.id === btn.dataset.buy51);
        const cost = Math.round(tm.valuationUsd * 0.51);
        if (!tm || p.cashUsd < cost) return;
        p.cashUsd -= cost;
        e.ownedTeams = e.ownedTeams || [];
        e.ownedTeams.push({ ...tm, stakePct: 51 });
        p.fame = clamp(p.fame + 10);
        addLog(state, `🏆 <strong>MAJORITY OWNER!</strong> Bought 51% of <strong>${tm.name} (${tm.league})</strong> for ${formatMoney(cost, cid)}!`, "gold", "Takeover");
        pushWorldNews(state, "Buyout", `${p.name} acquired a 51% majority stake in ${tm.name} (${tm.league})!`);
        toast(`Bought 51% of ${tm.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-buy100]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tm = getRealLeagueTeamsForBuyout(cid).find((x) => x.id === btn.dataset.buy100);
        if (!tm) return;
        e.ownedTeams = e.ownedTeams || [];
        const existing = e.ownedTeams.find((x) => x.id === tm.id);
        const cost = existing ? tm.valuationUsd - Math.round(tm.valuationUsd * 0.51) : tm.valuationUsd;
        if (p.cashUsd < cost) return;
        p.cashUsd -= cost;
        if (existing) existing.stakePct = 100;
        else e.ownedTeams.push({ ...tm, stakePct: 100 });
        p.fame = clamp(p.fame + 14);
        addLog(state, `👑 <strong>FULL BUYOUT!</strong> You now own <strong>100% of ${tm.name} (${tm.league})</strong>!`, "gold", "Billionaire");
        pushWorldNews(state, "Buyout", `HISTORY: ${p.name} completed a 100% buyout of ${tm.name}!`);
        toast(`Full owner of ${tm.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-agenttier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ag = AGENT_TIERS.find((x) => x.id === btn.dataset.agenttier);
        if (!ag || p.fame < ag.minFame) return;
        e.agentTierId = ag.id;
        state.career.agent = ag.name;
        state.career.agentCut = ag.cut;
        addLog(state, `Signed with <strong>${ag.name}</strong> (${ag.bonusPct}% stronger deals, ${Math.round(ag.cut * 100)}% fee).`, "good", "Agent");
        toast(`Signed ${ag.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  // ==================== 2. GLOBAL STREAMING NETWORK + IPO ====================
  if (panel === "streaming") {
    title.textContent = "Global Cricket Streaming Network";
    const st = e.streaming;
    const nw = getNetWorthUsd(state);
    const unlocked = nw >= STREAMING_UNLOCK.minNetWorthUsd && p.fame >= STREAMING_UNLOCK.minFame && p.reputation >= STREAMING_UNLOCK.minRep;

    if (!st) {
      const pctNw = clamp((nw / STREAMING_UNLOCK.minNetWorthUsd) * 100);
      const pctF = clamp((p.fame / STREAMING_UNLOCK.minFame) * 100);
      const pctR = clamp((p.reputation / STREAMING_UNLOCK.minRep) * 100);
      body.innerHTML = `
        <div class="panel-section">
          <h3>Launch Your Own Sports Streaming App</h3>
          <p style="margin:0;font-size:12.5px;color:var(--muted)">
            Build your global cricket streaming empire (like CricStream+): wire servers across 8 regions, bid on rights auctions,
            commission Originals, hire C-suite executives, raise investor funds, and <strong>go public (IPO)</strong>!
          </p>
          <div class="skill-row"><span class="sk-name">Net Worth</span><div class="progress-track"><div class="bar-fill fill-emerald" style="width:${pctNw}%"></div></div><span class="sk-val">${Math.round(pctNw)}%</span></div>
          <div style="font-size:11px;color:var(--dim)">${formatMoney(nw, cid)} / ${formatMoney(STREAMING_UNLOCK.minNetWorthUsd, cid)}</div>
          <div class="skill-row"><span class="sk-name">Fame</span><div class="progress-track"><div class="bar-fill fill-amber" style="width:${pctF}%"></div></div><span class="sk-val">${p.fame}/${STREAMING_UNLOCK.minFame}</span></div>
          <div class="skill-row"><span class="sk-name">Reputation</span><div class="progress-track"><div class="bar-fill fill-sky" style="width:${pctR}%"></div></div><span class="sk-val">${p.reputation}/${STREAMING_UNLOCK.minRep}</span></div>
        </div>
        <div class="panel-section">
          <h3>Brand Identity</h3>
          <label class="field"><span>Network Name</span><input id="stNameInput" type="text" maxlength="22" value="CricStream+" /></label>
          <div class="color-swatches" id="stColors">
            ${BRAND_COLORS.map((col, idx) => `<button type="button" class="swatch-btn${idx === 2 ? " selected" : ""}" data-col="${col}" style="background:${col}"></button>`).join("")}
          </div>
          <button class="btn btn-primary" id="launchStreamBtn" ${unlocked && p.cashUsd >= STREAMING_UNLOCK.seedCostUsd ? "" : "disabled"}>
            Launch Network (${formatMoney(STREAMING_UNLOCK.seedCostUsd, cid)})
          </button>
        </div>
      `;
      let chosenCol = BRAND_COLORS[2];
      body.querySelectorAll("#stColors .swatch-btn").forEach((sw) => {
        sw.addEventListener("click", () => {
          chosenCol = sw.dataset.col;
          body.querySelectorAll("#stColors .swatch-btn").forEach((x) => x.classList.remove("selected"));
          sw.classList.add("selected");
        });
      });
      const lb = body.querySelector("#launchStreamBtn");
      if (lb) {
        lb.addEventListener("click", () => {
          if (!unlocked || p.cashUsd < STREAMING_UNLOCK.seedCostUsd) return;
          const name = (body.querySelector("#stNameInput").value || "CricStream+").trim();
          p.cashUsd -= STREAMING_UNLOCK.seedCostUsd;
          e.streaming = {
            name,
            color: chosenCol,
            initials: name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "CS",
            plan: "std",
            servers: ["ind"],
            rights: [],
            originals: [],
            execs: [],
            subs: 240000,
            arpu: 0.92,
            valuationUsd: 1600000,
            isPublic: false,
            ticker: name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || "CRIC",
            sharePrice: 0,
            ownershipPct: 100,
            investorsCount: 0,
            annualProfitUsd: 180000,
          };
          p.fame = clamp(p.fame + 14);
          addLog(state, `📺 <strong>GLOBAL LAUNCH!</strong> Your streaming app <strong>${name}</strong> went live to 240K founding subscribers!`, "gold", "Streaming");
          pushWorldNews(state, "Media", `${p.name} launched rival streaming platform ${name}!`);
          toast(`Launched ${name}!`, "gold");
          saveGame(state);
          renderAll();
        });
      }
      return;
    }

    body.innerHTML = `
      <div class="brand-banner" style="background:linear-gradient(135deg,${st.color}38,#09101a)">
        <div class="brand-banner-head">
          <div class="brand-logo-sq" style="background:${st.color}">${esc(st.initials)}</div>
          <div>
            <strong style="font-size:16px">${esc(st.name)}${st.isPublic ? ` ($${esc(st.ticker)})` : ""}</strong>
            <div style="font-size:11.5px;color:var(--muted)">${(st.subs / 1e6).toFixed(2)}M subs · Own ${st.ownershipPct}% · ${st.isPublic ? `Stock $${st.sharePrice}` : "Private"}</div>
          </div>
        </div>
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Valuation</span><strong style="color:var(--emerald)">${formatMoney(st.valuationUsd, cid)}</strong></div>
          <div class="stat-box"><span>Profit / Yr</span><strong style="color:${st.annualProfitUsd >= 0 ? "var(--emerald)" : "var(--danger)"}">${formatMoney(st.annualProfitUsd, cid)}</strong></div>
          <div class="stat-box"><span>Servers</span><strong>${st.servers.length}/${SERVER_REGIONS.length}</strong></div>
        </div>
      </div>

      <div class="panel-section">
        <h3>Subscription Plan</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
          ${[["free", "Ad-Free Trial", "Low ARPU"], ["std", "Standard HD", "Balanced"], ["vip", "4K Ultra VIP", "Max Rev"]].map(([id, l, s]) => `
            <button class="btn btn-sm ${st.plan === id ? "btn-primary" : ""}" data-plan="${id}" style="flex-direction:column;gap:1px">
              <span>${l}</span><span style="font-size:10px;opacity:.8">${s}</span>
            </button>`).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>Corporate Finance &amp; IPO</h3>
        <div class="action-list">
          <button class="action-row" id="raiseInvBtn" ${st.ownershipPct <= 55 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Raise Investor Round (Sell 10% Equity)</strong><span>Instant cash injection: ${formatMoney(Math.round(st.valuationUsd * 0.1), cid)}</span></div>
            <div class="action-row-meta" style="color:var(--amber)">Raise</div>
          </button>
          <button class="action-row" id="ipoBtn" ${st.isPublic || st.valuationUsd < 5000000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Go Public — Stock Market IPO ($${esc(st.ticker)})</strong><span>Unlock 5.2× valuation multiple (Need ${formatMoney(5000000, cid)} val)</span></div>
            <div class="action-row-meta" style="color:var(--emerald)">${st.isPublic ? "Listed ✓" : "IPO"}</div>
          </button>
        </div>
      </div>

      <div class="panel-section">
        <h3>Wire Global Server Regions (${st.servers.length}/${SERVER_REGIONS.length})</h3>
        <div class="action-list">
          ${SERVER_REGIONS.map((reg) => {
            const wired = st.servers.includes(reg.id);
            return `<button class="action-row" data-server="${reg.id}" ${wired || p.cashUsd < reg.costUsd ? "disabled" : ""}>
              <div class="action-row-main"><strong>${reg.name}</strong><span>Cap +${(reg.subsPotential / 1e6).toFixed(2)}M subs</span></div>
              <div class="action-row-meta">${wired ? "Live ✓" : formatMoney(reg.costUsd, cid)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>Broadcast Rights Auctions</h3>
        <div class="action-list">
          ${RIGHTS_AUCTIONS.map((ra) => {
            const owned = st.rights.includes(ra.id);
            const disc = st.execs.includes("cro") ? 0.85 : 1;
            const cost = Math.round(ra.costUsd * disc);
            return `<button class="action-row" data-right="${ra.id}" ${owned || p.cashUsd < cost ? "disabled" : ""}>
              <div class="action-row-main"><strong>${ra.name}</strong><span>+${(ra.subsAdd / 1e3).toFixed(0)}K subs immediately</span></div>
              <div class="action-row-meta">${owned ? "Licensed ✓" : formatMoney(cost, cid)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>Commission Cricket Originals</h3>
        <div class="action-list">
          ${ORIGINALS_CATALOG.map((og) => {
            const owned = st.originals.includes(og.id);
            return `<button class="action-row" data-orig="${og.id}" ${owned || p.cashUsd < og.costUsd ? "disabled" : ""}>
              <div class="action-row-main"><strong>${og.name}</strong><span>Rating ${og.rating}/10 · +${(og.subsAdd / 1e3).toFixed(0)}K subs</span></div>
              <div class="action-row-meta">${owned ? "Released ✓" : formatMoney(og.costUsd, cid)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>Leadership Team (C-Suite)</h3>
        <div class="action-list">
          ${EXEC_ROLES.map((ex) => {
            const hired = st.execs.includes(ex.id);
            return `<button class="action-row" data-exec="${ex.id}" ${hired ? "disabled" : ""}>
              <div class="action-row-main"><strong>${ex.name}</strong><span>${ex.desc}</span></div>
              <div class="action-row-meta">${hired ? "Hired ✓" : formatMoney(ex.salaryUsd, cid) + "/yr"}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    body.querySelectorAll("[data-plan]").forEach((b) => {
      b.addEventListener("click", () => { st.plan = b.dataset.plan; toast("Plan updated!", "good"); saveGame(state); renderAll(); });
    });
    const invBtn = body.querySelector("#raiseInvBtn");
    if (invBtn) {
      invBtn.addEventListener("click", () => {
        const cash = Math.round(st.valuationUsd * 0.1);
        p.cashUsd += cash;
        st.ownershipPct = Math.max(50, st.ownershipPct - 10);
        st.investorsCount++;
        addLog(state, `Raised <strong>${formatMoney(cash, cid)}</strong> from investors for 10% equity in ${st.name}.`, "gold", "Funding");
        toast("Funding secured!", "gold");
        saveGame(state);
        renderAll();
      });
    }
    const ipoBtn = body.querySelector("#ipoBtn");
    if (ipoBtn) {
      ipoBtn.addEventListener("click", () => {
        st.isPublic = true;
        st.sharePrice = Number((st.valuationUsd / 1000000).toFixed(2));
        const bonus = Math.round(st.valuationUsd * 0.25);
        p.cashUsd += bonus;
        p.fame = clamp(p.fame + 15);
        addLog(state, `📈 <strong>IPO BELL!</strong> <strong>${st.name} ($${st.ticker})</strong> listed publicly! Founders payout: <strong>${formatMoney(bonus, cid)}</strong>!`, "gold", "IPO");
        pushWorldNews(state, "Market", `${st.name} went public ($${st.ticker}) in a blockbuster IPO!`);
        toast(`${st.ticker} is now PUBLIC!`, "gold");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-server]").forEach((b) => {
      b.addEventListener("click", () => {
        const r = SERVER_REGIONS.find((x) => x.id === b.dataset.server);
        if (!r || p.cashUsd < r.costUsd) return;
        p.cashUsd -= r.costUsd;
        st.servers.push(r.id);
        toast(`Servers live in ${r.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-right]").forEach((b) => {
      b.addEventListener("click", () => {
        const ra = RIGHTS_AUCTIONS.find((x) => x.id === b.dataset.right);
        const cost = Math.round(ra.costUsd * (st.execs.includes("cro") ? 0.85 : 1));
        if (!ra || p.cashUsd < cost) return;
        p.cashUsd -= cost;
        st.rights.push(ra.id);
        st.subs += ra.subsAdd;
        p.fame = clamp(p.fame + 3);
        toast(`Won rights: ${ra.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-orig]").forEach((b) => {
      b.addEventListener("click", () => {
        const og = ORIGINALS_CATALOG.find((x) => x.id === b.dataset.orig);
        if (!og || p.cashUsd < og.costUsd) return;
        p.cashUsd -= og.costUsd;
        st.originals.push(og.id);
        st.subs += Math.round(og.subsAdd * (st.execs.includes("cco") ? 1.25 : 1));
        toast(`Released Original: ${og.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-exec]").forEach((b) => {
      b.addEventListener("click", () => {
        const ex = EXEC_ROLES.find((x) => x.id === b.dataset.exec);
        if (!ex) return;
        st.execs.push(ex.id);
        toast(`Hired ${ex.name}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  // ==================== 3. 12 MASTERY LABS & TRIAL AUDITIONS ====================
  if (panel === "labs") {
    title.textContent = "Mastery Labs & Trial Calls";
    const offers = generateTrialOffers(state);
    body.innerHTML = `
      <div class="mini-stats-grid">
        <div class="stat-box"><span>Mastery Avg</span><strong style="color:var(--sky)">${getMasteryAverage(state)}/99</strong></div>
        <div class="stat-box"><span>Agent Bonus</span><strong style="color:var(--emerald)">+${getAgentTier(state).bonusPct}%</strong></div>
        <div class="stat-box"><span>OVR</span><strong>${p.ovr}</strong></div>
      </div>
      <div class="panel-section">
        <h3>Agent Trial &amp; Contract Calls (Auditions)</h3>
        <div class="action-list">
          ${offers.map((of) => {
            const used = !!state.flags.usedActionsThisYear[`aud_${of.id}`];
            const locked = p.ovr < of.minOvr;
            return `<button class="action-row" data-offer="${of.id}" ${used || locked ? "disabled" : ""}>
              <div class="action-row-main">
                <strong>${of.title}</strong>
                <span>${of.desc} · ${Math.round(of.successChance * 100)}% odds${locked ? ` (Need ${of.minOvr} OVR)` : ""}</span>
              </div>
              <div class="action-row-meta">${used ? "Done" : formatMoney(of.payUsd, cid)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
      <div class="panel-section">
        <h3>12 Cricket Mastery Labs (+3–6 per drill/year)</h3>
        <div class="action-list">
          ${MASTERY_SKILLS.map((m) => {
            const val = e.mastery[m.id] || 0;
            const used = !!state.flags.usedActionsThisYear[`lab_${m.id}`];
            return `<button class="action-row" data-lab="${m.id}" ${used || val >= 99 ? "disabled" : ""}>
              <div class="action-row-main">
                <strong>${m.name} <span class="chip chip-subtle" style="margin-left:4px">${m.cat}</span></strong>
                <span>${m.desc}</span>
              </div>
              <div class="action-row-meta">${val}/99 ${used ? "✓" : "+"}</div>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;
    body.querySelectorAll("[data-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.lab;
        if (!useActionOnce(`lab_${id}`)) return;
        const m = MASTERY_SKILLS.find((x) => x.id === id);
        e.mastery[id] = clamp((e.mastery[id] || 0) + randInt(3, 6), 10, 99);
        if (m.cat === "Batting") p.skills.batting = clamp(p.skills.batting + 1, 10, p.potential);
        if (m.cat === "Bowling") p.skills.bowling = clamp(p.skills.bowling + 1, 10, p.potential);
        if (m.cat === "Mental") p.skills.temperament = clamp(p.skills.temperament + 1, 10, 99);
        syncOvr(state);
        toast(`${m.name} leveled up to ${e.mastery[id]}!`, "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-offer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const of = offers.find((x) => x.id === btn.dataset.offer);
        if (!of || !useActionOnce(`aud_${of.id}`)) return;
        if (Math.random() < of.successChance) {
          p.cashUsd += of.payUsd;
          p.careerEarningsUsd += of.payUsd;
          p.fame = clamp(p.fame + of.fameGain);
          p.form = clamp(p.form + 6);
          addLog(state, `🎉 Passed <strong>${of.title}</strong>! Earned <strong>${formatMoney(of.payUsd, cid)}</strong> &amp; +${of.fameGain} Fame.`, "gold", "Contract");
          toast(`Won ${of.title}!`, "gold");
        } else {
          p.happiness = clamp(p.happiness - 3);
          addLog(state, `Missed out on <strong>${of.title}</strong>. Your agent promised the next callback.`, "neutral", "Trial");
          toast("Missed this call — keep grinding!", "neutral");
        }
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  // ==================== 4. SOCIAL MEDIA, FAME, LUXURY FLEX & GALAS ====================
  if (panel === "zocial") {
    title.textContent = "Social Media, Fame & Luxury";
    const s = ensureRealisticSocial(state);
    const fl = getCountryFlavor(cid);
    const localGalas = localizeGalas(AWARDS_GALAS, cid);
    const fameTier = getFameTier(p.fame);
    const luxTier = getLifestyleTier(state);
    const totalReach = getTotalSocialFollowers(state);
    const playBtns = getEarnedPlayButtons(state);
    if (!s.brandDms.length && totalReach >= 10000) refreshBrandDms(state);
    const fmtReach = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(n));
    const hasCar = state.assets.some((a) => a.type === "Car");
    const hasHome = state.assets.some((a) => a.type === "Property");
    const hasJet = state.assets.some((a) => a.type === "Private Jet" || a.id === "private_jet");
    const hasYacht = state.assets.some((a) => a.type === "Yacht" || a.id === "superyacht");
    const activePlats = SOCIAL_PLATFORMS.filter((pl) => s.accounts[pl.id]?.active);
    const estBrandPay = estimateBrandPostPayUsd(state, activePlats[0]?.id || "gram");
    const totalBrandEarned = s.totalBrandPostEarnedUsd || 0;

    body.innerHTML = `
      <div class="brand-banner" style="background:linear-gradient(135deg,rgba(245,158,11,0.16),rgba(0,100,131,0.1))">
        <div class="brand-banner-head" style="justify-content:space-between;flex-wrap:wrap">
          <div>
            <strong style="font-size:15.5px">${esc(s.handle)} ${s.verified ? `<span class="chip chip-sky">Verified ✓</span>` : ""}</strong>
            <div style="font-size:11.5px;color:var(--muted)">${esc(s.bio)}</div>
            <div style="font-size:11px;color:var(--bl-teal);font-weight:700;margin-top:2px">Trending: ${esc(s.trending)} · ${esc(fameTier.name)}</div>
          </div>
          <span class="chip ${s.controversy ? "chip-danger" : "chip-gold"}">${s.controversy ? "⚠️ PR Crisis" : `Fame ${p.fame}/100`}</span>
        </div>
        <div class="mini-stats-grid">
          <div class="stat-box"><span>Total Reach</span><strong style="color:var(--sky)">${fmtReach(totalReach)}</strong></div>
          <div class="stat-box"><span>Per Brand Post</span><strong style="color:var(--emerald)">${estBrandPay > 0 ? formatMoney(estBrandPay, cid) : "1K+ fol"}</strong></div>
          <div class="stat-box"><span>Lifestyle</span><strong style="color:${luxTier.color};font-size:11.5px">${luxTier.name}</strong></div>
        </div>
        <div style="font-size:11px;color:var(--muted)">No fixed yearly pay — earn <strong>per Sponsored Brand Post &amp; DM</strong>!${totalBrandEarned > 0 ? ` Lifetime: <strong style="color:var(--emerald)">${formatMoney(totalBrandEarned, cid)}</strong>.` : ""}</div>
        ${playBtns.length ? `<div class="trophy-grid">${playBtns.map((b) => `<span class="chip ${b.color}">▶️ ${b.name} (${b.tier})</span>`).join("")}</div>` : ""}
        ${s.controversy ? `<button class="btn btn-sm btn-danger" id="issueApologyBtn">Issue Official PR Apology (Clear Controversy)</button>` : ""}
      </div>

      <div class="panel-section">
        <h3>Create Post (Real Algorithm, Payouts &amp; Comments)</h3>
        <div class="form-row two-col">
          <label class="field"><span>Platform</span>
            <select id="socPlatSel">
              ${activePlats.map((pl) => `<option value="${pl.id}">${pl.name.split(" ")[0]}</option>`).join("")}
            </select>
          </label>
          <label class="field"><span>Post Type</span>
            <select id="socTypeSel">
              ${POST_TYPES.map((pt) => `<option value="${pt.id}">${pt.name}${pt.cashMult > 0 && estBrandPay > 0 ? ` (~${formatMoney(estBrandPay, cid)})` : ""}</option>`).join("")}
            </select>
          </label>
        </div>
        <label class="field"><span>Custom Caption (Optional)</span><input id="socCaptionInp" type="text" maxlength="80" placeholder="${esc(fl.localTagline)}" /></label>
        <button class="btn btn-primary" id="socPublishBtn">Publish Post Now</button>
      </div>

      ${s.feed.length ? `<div class="panel-section">
        <h3>Live Feed &amp; Comments (${s.feed.length})</h3>
        <div class="action-list">
          ${s.feed.slice(0, 4).map((fp) => `
            <div class="brand-banner" style="padding:11px 12px;gap:6px;border-color:${fp.isBacklash ? "var(--danger)" : fp.isViral ? "#eab308" : "var(--bl-border)"}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <strong style="font-size:12.5px;color:var(--bl-teal)">${esc(fp.platformName)} · ${esc(fp.postType)}${fp.isViral ? " 🔥 VIRAL" : ""}${fp.isBacklash ? " ⚠️ BACKLASH" : ""}</strong>
                <span style="font-size:10.5px;color:var(--dim)">${fp.year}</span>
              </div>
              <div style="font-size:13px;color:var(--bl-ink)">${esc(fp.caption)}</div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;font-family:var(--mono);font-size:10.5px;color:var(--muted)">
                <span>👁️ ${fmtReach(fp.views)}</span>
                <span>❤️ ${fmtReach(fp.likes)}</span>
                <span>💬 ${fmtReach(fp.commentsCount)}</span>
                <span>🔁 ${fmtReach(fp.shares)}</span>
                <span style="color:${fp.followerDelta >= 0 ? "var(--emerald)" : "var(--danger)"}">${fp.followerDelta >= 0 ? "+" : ""}${fmtReach(fp.followerDelta)} fol</span>
                ${fp.cashEarned > 0 ? `<span style="color:var(--emerald)">+${formatMoney(fp.cashEarned, cid)}</span>` : ""}
              </div>
              <div style="border-top:1px solid var(--bl-border);padding-top:5px;display:flex;flex-direction:column;gap:3px">
                ${(fp.comments || []).map((cm) => `<div style="font-size:11.5px;color:${cm.tone === "bad" ? "var(--danger)" : cm.tone === "good" ? "#165c29" : "var(--muted)"}"><b>${esc(cm.user)}:</b> ${esc(cm.text)}</div>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>` : ""}

      ${s.brandDms.some((d) => !d.accepted) ? `<div class="panel-section">
        <h3>📩 Brand DM Offers Inbox</h3>
        <div class="action-list">
          ${s.brandDms.filter((d) => !d.accepted).map((dm) => `
            <div class="action-row" style="cursor:default;flex-wrap:wrap">
              <div class="action-row-main" style="flex:1;min-width:150px">
                <strong>${esc(dm.brand)}</strong>
                <span>${esc(dm.ask)} · Offer: <b>${formatMoney(dm.payUsd, cid)}</b></span>
              </div>
              <div style="display:flex;gap:5px">
                <button class="btn btn-sm btn-emerald" data-dm-acc="${dm.id}">Accept</button>
                <button class="btn btn-sm btn-gold" data-dm-neg="${dm.id}">Ask +25%</button>
              </div>
            </div>`).join("")}
        </div>
      </div>` : ""}

      <div class="panel-section">
        <h3>Social Media Accounts (4 Platforms)</h3>
        <div class="action-list">
          ${SOCIAL_PLATFORMS.map((pl) => {
            const acc = s.accounts[pl.id] || { active: false, followers: 0, verified: false, monetized: false, posts: 0, engagement: 5.0 };
            if (!acc.active) {
              return `<div class="action-row" style="cursor:default">
                <div class="action-row-main"><strong>${pl.name}</strong><span>${pl.desc}</span></div>
                <button class="btn btn-sm btn-emerald" data-soc-create="${pl.id}">Create</button>
              </div>`;
            }
            const canVerify = !acc.verified && (p.fame >= pl.verifyFame || acc.followers >= 25000);
            const canMonetize = !acc.monetized && acc.followers >= pl.monSubs;
            return `<div class="action-row" style="cursor:default;flex-wrap:wrap;gap:8px">
              <div class="action-row-main" style="flex:1;min-width:150px">
                <strong>${pl.name} ${acc.verified ? `<span class="chip chip-sky">✓</span>` : ""} ${acc.monetized ? `<span class="chip chip-emerald">$</span>` : ""}${acc.botsBought ? `<span class="chip chip-danger">Bot Flag</span>` : ""}</strong>
                <span>${fmtReach(acc.followers)} followers · Eng ${acc.engagement || 5.0}% · ${acc.posts} posts</span>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${canVerify ? `<button class="btn btn-sm btn-sky" data-soc-ver="${pl.id}">Verify</button>` : ""}
                ${canMonetize ? `<button class="btn btn-sm btn-gold" data-soc-mon="${pl.id}">Monetize</button>` : ""}
                <button class="btn btn-sm btn-danger" data-soc-bots="${pl.id}" ${p.cashUsd < 3500 ? "disabled" : ""}>Buy Bots</button>
              </div>
            </div>`;
          }).join("")}
          <button class="action-row" id="hireSocMgrBtn" ${s.hasSocialManager || p.cashUsd < 18000 ? "disabled" : ""}>
            <div class="action-row-main"><strong>Hire Social Media Manager</strong><span>+40% passive follower growth across all active accounts!</span></div>
            <div class="action-row-meta">${s.hasSocialManager ? "Active ✓" : formatMoney(18000, cid)}</div>
          </button>
        </div>
      </div>

      <div class="panel-section">
        <h3>Profile Settings (Handle &amp; Bio)</h3>
        <div class="input-with-btn">
          <input id="editHandleInp" type="text" maxlength="26" value="${esc(s.handle)}" />
          <button class="btn btn-sm btn-sky" id="saveProfileBtn">Save</button>
        </div>
        <input id="editBioInp" type="text" maxlength="72" value="${esc(s.bio)}" />
      </div>

      <div class="panel-section">
        <h3>Luxury Lifestyle Flex</h3>
        <div class="action-list">
          ${[
            ["flex_airport", "VIP Airport Paparazzi Look", "Designer outfit arrival before tour flight", true, 3, 25000],
            ["flex_garage", "Post Supercar Garage Tour", "Show off your car collection on CricTube & SnapGram", hasCar, 6, 85000],
            ["flex_home", "Luxury Home / Palace Tour Vlog", "Walkthrough of your villa, penthouse or palace", hasHome, 8, 120000],
            ["flex_jet", "Private Jet Matchday Arrival", "Step off your Gulfstream straight to the stadium", hasJet, 10, 180000],
            ["flex_yacht", "Host Sunset Superyacht Party", "A-list guests & viral coastline reels", hasYacht, 12, 220000],
          ].map(([id, name, desc, owned, fGain, fAdd]) => {
            const used = !!state.flags.usedActionsThisYear[id];
            return `<button class="action-row" data-flex="${id}" data-fgain="${fGain}" data-fadd="${fAdd}" ${!owned || used ? "disabled" : ""}>
              <div class="action-row-main"><strong>${name}</strong><span>${desc}${!owned ? " (Buy asset first)" : ""}</span></div>
              <div class="action-row-meta">${used ? "Posted" : !owned ? "Locked" : `+${fGain} Fame`}</div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>📰 Media, Paparazzi &amp; Crisis PR</h3>
        ${(() => {
          const md = ensureMediaFields(state);
          const heatLabel = md.heat >= 75 ? "Front-Page Frenzy" : md.heat >= 50 ? "Relentless" : md.heat >= 28 ? "Buzzing" : "Low";
          return `
            <div class="mini-stats-grid">
              <div class="stat-box"><span>Tabloid Heat</span><strong style="color:${md.heat >= 60 ? "var(--danger)" : "var(--amber)"};font-size:12px">${md.heat}% · ${heatLabel}</strong></div>
              <div class="stat-box"><span>Crisis PR</span><strong style="font-size:12px;color:${md.prFirmHired ? "var(--emerald)" : "var(--muted)"}">${md.prFirmHired ? "Active (-50%)" : "None"}</strong></div>
              <div class="stat-box"><span>Affairs / Exp.</span><strong style="font-size:12px">${md.affairsCount} / ${md.exposedCount}</strong></div>
            </div>
            <div class="action-list">
              <button class="action-row" id="hirePrFirmBtn" ${md.prFirmHired || p.cashUsd < 40000 ? "disabled" : ""}>
                <div class="action-row-main"><strong>Hire Crisis PR Firm</strong><span>Cuts paparazzi leak &amp; scandal exposure odds in half!</span></div>
                <div class="action-row-meta">${md.prFirmHired ? "Active ✓" : formatMoney(40000, cid)}</div>
              </button>
              <button class="action-row" id="plantStoryBtn" ${state.flags.usedActionsThisYear.plant_story || p.cashUsd < 12000 ? "disabled" : ""}>
                <div class="action-row-main"><strong>Plant Positive Story in Press</strong><span>Boost Reputation (+6) &amp; cool tabloid heat (−12%)</span></div>
                <div class="action-row-meta">${state.flags.usedActionsThisYear.plant_story ? "Done" : formatMoney(12000, cid)}</div>
              </button>
              ${md.secretAffair ? `<button class="action-row" id="endAffairBtn">
                <div class="action-row-main"><strong style="color:var(--danger)">End Secret Affair with ${esc(md.secretAffair.name)}</strong><span>Walk away cleanly before paparazzi leak photos!</span></div>
                <div class="action-row-meta" style="color:var(--danger)">End</div>
              </button>` : ""}
              ${md.headlines.length ? md.headlines.slice(0, 4).map((hl) => `<div class="log-entry ${hl.tone}"><span class="log-tag">${esc(hl.outlet)} · ${hl.year}</span>${esc(hl.text)}</div>`).join("") : `<div class="log-entry">No tabloid headlines yet — keep rising in fame!</div>`}
            </div>
          `;
        })()}
      </div>

      <div class="panel-section">
        <h3>Awards Galas &amp; Red Carpet</h3>
        <div class="action-list">
          ${localGalas.map((g) => {
            const used = !!state.flags.usedActionsThisYear[`gala_${g.id}`];
            const locked = p.fame < g.minFame || p.cashUsd < g.costUsd;
            return `<button class="action-row" data-gala="${g.id}" ${used || locked ? "disabled" : ""}>
              <div class="action-row-main"><strong>${g.name}</strong><span>Walk the red carpet · Need ${g.minFame} Fame</span></div>
              <div class="action-row-meta">${used ? "Attended" : formatMoney(g.costUsd, cid)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel-section">
        <h3>Matchday Poster Designer</h3>
        <label class="field"><span>Poster Headline</span><input id="postTitleInput" type="text" maxlength="30" placeholder="e.g. Century at Lord's!" /></label>
        <label class="field"><span>Caption / Tagline</span><input id="postTagInput" type="text" maxlength="54" placeholder="${esc(fl.localTagline)}" /></label>
        <div class="color-swatches" id="postThemes">
          ${POSTER_THEMES.map((t, i) => `<button type="button" class="swatch-btn${i === 0 ? " selected" : ""}" data-theme="${t.id}" title="${t.name}" style="background:${t.bg}"></button>`).join("")}
        </div>
        <button class="btn btn-primary" id="publishPostBtn" ${state.flags.usedActionsThisYear.zocial_post ? "disabled" : ""}>
          ${state.flags.usedActionsThisYear.zocial_post ? "Posted This Year" : "Publish Poster on Zocial"}
        </button>
      </div>

      ${s.posts.length ? `<div class="panel-section">
        <h3>Your Poster Wall</h3>
        <div class="poster-grid">${s.posts.map((post) => `
          <div class="poster-card" style="background:${post.themeBg}">
            <div><h4>${esc(post.title)}${post.viral ? " 🔥" : ""}</h4><p>${esc(post.tagline)}</p></div>
            <div class="poster-meta"><span>❤️ ${post.likes.toLocaleString()}</span><span>👁️ ${post.views.toLocaleString()}</span><span>${post.year}</span></div>
          </div>`).join("")}</div>
      </div>` : ""}
    `;

    // Profile save
    const spb = body.querySelector("#saveProfileBtn");
    if (spb) {
      spb.addEventListener("click", () => {
        const h = body.querySelector("#editHandleInp").value.trim();
        if (h) s.handle = h.startsWith("@") ? h : "@" + h;
        s.bio = body.querySelector("#editBioInp").value.trim() || s.bio;
        toast("Profile updated!", "good");
        saveGame(state);
        renderAll();
      });
    }
    const hpr = body.querySelector("#hirePrFirmBtn");
    if (hpr) {
      hpr.addEventListener("click", () => {
        const md = ensureMediaFields(state);
        if (p.cashUsd < 40000) return;
        p.cashUsd -= 40000;
        md.prFirmHired = true;
        md.heat = Math.max(5, md.heat - 14);
        toast("Crisis PR Firm hired (-50% leak risk)!", "gold");
        saveGame(state);
        renderAll();
      });
    }
    const pls = body.querySelector("#plantStoryBtn");
    if (pls) {
      pls.addEventListener("click", () => {
        if (!useActionOnce("plant_story") || p.cashUsd < 12000) return;
        const md = ensureMediaFields(state);
        p.cashUsd -= 12000;
        p.reputation = clamp(p.reputation + 6);
        md.heat = Math.max(5, md.heat - 12);
        addTabloidHeadline(state, `Insider Praise: ${p.name} hailed as humble dressing-room leader.`, "good");
        toast("Positive press planted (+6 Rep)!", "good");
        saveGame(state);
        renderAll();
      });
    }
    const eab = body.querySelector("#endAffairBtn");
    if (eab) {
      eab.addEventListener("click", () => {
        const md = ensureMediaFields(state);
        const old = md.secretAffair ? md.secretAffair.name : "";
        md.secretAffair = null;
        addLog(state, `Quietly ended your secret affair with ${esc(old)} before getting exposed.`, "neutral", "Secret");
        toast("Secret affair ended safely.", "good");
        saveGame(state);
        renderAll();
      });
    }
    const apb = body.querySelector("#issueApologyBtn");
    if (apb) {
      apb.addEventListener("click", () => {
        s.controversy = false;
        p.reputation = clamp(p.reputation + 7);
        addLog(state, "Issued a heartfelt official apology video — fans cooled down &amp; PR crisis ended.", "good", "PR");
        toast("PR crisis cleared!", "good");
        saveGame(state);
        renderAll();
      });
    }
    // Realistic Post Publish
    const rpb = body.querySelector("#socPublishBtn");
    if (rpb) {
      rpb.addEventListener("click", () => {
        const plId = body.querySelector("#socPlatSel").value;
        const ptId = body.querySelector("#socTypeSel").value;
        const cap = body.querySelector("#socCaptionInp").value;
        const entry = publishRealisticPost(state, plId, ptId, cap);
        if (!entry) return;
        toast(
          entry.isBacklash
            ? `⚠️ Backlash! ${entry.followerDelta.toLocaleString()} followers`
            : `${entry.isViral ? "🔥 VIRAL! " : ""}+${entry.followerDelta.toLocaleString()} followers${entry.cashEarned ? ` · +${formatMoney(entry.cashEarned, cid)}` : ""}`,
          entry.isBacklash ? "bad" : entry.isViral ? "gold" : "good"
        );
        saveGame(state);
        renderAll();
      });
    }
    // Brand DM Offers
    body.querySelectorAll("[data-dm-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dm = s.brandDms.find((x) => x.id === btn.dataset.dmAcc);
        if (!dm || dm.accepted) return;
        dm.accepted = true;
        p.cashUsd += dm.payUsd;
        p.careerEarningsUsd += dm.payUsd;
        addLog(state, `📩 Completed paid DM collab with <strong>${dm.brand}</strong> (+${formatMoney(dm.payUsd, cid)}).`, "gold", "Sponsor");
        toast(`Banked ${formatMoney(dm.payUsd, cid)} from ${dm.brand}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-dm-neg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dm = s.brandDms.find((x) => x.id === btn.dataset.dmNeg);
        if (!dm || dm.accepted) return;
        dm.accepted = true;
        if (Math.random() < 0.62) {
          const pay = Math.round(dm.payUsd * 1.25);
          p.cashUsd += pay;
          p.careerEarningsUsd += pay;
          toast(`Negotiated +25%! Banked ${formatMoney(pay, cid)}!`, "gold");
        } else {
          toast(`${dm.brand} passed on the higher rate.`, "neutral");
        }
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-soc-create]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.socCreate;
        s.accounts[id] = { active: true, followers: Math.max(250, Math.round(p.fame * 4000)), verified: false, monetized: false, posts: 0, engagement: 5.5, botsBought: false, streak: 0 };
        s.followers = getTotalSocialFollowers(state);
        toast("Account created!", "good");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-soc-bots]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.socBots;
        if (p.cashUsd < 3500) return;
        p.cashUsd -= 3500;
        const acc = s.accounts[id];
        acc.followers += 50000;
        acc.engagement = Math.max(1.2, Number(((acc.engagement || 5) - 1.4).toFixed(1)));
        if (Math.random() < 0.42) {
          acc.botsBought = true;
          s.controversy = true;
          p.reputation = clamp(p.reputation - 12);
          addLog(state, `EXPOSED! Tech sleuths caught you buying fake followers on <strong>${id.toUpperCase()}</strong> (-12 Rep).`, "bad", "Busted");
          toast("Busted buying bots! (-12 Rep)", "bad");
        } else {
          toast("+50K followers added (risky!)", "gold");
        }
        s.followers = getTotalSocialFollowers(state);
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-soc-ver]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.accounts[btn.dataset.socVer].verified = true;
        p.fame = clamp(p.fame + 2);
        toast("Blue checkmark verified! ✓", "gold");
        saveGame(state);
        renderAll();
      });
    });
    body.querySelectorAll("[data-soc-mon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.accounts[btn.dataset.socMon].monetized = true;
        toast("Creator monetization enabled! ($/yr)", "good");
        saveGame(state);
        renderAll();
      });
    });
    const mgrBtn = body.querySelector("#hireSocMgrBtn");
    if (mgrBtn) {
      mgrBtn.addEventListener("click", () => {
        if (p.cashUsd < 18000) return;
        p.cashUsd -= 18000;
        s.hasSocialManager = true;
        toast("Social Media Manager hired (+40% growth)!", "gold");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-flex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.flex;
        if (!useActionOnce(id)) return;
        const fGain = Number(btn.dataset.fgain);
        const fAdd = Number(btn.dataset.fadd);
        p.fame = clamp(p.fame + fGain);
        p.happiness = clamp(p.happiness + 10);
        if (s.accounts.gram && s.accounts.gram.active) s.accounts.gram.followers += fAdd;
        s.followers = getTotalSocialFollowers(state);
        addLog(state, `Luxury flex went viral! Gained <strong>+${fGain} Fame</strong> &amp; <strong>+${fmtReach(fAdd)} followers</strong>.`, "gold", "Luxury");
        toast(`Viral flex! +${fGain} Fame!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    let chosenTheme = POSTER_THEMES[0].id;
    body.querySelectorAll("#postThemes .swatch-btn").forEach((sw) => {
      sw.addEventListener("click", () => {
        chosenTheme = sw.dataset.theme;
        body.querySelectorAll("#postThemes .swatch-btn").forEach((x) => x.classList.remove("selected"));
        sw.classList.add("selected");
      });
    });
    const pub = body.querySelector("#publishPostBtn");
    if (pub) {
      pub.addEventListener("click", () => {
        if (!useActionOnce("zocial_post")) return;
        const { post, newFollowers } = publishZocialPost(state, {
          title: body.querySelector("#postTitleInput").value,
          tagline: body.querySelector("#postTagInput").value,
          themeId: chosenTheme,
        });
        toast(`${post.viral ? "VIRAL! " : ""}+${newFollowers.toLocaleString()} followers!`, post.viral ? "gold" : "good");
        saveGame(state);
        renderAll();
      });
    }
    body.querySelectorAll("[data-gala]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = localGalas.find((x) => x.id === btn.dataset.gala);
        if (!g || !useActionOnce(`gala_${g.id}`)) return;
        p.cashUsd -= g.costUsd;
        p.fame = clamp(p.fame + 7);
        p.reputation = clamp(p.reputation + 5);
        p.happiness = clamp(p.happiness + 10);
        addLog(state, `✨ Turned heads on the red carpet at <strong>${g.name}</strong>! +7 Fame &amp; +5 Reputation.`, "gold", "Gala");
        toast(`Shined at ${g.name}!`, "gold");
        saveGame(state);
        renderAll();
      });
    });
    return;
  }

  // ==================== 5. LIVING CRICKET WORLD & RIVALS ====================
  if (panel === "world") {
    title.textContent = "Living Cricket World";
    body.innerHTML = `
      <div class="panel-section">
        <h3>Global Rival Stars</h3>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Player</th><th>Country</th><th>OVR</th><th>Runs</th><th>Trophies</th></tr></thead>
            <tbody>
              <tr><td><strong style="color:var(--emerald)">${esc(p.name)} (You)</strong></td><td>${c.code}</td><td>${p.ovr}</td><td>${(state.stats.test.runs + state.stats.odi.runs + state.stats.t20i.runs).toLocaleString()}</td><td>${state.career.trophies.length}</td></tr>
              ${e.rivals.map((rv) => `<tr><td>${esc(rv.name)}</td><td>${rv.country}</td><td>${rv.rating}</td><td>${rv.runs.toLocaleString()}</td><td>${rv.trophies}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <div class="panel-section">
        <h3>World Cricket &amp; Media Feed</h3>
        <div class="action-list">
          ${e.worldNews.map((n) => `<div class="log-entry cricket"><span class="log-tag">${esc(n.tag)} · ${n.year}</span>${esc(n.text)}</div>`).join("")}
        </div>
      </div>
    `;
  }
}
