import { h } from '../lib/dom.js';
import { button, countdown, nameGrid, scoreList, threeTwoOne } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { pick } from '../lib/random.js';
import { draw, drawOne } from '../lib/deck.js';
import { LETTER } from '../data/categories.js';

// Common first letters come up more often. The awkward ones are opt-in.
const USUAL = [...'AAABBBCCCDDEEFFGGHHIIJKLLLMMMNNOOPPPRRRSSSSTTTTUVWW'];
const AWKWARD = [...'KQVXYZZ'];
function letterFor(c) {
  const bag = c.opts.awkward ? [...USUAL, ...AWKWARD] : USUAL;
  let l;
  do { l = pick(bag); } while (l === c.s?.letter);
  return l;
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const over = (c, scores) => c.finishSides(c.players.map((name, i) => ({ name, score: scores[i] })));

export default {
  options: () => [
    { id: 'style', kind: 'pick', label: 'How to play', choices: [['shout', 'Shout it out'], ['write', 'Write it down']], value: 'shout', redraw: true },
    { id: 'goal', kind: 'step', label: 'First to', value: 7, min: 3, max: 25, format: (v) => `${v} pts`, when: (o) => o.style === 'shout' },
    { id: 'rounds', kind: 'step', label: 'Rounds', value: 3, min: 1, max: 10, when: (o) => o.style === 'write' },
    { id: 'cats', kind: 'step', label: 'Categories each round', value: 6, min: 3, max: 10, when: (o) => o.style === 'write' },
    { id: 'seconds', kind: 'step', label: 'Writing time', value: 120, min: 45, max: 240, step: 15, format: (s) => `${s} s`, when: (o) => o.style === 'write' },
    { id: 'awkward', kind: 'switch', label: 'Awkward letters', hint: 'Lets in Q, X, Y and Z.', value: false },
  ],
  start: (c) => ({ screen: c.opts.style === 'write' ? 'paper' : 'begin', scores: c.players.map(() => 0), round: 1, letter: null, cats: [], history: [] }),
  safe: { write: 'paper' },
  screens: {
    begin: (c) => c.frame({
      body: [h('h1.mega', 'Get ready'), h('p.lead', 'Put the phone in the middle. Shout something that fits the card and starts with the letter. First good answer takes the card.'), h('p.note', `First to ${c.opts.goal} points wins.`)],
      foot: button('Show the first card', () => c.go('shout', { cats: [drawOne('letter', LETTER)], letter: letterFor(c) }), { kind: 'pop tall', sound: 'flip', id: 'show' }),
    }),
    shout(c) {
      const card = (patch) => c.go('shout', { cats: [drawOne('letter', LETTER)], letter: letterFor(c), ...patch });
      play('count');
      return c.frame({
        cls: 'topped',
        body: [
          h('div.slip', h('p.big-lead', cap(c.s.cats[0])), h('span.from', 'starting with'), h('div.letter', c.s.letter)),
          h('p.kicker.center', 'Who got it first?'),
          nameGrid({
            names: c.players, tag: (i) => c.s.scores[i] || null,
            onPick: (i) => {
              const scores = c.s.scores.map((x, k) => (k === i ? x + 1 : x));
              play('good');
              if (scores[i] >= c.opts.goal) return over(c, scores);
              card({ scores, history: [...c.s.history, i].slice(-20) });
            },
          }),
        ],
        foot: [
          h('div.pair', button('New letter', () => c.go('shout', { letter: letterFor(c) }), { kind: 'alt', id: 'new-letter' }), button('New card', () => card(), { kind: 'alt', sound: 'flip', id: 'skip' })),
          c.s.history.length > 0 && button(`Take back ${c.players[c.s.history.at(-1)]}’s last point`, () => { const i = c.s.history.at(-1); c.go('shout', { scores: c.s.scores.map((x, k) => (k === i ? x - 1 : x)), history: c.s.history.slice(0, -1) }); }, { kind: 'quiet', id: 'undo' }),
        ],
      });
    },
    paper: (c) => c.frame({
      body: [
        h('p.kicker', `Round ${c.s.round} of ${c.opts.rounds}`), h('h1.mega', 'Pens out'),
        h('p.lead', `Everyone needs something to write on. You’ll get one letter and ${c.opts.cats} categories. Write one answer for each.`),
        c.s.round > 1 && scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i] }))),
      ],
      foot: button('Show the letter', () => c.go('write', { letter: letterFor(c), cats: draw('letter', LETTER, c.opts.cats) }), { kind: 'pop tall', id: 'show' }),
    }),
    write(c) {
      const num = h('div.beat-num');
      const box = h('div.stack', num);
      const foot = h('div.stack');
      threeTwoOne(num, () => {
        const clock = countdown({ seconds: c.opts.seconds, ticks: 10, onEnd: () => { play('timeup'); c.go('mark', { extra: c.players.map(() => 0) }); } });
        box.replaceChildren(h('div.write-head', h('div.letter', c.s.letter), clock.el), h('ol.steps', c.s.cats.map((x) => h('li', cap(x)))));
        foot.replaceChildren(button('Everyone’s finished', () => c.go('mark', { extra: c.players.map(() => 0) }), { kind: 'alt', id: 'early' }));
      });
      return c.frame({ body: box, foot });
    },
    mark(c) {
      const extra = [...c.s.extra];
      const grid = h('div');
      const undo = [];
      const draw2 = () => grid.replaceChildren(nameGrid({ names: c.players, tag: (i) => `+${extra[i]}`, onPick: (i) => { extra[i]++; undo.push(i); c.set({ extra }); draw2(); } }));
      draw2();
      return c.frame({
        cls: 'topped',
        body: [
          h('h1.title', `Pens down. It was ${c.s.letter}`),
          h('p.lead', 'Read out your answers one category at a time. Tap your name for every answer nobody else wrote.'),
          h('ol.steps', c.s.cats.map((x) => h('li', cap(x)))), grid,
          button('Undo last tap', () => { const i = undo.pop(); if (i == null) return; extra[i]--; c.set({ extra }); draw2(); }, { kind: 'slim alt', id: 'undo' }),
        ],
        foot: button(c.s.round >= c.opts.rounds ? 'Final scores' : 'Next round', () => {
          const scores = c.s.scores.map((x, i) => x + extra[i]);
          if (c.s.round >= c.opts.rounds) return over(c, scores);
          c.go('paper', { scores, round: c.s.round + 1 });
        }, { kind: 'pop', id: 'next' }),
      });
    },
  },
};
