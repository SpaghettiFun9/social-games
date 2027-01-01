import { h } from '../lib/dom.js';
import { button } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { chance, pick, sample, shuffle } from '../lib/random.js';
import { drawCard } from '../lib/deck.js';
import { WYR, WYR_SPICY, MIX } from '../data/wyr.js';

function deal(c) {
  // Mixed pairs are clean, so they stay out of the 18+ only deck.
  const mixed = c.opts.mix && c.opts.cards !== 'spicy' && chance(0.45);
  return { pair: shuffle(mixed ? sample(pick(MIX), 2) : drawCard('wyr', WYR, WYR_SPICY, c.opts.cards)), side: null, count: (c.s?.count || 0) + 1 };
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export default {
  endless: true,
  options: () => [{ id: 'mix', kind: 'switch', label: 'Mix and match', hint: 'The phone also pairs up options at random, so it never runs dry.', value: true }],
  start: (c) => ({ screen: 'card', ...deal(c) }),
  screens: {
    card(c) {
      const { pair, side } = c.s;
      const half = (i) => h('button', {
        type: 'button', 'aria-pressed': side == null ? null : String(side === i), id: `side-${i}`,
        onclick: () => { play('reveal'); c.go('card', { side: i }); },
      }, cap(pair[i]), side != null && h('small', side === i ? 'Most of you' : 'Defend yourselves'));
      return c.frame({
        cls: 'topped tall-body',
        body: [h('p.kicker.center', 'Would you rather'), h('div.versus', half(0), h('span.or', 'or'), half(1))],
        foot: [h('p.note.center', side == null ? 'Point on three, then tap the side most people picked.' : 'The minority has 20 seconds to change somebody’s mind.'), button('Next one', () => c.go('card', deal(c)), { kind: 'pop', sound: 'flip', id: 'next' })],
      });
    },
  },
};
