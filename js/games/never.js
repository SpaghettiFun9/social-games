import { h, bigText, listNames, plural } from '../lib/dom.js';
import { button, nameGrid } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { range } from '../lib/random.js';
import { drawCard } from '../lib/deck.js';
import { NEVER, NEVER_SPICY } from '../data/never.js';

const next = (c) => drawCard('never', NEVER, NEVER_SPICY, c.opts.cards);

export default {
  options: () => [
    { id: 'lives', kind: 'step', label: 'Lives each', hint: 'Set it to 0 to just read the cards and keep no score.', value: 5, min: 0, max: 15 },
  ],
  start: (c) => ({ screen: 'card', text: next(c), count: 1, lives: c.players.map(() => c.opts.lives), hit: [] }),
  screens: {
    card(c) {
      const { lives, text, count } = c.s;
      const keep = c.opts.lives > 0;
      const hit = [...c.s.hit];
      const grid = h('div');
      const ok = button('', () => {
        if (!keep) return c.go('card', { text: next(c), count: count + 1 });
        const now = lives.map((x, i) => (hit.includes(i) ? x - 1 : x));
        const left = range(c.n).filter((i) => now[i] > 0);
        if (left.length > 1) return c.go('card', { text: next(c), count: count + 1, lives: now, hit: [] });
        // If the last few all go at once, they share it.
        const win = left.length ? left : range(c.n).filter((i) => lives[i] > 0);
        c.finish({
          title: `${listNames(win.map((i) => c.players[i]))} ${win.length > 1 ? 'win' : 'wins'}`, lead: 'A very quiet life, or a very good liar.',
          winners: win.map((i) => c.players[i]), rows: c.players.map((name, i) => ({ name, score: Math.max(0, now[i]) })), unit: 'life', units: 'lives',
        });
      }, { kind: 'pop', sound: 'flip', id: 'next' });
      const draw = () => {
        ok.querySelector('.btn-label').textContent = hit.length ? `${plural(hit.length, 'person has', 'people have')}, next card` : 'Next card';
        if (keep) grid.replaceChildren(nameGrid({
          names: c.players, picked: hit, off: range(c.n).filter((i) => lives[i] < 1),
          tag: (i) => (lives[i] < 1 ? 'Out' : plural(lives[i] - (hit.includes(i) ? 1 : 0), 'life', 'lives')),
          onPick: (i) => { const at = hit.indexOf(i); if (at >= 0) hit.splice(at, 1); else { hit.push(i); play('skip'); } c.set({ hit: [...hit] }); draw(); },
        }));
      };
      draw();
      const words = bigText(text, 64);
      words.style.height = keep ? '190px' : '300px';
      return c.frame({
        cls: keep ? 'topped' : '',
        body: [h('div.slip', h('span.from', 'Never have I ever'), words), keep && h('p.note.center', 'Done it? Tap your name.'), grid],
        foot: [!keep && h('p.note.center', 'If you’ve done it, put a finger down.'), ok],
      });
    },
  },
};
