import { h, plural } from '../lib/dom.js';
import { button, countdown, markChange, nameGrid } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int, pick, range } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { CHAIN } from '../data/categories.js';
import { neighbour } from './bomb.js';

// The clock loses a second every time it goes round the circle.
export const clockFor = (start, floor, passes, alive) => Math.max(floor, start - Math.floor(passes / Math.max(1, alive)));
const still = (s) => s.lives.filter((x) => x > 0).length;

export default {
  options: () => [
    { id: 'start', kind: 'step', label: 'Starting time', value: 12, min: 6, max: 30, step: 2, format: (s) => `${s} s` },
    { id: 'floor', kind: 'step', label: 'Shortest time', hint: 'It drops by a second each time round.', value: 4, min: 2, max: 6, format: (s) => `${s} s` },
    { id: 'lives', kind: 'step', label: 'Lives each', value: 2, min: 1, max: 5 },
  ],
  start: (c) => ({ screen: 'ready', lives: c.players.map(() => c.opts.lives), at: int(0, c.n - 1), cat: drawOne('chain', CHAIN), letter: pick([...'ABCDEFGHLMPRST']), passes: 0, rounds: 0 }),
  safe: { play: 'ready' },
  screens: {
    ready: (c) => c.frame({
      body: [
        h('p.kicker', c.s.rounds ? 'New chain. It starts with' : 'First up'), h('h1.mega', c.players[c.s.at]),
        h('div.slip', h('span.from', 'Category'), h('p.big-lead', c.s.cat), h('span.from', 'First word starts with'), h('div.letter', c.s.letter)),
        c.s.rounds > 0 && nameGrid({ names: c.players, off: range(c.n), tag: (i) => (c.s.lives[i] > 0 ? plural(c.s.lives[i], 'life', 'lives') : 'Out') }),
      ],
      foot: [
        button('Start', () => c.go('play', { passes: 0 }), { kind: 'pop tall', id: 'start' }),
        button('Different category', () => c.go('ready', { cat: drawOne('chain', CHAIN) }), { kind: 'quiet', id: 'other-cat' }),
      ],
    }),
    play(c) {
      const who = h('h1.mega');
      const slot = h('div');
      let clock = null;
      const out = () => { play('buzz'); c.go('out'); };
      const turn = () => {
        who.textContent = c.players[c.s.at];
        clock?.stop();
        clock = countdown({ seconds: clockFor(c.opts.start, c.opts.floor, c.s.passes, still(c.s)), ticks: 4, big: true, onEnd: out });
        slot.replaceChildren(clock.el);
        markChange();
      };
      turn();
      return c.frame({
        body: [h('p.kicker.center', c.s.cat), h('div.center', who), slot, h('p.lead.center', 'Start with the last letter of the word before.')],
        foot: [
          button('Said it, pass it on', () => { c.set({ at: neighbour(c.s.lives, c.s.at), passes: c.s.passes + 1 }); turn(); }, { kind: 'pop tall', sound: 'flip', id: 'pass' }),
          button('That was wrong or a repeat', out, { kind: 'quiet', sound: '', id: 'wrong' }),
        ],
      });
    },
    out(c) {
      const i = c.s.at;
      const lives = c.s.lives.map((x, k) => (k === i ? x - 1 : x));
      const left = range(c.n).filter((k) => lives[k] > 0);
      return c.frame({
        body: [h('h1.mega', lives[i] ? 'Too slow' : 'Out'), h('p.big-lead', `${c.players[i]} ${lives[i] ? `has ${plural(lives[i], 'life', 'lives')} left.` : 'is out of lives.'}`), h('p.lead', `That chain was ${plural(c.s.passes, 'word')} long.`)],
        foot: button(left.length === 1 ? 'See who won' : 'Next chain', () => {
          if (left.length === 1) return c.finish({ title: `${c.players[left[0]]} wins`, winners: [c.players[left[0]]], rows: c.players.map((name, k) => ({ name, score: lives[k] })), unit: 'life', units: 'lives' });
          c.go('ready', { lives, at: lives[i] > 0 ? i : neighbour(lives, i), cat: drawOne('chain', CHAIN), letter: pick([...'ABCDEFGHLMPRST']), passes: 0, rounds: c.s.rounds + 1 });
        }, { kind: 'pop', id: 'next' }),
      });
    },
  },
};
