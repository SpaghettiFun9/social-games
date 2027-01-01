import { h, bigText } from '../lib/dom.js';
import { button, nameGrid, scoreList, sheet } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { chance, int, range, sample } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { PARTY } from '../data/partymix.js';

const KIND = { game: 'Face-off', one: 'Your turn', vote: 'Everyone votes', rule: 'New rule' };
const MIX = [['one', 0.36], ['game', 0.28], ['vote', 0.2], ['rule', 0.16]];

function deal(c, rules) {
  const last = c.s?.card?.kind;
  let kind = 'one';
  let r = int(0, 999) / 1000;
  for (const [k, w] of MIX) { if ((r -= w) < 0) { kind = k; break; } }
  if (kind === 'rule' && (rules.length >= 2 || last === 'rule')) kind = 'one'; // two rules at once is plenty
  const hot = c.opts.cards === 'spicy' || (c.opts.cards === 'mix' && chance(0.4));
  const fits = (x) => x.kind === kind && x.adult === hot;
  const card = drawOne('party', PARTY, PARTY.some(fits) ? fits : (x) => x.adult === hot);
  const [a, b] = sample(fewest(c), 2);
  const text = card.t.replaceAll('{A}', c.players[a]).replaceAll('{B}', c.players[b]);
  const seen = [...(c.s?.seen || c.players.map(() => 0))];
  if (/\{A\}/.test(card.t)) seen[a]++;
  if (/\{B\}/.test(card.t)) seen[b]++;
  return { card: { kind: card.kind, text }, seen };
}
// The people who have been named least, so the phone doesn’t keep picking on the same few.
function fewest(c) {
  const seen = c.s?.seen || c.players.map(() => 0);
  const order = range(c.n).sort((a, b) => seen[a] - seen[b]);
  const cut = seen[order[Math.min(1, order.length - 1)]];
  const pool = order.filter((i) => seen[i] <= cut);
  return pool.length >= 2 ? pool : order.slice(0, 2);
}
const short = (t) => t.replace(/^New rule: /, '');
const rows = (c) => c.players.map((name, i) => ({ name, score: c.s.scores[i] }));

function next(c) {
  let rules = c.s.rules;
  if (c.s.card?.kind === 'rule') rules = [...rules, { text: short(c.s.card.text), until: c.s.at + int(4, 7) }];
  if (c.s.at >= c.opts.count) return c.finishSides(rows(c));
  const over = rules.find((r) => r.until <= c.s.at + 1);
  const at = c.s.at + 1;
  if (over) return c.go('lifted', { rules: rules.filter((r) => r !== over), over: over.text, at, card: null });
  c.go('card', { rules, at, ...deal(c, rules) });
}

function points(c) {
  sheet((close) => {
    const box = h('div.stack');
    let step = 1;
    const draw = () => box.replaceChildren(
      h('h2.sheet-title', step > 0 ? 'Who gets a point?' : 'Who loses a point?'),
      nameGrid({ names: c.players, tag: (i) => String(c.s.scores[i]), onPick: (i) => { const scores = [...c.s.scores]; scores[i] += step; c.set({ scores }); play(step > 0 ? 'good' : 'bad'); draw(); } }),
      h('div.pair', button(step > 0 ? 'Take points off' : 'Give points', () => { step = -step; draw(); }, { kind: 'alt', id: 'flip' }), button('Done', close, { id: 'points-done' })),
    );
    draw();
    return box;
  }, { label: 'Points' });
}

export default {
  options: () => [{ id: 'count', kind: 'step', label: 'Cards', value: 30, min: 10, max: 100, step: 5 }],
  start: (c) => ({ screen: 'card', at: 1, rules: [], scores: c.players.map(() => 0), over: '', ...deal(c, []) }),
  screens: {
    card(c) {
      const { card, rules } = c.s;
      const words = bigText(card.text, 48);
      words.style.height = rules.length ? '240px' : '320px';
      return c.frame({
        body: [
          h('div.tally', h('span', KIND[card.kind]), h('span', `${c.s.at} of ${c.opts.count}`)), h('div.slip', words),
          rules.length > 0 && h('div.lines', rules.map((r) => h('div.line', h('small', r.text)))),
        ],
        foot: [button('Points', () => points(c), { kind: 'alt', id: 'points' }), button('Next card', () => next(c), { kind: 'pop tall', sound: 'flip', id: 'next' })],
      });
    },
    lifted(c) {
      play('chime');
      return c.frame({
        body: [h('h1.mega.small', 'Rule’s over'), h('p.big-lead', c.s.over), h('p.lead', 'You can all relax.'), scoreList(rows(c))],
        foot: button('Next card', () => c.go('card', deal(c, c.s.rules)), { kind: 'pop tall', sound: 'flip', id: 'next' }),
      });
    },
  },
};
