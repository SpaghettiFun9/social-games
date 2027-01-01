// Everything about sending one phone round a circle of people.
import { h, onLeave } from './dom.js';
import { button, peek, nameGrid, threeTwoOne, markChange, sheet } from './ui.js';
import { play } from './audio.js';
import { shuffle } from './random.js';

// One player privately reads a card. `front` is what the card shows.
export function passPeek(c, { name, front, done = 'Done, pass it on', onDone, note, kicker = 'Pass the phone to', extra }) {
  const next = button(done, onDone, { kind: 'pop', disabled: true, id: 'passed' });
  const p = peek({ front, label: `${name}, hold to peek`, onPeeked: () => { next.disabled = false; } });
  return c.frame({
    cls: 'topped',
    body: [h('div.center', h('p.kicker', kicker), h('h1.title', name)), p.el, extra],
    foot: [note && h('p.note.center', note), next],
  });
}

// Goes round the whole circle once so everyone can read their own card. Uses s.at to keep its place.
export function deal(c, { front, then, kicker, note, extra }) {
  const i = c.s.at || 0;
  const last = i + 1 >= c.n;
  return passPeek(c, {
    name: c.players[i], front: front(i), kicker, extra,
    note: note || `${i + 1} of ${c.n}. Only ${c.players[i]} should look.`,
    done: last ? 'Everyone has seen theirs' : `Pass it to ${c.players[i + 1]}`,
    onDone: () => (last ? then() : c.go(c.s.screen, { at: i + 1 })),
  });
}

// Somebody always forgets. Lets one person look at their card again.
export function forgot(c, front, off = []) {
  return button('Someone forgot their card', () => sheet((close) => {
    const box = h('div.stack');
    box.append(h('h2.sheet-title', 'Who forgot?'), nameGrid({
      names: c.players, off,
      onPick: (i) => {
        const p = peek({ front: front(i), label: 'Hold to peek' });
        box.replaceChildren(h('h2.sheet-title', c.players[i]), h('p.note', 'Everyone else, look away.'), p.el, button('Done', close, { id: 'forgot-done' }));
      },
    }));
    return box;
  }, { label: 'See a card again' }), { kind: 'quiet', id: 'forgot' });
}

// One player privately does something. The cover stays up until they say who they are.
export function passAct(c, { name, build, kicker = 'Pass the phone to', note }) {
  const holder = h('div.stack');
  const open = () => {
    const view = build();
    holder.closest('.screen').replaceWith(view);
    window.scrollTo(0, 0);
    markChange();
    view.dispatchEvent(new CustomEvent('shown'));
  };
  const view = c.frame({
    body: [h('div.center', h('p.kicker', kicker), h('h1.mega', name)), note && h('p.lead.center', note), holder],
    foot: button(`I’m ${name}`, open, { kind: 'pop tall', id: 'open' }),
  });
  return view;
}

// 3, 2, 1, point. Then the group says who got the most fingers.
export function pointVote(c, { title = 'Time to vote', lead = 'On three, everyone points at their suspect.', names, off = [], max = 1, none = 'Tie, nobody is out', ask = 'Who got the most fingers?', onDone }) {
  const body = h('div.stack');
  const foot = h('div.stack');
  const counting = () => {
    const num = h('div.beat-num');
    body.replaceChildren(num);
    foot.replaceChildren();
    threeTwoOne(num, () => { num.textContent = 'Point!'; num.style.fontSize = 'min(25vw, 130px)'; setTimeout(pickOne, 1300); });
  };
  const pickOne = () => {
    markChange();
    const picked = [];
    const draw = () => {
      body.replaceChildren(h('h1.title', max > 1 ? `${ask} Pick up to ${max}.` : ask), nameGrid({
        names, off, picked,
        onPick: (i) => {
          const at = picked.indexOf(i);
          if (at >= 0) picked.splice(at, 1);
          else { if (picked.length >= max) picked.shift(); picked.push(i); }
          draw();
        },
      }));
      foot.replaceChildren(
        button(picked.length ? `Reveal ${picked.map((i) => names[i]).join(' and ')}` : 'Pick a name', () => onDone([...picked]), { kind: 'pop', disabled: !picked.length, id: 'accuse' }),
        none ? button(none, () => onDone([]), { kind: 'alt', id: 'tie' }) : '',
      );
    };
    draw();
  };
  body.append(h('h1.mega', title), h('p.lead', lead));
  foot.append(button('Count us down', counting, { kind: 'pop', id: 'countdown' }), button('We’ve already voted', pickOne, { kind: 'alt', id: 'voted' }));
  return c.frame({ body, foot });
}

// Secret ballot: one vote per person, passed round. State lives in s.ballot.
export function ballot(c, { names, voters, off = [], onDone, lead = 'Who do you think it is?' }) {
  const b = c.s.ballot || { at: 0, votes: [] };
  const me = voters[b.at];
  return passAct(c, {
    name: names[me],
    note: `Vote ${b.at + 1} of ${voters.length}. Keep it secret.`,
    build: () => {
      let choice = null;
      const grid = h('div');
      const ok = button('Cast my vote', () => {
        const votes = [...b.votes, choice];
        if (b.at + 1 < voters.length) c.go(c.s.screen, { ballot: { at: b.at + 1, votes } });
        else { c.s.ballot = null; onDone(tallyVotes(votes), votes); }
      }, { kind: 'pop', disabled: true, id: 'cast' });
      const draw = () => grid.replaceChildren(nameGrid({ names, off: [...off, me], picked: choice == null ? [] : [choice], onPick: (i) => { choice = i; ok.disabled = false; draw(); } }));
      draw();
      return c.frame({ cls: 'topped', body: [h('h1.title', lead), grid], foot: ok });
    },
  });
}

// [{ i, n }] sorted by votes, biggest first.
export function tallyVotes(votes) {
  const count = new Map();
  for (const v of votes) count.set(v, (count.get(v) || 0) + 1);
  return [...count].map(([i, n]) => ({ i, n })).sort((a, b) => b.n - a.n);
}
export const leaders = (tally) => tally.filter((x) => x.n === tally[0]?.n).map((x) => x.i);

// A slow reveal: a beat of suspense, then the answer.
export function suspense(build, { ms = 1500, text = 'And the answer is' } = {}) {
  const box = h('div.stack.center', h('p.big-lead', text));
  const id = setTimeout(() => { box.replaceChildren(...[build()].flat().filter(Boolean)); }, ms);
  play('count');
  onLeave(() => clearTimeout(id));
  return box;
}

// Seating order starting from a random person, so the phone still travels round the circle.
export function circleFrom(n, start) {
  return Array.from({ length: n }, (_, k) => (start + k) % n);
}
export const randomOrder = (n) => shuffle(Array.from({ length: n }, (_, i) => i));
