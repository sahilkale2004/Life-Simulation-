// Realistic Divorce, Prenup, Alimony, Custody & Legal Courtroom Engine
import { clamp, formatMoney, pickRandom } from "./data.js";
import { addLog, getNetWorthUsd } from "./state.js";

export function ensureLegalFields(state) {
  if (!state.legal) {
    state.legal = {
      prenupSigned: false,
      divorceCount: 0,
      lawsuitsWon: 0,
      lawsuitsLost: 0,
      exSpouses: [], // [{ name, year, settlementUsd, withPrenup }]
      record: [], // [{ year, title, outcome, amountUsd }]
    };
  }
  return state.legal;
}

export function buildDivorceCourtEvent(state) {
  ensureLegalFields(state);
  const p = state.player;
  const sp = state.partner;
  if (!sp || !sp.married) return null;

  const cid = p.countryId;
  const nw = Math.max(0, getNetWorthUsd(state));
  const cash = Math.max(0, p.cashUsd);
  const hasPrenup = !!state.legal.prenupSigned;
  const hasKids = state.kids && state.kids.length > 0;
  const celebNote = sp.isCelebrity ? " Both sets of PR teams and tabloids are circling." : "";

  const medPct = hasPrenup ? 0.10 : 0.30;
  const fightPct = hasPrenup ? 0.06 : 0.20;
  const alimonyYears = 4;

  const medPay = Math.round(Math.min(cash, nw * medPct));
  const fightLawyerFee = Math.min(cash, Math.max(25000, Math.round(nw * 0.025)));
  const lumpAlimonyTotal = Math.round(Math.min(Math.max(40000, nw * (hasPrenup ? 0.05 : 0.14)), Math.max(80000, cash * 0.6)));
  const annualAlimony = Math.round(lumpAlimonyTotal / alimonyYears);

  const finalizeDivorce = (st, { label, cashPaid, addAlimony, repHit, happyHit, custodyNote }) => {
    st.player.cashUsd -= cashPaid;
    st.legal.divorceCount++;
    st.legal.exSpouses.push({ name: sp.name, year: st.year, settlementUsd: cashPaid + (addAlimony ? lumpAlimonyTotal : 0), withPrenup: hasPrenup });
    st.legal.record.unshift({ year: st.year, title: `Divorce (${sp.name})`, outcome: label, amountUsd: -(cashPaid + (addAlimony ? lumpAlimonyTotal : 0)) });

    if (addAlimony && lumpAlimonyTotal > 0) {
      st.liabilities.push({
        uid: `alimony_${Date.now()}`,
        name: `Alimony & Support (${sp.name})`,
        type: "Alimony",
        balanceUsd: lumpAlimonyTotal,
        rate: 0.0,
        annualPaymentUsd: annualAlimony,
        linkedAssetUid: null,
      });
    }
    st.partner = null;
    st.legal.prenupSigned = false;
    st.player.reputation = clamp(st.player.reputation + repHit);
    st.player.happiness = clamp(st.player.happiness + happyHit);
    st.player.fame = clamp(st.player.fame + (sp.isCelebrity ? 5 : 1));
    addLog(
      st,
      `⚖️ <strong>DIVORCED ${sp.name}</strong> (${label}). Paid <strong>${formatMoney(cashPaid, cid)}</strong>${addAlimony ? ` + ${formatMoney(annualAlimony, cid)}/yr alimony (${alimonyYears} yrs)` : ""}.${custodyNote ? ` ${custodyNote}` : ""}`,
      "bad",
      "Divorce"
    );
  };

  return {
    id: `divorce_court_${state.year}`,
    tag: hasPrenup ? "Divorce Court · Prenup Active" : "Divorce Court · No Prenup",
    title: `Divorce Proceedings: ${p.name} vs ${sp.name}`,
    body: `Net worth in dispute: <strong>${formatMoney(nw, cid)}</strong> (${hasPrenup ? "Protected by your signed Prenup!" : "No Prenup — assets exposed!"}).${hasKids ? ` Custody of <strong>${state.kids.length} child(ren)</strong> will also be decided.` : ""}${celebNote}`,
    choices: [
      {
        label: `Amicable Mediation (${formatMoney(medPay, cid)})`,
        sub: `${hasPrenup ? "10%" : "30%"} settlement · 50/50 joint custody · minimal press damage`,
        apply: (st) => finalizeDivorce(st, {
          label: "Amicable Mediation",
          cashPaid: medPay,
          addAlimony: false,
          repHit: -2,
          happyHit: -16,
          custodyNote: hasKids ? "Agreed to 50/50 joint custody." : "",
        }),
      },
      {
        label: `Hire Elite Trial Lawyer (${formatMoney(fightLawyerFee, cid)} fee)`,
        sub: `Fight to protect empire (${Math.round(fightPct * 100)}% risk vs low payout) · brutal headlines`,
        apply: (st) => {
          const won = Math.random() < (hasPrenup ? 0.78 : 0.56);
          const settlement = won ? Math.round(medPay * 0.35) : Math.round(Math.min(Math.max(0, st.player.cashUsd), nw * fightPct));
          if (won) st.legal.lawsuitsWon++; else st.legal.lawsuitsLost++;
          finalizeDivorce(st, {
            label: won ? "Lawyer Won Favorable Ruling" : "Contested Court Ruling",
            cashPaid: fightLawyerFee + settlement,
            addAlimony: !won,
            repHit: won ? -4 : -10,
            happyHit: -24,
            custodyNote: hasKids ? (won ? "Awarded primary custody." : "Shared custody ordered.") : "",
          });
        },
      },
      {
        label: `Structured Alimony Plan (${formatMoney(annualAlimony, cid)}/yr × ${alimonyYears} yrs)`,
        sub: "Protect your cash, homes & businesses today — pay yearly from income",
        apply: (st) => finalizeDivorce(st, {
          label: "Structured Alimony",
          cashPaid: Math.min(20000, Math.max(0, st.player.cashUsd)),
          addAlimony: true,
          repHit: -3,
          happyHit: -18,
          custodyNote: hasKids ? "Joint custody & child support finalized." : "",
        }),
      },
    ],
  };
}

// Realistic Legal & Courtroom Situations
export function buildLegalEvent(state) {
  ensureLegalFields(state);
  const p = state.player;
  const cid = p.countryId;
  const hasCar = state.assets.some((a) => a.type === "Car");
  const hasTaxAdv = !!state.career.hasTaxAdvisor;

  const pool = [
    {
      id: `legal_tax_${state.year}`,
      tag: "Tax Court",
      title: "Revenue Department Tax Audit Notice",
      body: `Tax officials flagged overseas league fees and sponsor payouts in your return${hasTaxAdv ? " — your Tax Advisor already spotted a strong legal defense!" : "."}`,
      choices: [
        {
          label: `Settle penalty quietly (${formatMoney(Math.round(Math.max(12000, Math.min(180000, p.cashUsd * 0.06))), cid)})`,
          sub: "Close the file fast, protect reputation",
          apply: (st) => {
            const fee = Math.round(Math.max(12000, Math.min(180000, Math.max(0, st.player.cashUsd) * 0.06)));
            st.player.cashUsd -= fee;
            st.legal.record.unshift({ year: st.year, title: "Tax Audit", outcome: "Settled", amountUsd: -fee });
            addLog(st, `Settled a tax audit notice for <strong>${formatMoney(fee, cid)}</strong>.`, "bad", "Legal");
          },
        },
        {
          label: "Contest the notice with legal counsel",
          sub: `${hasTaxAdv ? "82%" : "52%"} chance to win outright & pay $0!`,
          apply: (st) => {
            if (Math.random() < (hasTaxAdv ? 0.82 : 0.52)) {
              st.legal.lawsuitsWon++;
              st.player.reputation = clamp(st.player.reputation + 5);
              st.legal.record.unshift({ year: st.year, title: "Tax Appeal", outcome: "WON", amountUsd: 0 });
              addLog(st, "⚖️ WON your tax appeal! Court cleared your filings in full.", "good", "Legal Win");
            } else {
              const fine = Math.round(Math.max(25000, Math.min(260000, Math.max(0, st.player.cashUsd) * 0.11)));
              st.player.cashUsd -= fine;
              st.legal.lawsuitsLost++;
              st.legal.record.unshift({ year: st.year, title: "Tax Appeal", outcome: "LOST", amountUsd: -fine });
              addLog(st, `Lost the tax tribunal appeal — ordered to pay <strong>${formatMoney(fine, cid)}</strong>.`, "bad", "Legal Loss");
            }
          },
        },
      ],
    },
    {
      id: `legal_defame_${state.year}`,
      tag: "Defamation Suit",
      title: "Tabloid Publishes False Allegations",
      body: `A major media outlet printed fabricated rumors claiming you skipped training and feuded with the coach. Fans are buzzing.`,
      choices: [
        {
          label: "Sue the tabloid for defamation ($20K legal fee)",
          sub: "High chance to win damages & +Reputation!",
          apply: (st) => {
            st.player.cashUsd -= Math.min(20000, Math.max(0, st.player.cashUsd));
            if (Math.random() < 0.72) {
              const award = 140000;
              st.player.cashUsd += award;
              st.legal.lawsuitsWon++;
              st.player.reputation = clamp(st.player.reputation + 10);
              st.legal.record.unshift({ year: st.year, title: "Defamation Suit", outcome: "WON", amountUsd: award - 20000 });
              addLog(st, `⚖️ <strong>VICTORY!</strong> Court forced the tabloid to apologize &amp; pay <strong>${formatMoney(award, cid)}</strong>!`, "gold", "Legal Win");
            } else {
              st.legal.lawsuitsLost++;
              st.legal.record.unshift({ year: st.year, title: "Defamation Suit", outcome: "Dismissed", amountUsd: -20000 });
              addLog(st, "Your defamation suit was dismissed on a technicality.", "bad", "Court");
            }
          },
        },
        {
          label: "Post a calm denial on Zocial & move on",
          sub: "Free, smaller reputation shield",
          apply: (st) => {
            st.player.reputation = clamp(st.player.reputation + 2);
            addLog(st, "You laughed off the fake tabloid rumors online and focused on the next match.", "neutral", "PR");
          },
        },
      ],
    },
    {
      id: `legal_sponsor_${state.year}`,
      tag: "Contract Law",
      title: "Rival Logo Breach Notice",
      body: `A sponsor's legal team claims you accidentally wore a competitor's watch/shoes during a televised post-match interview!`,
      choices: [
        {
          label: "Pay breach settlement ($35K)",
          sub: "Keep the sponsor happy & avoid cancellation",
          apply: (st) => {
            const pay = Math.min(35000, Math.max(0, st.player.cashUsd));
            st.player.cashUsd -= pay;
            st.legal.record.unshift({ year: st.year, title: "Logo Breach", outcome: "Settled", amountUsd: -pay });
            addLog(st, `Paid <strong>${formatMoney(pay, cid)}</strong> to settle a sponsor logo-breach notice.`, "bad", "Contract");
          },
        },
        {
          label: "Dispute the exclusivity clause",
          sub: "Risk losing a sponsor vs winning cleanly",
          apply: (st) => {
            if (Math.random() < 0.6) {
              st.legal.lawsuitsWon++;
              addLog(st, "Your lawyer proved the logo wasn't restricted — contract dispute dropped!", "good", "Legal Win");
            } else {
              st.legal.lawsuitsLost++;
              st.player.reputation = clamp(st.player.reputation - 5);
              if (st.career.sponsors.length) st.career.sponsors.shift();
              addLog(st, "Sponsor terminated the deal over the breach clause!", "bad", "Terminated");
            }
          },
        },
      ],
    },
  ];

  if (hasCar) {
    pool.push({
      id: `legal_speed_${state.year}`,
      tag: "Traffic Court",
      title: "Caught Speeding in Your Supercar!",
      body: `Traffic cameras clocked your luxury car well over the limit late at night. Clips are already circulating on social media.`,
      choices: [
        {
          label: "Accept fine & issue a safe-driving apology",
          sub: "Costs $8,000 · +Reputation recovery",
          apply: (st) => {
            const pay = Math.min(8000, Math.max(0, st.player.cashUsd));
            st.player.cashUsd -= pay;
            st.player.reputation = clamp(st.player.reputation + 2);
            st.legal.record.unshift({ year: st.year, title: "Speeding Citation", outcome: "Paid Fine", amountUsd: -pay });
            addLog(st, `Paid a speeding fine &amp; pledged to drive responsibly.`, "neutral", "Traffic");
          },
        },
        {
          label: "Hire lawyer to contest radar reading",
          sub: "Risk harsher fine + bad headline",
          apply: (st) => {
            if (Math.random() < 0.55) {
              st.legal.lawsuitsWon++;
              addLog(st, "Traffic court dismissed the radar citation!", "good", "Legal Win");
            } else {
              const pay = Math.min(22000, Math.max(0, st.player.cashUsd));
              st.player.cashUsd -= pay;
              st.player.reputation = clamp(st.player.reputation - 6);
              st.legal.lawsuitsLost++;
              addLog(st, `License suspended for 30 days &amp; fined <strong>${formatMoney(pay, cid)}</strong>.`, "bad", "Court");
            }
          },
        },
      ],
    });
  }

  return pickRandom(pool);
}
