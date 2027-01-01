import { h, bigText } from '../lib/dom.js';
import { button, markChange, peek, scoreList } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int } from '../lib/random.js';
import { drawWords } from '../lib/words.js';

const giver = (side, word) => (side.members.length ? side.members[word % side.members.length] : null);
const label = (c, k) => giver(c.s.sides[k], c.s.word) || `Someone from ${c.s.sides[k].name}`;
const single = (w) => !/[\s-]/.test(w) && w.length > 2;

function next(c) {
  const word = c.s.word + 1;
  if (word >= c.opts.words) return c.finishSides(c.s.sides);
  c.go('givers', { word, first: 1 - c.s.first, worth: 10, secret: null });
}

export default {
  packs: 'say',
  levels: true,
  options: () => [{ id: 'words', kind: 'step', label: 'Words to play', value: 6, min: 2, max: 20, step: 2 }],
  start: (c) => ({ screen: 'givers', sides: c.teams.map((t) => ({ name: t.name, members: t.members, score: 0 })), word: 0, first: int(0, 1), worth: 10, secret: null }),
  screens: {
    givers(c) {
      if (!c.s.secret) c.set({ secret: drawWords(1, { packs: c.opts.packs, level: c.opts.level, tag: 'say', fit: single })[0].w });
      const go = button('We’ve both seen it', () => c.go('duel', { up: c.s.first, worth: 10 }), { kind: 'pop', disabled: true, id: 'seen' });
      const p = peek({ front: bigText(c.s.secret, 64), label: 'Clue-givers, hold to peek', onPeeked: () => { go.disabled = false; } });
      return c.frame({
        cls: 'topped',
        body: [
          h('div.center', h('p.kicker', `Word ${c.s.word + 1} of ${c.opts.words}. Clue-givers`), h('h1.title', `${label(c, 0)} and ${label(c, 1)}`)), p.el,
        ],
        foot: [button('Different word', () => c.go('givers', { secret: null }), { kind: 'quiet', id: 'other-word' }), go],
      });
    },
    duel(c) {
      const num = h('div.beat-num');
      const who = h('h1.title');
      const lead = h('p.lead');
      const paint = () => {
        const side = c.s.sides[c.s.up];
        num.textContent = c.s.worth;
        who.textContent = side.name;
        lead.textContent = `${giver(side, c.s.word) || 'Your clue-giver'} says one word. ${side.name} get one guess.`;
        markChange();
      };
      paint();
      const p = peek({ front: bigText(c.s.secret, 64), label: 'Clue-givers, peek again', tuck: true, cover: num });
      return c.frame({
        cls: 'topped',
        body: [h('div.center', h('p.kicker', 'Playing for'), num), h('div.center', who, lead), p.el],
        foot: h('div.pair',
          button('Missed', () => { const worth = c.s.worth - 1; play('skip'); if (worth < 1) return c.go('end', { got: null }); c.set({ worth, up: 1 - c.s.up }); paint(); }, { kind: 'alt tall', sound: '', id: 'missed' }),
          button('Got it', () => { play('good'); c.s.sides[c.s.up].score += c.s.worth; c.go('end', { got: c.s.up }); }, { kind: 'pop tall', sound: '', id: 'got' })),
      });
    },
    end: (c) => c.frame({
      body: [
        h('h1.title', c.s.got == null ? 'Nobody got it' : `${c.s.worth} ${c.s.worth === 1 ? 'point' : 'points'} to ${c.s.sides[c.s.got].name}`),
        h('div.slip', h('span.from', 'The word was'), bigText(c.s.secret, 76)), scoreList(c.s.sides.map((x) => ({ name: x.name, score: x.score }))),
      ],
      foot: button(c.s.word + 1 >= c.opts.words ? 'Final scores' : 'Next word', () => next(c), { kind: 'pop', id: 'next' }),
    }),
  },
};
