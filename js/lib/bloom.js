// Bloom filter helpers shared by the app and the build tool.
export const BLOOM_HASHES = 7;

function fnv(text, seed) {
  let hash = (2166136261 ^ seed) >>> 0;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  hash ^= hash >>> 15;
  return Math.imul(hash, 2246822519) >>> 0;
}
export function bloomBits(word, bits, count) {
  const a = fnv(word, 0);
  const b = fnv(word, 0x9e3779b9) | 1;
  return Array.from({ length: count }, (_, i) => ((a + Math.imul(i, b)) >>> 0) % bits);
}
export const bloomHas = (data, word) => bloomBits(word, data.length * 8, BLOOM_HASHES).every((bit) => data[bit >> 3] & (1 << (bit & 7)));

// True if the dictionary knows the word or its simple stem (cats, running, baked).
export function knowsWord(data, raw) {
  const w = raw.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z]/g, '');
  if (w.length < 2) return true;
  const tries = [w];
  if (w.endsWith('s')) tries.push(w.slice(0, -1));
  if (w.endsWith('es')) tries.push(w.slice(0, -2));
  if (w.endsWith('ies')) tries.push(w.slice(0, -3) + 'y');
  for (const end of ['ing', 'ed', 'er', 'ers']) {
    if (w.length > end.length + 2 && w.endsWith(end)) {
      const stem = w.slice(0, -end.length);
      tries.push(stem, stem + 'e');
      if (stem.at(-1) === stem.at(-2)) tries.push(stem.slice(0, -1));
    }
  }
  return tries.some((t) => bloomHas(data, t));
}
