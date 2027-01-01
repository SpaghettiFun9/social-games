import { h, bigText } from '../lib/dom.js';
import { button } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int, sample, shuffle } from '../lib/random.js';
import { drawOne } from '../lib/deck.js';
import { deal, forgot, suspense } from '../lib/pass.js';
import { afterVote, pickHidden, talkClock } from '../lib/secret.js';
import { LOCATIONS } from '../data/locations.js';

function newRound(c) {
  const old = c.s?.scores ? c.s : null;
  const spot = drawOne('locations', LOCATIONS);
  const starter = int(0, c.n - 1);
  const hidden = pickHidden(c.n, c.opts.spies, starter);
  const list = shuffle([spot.name, ...sample(LOCATIONS.filter((x) => x !== spot), c.opts.list - 1).map((x) => x.name)]).sort((a, b) => a.localeCompare(b));
  let roles = [];
  while (roles.length < c.n) roles = roles.concat(shuffle(spot.roles)); // big groups share roles
  return { screen: 'deal', at: 0, round: (old?.round || 0) + 1, spot: spot.name, roles: roles.slice(0, c.n), list, hidden, most: c.opts.spies, starter, twist: '', accused: [], tally: null, ballot: null, scores: old?.scores || c.players.map(() => 0) };
}

function card(c, i) {
  if (c.s.hidden.includes(i)) return [h('p.lead', 'You’re the'), h('h2.mega', 'Spy'), h('p.lead', 'Work out where everyone is without giving yourself away.'), c.opts.spies > 1 && h('p.note', `There are ${c.opts.spies} spies, but you don’t know who.`)];
  return [h('p.lead', 'You’re at'), bigText(c.s.spot, 58), c.opts.roles && h('p.lead', `Your role: ${c.s.roles[i]}`)];
}

const places = (c, onPick) => h('div.chips', c.s.list.map((name) => h('button.chip', { type: 'button', disabled: !onPick, style: onPick ? null : 'opacity:1', onclick: () => { play('tap'); onPick(name); } }, name)));

const after = afterVote({
  role: 'spy',
  label: 'You were at',
  secret: (c) => c.s.spot,
  again: newRound,
  guess: (c, finish) => c.frame({
    cls: 'topped',
    body: [h('h1.title', 'One last guess'), h('p.lead', 'Spy, tap where you think everyone is.'), places(c, (name) => c.go('answer', { said: name, early: false }))],
  }),
});

export default {
  options: (n) => [
    { id: 'spies', kind: 'step', label: 'Spies', value: n < 9 ? 1 : 2, min: 1, max: Math.max(1, Math.floor((n - 1) / 3)) },
    { id: 'minutes', kind: 'step', label: 'Time limit', value: Math.max(5, Math.min(9, Math.round(n * 0.8))), min: 3, max: 15, format: (m) => `${m} min` },
    { id: 'roles', kind: 'switch', label: 'Roles', hint: 'Everyone gets a part to play as well as the place.', value: true },
    { id: 'list', kind: 'step', label: 'Possible places', hint: 'Shown to everyone. Fewer is easier for the spy.', value: 24, min: 12, max: 48, step: 6 },
    { id: 'vote', kind: 'pick', label: 'Voting', choices: [['point', 'Point on three'], ['ballot', 'Secret ballot']], value: 'point' },
  ],
  start: newRound,
  screens: {
    deal: (c) => deal(c, { front: (i) => card(c, i), then: () => c.go('ask', { at: 0 }) }),
    ask: (c) => c.frame({
      cls: 'topped',
      body: [
        talkClock(c.opts.minutes),
        h('div', h('p.kicker', `Round ${c.s.round}. First question from`), h('h1.title', c.players[c.s.starter])),
        h('p.note', 'Ask someone a question about where you are. They answer, then ask someone else. You can’t ask whoever just asked you.'),
        h('p.group-title', 'It’s one of these'), places(c),
      ],
      foot: [
        h('div.pair', button('The spy has a guess', () => c.go('claim'), { kind: 'alt', id: 'claim' }), button('Accuse someone', () => c.go('vote'), { kind: 'pop', id: 'vote' })),
        forgot(c, (i) => card(c, i)),
      ],
    }),
    claim: (c) => c.frame({
      cls: 'topped',
      body: [h('h1.title', 'Where are we?'), h('p.lead', 'Spy, this is your one guess. Get it right and you win the round.'), places(c, (name) => c.go('answer', { said: name, early: true }))],
      foot: button('Back, nobody’s guessing', () => c.go('ask'), { kind: 'alt', id: 'unclaim' }),
    }),
    answer(c) {
      const right = c.s.said === c.s.spot;
      // Naming the place early wins the round outright. Getting it wrong is as good as being caught.
      const go = button('Carry on', () => {
        if (!c.s.early) return after.settle(c, right);
        c.s.accused = right ? [] : [...c.s.hidden];
        after.settle(c, false);
      }, { kind: 'pop', disabled: true, id: 'answer-next' });
      return c.frame({
        body: suspense(() => { go.disabled = false; play(right ? 'reveal' : 'doom'); return [h('p.big-lead', `${c.s.said} is`), h('h1.mega', right ? 'Right' : 'Wrong')]; }, { text: `${c.s.said} is…` }),
        foot: go,
      });
    },
    ...after.screens,
  },
};
