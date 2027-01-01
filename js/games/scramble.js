import { h, bigText } from '../lib/dom.js';
import { button, nameGrid } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int, pick, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { drawWords } from '../lib/words.js';
import { EMOJI, NUMBERS } from '../data/puzzles.js';

const KINDS = [['vowels', 'Missing vowels'], ['jumble', 'Jumbled letters'], ['emoji', 'Emoji'], ['numbers', 'Number riddles']];
const PACKS = ['movies', 'animation', 'tv', 'characters', 'food', 'sweets', 'sayings', 'landmarks', 'countries', 'cities', 'musicians', 'songs', 'books', 'games', 'sports', 'animals', 'jobs', 'tales', 'heroes', 'spots'];

// “The Lion King” becomes something like “THL NKN G”.
export function dropVowels(text) {
  const letters = text.normalize('NFD').replace(/[^a-z0-9]/gi, '').replace(/[aeiou]/gi, '').toUpperCase();
  const out = [];
  for (let i = 0; i < letters.length;) { const n = int(2, 4); out.push(letters.slice(i, i + n)); i += n; }
  if (out.length > 1 && out.at(-1).length === 1) out[out.length - 2] += out.pop();
  return out.join(' ');
}
export function jumble(word) {
  const up = word.toUpperCase();
  for (let i = 0; i < 20; i++) {
    const mixed = shuffle([...up]).join('');
    if (mixed !== up && mixed[0] !== up[0]) return mixed;
  }
  return [...up].reverse().join('');
}
const consonants = (w) => w.normalize('NFD').replace(/[^a-z]/gi, '').replace(/[aeiou]/gi, '').length;

function puzzle(c) {
  const kinds = c.opts.kinds;
  const fresh = kinds.filter((k) => k !== c.s?.kind);
  const kind = pick(kinds.length > 2 ? fresh : kinds);
  const level = c.opts.level;
  if (kind === 'emoji') { const x = drawOne('emoji', EMOJI); return { kind, q: x.q, a: x.a, from: x.kind }; }
  if (kind === 'numbers') { const x = drawOne('numbers', NUMBERS); return { kind, q: x.q, a: x.a, from: 'Number riddle' }; }
  if (kind === 'jumble') {
    const [it] = drawWords(1, { packs: ['animals', 'food', 'produce', 'kitchen', 'house', 'clothes', 'tools', 'toys', 'vehicles', 'instruments', 'sports', 'jobs', 'countries', 'nature', 'space', 'sea', 'sweets', 'drinks'], level, tag: '', fit: (w) => /^[a-z]{5,9}$/i.test(w) });
    return { kind, q: jumble(it.w), a: it.w, from: it.pack };
  }
  const [it] = drawWords(1, { packs: PACKS, level, tag: '', fit: (w) => consonants(w) >= 5 && w.length <= 30 && !/\d/.test(w) });
  return { kind, q: dropVowels(it.w), a: it.w, from: it.pack };
}

const TASK = { vowels: 'Put the vowels back', jumble: 'Unscramble it', emoji: 'What is it?', numbers: 'What does it stand for?' };

export default {
  levels: true,
  options: () => [
    { id: 'cards', kind: 'step', label: 'Puzzles', value: 15, min: 5, max: 60, step: 5 },
    { id: 'kinds', kind: 'many', label: 'Kinds', choices: KINDS, value: KINDS.map(([k]) => k) },
  ],
  start: (c) => ({ screen: 'puzzle', card: 1, scores: c.players.map(() => 0), hint: 0, ...puzzle(c) }),
  screens: {
    puzzle(c) {
      const { kind, q, a, from, hint } = c.s;
      const face = bigText(q, kind === 'emoji' ? 110 : 92);
      face.style.height = '210px';
      if (kind === 'emoji') face.classList.add('emoji');
      return c.frame({
        body: [
          h('p.kicker.center', `${c.s.card} of ${c.opts.cards}. ${TASK[kind]}`), h('div.slip', kind !== 'numbers' && h('span.from', from), face),
          hint > 0 && h('p.big-lead.center', hintFor(a, hint)),
        ],
        foot: [
          button('Somebody’s got it', () => c.go('answer'), { kind: 'pop tall', sound: 'chime', id: 'got' }),
          h('div.pair', button(hint ? 'Another hint' : 'Hint', () => c.go('puzzle', { hint: hint + 1 }), { kind: 'alt', disabled: hint > 2, id: 'hint' }), button('We give up', () => c.go('answer', { gaveUp: true }), { kind: 'alt', id: 'giveup' })),
        ],
      });
    },
    answer(c) {
      const next = (i) => {
        const scores = c.s.scores.map((x, k) => (k === i ? x + 1 : x));
        if (i != null) play('good');
        if (c.s.card >= c.opts.cards) return c.finishSides(c.players.map((name, k) => ({ name, score: scores[k] })));
        c.go('puzzle', { scores, card: c.s.card + 1, hint: 0, gaveUp: false, ...puzzle(c) });
      };
      const ans = bigText(c.s.a, 76);
      ans.style.height = '120px';
      return c.frame({
        cls: 'topped',
        body: [
          h('div.slip', h(c.s.kind === 'emoji' ? 'span.emoji' : 'span.from', { style: c.s.kind === 'emoji' ? 'font-size:44px' : null }, c.s.q), ans),
          !c.s.gaveUp && [h('p.kicker.center', 'Who said it first?'), nameGrid({ names: c.players, tag: (i) => c.s.scores[i] || null, onPick: next })],
        ],
        foot: button(c.s.gaveUp ? 'Next puzzle' : 'Nobody got it right', () => next(null), { kind: c.s.gaveUp ? 'pop' : 'alt', id: 'nobody' }),
      });
    },
  },
};

// Hint 1 shows the shape of the answer, then the first letters fill in.
export function hintFor(answer, step) {
  return answer.split(' ').map((w) => [...w].map((ch, i) => (/[a-z0-9]/i.test(ch) ? (i < step - 1 ? ch.toUpperCase() : '_') : ch)).join(' ')).join('   ');
}
