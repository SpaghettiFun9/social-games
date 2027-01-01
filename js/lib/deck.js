// Decks that do not repeat themselves. What has been used is remembered between game nights.
import { load, save, drop } from './store.js';
import { sample, chance } from './random.js';

let used = load('used', {});
let timer = 0;
function remember() {
  clearTimeout(timer);
  timer = setTimeout(() => save('used', used), 300);
}

// Draw n different items. When the fresh ones run out, that part of the deck is shuffled back in.
export function draw(deckId, items, n = 1, ok = () => true) {
  const all = [];
  for (let i = 0; i < items.length; i++) if (ok(items[i])) all.push(i);
  if (!all.length) return [];
  const seen = new Set(used[deckId]);
  let chosen = sample(all.filter((i) => !seen.has(i)), n);
  if (chosen.length < Math.min(n, all.length)) {
    const part = new Set(all);
    used[deckId] = (used[deckId] || []).filter((i) => !part.has(i));
    const got = new Set(chosen);
    chosen = chosen.concat(sample(all.filter((i) => !got.has(i)), n - chosen.length));
  }
  used[deckId] = (used[deckId] || []).concat(chosen);
  remember();
  return chosen.map((i) => items[i]);
}

export const drawOne = (deckId, items, ok) => draw(deckId, items, 1, ok)[0];
// One card from a clean deck and its 18+ partner. `cards` is what the host picked: clean, mix or spicy.
export function drawCard(deckId, clean, spicy, cards) {
  const hot = cards === 'spicy' || (cards === 'mix' && chance(0.4));
  return hot ? drawOne(`${deckId}18`, spicy) : drawOne(deckId, clean);
}
export const usedCount = (deckId) => (used[deckId] || []).length;
export function forgetUsed() {
  used = {};
  clearTimeout(timer);
  drop('used');
}
