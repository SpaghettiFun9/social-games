import { h, bigText, plural, listNames } from '../lib/dom.js';
import { button } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { chance, pick, range, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { deal, forgot, pointVote, suspense } from '../lib/pass.js';
import { PAIRS } from '../data/pairs.js';

// Forgiving about capitals, plurals, little words and one typo.
const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/^(a|an|the) /, '').replace(/ /g, '').replace(/s$/, '');
export function sameWord(guess, word) {
  const a = plain(guess);
  const b = plain(word);
  if (a === b) return true;
  if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] <= 1;
}

const NAMES = { civ: 'Civilian', under: 'Undercover', blank: 'Blank' };
const cap = (t) => t[0].toUpperCase() + t.slice(1);
export const mostHidden = (n) => Math.max(1, Math.floor((n - 1) / 2));
export const usual = (n) => ({ under: n < 7 ? 1 : n < 10 ? 2 : n < 14 ? 3 : 4, blanks: n < 5 ? 0 : n < 12 ? 1 : 2 });

// 'civ' once every hidden player is out, 'hidden' once only one civilian is left.
export function whoWon(roles, out) {
  const left = roles.filter((_, i) => !out.includes(i));
  if (left.every((r) => r === 'civ')) return 'civ';
  return left.filter((r) => r === 'civ').length <= 1 ? 'hidden' : null;
}

function start(c) {
  const [a, b] = drawOne('pairs', PAIRS);
  const flip = chance(0.5);
  const roles = shuffle([...Array(c.opts.under).fill('under'), ...Array(c.opts.blanks).fill('blank'), ...Array(c.n - c.opts.under - c.opts.blanks).fill('civ')]);
  return { screen: 'deal', at: 0, round: 1, roles, main: flip ? b : a, twin: flip ? a : b, out: [], last: null, first: firstUp(roles, []) };
}
// A Blank never has to go first: they would have nothing to go on.
const firstUp = (roles, out) => pick(range(roles.length).filter((i) => !out.includes(i) && roles[i] !== 'blank'));
const wordOf = (s, i) => (s.roles[i] === 'civ' ? s.main : s.twin);

const card = (c, i) => (c.s.roles[i] === 'blank'
  ? [h('p.lead', 'You’re the'), h('h2.mega', 'Blank'), h('p.lead', 'You have no word. Bluff, and work out everyone else’s.')]
  : [h('p.lead', 'Your word is'), bigText(cap(wordOf(c.s, i)), 62)]);

function finish(c, side, hero) {
  const { roles, main, twin } = c.s;
  const win = range(c.n).filter((i) => (hero != null ? i === hero : side === 'civ' ? roles[i] === 'civ' : roles[i] !== 'civ'));
  c.finish({
    title: hero != null ? `${c.players[hero]} steals it` : side === 'civ' ? 'The civilians win' : 'The undercover side wins',
    lead: `Most people had “${cap(main)}”. Undercover had “${cap(twin)}”.`,
    winners: win.map((i) => c.players[i]),
    extra: [...range(c.n)].sort((a, b) => (roles[a] === 'civ') - (roles[b] === 'civ')).map((i) => ({ title: c.players[i], text: NAMES[roles[i]] })),
  });
}
const carryOn = (c) => {
  const won = whoWon(c.s.roles, c.s.out);
  if (won) finish(c, won);
  else c.go('describe', { round: c.s.round + 1, first: firstUp(c.s.roles, c.s.out) });
};

export default {
  options: (n, o) => {
    const usually = usual(n || 6);
    const under = Math.min(mostHidden(n), Math.max(1, o?.under ?? usually.under));
    const room = mostHidden(n) - under;
    return [
      { id: 'under', kind: 'step', label: 'Undercover players', value: Math.min(usually.under, mostHidden(n)), min: 1, max: mostHidden(n), redraw: true },
      { id: 'blanks', kind: 'step', label: 'Blanks', hint: room ? 'They get no word at all.' : 'Lower the number of undercover players to make room.', value: Math.min(usually.blanks, room), min: 0, max: room },
    ];
  },
  start,
  screens: {
    deal: (c) => deal(c, { front: (i) => card(c, i), then: () => c.go('describe', { at: 0 }) }),
    describe(c) {
      const left = range(c.n).filter((i) => !c.s.out.includes(i));
      const gone = { under: 0, blank: 0 };
      c.s.out.forEach((i) => { if (c.s.roles[i] !== 'civ') gone[c.s.roles[i]]++; });
      const still = [[c.opts.under - gone.under, 'undercover player'], [c.opts.blanks - gone.blank, 'Blank']].filter(([k]) => k > 0).map(([k, w]) => plural(k, w));
      return c.frame({
        body: [
          h('p.kicker', `Round ${c.s.round}. First up`), h('h1.mega', c.players[c.s.first]),
          h('p.lead', 'Describe your word in a few words. Then go round the circle and talk it over.'),
          h('p.note', `${left.length} still in, and ${listNames(still)} among you.`),
          c.s.out.length > 0 && h('p.note', `Out: ${c.s.out.map((i) => `${c.players[i]} (${NAMES[c.s.roles[i]]})`).join(', ')}`),
        ],
        foot: [button('Time to vote', () => c.go('vote'), { kind: 'pop tall', id: 'vote' }), forgot(c, (i) => card(c, i), c.s.out)],
      });
    },
    vote: (c) => pointVote(c, {
      title: 'Who’s the odd one out?', lead: 'On three, everyone still in points at someone.', names: c.players, off: c.s.out,
      none: 'It’s a tie, nobody is out',
      onDone: ([i]) => (i == null ? c.go('describe', { round: c.s.round + 1, first: firstUp(c.s.roles, c.s.out) }) : c.go('out', { last: i, out: [...c.s.out, i] })),
    }),
    out(c) {
      const i = c.s.last;
      const role = c.s.roles[i];
      const go = button('Carry on', () => (role === 'blank' ? c.go('guess') : carryOn(c)), { kind: 'pop', disabled: true, id: 'out-next' });
      return c.frame({
        body: suspense(() => { go.disabled = false; play(role === 'civ' ? 'doom' : 'reveal'); return [h('p.big-lead', `${c.players[i]} was`), h('h1.mega.small', role === 'civ' ? 'A civilian' : role === 'under' ? 'Undercover' : 'A Blank')]; }, { text: `${c.players[i]} was…` }),
        foot: go,
      });
    },
    // Typed rather than said, so a wrong guess doesn’t give the word away to everybody else.
    guess(c) {
      const input = h('input.field', { type: 'text', maxlength: 40, placeholder: 'The word most people have', 'aria-label': 'Your guess', autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'done', id: 'blank-guess' });
      const check = () => {
        if (!input.value.trim()) return input.focus();
        input.blur();
        if (sameWord(input.value, c.s.main)) return finish(c, null, c.s.last);
        play('doom');
        view.querySelector('.main').replaceChildren(h('h1.mega', 'Not it'), h('p.lead', 'The game goes on.'));
        view.querySelector('.foot').replaceChildren(button('Carry on', () => carryOn(c), { kind: 'pop', id: 'guess-next' }));
      };
      const view = c.frame({
        body: [h('p.kicker', `Pass the phone to ${c.players[c.s.last]}`), h('h1.title', 'One last guess'), h('p.lead', 'Type the word you think most people have. Get it right and you win the whole game.'), input],
        foot: button('Check it', check, { kind: 'pop', id: 'check' }),
      });
      return view;
    },
  },
};
