// Fair randomness from the system generator. Tests can swap in a seeded source.
let source = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
};
export const setRandom = (fn) => { source = fn; };
export const random = () => source();
export const int = (min, max) => min + Math.floor(random() * (max - min + 1));
export const chance = (p) => random() < p;
export const pick = (list) => list[Math.floor(random() * list.length)];
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const sample = (list, n) => shuffle(list).slice(0, n);
export const range = (n) => Array.from({ length: n }, (_, i) => i);
// mulberry32: small seeded generator used by the tests
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
