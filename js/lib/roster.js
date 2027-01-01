// Who is here tonight.
import { load, save } from './store.js';

export const MAX_PLAYERS = 40;
let people = load('people', []); // [{ name, on }]
const keep = () => save('people', people);

export const everyone = () => people;
export const present = () => people.filter((p) => p.on).map((p) => p.name);

// Accepts one name or several separated by commas or new lines. Returns how many were added.
export function addPeople(text) {
  let added = 0;
  for (const raw of text.split(/[,\n;]/)) {
    const name = raw.trim().replace(/\s+/g, ' ').slice(0, 18);
    if (!name) continue;
    const old = people.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (old) { if (!old.on) { old.on = true; added++; } continue; }
    if (people.length >= MAX_PLAYERS) break;
    people.push({ name, on: true });
    added++;
  }
  keep();
  return added;
}
export function setHere(name, on) {
  const p = people.find((x) => x.name === name);
  if (p) p.on = on;
  keep();
}
export function removePerson(name) {
  people = people.filter((p) => p.name !== name);
  keep();
}
export function movePerson(name, by) {
  const i = people.findIndex((p) => p.name === name);
  const j = i + by;
  if (i < 0 || j < 0 || j >= people.length) return;
  [people[i], people[j]] = [people[j], people[i]];
  keep();
}
const numbered = (n) => /^Player \d+$/.test(n);
export function useNumbers(n) {
  people = people.filter((p) => !numbered(p.name)).map((p) => ({ ...p, on: false }));
  for (let i = 1; i <= Math.min(n, MAX_PLAYERS); i++) people.push({ name: `Player ${i}`, on: true });
  keep();
}
export function forgetPeople() { people = []; keep(); }
