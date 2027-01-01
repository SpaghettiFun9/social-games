import { sample, shuffle } from './random.js';

const TEAM_NAMES = ['Otters', 'Comets', 'Pickles', 'Bandits', 'Noodles', 'Rockets', 'Foxes', 'Waffles', 'Pirates', 'Llamas', 'Mangoes', 'Geese',
  'Wizards', 'Tacos', 'Badgers', 'Meteors', 'Crabs', 'Vikings', 'Dumplings', 'Hornets', 'Yetis', 'Sharks', 'Pandas', 'Volcanoes', 'Ninjas', 'Bagels'];

// Shuffles everyone into k teams whose sizes differ by at most one.
export function splitTeams(players, k) {
  const names = sample(TEAM_NAMES, k);
  const teams = names.map((name) => ({ name, members: [] }));
  shuffle(players).forEach((p, i) => teams[i % k].members.push(p));
  return teams;
}
