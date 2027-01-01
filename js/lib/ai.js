// The on-phone AI: a small open language model that runs in the browser with no internet.
// It is good at one thing here, which is adding words to a themed list, so that is all it is asked to do.
import { knowsWord } from './bloom.js';
import { allPacks, packItems, isKnown } from './words.js';
import { sample } from './random.js';
import { keepAwake } from './device.js';

const MODEL = {
  url: 'https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF/resolve/657e078c94084481950a2d555a941481f715536b/LFM2.5-350M-Q4_0.gguf',
  megabytes: 219,
};
export const modelSize = MODEL.megabytes;

let lib = null;
let engine = null;
let dictionary = null;
let loading = null;

async function library() {
  lib ??= await import('../../vendor/wllama/index.js');
  return lib;
}
const quiet = { debug() {}, log() {}, warn() {}, error(...a) { console.error(...a); } };

async function make() {
  const { Wllama } = await library();
  const wasm = new URL('../../vendor/wllama/wllama.wasm', import.meta.url).href;
  const w = new Wllama({ default: wasm }, { logger: quiet, suppressNativeLog: true, allowOffline: true });
  w.setCompat({ wasm });
  return w;
}

// When testing on a computer, use a local copy of the model if the dev server offers one.
async function modelUrl() {
  if (location.hostname !== 'localhost') return MODEL.url;
  const local = `${location.origin}/model-local/LFM2.5-350M-Q4_0.gguf`;
  try { if ((await fetch(local, { method: 'HEAD' })).ok) return local; } catch { /* not there */ }
  return MODEL.url;
}

export const aiSupported = () => typeof WebAssembly === 'object' && typeof navigator.storage?.getDirectory === 'function' && typeof Worker === 'function';

async function stored() {
  const w = engine || (await make());
  const url = await modelUrl();
  const models = await w.modelManager.getModels();
  return models.find((m) => m.url === url) || null;
}
export async function aiReady() {
  if (!aiSupported()) return false;
  try { return !!(await stored()); } catch { return false; }
}

// Downloads the model once. An interrupted download carries on from where it stopped.
export async function downloadAI(onProgress, signal) {
  await navigator.storage.persist?.().catch(() => {});
  keepAwake(true);
  try {
    const w = await make();
    await Promise.all([
      w.modelManager.downloadModel(await modelUrl(), { signal, connections: 2, progressCallback: ({ loaded, total }) => onProgress(loaded / total) }),
      fetch(new URL('../../vendor/wllama/wllama.wasm', import.meta.url)).then((r) => r.arrayBuffer()), // keeps the runtime for offline use
      loadDictionary(),
    ]);
  } finally { keepAwake(false); }
}

export async function removeAI() {
  await stopAI();
  const w = await make();
  await w.modelManager.clear();
}

async function loadDictionary() {
  dictionary ??= new Uint8Array(await (await fetch(new URL('../../vendor/words.bloom', import.meta.url))).arrayBuffer());
  return dictionary;
}

export async function startAI() {
  if (engine?.isModelLoaded()) return engine;
  loading ??= (async () => {
    const model = await stored();
    if (!model) throw new Error('The AI has not been downloaded yet.');
    await loadDictionary();
    const w = await make();
    // Always use the plain processor build: it is the only one that runs on older iPhones, and the one that has been tested.
    const suspending = WebAssembly.Suspending;
    try {
      if (suspending) WebAssembly.Suspending = undefined;
      await w.loadModel(model, { n_ctx: 1024, n_batch: 128, n_ubatch: 128, n_threads: 1, n_gpu_layers: 0, n_parallel: 1, warmup: false });
    } finally { if (suspending) WebAssembly.Suspending = suspending; }
    engine = w;
    return w;
  })().finally(() => { loading = null; });
  return loading;
}
export async function stopAI() {
  const w = engine;
  engine = null;
  await w?.exit().catch(() => {});
}

// ---- Word lists ----------------------------------------------------------------------------
const NOT_OK = /\b(sex|sexy|porn|nude|naked|rape|nazi|hitler|suicide|murder|cocaine|heroin|slave|slut|whore|bitch|fuck|shit|dick|cock|penis|vagina|terroris[tm]|genocide|holocaust|kill yourself|sleep(ing)? with)\w*\b/i;

const ESSAY = /^the (history|origins?|role|science|symbolism|traditions?|impact|importance|art|concept|power|meaning|story) /i;

// Turns one raw line from the model into a usable entry, or null.
export function cleanLine(line, { theme = '', kind = 'things' } = {}) {
  let t = line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').replace(/\*\*/g, '').replace(/\(.*?\)/g, '').split(/\s[–—:-]\s|:/)[0];
  t = t.replace(/^["“'‘]+|["”'’.,;!?]+$/g, '').replace(/\s+/g, ' ').trim();
  if (kind === 'things') t = t.replace(/^an? /i, '');
  const [letters, words] = kind === 'actions' ? [40, 6] : [30, 4];
  if (t.length < 2 || t.length > letters || t.split(' ').length > words) return null;
  if (!/[a-zà-ÿ]/i.test(t) || /[<>{}|[\]_#]/.test(t) || NOT_OK.test(t) || ESSAY.test(t)) return null;
  if (t.toLowerCase() === theme.toLowerCase()) return null;
  return t;
}
export const looksReal = (phrase, dict = dictionary) => !dict || phrase.split(/[\s-]+/).every((w) => knowsWord(dict, w));

// Small models like to circle one word (yoga, yoga mat, yoga class), so each word may only come up twice. Words from the theme itself get more room.
const FILLER = new Set('a an and at by for from in into of off on or out over the to up with your'.split(' '));
const parts = (phrase) => phrase.toLowerCase().split(/[\s-]+/).map((w) => w.replace(/[’']s$/, '').replace(/[^a-zà-ÿ]/g, '').replace(/s$/, '')).filter((w) => w && !FILLER.has(w));
export function circling(phrase, used, theme = '') {
  const about = parts(theme).map((w) => w.slice(0, 4));
  const mine = parts(phrase);
  if (mine.some((w) => (used.get(w) || 0) >= (about.includes(w.slice(0, 4)) ? 6 : 2))) return true;
  mine.forEach((w) => used.set(w, (used.get(w) || 0) + 1));
  return false;
}

// Two finished lists on other themes show the model what a good one looks like. It copies the style far better than it follows instructions.
const EXAMPLES = {
  things: {
    ask: (theme) => `List 20 things to guess, about ${theme}.`,
    lists: {
      space: ['astronaut', 'rocket', 'black hole', 'Mars', 'telescope', 'alien', 'meteor shower', 'zero gravity', 'the Moon landing', 'space suit', 'satellite', 'Milky Way'],
      'the circus': ['clown', 'trapeze', 'popcorn', 'ringmaster', 'juggler', 'tightrope', 'lion tamer', 'big top', 'unicycle', 'fire-eater', 'face paint', 'candyfloss'],
    },
  },
  actions: {
    ask: (theme) => `List 20 actions to act out, about ${theme}.`,
    lists: {
      'the kitchen': ['chopping an onion', 'flipping a pancake', 'burning the toast', 'licking the spoon', 'opening a tin', 'washing up', 'kneading dough', 'spilling the milk'],
      'the airport': ['packing a suitcase', 'missing a flight', 'taking off your shoes', 'hugging goodbye', 'falling asleep on a stranger', 'waiting for luggage', 'running to the gate', 'losing a passport'],
    },
  },
};
const numbered = (words) => words.map((w, i) => `${i + 1}. ${w}\n`).join('');
const turn = (ask, answer) => `<|im_start|>user\n${ask}<|im_end|>\n<|im_start|>assistant\n${answer}`;
function promptFor(kind, theme, shown) {
  const { ask, lists } = EXAMPLES[kind];
  const examples = Object.entries(lists).map(([t, words]) => `${turn(ask(t), numbered(words).trimEnd())}<|im_end|>\n`).join('');
  return `<|startoftext|>${examples}${turn(ask(theme), `${numbered(shown)}${shown.length + 1}.`)}`;
}

// Streams new words. `onWord({ word, sure })` is called for each one; `sure` is false for anything the dictionary does not know.
export async function findWords({ theme, kind = 'things', seeds = [], avoid = [], count = 14, patience = 9, onWord, signal }) {
  const w = await startAI();
  const seen = new Set([...seeds, ...avoid].map((x) => x.toLowerCase()));
  const used = new Map();
  const shown = seeds.slice(-12);
  shown.forEach((x) => circling(x, used, theme));
  let buffer = '';
  let found = 0;
  let repeats = 0;
  const stop = new AbortController();
  signal?.addEventListener('abort', () => stop.abort(), { once: true });
  const take = (line) => {
    const word = cleanLine(line, { theme, kind });
    if (!word) return;
    const key = word.toLowerCase();
    if (seen.has(key) || circling(word, used, theme)) { if (++repeats > patience) stop.abort(); return; }
    seen.add(key);
    found++;
    onWord({ word, sure: looksReal(word) || isKnown(word) });
    if (found >= count) stop.abort();
  };
  try {
    await w.createCompletion({
      prompt: promptFor(kind, theme.replace(/[<>|]/g, ''), shown), max_tokens: count * 12 + 40, temperature: 0.7, min_p: 0.08, stream: true, abortSignal: stop.signal,
      onData: (c) => {
        buffer += c.choices?.[0]?.text ?? '';
        const lines = buffer.split('\n');
        buffer = lines.pop();
        lines.forEach(take);
      },
    });
    if (buffer) take(buffer);
  } catch (err) {
    if (!stop.signal.aborted) throw err;
  }
  return found;
}

// New words in the style of a built-in pack. The obvious ones are already in there, so it may take a few goes with different examples.
export async function findMoreLike(pack, { avoid = [], count = 14, onWord, signal }) {
  const words = packItems(pack).filter((it) => it.l !== 'h').map((it) => it.w);
  const fresh = [];
  for (let go = 0; go < 4 && fresh.length < count / 2 && !signal?.aborted; go++) {
    await findWords({
      theme: pack.name.toLowerCase(), kind: pack.ai === 'actions' ? 'actions' : 'things',
      seeds: sample(words, 10), avoid: [...words, ...avoid, ...fresh], count, patience: 30, signal,
      onWord: (x) => { if (isKnown(x.word)) return; fresh.push(x.word); onWord(x); },
    });
  }
  return fresh.length;
}
export const aiPacks = () => allPacks().filter((p) => p.ai && !p.own);
