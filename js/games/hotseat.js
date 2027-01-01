import { h } from '../lib/dom.js';
import { button, nameGrid, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int } from '../lib/random.js';
import { drawCard } from '../lib/deck.js';
import { passAct } from '../lib/pass.js';
import { SEAT, SEAT_SPICY } from '../data/hotseat.js';

const next = (c) => drawCard('seat', SEAT, SEAT_SPICY, c.opts.cards);
const seat = (c) => (c.s.first + Math.floor(c.s.turn / c.opts.each)) % c.n;
const list = (item) => h('ol.steps.choices', item.a.map((x) => h('li', x)));

export default {
  options: (n) => [
    { id: 'each', kind: 'step', label: 'Questions per seat', value: n > 8 ? 1 : n > 5 ? 2 : 3, min: 1, max: 8 },
  ],
  start: (c) => ({ screen: 'pick', first: int(0, c.n - 1), turn: 0, total: c.n * c.opts.each, scores: c.players.map(() => 0), item: next(c), choice: null, right: [] }),
  screens: {
    pick: (c) => passAct(c, {
      name: c.players[seat(c)], kicker: 'In the hot seat',
      note: `Question ${c.s.turn + 1} of ${c.s.total}. Answer honestly, and don’t let anyone see.`,
      build: () => c.frame({
        cls: 'topped',
        body: [h('h1.title', { style: 'font-size:clamp(34px,10.5vw,46px)' }, `${c.s.item.q}…`), h('div.stack', c.s.item.a.map((x, k) => button(x, () => c.go('guess', { choice: k }), { kind: 'left', sound: 'flip', id: `opt-${k}` })))],
        foot: button('Different question', () => c.go('pick', { item: next(c) }), { kind: 'quiet', id: 'other' }),
      }),
    }),
    guess: (c) => c.frame({
      cls: 'topped',
      body: [
        h('p.kicker', `What did ${c.players[seat(c)]} say?`), h('h1.title', { style: 'font-size:clamp(34px,10.5vw,46px)' }, `“${c.s.item.q}…”`), list(c.s.item),
        h('p.lead', `Everyone except ${c.players[seat(c)]}: on three, hold up fingers for the number you think they picked.`),
      ],
      foot: button('Fingers up, show the answer', () => c.go('reveal', { right: [] }), { kind: 'pop tall', id: 'reveal' }),
    }),
    reveal(c) {
      const { item, choice } = c.s;
      const who = seat(c);
      const right = [...c.s.right];
      const grid = h('div');
      const last = c.s.turn + 1 >= c.s.total;
      const draw = () => grid.replaceChildren(nameGrid({
        names: c.players, off: [who], picked: right,
        onPick: (i) => { const at = right.indexOf(i); if (at >= 0) right.splice(at, 1); else right.push(i); c.set({ right: [...right] }); draw(); },
      }));
      draw();
      play('reveal');
      return c.frame({
        cls: 'topped',
        body: [h('p.kicker', `${c.players[who]} said`), h('div.slip', h('p.from', `Number ${choice + 1}`), h('p.big-lead', item.a[choice])), h('p.lead', 'Tap everyone who got it right.'), grid],
        foot: button(last ? 'Final scores' : 'Next question', () => {
          const scores = c.s.scores.map((x, i) => x + (right.includes(i) ? 1 : 0));
          if (last) return c.finishSides(c.players.map((name, i) => ({ name, score: scores[i] })));
          const moved = (c.s.turn + 1) % c.opts.each === 0;
          c.go(moved ? 'scores' : 'pick', { scores, turn: c.s.turn + 1, item: next(c), choice: null, right: [] });
        }, { kind: 'pop', id: 'next' }),
      });
    },
    scores: (c) => c.frame({
      cls: 'topped',
      body: [h('h1.title', 'So far'), scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i] })))],
      foot: button(`${c.players[seat(c)]} is up next`, () => c.go('pick'), { kind: 'pop', id: 'go' }),
    }),
  },
};
