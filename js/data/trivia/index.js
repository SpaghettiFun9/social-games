// All trivia in one list. Questions built from the tables pick fresh wrong answers each time.
import { SCIENCE, GEOGRAPHY, HISTORY, SCREEN, MUSIC } from './questions.js';
import { SPORT, FOOD, WORDS, GENERAL } from './more.js';
import { COUNTRIES, CURRENCIES, ELEMENTS } from './tables.js';
import { sample, shuffle } from '../../lib/random.js';

export const CATEGORIES = [
  ['general', 'General knowledge'], ['geography', 'Geography'], ['flags', 'Flags'], ['history', 'History'], ['science', 'Science and nature'],
  ['screen', 'Film and TV'], ['music', 'Music'], ['sport', 'Sport'], ['food', 'Food and drink'], ['words', 'Books and words'],
];

// Too close to call on a small screen, so they never appear as options for each other.
const TWINS = [['TD', 'RO'], ['ID', 'MC'], ['ID', 'PL'], ['MC', 'PL'], ['NL', 'LU'], ['IE', 'CI'], ['AU', 'NZ'], ['SI', 'SK'], ['SI', 'RU'], ['SK', 'RU'], ['ML', 'GN'], ['ML', 'SN'], ['SN', 'GN'], ['IN', 'NE'], ['VE', 'EC'], ['CO', 'EC'], ['CO', 'VE'], ['NO', 'IS'], ['JO', 'PS'], ['SD', 'PS'], ['SD', 'JO'], ['BH', 'QA'], ['HN', 'NI'], ['HN', 'SV'], ['NI', 'SV'], ['GT', 'NI'], ['TW', 'WS'], ['EG', 'IQ'], ['EG', 'YE'], ['IQ', 'YE'], ['SY', 'IQ'], ['HR', 'RS'], ['HR', 'SI'], ['RS', 'SK'], ['HU', 'IT']];
const alike = (a, b) => TWINS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

const withCapital = COUNTRIES.filter((c) => c.capital && !c.capital.toLowerCase().includes(c.name.toLowerCase().split(' ')[0]) && !c.capital.endsWith('City'));
// Wrong answers come from countries of a similar level, on the same continent where there are enough.
function near(c, list, key, n = 3, ok = () => true) {
  const fits = list.filter((x) => x !== c && x[key] !== c[key] && ok(x));
  const close = fits.filter((x) => x.continent === c.continent && Math.abs(x.l - c.l) < 2);
  const pool = close.length >= n ? close : fits.filter((x) => Math.abs(x.l - c.l) < 2);
  return sample(pool, n).map((x) => x[key]);
}

const made = [
  ...withCapital.map((c) => ({ q: `What is the capital of ${c.name}?`.replace('of The ', 'of the '), a: c.capital, l: c.l, cat: 'geography', wrong: () => near(c, withCapital, 'capital') })),
  ...withCapital.map((c) => ({ q: `${c.capital.replace(/\.$/, '')} is the capital of which country?`, a: c.name, l: c.l, cat: 'geography', wrong: () => near(c, withCapital, 'name') })),
  ...COUNTRIES.filter((c) => !['AF', 'SY', 'XK'].includes(c.code)).map((c) => ({ q: 'Which country’s flag is this?', flag: c.flag, a: c.name, l: c.l, cat: 'flags', wrong: () => near(c, COUNTRIES, 'name', 3, (x) => !alike(x.code, c.code)) })),
  ...COUNTRIES.filter((c) => c.continent && c.l > 1).map((c) => ({ q: `Which continent is ${c.name} in?`.replace('is The ', 'is the '), a: c.continent, l: c.l === 3 ? 2 : 1, cat: 'geography', wrong: () => sample(['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'].filter((x) => x !== c.continent), 3) })),
  ...CURRENCIES.map((c) => ({ q: `What is the main currency of ${c.name}?`, a: c.cash, l: c.l, cat: 'geography', wrong: () => sample(CURRENCIES.filter((x) => x !== c && x.cash !== c.cash), 3).map((x) => x.cash) })),
  ...ELEMENTS.map((e) => ({ q: `Which element has the symbol ${e.s}?`, a: e.name, l: e.l, cat: 'science', wrong: () => sample(ELEMENTS.filter((x) => x !== e && (x.name[0] === e.name[0] || x.s[0] === e.s[0] || Math.abs(x.n - e.n) < 12)), 3).map((x) => x.name) })),
];

const fixed = [...GENERAL, ...GEOGRAPHY, ...HISTORY, ...SCIENCE, ...SCREEN, ...MUSIC, ...SPORT, ...FOOD, ...WORDS]
  .map((x) => ({ q: x.q, a: x.a, l: x.l, cat: x.cat, wrong: x.no ? () => x.no : () => sample(x.pool.filter((y) => y !== x.a), 3) }));

export const QUESTIONS = [...fixed, ...made];

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// A question ready to show: plain data, so it survives being saved.
export function ready(item) {
  const options = shuffle([item.a, ...item.wrong()].map(cap));
  return { q: item.q, flag: item.flag || '', options, right: options.indexOf(cap(item.a)), cat: item.cat };
}
