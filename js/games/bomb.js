import { h, bigText, onLeave, plural } from '../lib/dom.js';
import { button, markChange, nameGrid } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { chance, int, range } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { LEVEL_CHOICES } from '../lib/words.js';
import { BOMB, FRAGMENTS } from '../data/categories.js';

const FUSE = { short: [10, 28], normal: [18, 55], long: [35, 95] };
const TIERS = { easy: [0], standard: [0, 1], hard: [1, 2], all: [0, 1, 2] };
const LETTERS = FRAGMENTS.flatMap((list, t) => list.map((f) => ({ f, t })));

const letters = (c) => drawOne('fragments', LETTERS, (x) => TIERS[c.opts.level].includes(x.t)).f.toUpperCase();
function prompt(c) {
  const kind = c.opts.kind === 'mix' ? (chance(0.5) ? 'cat' : 'letters') : c.opts.kind;
  return kind === 'cat' ? { kind, text: drawOne('bomb', BOMB) } : { kind, text: letters(c) };
}
// The next player round the circle who still has a life, going forwards or back.
export function neighbour(lives, from, step = 1) {
  const n = lives.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + step * k + n * k) % n;
    if (lives[i] > 0) return i;
  }
  return from;
}
const hearts = (k) => (k > 0 ? '●'.repeat(k) : 'Out');

export default {
  options: () => [
    { id: 'kind', kind: 'pick', label: 'Bombs', choices: [['cat', 'Categories'], ['letters', 'Letters'], ['mix', 'Both']], value: 'mix', redraw: true },
    { id: 'lives', kind: 'step', label: 'Lives each', value: 3, min: 1, max: 6 },
    { id: 'fuse', kind: 'pick', label: 'Fuse', hint: 'It’s always a surprise. This only sets the range.', choices: [['short', 'Short'], ['normal', 'Normal'], ['long', 'Long']], value: 'normal' },
    { id: 'level', kind: 'pick', label: 'Letters level', choices: LEVEL_CHOICES, value: 'easy', when: (o) => o.kind !== 'cat' },
  ],
  start: (c) => ({ screen: 'ready', lives: c.players.map(() => c.opts.lives), at: int(0, c.n - 1), bombs: 0, first: int(0, c.n - 1) }),
  safe: { play: 'ready' },
  screens: {
    ready(c) {
      const { lives, bombs } = c.s;
      return c.frame({
        cls: bombs ? 'topped' : '',
        body: [
          h('p.kicker', bombs ? 'Next bomb starts with' : 'First up'), h('h1.mega', c.players[c.s.at]),
          h('p.lead', 'Say something that fits, tap, and hand the phone on. No repeats.'),
          bombs > 0 && nameGrid({ names: c.players, off: range(c.n), tag: (i) => hearts(lives[i]) }),
        ],
        foot: button('Light the fuse', () => { const [lo, hi] = FUSE[c.opts.fuse]; c.go('play', { ...prompt(c), fuse: int(lo * 10, hi * 10) / 10 }); }, { kind: 'pop tall', id: 'light' }),
      });
    },
    play(c) {
      const began = performance.now();
      const fuse = c.s.fuse * 1000;
      const quick = fuse * (0.3 + int(0, 30) / 100); // when the ticking starts to speed up
      const who = h('h1.title');
      const word = bigText('', c.s.kind === 'cat' ? 84 : 190);
      const bomb = h('div.bomb', h('i'));
      let timer = 0;
      const paint = () => { who.textContent = c.players[c.s.at]; word.setText(c.s.text); markChange(); };
      const tick = () => {
        const t = performance.now() - began;
        if (t >= fuse) return c.go('boom', { bombs: c.s.bombs + 1 });
        play('tick');
        bomb.classList.toggle('beat');
        const gap = t < quick ? 900 : Math.max(130, 900 - 770 * ((t - quick) / (fuse - quick)));
        timer = setTimeout(tick, Math.min(gap, fuse - t + 10));
      };
      timer = setTimeout(tick, 400);
      onLeave(() => clearTimeout(timer));
      const pass = (step) => {
        c.set({ at: neighbour(c.s.lives, c.s.at, step), ...(c.s.kind === 'letters' && step > 0 ? { text: letters(c) } : {}) });
        paint();
      };
      paint();
      return c.frame({
        body: [h('div.center', h('p.kicker', c.s.kind === 'cat' ? 'Name something from' : 'Say a word with these letters, in this order'), word), bomb, h('div.center', who)],
        foot: [
          button('Said it, pass it on', () => pass(1), { kind: 'pop tall', sound: 'flip', id: 'pass' }),
          button('That didn’t count, hand it back', () => pass(-1), { kind: 'quiet', id: 'back' }),
        ],
      });
    },
    boom(c) {
      play('boom');
      const settle = (i) => {
        const lives = c.s.lives.map((x, k) => (k === i ? x - 1 : x));
        const left = range(c.n).filter((k) => lives[k] > 0);
        if (left.length === 1) {
          return c.finish({
            title: `${c.players[left[0]]} survives`, lead: `It took ${plural(c.s.bombs, 'bomb')}.`, winners: [c.players[left[0]]],
            rows: c.players.map((name, k) => ({ name, score: lives[k] })), unit: 'life', units: 'lives',
          });
        }
        c.go('ready', { lives, at: lives[i] > 0 ? i : neighbour(lives, i) });
      };
      const left = c.s.lives[c.s.at] - 1;
      const body = h('div.stack', h('h1.mega.boom', 'Boom'), h('p.big-lead', `${c.players[c.s.at]} was holding it.`), h('p.lead', left ? `${plural(left, 'life', 'lives')} left.` : 'That was their last life.'));
      const other = button('Someone else was holding it', () => {
        body.replaceChildren(h('h1.title', 'Who had it?'), nameGrid({ names: c.players, off: range(c.n).filter((i) => c.s.lives[i] < 1), onPick: settle }));
        other.remove();
      }, { kind: 'quiet', id: 'other' });
      return c.frame({ body, foot: [button(`It was ${c.players[c.s.at]}`, () => settle(c.s.at), { kind: 'pop', id: 'fair' }), other] });
    },
  },
};
