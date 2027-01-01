import { h, bigText } from '../lib/dom.js';
import { button, scoreList, toast } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { range, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { passAct } from '../lib/pass.js';
import { BLUFF } from '../data/bluff.js';

// Makes typed definitions look like the real ones: no capital at the front, no full stop at the end.
export function tidy(text) {
  const t = text.trim().replace(/\s+/g, ' ').replace(/[.!]+$/, '');
  return /^[A-Z][a-z]/.test(t) || /^A /.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
}
// 2 for picking the real one, 1 for each person who fell for yours. Nobody scores for picking their own.
export function gains(n, options, votes) {
  const out = Array(n).fill(0);
  votes.forEach((v, voter) => {
    const o = options[v];
    if (!o) return;
    if (o.by == null) out[voter] += 2;
    else if (o.by !== voter) out[o.by]++;
  });
  return out;
}
const newWord = () => { const x = drawOne('bluff', BLUFF); return { word: x.w, real: x.d, fakes: [], at: 0, votes: [], options: [] }; };

export default {
  options: (n) => [{ id: 'rounds', kind: 'step', label: 'Words', value: n > 6 ? 3 : 4, min: 1, max: 10 }],
  start: (c) => ({ screen: 'word', round: 1, scores: c.players.map(() => 0), ...newWord() }),
  screens: {
    word: (c) => c.frame({
      body: [
        h('p.kicker', `Word ${c.s.round} of ${c.opts.rounds}`), h('div.slip', bigText(c.s.word, 80)),
        h('p.lead', 'It’s a real word. Think up a meaning that sounds true, then pass the phone round to type it in.'),
        h('p.note', 'If someone really knows this one, take a different word.'),
      ],
      foot: [button('Different word', () => c.go('word', newWord()), { kind: 'quiet', sound: 'flip', id: 'other' }), button('Start writing', () => c.go('write', { at: 0, fakes: [] }), { kind: 'pop tall', id: 'start' })],
    }),
    write: (c) => passAct(c, {
      name: c.players[c.s.at],
      note: `Your turn to make up a meaning for “${c.s.word}”.`,
      build() {
        const box = h('textarea.field', { maxlength: 110, rows: 3, placeholder: 'the sound a duck makes when it’s disappointed', 'aria-label': 'Your fake meaning', autocapitalize: 'off', id: 'fake' });
        return c.frame({
          cls: 'topped',
          body: [h('h1.title', c.s.word), h('p.lead', 'Make up what it means. Write it like a dictionary would.'), box],
          foot: button('Done, hide it', () => {
            const text = tidy(box.value);
            if (text.length < 3) { box.focus(); return toast('Type something first.'); }
            const taken = [c.s.real, ...c.s.fakes].some((x) => x.toLowerCase() === text.toLowerCase());
            if (taken) return toast('Too close to another answer. Change it a little.');
            const fakes = [...c.s.fakes, text];
            if (fakes.length < c.n) return c.go('write', { fakes, at: c.s.at + 1 });
            c.go('read', { fakes, options: shuffle([{ text: c.s.real, by: null }, ...fakes.map((x, i) => ({ text: x, by: i }))]) });
          }, { kind: 'pop', id: 'done' }),
        });
      },
    }),
    read: (c) => c.frame({
      cls: 'topped',
      body: [h('h1.title', c.s.word), h('p.lead', 'Read these out. Then everyone picks a number in their head.'), h('ol.steps.choices', c.s.options.map((o) => h('li', o.text)))],
      foot: button('Everyone’s picked', () => c.go('vote', { at: 0, votes: [] }), { kind: 'pop', id: 'picked' }),
    }),
    vote(c) {
      const i = c.s.votes.length;
      return c.frame({
        cls: 'topped',
        body: [
          h('div', h('p.kicker', `“${c.s.word}”`), h('h1.title', `What did ${c.players[i]} pick?`)),
          h('div.lines', c.s.options.map((o, k) => h('button.line', {
            type: 'button', id: `opt-${k}`,
            onclick: () => {
              play('tap');
              const votes = [...c.s.votes, k];
              if (votes.length < c.n) return c.go('vote', { votes });
              const gain = gains(c.n, c.s.options, votes);
              c.go('reveal', { votes, gain, scores: c.s.scores.map((x, j) => x + gain[j]) });
            },
          }, h('span', h('b', `${k + 1}. ${o.text}`))))),
        ],
        foot: i > 0 && button(`Change ${c.players[i - 1]}’s pick`, () => c.go('vote', { votes: c.s.votes.slice(0, -1) }), { kind: 'quiet', id: 'back' }),
      });
    },
    reveal(c) {
      play('reveal');
      const last = c.s.round >= c.opts.rounds;
      const who = (k) => range(c.n).filter((i) => c.s.votes[i] === k).map((i) => c.players[i]);
      return c.frame({
        cls: 'topped',
        body: [
          h('h1.title', c.s.word),
          h('div.lines', [...c.s.options.keys()].sort((a, b) => (c.s.options[a].by == null ? -1 : c.s.options[b].by == null ? 1 : who(b).length - who(a).length)).map((k) => {
            const o = c.s.options[k];
            return h('div.line', { class: o.by == null ? 'hit' : '' }, h('span', h('b', o.text), h('small', `${o.by == null ? 'The real meaning' : `Written by ${c.players[o.by]}`}. ${who(k).length ? `Picked by ${who(k).join(', ')}` : 'Nobody picked it'}.`)));
          })),
          scoreList(c.players.map((name, i) => ({ name, score: c.s.scores[i], note: c.s.gain[i] ? `+${c.s.gain[i]} this round` : undefined }))),
        ],
        foot: button(last ? 'Final scores' : 'Next word', () => (last ? c.finishSides(c.players.map((name, i) => ({ name, score: c.s.scores[i] }))) : c.go('word', { round: c.s.round + 1, ...newWord() })), { kind: 'pop', id: 'next' }),
      });
    },
  },
};
