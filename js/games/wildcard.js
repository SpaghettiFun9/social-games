import { h, bigText } from '../lib/dom.js';
import { drawOne } from '../lib/deck.js';
import { drawWords } from '../lib/words.js';
import { startTurns, turnScreens, cardRun } from '../lib/turns.js';
import { STYLES } from '../data/styles.js';

export default {
  packs: 'act',
  levels: true,
  options: () => [
    { id: 'seconds', kind: 'step', label: 'Time per turn', value: 90, min: 45, max: 180, step: 15, format: (s) => `${s} s` },
    { id: 'rounds', kind: 'step', label: 'Turns per team', value: 3, min: 1, max: 12 },
  ],
  start: (c) => startTurns(c, { rounds: c.opts.rounds }),
  safe: { play: 'ready' },
  screens: turnScreens({
    readyText: () => 'Every card tells you how to give the clue. Do it exactly like that and get as many as you can.',
    play: (c, done) => cardRun(c, done, {
      seconds: c.opts.seconds,
      next: () => ({ ...drawWords(1, { packs: c.opts.packs, level: c.opts.level, tag: 'act' })[0], style: drawOne('styles', STYLES) }),
      face: (card) => [
        h('div.style-card', h('h2.title', card.style.name), h('p.lead', card.style.how)),
        h('div.slip', h('span.from', card.pack), short(card.w)),
      ],
    }),
  }),
};
const short = (text) => { const el = bigText(text, 72); el.style.height = '128px'; return el; };
