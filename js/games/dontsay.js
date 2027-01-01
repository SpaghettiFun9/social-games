import { h, bigText } from '../lib/dom.js';
import { drawOne } from '../lib/deck.js';
import { LEVEL_CHOICES } from '../lib/words.js';
import { startTurns, turnScreens, cardRun } from '../lib/turns.js';
import { FORBIDDEN } from '../data/forbidden.js';

const FITS = { easy: [1], standard: [1, 2], hard: [2, 3], all: [1, 2, 3] };

export default {
  options: () => [
    { id: 'seconds', kind: 'step', label: 'Time per turn', value: 60, min: 30, max: 120, step: 15, format: (s) => `${s} s` },
    { id: 'rounds', kind: 'step', label: 'Turns per team', value: 4, min: 1, max: 12 },
    { id: 'skips', kind: 'pick', label: 'Skips', choices: [['free', 'Free'], ['cost', 'Cost a point']], value: 'free' },
    { id: 'level', kind: 'pick', label: 'Level', choices: LEVEL_CHOICES, value: 'standard' },
  ],
  start: (c) => startTurns(c, { rounds: c.opts.rounds }),
  safe: { play: 'ready' },
  screens: turnScreens({
    readyText: (c) => {
      const next = c.s.sides[(c.s.turn + 1) % c.s.sides.length];
      return `Describe the word without using the banned ones. Someone from ${next.name} watches the screen and hits Buzz.`;
    },
    skipCost: (c) => (c.opts.skips === 'cost' ? 1 : 0),
    play: (c, done) => cardRun(c, done, {
      seconds: c.opts.seconds,
      buzz: true,
      next: () => drawOne('forbidden', FORBIDDEN, (x) => FITS[c.opts.level].includes(x.l)),
      face: (card) => h('div.slip', tall(card.w), h('ul.ban', { 'aria-label': 'Banned words' }, card.ban.map((b) => h('li', b)))),
    }),
  }),
};
const tall = (text) => { const el = bigText(text, 78); el.style.height = '96px'; return el; };
