import { h, bigText } from '../lib/dom.js';
import { button, countdown, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { LEVEL_CHOICES } from '../lib/words.js';
import { THREE } from '../data/categories.js';

const FITS = { easy: [1], standard: [1, 2], hard: [2, 3], all: [1, 2, 3] };

function next(c, scorer) {
  const scores = c.s.scores.map((x, i) => (i === scorer ? x + 1 : x));
  const turn = c.s.turn + 1;
  if (turn >= c.s.total) return c.finishSides(c.players.map((name, i) => ({ name, score: scores[i] })));
  c.go('ready', { scores, turn, stealing: false });
}

export default {
  options: (n) => [
    { id: 'seconds', kind: 'step', label: 'Time to answer', value: 5, min: 3, max: 12, format: (s) => `${s} s` },
    { id: 'rounds', kind: 'step', label: 'Turns each', value: n > 8 ? 2 : n > 4 ? 3 : 5, min: 1, max: 15 },
    { id: 'steal', kind: 'switch', label: 'Stealing', hint: 'Miss it and the next person can take the point with three new answers.', value: true },
    { id: 'level', kind: 'pick', label: 'Level', choices: LEVEL_CHOICES, value: 'standard' },
  ],
  start: (c) => ({ screen: 'ready', turn: 0, total: c.n * c.opts.rounds, first: int(0, c.n - 1), scores: c.players.map(() => 0), stealing: false }),
  safe: { play: 'ready' },
  screens: {
    ready(c) {
      const who = (c.s.first + c.s.turn) % c.n;
      return c.frame({
        body: [
          h('p.kicker', `Card ${c.s.turn + 1} of ${c.s.total}. Hold it up to`), h('h1.mega', c.players[who]),
          h('p.lead', `Name three things in ${c.opts.seconds} seconds. The clock starts as soon as the card shows.`),
          c.s.turn > 0 && scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i] }))),
        ],
        foot: button('Show the card', () => c.go('play', { who, text: drawOne('three', THREE, (x) => FITS[c.opts.level].includes(x.l)).t, stealing: false }), { kind: 'pop tall', sound: 'flip', id: 'show' }),
      });
    },
    play(c) {
      const clock = countdown({ seconds: c.opts.seconds, big: true, ticks: 99, onEnd: () => { play('buzz'); c.go('judge'); } });
      return c.frame({
        body: [h('p.kicker.center', `${c.players[c.s.who]}, name 3`), big(c.s.text), clock.el],
        foot: button('Done, all three', () => c.go('judge'), { kind: 'pop tall', sound: 'good', id: 'done' }),
      });
    },
    judge: (c) => c.frame({
      body: [h('p.kicker', `Name 3 ${c.s.text}`), h('h1.title', `Did ${c.players[c.s.who]} get all three?`), h('p.lead', 'The group decides.')],
      foot: h('div.pair',
        button('No', () => (c.opts.steal && !c.s.stealing ? c.go('steal', { who: (c.s.who + 1) % c.n }) : next(c, null)), { kind: 'alt tall', id: 'no' }),
        button('Yes', () => next(c, c.s.who), { kind: 'pop tall', id: 'yes' })),
    }),
    steal: (c) => c.frame({
      body: [h('p.kicker', 'Chance to steal'), h('h1.mega', c.players[c.s.who]), h('p.lead', `Three new ${c.s.text}. You can’t reuse anything that’s been said.`)],
      foot: [button('Start the clock', () => c.go('play', { stealing: true }), { kind: 'pop tall', id: 'steal' }), button('No chance', () => next(c, null), { kind: 'quiet', id: 'decline' })],
    }),
  },
};
const big = (text) => { const el = bigText(text, 76); el.style.height = '170px'; return el; };
