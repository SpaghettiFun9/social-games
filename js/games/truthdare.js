import { h, bigText } from '../lib/dom.js';
import { button, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { pick, range, shuffle } from '../lib/random.js';
import { drawCard } from '../lib/deck.js';
import { TRUTHS, DARES, TRUTHS_SPICY, DARES_SPICY } from '../data/truthdare.js';

function cardFor(c, kind) {
  const text = kind === 'truth' ? drawCard('truth', TRUTHS, TRUTHS_SPICY, c.opts.cards) : drawCard('dare', DARES, DARES_SPICY, c.opts.cards);
  return text.replaceAll('{X}', c.players[pick(range(c.n).filter((i) => i !== c.s.order[c.s.turn]))]);
}
// Everyone is picked once before anyone is picked twice, but never twice in a row.
function order(n, rounds) {
  let out = [];
  while (out.length < n * rounds) {
    let lap = shuffle(range(n));
    if (n > 1 && lap[0] === out.at(-1)) lap = [...lap.slice(1), lap[0]];
    out = out.concat(lap);
  }
  return out;
}
const rows = (c, scores) => c.players.map((name, i) => ({ name, score: scores[i] }));

export default {
  options: (n) => [{ id: 'rounds', kind: 'step', label: 'Turns each', value: n > 8 ? 2 : 3, min: 1, max: 10 }],
  start: (c) => ({ screen: 'pick', order: order(c.n, c.opts.rounds), turn: 0, scores: c.players.map(() => 0), kind: null, text: '', swapped: false }),
  screens: {
    pick(c) {
      play('reveal');
      const choose = (kind) => c.go('card', { kind, text: cardFor(c, kind), swapped: false });
      return c.frame({
        body: [h('p.kicker', `Turn ${c.s.turn + 1} of ${c.s.order.length}. The phone picks`), h('h1.mega', c.players[c.s.order[c.s.turn]]),
          h('div.pair', button('Truth', () => choose('truth'), { kind: 'tall', sound: 'flip', id: 'truth' }), button('Dare', () => choose('dare'), { kind: 'pop tall', sound: 'flip', id: 'dare' })),
          button('You choose', () => choose(pick(['truth', 'dare'])), { kind: 'alt', sound: 'flip', id: 'either' })],
        foot: c.s.turn > 0 && button('Finish here', () => c.finishSides(rows(c, c.s.scores)), { kind: 'quiet', id: 'finish' }),
      });
    },
    card(c) {
      const who = c.s.order[c.s.turn];
      const done = (pts) => {
        const scores = c.s.scores.map((x, i) => (i === who ? x + pts : x));
        play(pts ? 'good' : 'skip');
        if (c.s.turn + 1 >= c.s.order.length) return c.finishSides(rows(c, scores));
        c.go('pick', { scores, turn: c.s.turn + 1 });
      };
      const words = bigText(c.s.text, 50);
      words.style.height = '300px';
      return c.frame({
        body: [h('p.kicker', `${c.s.kind === 'truth' ? 'Truth' : 'Dare'} for ${c.players[who]}`), h('div.slip', words), c.s.turn > 0 && scoreList(rows(c, c.s.scores).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 3))],
        foot: [
          h('div.pair', button('Chickened out', () => done(0), { kind: 'alt tall', sound: '', id: 'chicken' }), button('Did it', () => done(1), { kind: 'pop tall', sound: '', id: 'did' })),
          !c.s.swapped && button('Swap it once', () => c.go('card', { text: cardFor(c, c.s.kind), swapped: true }), { kind: 'quiet', sound: 'flip', id: 'swap' }),
        ],
      });
    },
  },
};
