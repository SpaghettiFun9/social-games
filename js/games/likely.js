import { h, bigText } from '../lib/dom.js';
import { button, nameGrid, threeTwoOne, markChange } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { drawCard } from '../lib/deck.js';
import { LIKELY, LIKELY_SPICY } from '../data/likely.js';

const next = (c) => drawCard('likely', LIKELY, LIKELY_SPICY, c.opts.cards);

function end(c, titles) {
  const count = c.players.map((_, i) => titles.filter((t) => t.i === i).length);
  const best = Math.max(...count);
  c.finish({
    title: 'Your titles', lead: best ? 'Wear them with pride.' : 'Nobody earned a title. Suspicious.',
    winners: best ? c.players.filter((_, i) => count[i] === best) : [],
    rows: c.players.map((name, i) => ({ name, score: count[i] })), unit: 'title', units: 'titles',
    extra: c.players.map((name, i) => ({ title: name, text: [...new Set(titles.filter((t) => t.i === i).map((t) => t.title))].join(', ') || 'Mysteriously title-free' })),
  });
}

export default {
  options: () => [{ id: 'cards_n', kind: 'step', label: 'Cards', value: 15, min: 5, max: 60, step: 5 }],
  start: (c) => ({ screen: 'card', card: next(c), at: 1, titles: [] }),
  screens: {
    card(c) {
      const words = bigText(c.s.card.t, 66);
      words.style.height = '200px';
      const lower = h('div.stack');
      const foot = h('div.stack');
      const move = (titles) => (c.s.at >= c.opts.cards_n ? end(c, titles) : c.go('card', { card: next(c), at: c.s.at + 1, titles }));
      const choose = () => {
        markChange();
        lower.replaceChildren(h('p.kicker.center', 'Who got the most fingers?'), nameGrid({ names: c.players, onPick: (i) => { play('good'); move([...c.s.titles, { i, title: c.s.card.title }]); } }));
        foot.replaceChildren(button('Too close to call', () => move(c.s.titles), { kind: 'alt', id: 'tie' }));
      };
      foot.append(button('3, 2, 1, point', () => {
        const num = h('div.beat-num');
        lower.replaceChildren(num);
        foot.replaceChildren();
        threeTwoOne(num, () => { num.textContent = 'Point!'; num.style.fontSize = 'min(25vw, 130px)'; setTimeout(() => num.isConnected && choose(), globalThis.__fastTaps ? 20 : 1400); });
      }, { kind: 'pop tall', id: 'countdown' }), h('div.pair', button('Skip card', () => move(c.s.titles), { kind: 'alt', sound: 'flip', id: 'skip' }), button('We’ve pointed', choose, { kind: 'alt', id: 'pointed' })));
      return c.frame({ cls: 'topped', body: [h('p.kicker', `Card ${c.s.at} of ${c.opts.cards_n}`), h('div.slip', h('span.from', 'Who’s most likely to'), words), lower], foot });
    },
  },
};
