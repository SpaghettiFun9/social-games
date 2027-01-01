// Run with `npm test`. Checks the content, the rules and the offline copy. tests/play.html plays the real thing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setRandom, seeded, range } from '../js/lib/random.js';
import { GAMES } from '../js/games/index.js';
import { allPacks, packItems, countWords, drawWords, isKnown } from '../js/lib/words.js';
import { draw, usedCount, forgetUsed } from '../js/lib/deck.js';
import { splitTeams } from '../js/lib/teams.js';
import { skyVector, tiltReader } from '../js/lib/device.js';
import { topOf, roundGain, pickHidden } from '../js/lib/secret.js';
import { castRoles, resolveNight, whoWon as nightWinner } from '../js/games/nightfall.js';
import { sameWord, whoWon as undercoverWinner } from '../js/games/undercover.js';
import { MOLES, CREW, sabotagesNeeded } from '../js/games/heist.js';
import { neighbour } from '../js/games/bomb.js';
import { dropVowels, jumble } from '../js/games/scramble.js';
import { score } from '../js/games/meter.js';
import { gains as bluffGains } from '../js/games/bluff.js';
import { gains as ballparkGains } from '../js/games/ballpark.js';
import { pairUp } from '../js/games/debate.js';
import { cleanLine, circling } from '../js/lib/ai.js';
import { knowsWord } from '../js/lib/bloom.js';
import { QUESTIONS, ready } from '../js/data/trivia/index.js';
import { FORBIDDEN } from '../js/data/forbidden.js';
import { PAIRS } from '../js/data/pairs.js';
import { LOCATIONS } from '../js/data/locations.js';
import { BALLPARK } from '../js/data/ballpark.js';
import { BLUFF } from '../js/data/bluff.js';
import { MISSIONS } from '../js/data/missions.js';
import { WYR, WYR_SPICY } from '../js/data/wyr.js';
import { NEVER, NEVER_SPICY } from '../js/data/never.js';
import { appFiles, build } from '../tools/build-sw.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const low = (x) => x.toLowerCase();
const twice = (list) => list.filter((x, i) => list.indexOf(x) !== i);
test.beforeEach(() => setRandom(seeded(7)));

// ---- Content -------------------------------------------------------------------------------
test('the word packs are big, tidy and free of repeats within a pack', () => {
  const packs = allPacks();
  assert.ok(packs.length >= 70);
  assert.ok(countWords(packs) > 13000, `only ${countWords(packs)} words`);
  for (const p of packs) {
    const words = packItems(p).map((it) => it.w);
    assert.ok(words.length >= 20, `${p.name} has only ${words.length}`);
    assert.deepEqual(twice(words.map(low)), [], `${p.name} repeats words`);
    for (const w of words) assert.ok(w === w.trim() && w.length > 1 && w.length < 60 && !/[|~\n]/.test(w), `${p.name}: "${w}"`);
  }
});
test('every trivia question has four different answers, one of them right', () => {
  assert.ok(QUESTIONS.length > 1600);
  for (const item of QUESTIONS) {
    const q = ready(item);
    assert.equal(new Set(q.options.map(low)).size, 4, q.q);
    assert.ok(q.right >= 0 && q.right < 4, q.q);
  }
});
test('the other decks have no repeats or blanks', () => {
  const decks = { forbidden: FORBIDDEN.map((x) => x.w), places: LOCATIONS.map((x) => x.name), ballpark: BALLPARK.map((x) => x.q), bluff: BLUFF.map((x) => x.w), missions: MISSIONS, never: [...NEVER, ...NEVER_SPICY], pairs: PAIRS.map((x) => x.join('/')), wyr: [...WYR, ...WYR_SPICY].map((x) => (Array.isArray(x) ? x.join('/') : JSON.stringify(x))) };
  for (const [name, list] of Object.entries(decks)) {
    assert.ok(list.length > 100, `${name} has ${list.length}`);
    assert.ok(list.every((x) => typeof x === 'string' && x.trim()), `${name} has a blank`);
    assert.deepEqual(twice(list.map(low)), [], `${name} repeats`);
  }
  for (const x of BALLPARK) assert.ok(Number.isFinite(x.a), x.q);
  for (const p of PAIRS) assert.equal(p.length, 2, p.join('/'));
});
test('a forbidden card never bans the word itself', () => {
  for (const x of FORBIDDEN) for (const ban of x.ban || x.b) assert.notEqual(low(ban), low(x.w));
});

// ---- Dealing -------------------------------------------------------------------------------
test('a deck goes all the way round before anything comes up twice', () => {
  forgetUsed();
  const items = range(50);
  const first = range(10).flatMap(() => draw('t', items, 5));
  assert.equal(new Set(first).size, 50);
  assert.equal(usedCount('t'), 50);
  assert.equal(draw('t', items, 5).length, 5);
});
test('words keep to the chosen packs and do not repeat', () => {
  forgetUsed();
  const [pack] = allPacks();
  const got = drawWords(40, { packs: [pack.id], level: 'all', tag: '' }).map((x) => x.w);
  assert.equal(new Set(got).size, 40);
  const inside = new Set(packItems(pack).map((it) => it.w));
  assert.ok(got.every((w) => inside.has(w)));
});
test('teams differ by one at most', () => {
  for (const n of [4, 7, 20, 40]) for (const k of [2, 3, 4]) {
    const sizes = splitTeams(range(n).map(String), k).map((t) => t.members.length);
    assert.equal(sizes.reduce((a, b) => a + b), n);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
  }
});
test('every game offers sensible options for every group size', () => {
  assert.equal(GAMES.length, 30);
  for (const g of GAMES) {
    assert.ok(g.start && g.screens && g.how.length >= 2 && g.art, g.id);
    for (let n = g.min; n <= g.max; n++) for (const o of g.options?.(n, {}) || []) {
      if (o.kind === 'step') assert.ok(o.value >= o.min && o.value <= o.max, `${g.id} ${o.id} with ${n}: ${o.min} ${o.value} ${o.max}`);
      if (o.kind === 'pick') assert.ok(o.choices.some(([v]) => v === o.value), `${g.id} ${o.id}`);
    }
  }
});

// ---- Secret roles ---------------------------------------------------------------------------
test('hidden players are picked fairly, and the starter less often', () => {
  const times = Array(6).fill(0);
  for (let i = 0; i < 6000; i++) { const h = pickHidden(6, 2, 0); assert.equal(new Set(h).size, 2); h.forEach((x) => times[x]++); }
  assert.ok(times[0] < times[1] * 0.7);
  assert.ok(Math.max(...times.slice(1)) / Math.min(...times.slice(1)) < 1.15);
});
test('a tied vote accuses nobody', () => {
  assert.deepEqual(topOf([{ i: 3, n: 4 }, { i: 1, n: 2 }], 1), [3]);
  assert.deepEqual(topOf([{ i: 3, n: 2 }, { i: 1, n: 2 }], 1), []);
  assert.deepEqual(topOf([{ i: 3, n: 5 }, { i: 1, n: 2 }, { i: 0, n: 2 }], 2), [3]);
});
test('imposter points', () => {
  assert.deepEqual(roundGain({ n: 4, hidden: [1], accused: [1], right: false, twist: '' }), [2, 0, 2, 2]);
  assert.deepEqual(roundGain({ n: 4, hidden: [1], accused: [1], right: true, twist: '' }), [1, 1, 1, 1]);
  assert.deepEqual(roundGain({ n: 4, hidden: [1], accused: [0], right: false, twist: '' }), [0, 3, 0, 0]);
  assert.deepEqual(roundGain({ n: 4, hidden: [1, 2], accused: [1], right: false, twist: '' }), [1, 0, 3, 1]);
});
test('nightfall: the cast fits, and deaths and wins are worked out properly', () => {
  const all = { wolves: 2, seer: true, doctor: true, hunter: true, witch: true, jester: true, twins: true };
  for (let n = 5; n <= 40; n++) {
    const cast = castRoles(n, { ...all, wolves: Math.max(1, Math.floor(n / 4)) });
    assert.equal(cast.length, n);
    assert.ok(cast.filter((r) => r === 'wolf').length < n / 2);
    assert.ok([0, 2].includes(cast.filter((r) => r === 'twin').length));
  }
  assert.deepEqual(resolveNight({ victim: 2 }), [2]);
  assert.deepEqual(resolveNight({ victim: 2, guard: 2 }), []);
  assert.deepEqual(resolveNight({ victim: 2, heal: true, poison: 4 }), [4]);
  assert.deepEqual(resolveNight({ victim: 2, poison: 2 }), [2]);
  const roles = ['wolf', 'seer', 'villager', 'villager'];
  assert.equal(nightWinner(roles, []), null);
  assert.equal(nightWinner(roles, [0]), 'village');
  assert.equal(nightWinner(roles, [1, 2]), 'wolves');
});
test('undercover: who has won, and forgiving guesses', () => {
  const roles = ['civ', 'civ', 'civ', 'under', 'blank'];
  assert.equal(undercoverWinner(roles, []), null);
  assert.equal(undercoverWinner(roles, [3, 4]), 'civ');
  assert.equal(undercoverWinner(roles, [0, 1]), 'hidden');
  assert.ok(sameWord('the Cafés', 'cafe') && sameWord('pineaple', 'Pineapple') && !sameWord('cat', 'hat') && !sameWord('snow', 'rain'));
});
test('the heist always has more crew than moles and room on every job', () => {
  for (let n = 5; n <= 12; n++) {
    assert.ok(MOLES[n] < n / 2, `${n}`);
    assert.equal(CREW[n].length, 5);
    assert.ok(CREW[n].every((k) => k < n));
  }
  assert.equal(sabotagesNeeded(7, 3), 2);
  assert.equal(sabotagesNeeded(6, 3), 1);
});

// ---- Other rules ----------------------------------------------------------------------------
test('the bomb skips players who are out', () => {
  assert.equal(neighbour([1, 0, 0, 2], 0), 3);
  assert.equal(neighbour([1, 0, 0, 2], 3), 0);
  assert.equal(neighbour([1, 0, 0, 2], 0, -1), 3);
});
test('puzzles can be solved', () => {
  assert.ok(!/[AEIOU]/i.test(dropVowels('Jurassic Park')));
  for (const w of ['pizza', 'Harry Potter', 'noon']) {
    const sort = (x) => [...low(x).replace(/[^a-z]/g, '')].sort().join('');
    assert.equal(sort(jumble(w)), sort(w));
    if (w !== 'noon') assert.notEqual(low(jumble(w)), low(w));
  }
});
test('scores: dial, bluff and ballpark', () => {
  assert.deepEqual([0, 4, 9, 15, 30].map((d) => score(10 + d, 10)), [4, 4, 3, 2, 0]);
  const options = [{ by: 0 }, { by: null }, { by: 2 }];
  assert.deepEqual(bluffGains(3, options, [1, 0, 2]), [3, 0, 0]); // 0 found it and fooled 1, 2 picked their own
  const g = ballparkGains([10, 90, 500], 100);
  assert.equal(Math.max(...g), g[1]);
});
test('debates never pair someone with themselves', () => {
  for (const n of [2, 3, 7, 20]) for (const [a, b] of pairUp(n, 3)) assert.notEqual(a, b);
});
test('tilting: upright does nothing, floor is got it, ceiling is pass, once each', () => {
  const upright = skyVector(0, -90); // on its side, screen facing forward
  assert.ok(Math.abs(upright.z) < 0.01);
  assert.ok(skyVector(0, 0).z > 0.99 && skyVector(180, 0).z < -0.99);
  const seen = [];
  const read = tiltReader((way) => seen.push(way));
  [0.9, 0, -0.5, -0.8, -0.9, -0.5, 0.1, 0.7, 0.9, 0, 0.5, 0].forEach(read);
  assert.deepEqual(seen, ['down', 'up']);
});

// ---- The AI word maker ----------------------------------------------------------------------
test('what the AI writes is cleaned up', () => {
  assert.equal(cleanLine('3. **Campfire** – a fire at camp'), 'Campfire');
  assert.equal(cleanLine('- a tent'), 'tent');
  for (const bad of ['', '7.', 'The history of tents', 'one two three four five six', 'a naked man', '<b>x</b>']) assert.equal(cleanLine(bad), null, bad);
  assert.equal(cleanLine('2. setting up a big tent', { kind: 'actions' }), 'setting up a big tent');
  const used = new Map();
  assert.deepEqual(['yoga', 'yoga mat', 'yoga class', 'bench'].map((x) => circling(x, used, 'the gym')), [false, false, true, false]);
});
test('the dictionary knows real words and not made-up ones', async () => {
  const data = new Uint8Array(await fs.readFile(path.join(root, 'vendor/words.bloom')));
  const real = ['tent', 'campfires', 'running', 'baked', 'pirate', 'elephant'];
  assert.ok(real.every((w) => knowsWord(data, w)));
  const fake = ['tidegrassy', 'waveslopes', 'treadometerish', 'librarychair', 'vassion', 'zblorf'];
  assert.ok(fake.filter((w) => knowsWord(data, w)).length <= 1);
  assert.ok(isKnown('elephant') || isKnown('Elephant'));
});

// ---- The offline copy -----------------------------------------------------------------------
test('sw.js is up to date (run `npm run build` if this fails)', async () => {
  assert.equal(await fs.readFile(path.join(root, 'sw.js'), 'utf8'), await build());
});
test('every file the app loads is in the offline copy', async () => {
  const files = await appFiles();
  for (const f of files.filter((x) => /\.(js|html|css|webmanifest)$/.test(x))) {
    const text = await fs.readFile(path.join(root, f), 'utf8');
    const links = [...text.matchAll(/(?:from|import)\s*\(?'(\.[^']+)'/g)].map((m) => m[1]);
    if (f === 'index.html') links.push(...[...text.matchAll(/(?:href|src)="([^"#:]+)"/g)].map((m) => `./${m[1]}`));
    if (f === 'manifest.webmanifest') links.push(...JSON.parse(text).icons.map((i) => `./${i.src}`));
    for (const l of links) {
      const full = path.posix.normalize(path.posix.join(path.posix.dirname(f), l));
      if (full.startsWith('vendor/')) await fs.access(path.join(root, full));
      else assert.ok(files.includes(full), `${f} loads ${full}`);
    }
  }
});
