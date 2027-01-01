// The word library: built-in packs, packs the host made, and extra words found by the on-phone AI.
import { load, save, settings } from './store.js';
import { random } from './random.js';
import { draw } from './deck.js';
import { BUILT_IN } from '../data/words/index.js';

const LEVELS = { easy: 'e', standard: 'em', hard: 'mh', all: 'emh', justMedium: 'm', justHard: 'h' };
export const LEVEL_CHOICES = [['easy', 'Easy'], ['standard', 'Standard'], ['hard', 'Hard'], ['all', 'All']];

export const split = (text) => [...new Set((text || '').split(/[|\n]/).map((w) => w.trim()).filter(Boolean))];

const cache = new Map();
let mine = load('packs', []); // [{ id, name, words, ai }]
let extra = load('extra', {}); // { builtInPackId: [words] }

export function packItems(pack) {
  if (cache.has(pack.id)) return cache.get(pack.id);
  const items = [];
  const seen = new Set();
  const add = (w, l) => {
    const key = w.toLowerCase();
    if (!seen.has(key)) { seen.add(key); items.push({ w, l }); }
  };
  if (pack.words) pack.words.forEach((w) => add(w, 'emh'));
  else {
    for (const l of 'emh') split(pack[l]).forEach((w) => add(w, l));
    (extra[pack.id] || []).forEach((w) => add(w, 'm'));
  }
  cache.set(pack.id, items);
  return items;
}

export function allPacks() {
  const own = mine.map((p) => ({ ...p, group: 'Yours', tags: 'act draw say secret', own: true }));
  return [...own, ...BUILT_IN.filter((p) => settings.adult || !p.adult)];
}
export const findPack = (id) => allPacks().find((p) => p.id === id);
export const packsFor = (tag) => allPacks().filter((p) => !tag || p.tags.split(' ').includes(tag)); // no tag means every pack
export const countWords = (packs) => packs.reduce((n, p) => n + packItems(p).length, 0);

// What a game should play with when nothing has been picked yet.
export function usablePacks(ids, tag) {
  const fits = packsFor(tag);
  const chosen = ids?.length ? fits.filter((p) => ids.includes(p.id)) : [];
  return chosen.length ? chosen : fits.filter((p) => !p.off && !p.adult);
}

const byLevel = (items, level, fit) => {
  const want = LEVELS[level] || 'emh';
  const ok = (it) => (it.l.length > 1 || want.includes(it.l)) && fit(it.w);
  return items.some(ok) ? ok : (it) => fit(it.w);
};

// Draw n different words. Packs take turns at random, with bigger packs coming up a little more often.
// `fit` can turn words down, for games that only want single words for example.
export function drawWords(n, { packs, level = 'standard', tag = 'say', fit = () => true } = {}) {
  let pool = usablePacks(packs, tag).filter((p) => packItems(p).some((it) => fit(it.w)));
  if (!pool.length) pool = usablePacks([], tag);
  const out = [];
  const seen = new Set();
  const weights = pool.map((p) => Math.sqrt(packItems(p).length));
  const sum = weights.reduce((a, b) => a + b, 0);
  let misses = 0;
  while (out.length < n && misses < 60) {
    let r = random() * sum;
    let k = 0;
    while (k < pool.length - 1 && (r -= weights[k]) > 0) k++;
    const pack = pool[k];
    const items = packItems(pack);
    const [it] = draw(`w:${pack.id}`, items, 1, byLevel(items, level, fit));
    const key = it?.w.toLowerCase();
    if (!it || seen.has(key)) { misses++; continue; }
    seen.add(key);
    out.push({ w: it.w, l: it.l, pack: pack.name, packId: pack.id });
  }
  return out;
}

// ---- Packs the host makes ------------------------------------------------------------------
export const myPacks = () => mine;
export function savePack({ id, name, words, ai = false }) {
  const clean = [...new Set(words.map((w) => w.trim()).filter(Boolean))];
  const pack = { id: id || `my-${Date.now().toString(36)}`, name: name.trim() || 'My pack', words: clean, ai };
  const at = mine.findIndex((p) => p.id === pack.id);
  if (at >= 0) mine[at] = pack;
  else mine = [pack, ...mine];
  cache.delete(pack.id);
  save('packs', mine);
  return pack;
}
export function deletePack(id) {
  mine = mine.filter((p) => p.id !== id);
  cache.delete(id);
  save('packs', mine);
}
export function addExtra(packId, words) {
  extra[packId] = [...new Set([...(extra[packId] || []), ...words])];
  cache.delete(packId);
  save('extra', extra);
}
export const extraCount = () => Object.values(extra).reduce((n, list) => n + list.length, 0);
export function clearExtra() {
  extra = {};
  cache.clear();
  save('extra', extra);
}

// Every known word, for checking whether the AI came up with something new.
let known = null;
export function isKnown(word) {
  if (!known) known = new Set(BUILT_IN.flatMap((p) => packItems(p).map((it) => it.w.toLowerCase())));
  return known.has(word.toLowerCase());
}
