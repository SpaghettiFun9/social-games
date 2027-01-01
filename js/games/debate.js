import { h } from '../lib/dom.js';
import { button, countdown, nameGrid, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { range, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { TOPICS } from '../data/debate.js';

// Pairs everyone up so that nobody argues twice before everyone has argued once.
export function pairUp(n, rounds) {
  const out = [];
  let bag = [];
  while (out.length < rounds) {
    if (bag.length < 2) {
      const left = bag;
      bag = [...left, ...shuffle(range(n).filter((i) => !left.includes(i)))];
    }
    out.push(bag.splice(0, 2));
  }
  return out;
}
const topic = () => ({ sides: shuffle(drawOne('debate', TOPICS)) });
const start = (c) => ({ screen: 'match', pairs: pairUp(c.n, c.opts.rounds), at: 0, scores: c.players.map(() => 0), step: 0, ...topic() });

export default {
  options: (n) => [
    { id: 'rounds', kind: 'step', label: 'Debates', value: Math.max(3, Math.min(8, Math.ceil(n / 2))), min: 1, max: 20 },
    { id: 'seconds', kind: 'step', label: 'Time to argue', value: 45, min: 15, max: 120, step: 15, format: (s) => `${s} s` },
    { id: 'reply', kind: 'step', label: 'Time to hit back', value: 20, min: 0, max: 60, step: 10, format: (s) => (s ? `${s} s` : 'Off') },
  ],
  start,
  safe: { speak: 'match' },
  screens: {
    match(c) {
      const [a, b] = c.s.pairs[c.s.at];
      const side = (i, text) => h('div.side', h('span.kicker', c.players[i]), text);
      return c.frame({
        cls: 'topped tall-body',
        body: [h('p.kicker.center', `Debate ${c.s.at + 1} of ${c.s.pairs.length}`), h('div.versus', side(a, c.s.sides[0]), h('span.or', 'against'), side(b, c.s.sides[1]))],
        foot: [h('div.pair', button('Swap sides', () => c.go('match', { sides: [...c.s.sides].reverse() }), { kind: 'alt', id: 'swap' }), button('New topic', () => c.go('match', topic()), { kind: 'alt', sound: 'flip', id: 'other' })), button(`${c.players[a]} starts`, () => c.go('speak', { step: 0 }), { kind: 'pop tall', id: 'start' })],
      });
    },
    speak(c) {
      const [a, b] = c.s.pairs[c.s.at];
      const steps = [[a, 0, c.opts.seconds], [b, 1, c.opts.seconds], ...(c.opts.reply ? [[a, 0, c.opts.reply], [b, 1, c.opts.reply]] : [])];
      const [who, side, seconds] = steps[c.s.step];
      const next = () => (c.s.step + 1 < steps.length ? c.go('speak', { step: c.s.step + 1 }) : c.go('vote'));
      const clock = countdown({ seconds, big: true, auto: false, ticks: 5, onEnd: () => { play('timeup'); next(); } });
      const foot = h('div.stack', button(`Start ${c.players[who]}’s time`, () => { clock.start(); foot.replaceChildren(button('Finished early', next, { kind: 'alt', id: 'early' })); }, { kind: 'pop tall', id: 'go' }));
      return c.frame({
        body: [h('p.kicker', c.s.step > 1 ? 'Hit back' : 'Make your case'), h('h1.mega.small', c.players[who]), h('p.big-lead', c.s.sides[side]), clock.el],
        foot,
      });
    },
    vote(c) {
      const pair = c.s.pairs[c.s.at];
      const last = c.s.at + 1 >= c.s.pairs.length;
      const done = (i) => {
        const scores = c.s.scores.map((x, k) => (k === i ? x + 1 : x));
        if (i != null) play('good');
        if (last) return c.finishSides(c.players.map((name, k) => ({ name, score: scores[k] })));
        c.go('between', { scores, won: i });
      };
      return c.frame({
        body: [h('h1.title', 'Who argued it better?'), h('p.lead', 'Everyone else votes with a show of hands. Ignore what you actually believe.'), nameGrid({ names: pair.map((i) => c.players[i]), onPick: (k) => done(pair[k]) })],
        foot: button('Dead heat', () => done(null), { kind: 'alt', id: 'tie' }),
      });
    },
    between: (c) => c.frame({
      cls: 'topped',
      body: [h('h1.title', c.s.won == null ? 'Dead heat' : `${c.players[c.s.won]} wins it`), scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i] })))],
      foot: button('Next debate', () => c.go('match', { at: c.s.at + 1, step: 0, ...topic() }), { kind: 'pop', id: 'next' }),
    }),
  },
};
