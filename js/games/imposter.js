import { h, bigText } from '../lib/dom.js';
import { button } from '../lib/ui.js';
import { chance, int, range } from '../lib/random.js';
import { drawWords } from '../lib/words.js';
import { deal, forgot } from '../lib/pass.js';
import { afterVote, pickHidden, talkClock } from '../lib/secret.js';

export const mostImposters = (n) => Math.max(1, Math.floor((n - 1) / 2));

function newRound(c) {
  const o = c.opts;
  const old = c.s?.scores ? c.s : null;
  const starter = int(0, c.n - 1);
  const twist = o.twist && old && chance(0.2) ? (chance(0.5) ? 'none' : 'all') : '';
  const count = o.surprise ? int(1, o.imposters) : o.imposters;
  const hidden = twist === 'all' ? range(c.n) : twist === 'none' ? [] : pickHidden(c.n, count, starter);
  const [it] = drawWords(1, { packs: o.packs, level: o.level, tag: 'secret' });
  return { screen: 'deal', at: 0, round: (old?.round || 0) + 1, word: it.w, pack: it.pack, hidden, most: o.imposters, starter, twist, accused: [], tally: null, ballot: null, scores: old?.scores || c.players.map(() => 0) };
}

function card(c, i) {
  if (!c.s.hidden.includes(i)) return [h('p.lead', 'The secret word is'), bigText(c.s.word, 62), h('p.note', c.s.pack)];
  const others = c.opts.imposters > 1 && !c.opts.surprise && !c.opts.twist ? `There are ${c.opts.imposters} of you, but you don’t know who.` : '';
  return [h('p.lead', 'You’re the'), h('h2.mega', 'Imposter'), h('p.lead', c.opts.hint ? `Hint: ${c.s.pack}` : 'Listen hard and blend in.'), others && h('p.note', others)];
}

const after = afterVote({
  role: 'imposter',
  label: 'The secret word was',
  secret: (c) => c.s.word,
  again: newRound,
  guess(c, finish) {
    const names = c.s.accused.filter((i) => c.s.hidden.includes(i)).map((i) => c.players[i]);
    const body = h('div.stack', h('h1.title', 'One last guess'), h('p.lead', `${names.join(' and ')}, what was the secret word? Say it out loud.`));
    const foot = h('div.stack', button('They’ve guessed, show the word', () => {
      body.replaceChildren(h('p.kicker.center', 'The secret word was'), h('div.slip', bigText(c.s.word, 84)));
      foot.replaceChildren(h('div.pair', button('They were wrong', () => finish(false), { kind: 'alt tall', id: 'wrong' }), button('They were right', () => finish(true), { kind: 'pop tall', id: 'right' })));
    }, { kind: 'pop', sound: 'flip', id: 'show-word' }));
    return c.frame({ body, foot });
  },
});

export default {
  packs: 'secret',
  levels: true,
  options: (n) => [
    { id: 'imposters', kind: 'step', label: 'Imposters', value: n < 7 ? 1 : n < 12 ? 2 : n < 18 ? 3 : 4, min: 1, max: mostImposters(n || 3), redraw: true },
    { id: 'surprise', kind: 'switch', label: 'Keep the number secret', hint: 'Anywhere from 1 up to that many, and nobody is told.', value: false, when: (o) => o.imposters > 1 },
    { id: 'hint', kind: 'switch', label: 'Hint for imposters', hint: 'They see which pack the word came from.', value: true },
    { id: 'twist', kind: 'switch', label: 'Twist rounds', hint: 'Now and then there’s no imposter at all, or everyone is one.', value: false },
    { id: 'talk', kind: 'step', label: 'Talking time', value: 3, min: 0, max: 10, format: (m) => (m ? `${m} min` : 'Off') },
    { id: 'vote', kind: 'pick', label: 'Voting', choices: [['point', 'Point on three'], ['ballot', 'Secret ballot']], value: 'point' },
  ],
  start: newRound,
  screens: {
    deal: (c) => deal(c, { front: (i) => card(c, i), then: () => c.go('talk', { at: 0 }) }),
    talk: (c) => c.frame({
      body: [
        h('p.kicker', `Round ${c.s.round}. First up`), h('h1.mega', c.players[c.s.starter]),
        h('p.lead', 'Say one word linked to the secret word, then go round the circle. Go round twice, then argue about it.'),
        talkClock(c.opts.talk),
      ],
      foot: [button('Time to vote', () => c.go('vote'), { kind: 'pop tall', id: 'vote' }), forgot(c, (i) => card(c, i))],
    }),
    ...after.screens,
  },
};
