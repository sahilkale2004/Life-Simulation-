// Multi-Slot Save Manager — Save unlimited dynasties, start fresh, and load any previous life anytime!
import { getNetWorthUsd } from "./state.js";

const SLOTS_KEY = "crease_and_crown_slots_v1";
const MAX_SLOTS = 12;

export function listSaveSlots() {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  } catch {
    return [];
  }
}

function writeSlots(slots) {
  try {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots.slice(0, MAX_SLOTS)));
    return true;
  } catch {
    return false;
  }
}

export function saveToSlot(state, customLabel = "") {
  if (!state || !state.player) return null;
  if (!state.slotId) {
    state.slotId = `slot_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  }
  const slots = listSaveSlots();
  const entry = {
    slotId: state.slotId,
    label: (customLabel || `${state.player.name} (Gen ${state.generation || 1})`).trim(),
    playerName: state.player.name,
    countryId: state.player.countryId,
    age: state.player.age,
    year: state.year,
    generation: state.generation || 1,
    stage: state.player.stage,
    netWorthUsd: getNetWorthUsd(state),
    trophies: (state.career && state.career.trophies ? state.career.trophies.length : 0),
    savedAt: Date.now(),
    data: JSON.parse(JSON.stringify(state)),
  };

  const idx = slots.findIndex((s) => s.slotId === state.slotId);
  if (idx >= 0) slots[idx] = entry;
  else slots.unshift(entry);

  const ok = writeSlots(slots);
  return ok ? entry : null;
}

export function saveAsNewSlot(state, customLabel = "") {
  const copy = JSON.parse(JSON.stringify(state));
  copy.slotId = `slot_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  state.slotId = copy.slotId;
  return saveToSlot(state, customLabel);
}

export function loadFromSlot(slotId) {
  const slots = listSaveSlots();
  const found = slots.find((s) => s.slotId === slotId);
  if (!found || !found.data) return null;
  return JSON.parse(JSON.stringify(found.data));
}

export function deleteSlot(slotId) {
  const slots = listSaveSlots().filter((s) => s.slotId !== slotId);
  return writeSlots(slots);
}
