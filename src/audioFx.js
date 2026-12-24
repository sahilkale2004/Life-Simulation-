// Zero-asset offline Web Audio API sound effects (toggleable)
let ctx = null;
let enabled = true;

export function isSoundEnabled() {
  return enabled;
}

export function setSoundEnabled(val) {
  enabled = !!val;
}

function getCtx() {
  if (!enabled || typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = "sine", gainVal = 0.08, delay = 0) {
  const c = getCtx();
  if (!c) return;
  try {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    g.gain.setValueAtTime(gainVal, c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + dur);
  } catch {
    // ignore audio blocks
  }
}

export function playBatHit(isBoundary = false) {
  tone(isBoundary ? 520 : 340, 0.07, "triangle", 0.12, 0);
  if (isBoundary) tone(780, 0.14, "sine", 0.08, 0.05);
}

export function playWicketSound() {
  tone(190, 0.11, "sawtooth", 0.1, 0);
  tone(130, 0.18, "square", 0.08, 0.06);
}

export function playGavelSound() {
  tone(220, 0.08, "triangle", 0.12, 0);
  tone(160, 0.12, "triangle", 0.1, 0.1);
}

export function playFanfare() {
  tone(523.25, 0.12, "triangle", 0.09, 0);
  tone(659.25, 0.12, "triangle", 0.09, 0.1);
  tone(783.99, 0.22, "triangle", 0.1, 0.2);
}
