// What happens after the vote in Imposter and Where Are We?, where hidden players are hunting for a secret.
import { h, bigText, listNames } from './dom.js';
import { button, scoreList, countdown } from './ui.js';
import { suspense, pointVote, ballot } from './pass.js';
import { play } from './audio.js';
import { random, range } from './random.js';

// Picks who is hidden. Going first as the odd one out is brutal, so the starter is picked less often.
export function pickHidden(n, count, starter) {
  const pool = range(n);
  const out = [];
  while (out.length < count && pool.length) {
    const weight = (i) => (i === starter ? 0.35 : 1);
    let r = random() * pool.reduce((sum, i) => sum + weight(i), 0);
    let k = 0;
    while (k < pool.length - 1 && (r -= weight(pool[k])) > 0) k++;
    out.push(...pool.splice(k, 1));
  }
  return out.sort((a, b) => a - b);
}

// The most-voted people, up to `max` of them. A tie for the last place counts for nobody.
export function topOf(tally, max) {
  const out = [];
  for (let i = 0; i < tally.length;) {
    const level = tally.filter((x) => x.n === tally[i].n);
    if (out.length + level.length > max) break;
    out.push(...level.map((x) => x.i));
    i += level.length;
  }
  return out;
}

// Points for one round. Escaping is worth 3, catching everyone 2, catching some or being out-guessed 1.
export function roundGain({ n, hidden, accused, right, twist }) {
  if (twist === 'all') return Array(n).fill(0);
  if (twist === 'none') return Array(n).fill(accused.length ? 0 : 1);
  const caught = accused.filter((i) => hidden.includes(i));
  return range(n).map((i) => {
    if (hidden.includes(i)) return caught.includes(i) ? (right ? 1 : 0) : 3;
    if (!caught.length) return 0;
    return caught.length === hidden.length && !right ? 2 : 1;
  });
}

// A talking timer that only nags. Nothing happens by itself when it ends.
export function talkClock(minutes, label = 'Time’s up. Vote!') {
  if (!minutes) return null;
  const clock = countdown({ seconds: minutes * 60, big: false, onEnd: () => { play('timeup'); clock.el.querySelector('.clock-num').textContent = label; } });
  return clock.el;
}

// role: 'imposter', label: 'The secret word was', secret(c), guess(c, finish), again(c) starts the next round.
export function afterVote({ role, label, secret, guess, again, vote }) {
  const title = role[0].toUpperCase() + role.slice(1);
  const settle = (c, right) => {
    const gain = roundGain({ n: c.n, hidden: c.s.hidden, accused: c.s.accused, right, twist: c.s.twist });
    c.go('points', { gain, right, scores: c.s.scores.map((x, i) => x + gain[i]) });
  };
  return {
    settle,
    screens: {
      vote(c) {
        const max = c.s.most;
        const accuse = (accused, tally) => c.go('verdict', { accused, tally: tally || null, right: false });
        if (c.opts.vote === 'ballot') {
          return ballot(c, { names: c.players, voters: range(c.n), lead: `Who’s ${max > 1 ? 'an' : 'the'} ${role}?`.replace('an spy', 'a spy'), onDone: (tally) => accuse(topOf(tally, max), tally) });
        }
        return pointVote(c, {
          title: vote || `Who’s the ${role}?`, lead: 'On three, everyone points at their suspect.', names: c.players, max,
          none: c.opts.twist ? 'Nobody. There is no imposter' : 'It’s a tie, nobody is accused', onDone: (accused) => accuse(accused),
        });
      },
      verdict(c) {
        const { accused, hidden, twist, tally } = c.s;
        const caught = accused.filter((i) => hidden.includes(i));
        const name = listNames(accused.map((i) => c.players[i]));
        const go = button('Carry on', () => (caught.length && !twist ? c.go('guess') : settle(c, false)), { kind: 'pop', disabled: true, id: 'verdict-next' });
        const box = suspense(() => {
          go.disabled = false;
          const good = caught.length > 0 || (!accused.length && twist === 'none');
          play(good ? 'reveal' : 'doom');
          if (!accused.length) return [h('p.big-lead', 'Nobody was accused.'), h('h1.mega.small', twist === 'none' ? 'Good call' : hidden.length > 1 ? `The ${role}s got away` : `The ${role} got away`)];
          if (accused.length === 1) return [h('p.big-lead', `${name} is`), h('h1.mega', caught.length ? title : 'Innocent')];
          return accused.map((i) => h('div.line', { class: hidden.includes(i) ? 'hit' : 'miss' }, h('b', c.players[i]), h('span', hidden.includes(i) ? title : 'Innocent')));
        }, { text: accused.length === 1 ? `${name} is…` : accused.length ? `${name} are…` : 'So, was that right?' });
        return c.frame({ body: [box, tally && h('p.note.center', `Votes: ${tally.map((t) => `${c.players[t.i]} ${t.n}`).join(', ')}`)], foot: go });
      },
      guess: (c) => guess(c, (right) => settle(c, right)),
      points(c) {
        const { hidden, accused, twist, right, gain, scores, round } = c.s;
        const caught = accused.filter((i) => hidden.includes(i));
        const many = hidden.length > 1;
        const head = twist === 'all' ? 'You were all imposters' : twist === 'none' ? 'There was no imposter'
          : !caught.length ? (many ? `The ${role}s win` : `The ${role} wins`) : right ? `Caught, but not fooled` : caught.length === hidden.length ? 'Case closed' : 'One got away';
        const last = h('p.lead', twist === 'all' ? 'Every single one of you was bluffing.' : twist === 'none' ? (accused.length ? 'Everyone had the word. Poor them.' : 'And you spotted it. A point for everyone.')
          : `${many ? `The ${role}s were` : `The ${role} was`} ${listNames(hidden.map((i) => c.players[i]))}.`);
        return c.frame({
          cls: 'topped',
          body: [
            h('p.kicker', `Round ${round}`), h('h1.title', head), last,
            h('div.slip', h('span.from', label), small(secret(c))),
            scoreList(c.players.map((n, i) => ({ name: n, score: scores[i], note: gain[i] ? `+${gain[i]} this round` : undefined }))),
          ],
          foot: [
            button('Next round', () => c.go('deal', again(c)), { kind: 'pop', id: 'next-round' }),
            button('Finish', () => c.finishSides(c.players.map((n, i) => ({ name: n, score: scores[i] }))), { kind: 'alt', id: 'finish' }),
          ],
        });
      },
    },
  };
}
const small = (text) => { const el = bigText(text, 58); el.style.height = '72px'; return el; };
