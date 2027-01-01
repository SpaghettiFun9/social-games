import { h, listNames, plural } from '../lib/dom.js';
import { button, nameGrid } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int, range, shuffle } from '../lib/random.js';
import { deal, forgot, passAct, pointVote, suspense } from '../lib/pass.js';

// Crew sizes by number of players, and how many of them are moles.
export const MOLES = { 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 4, 11: 4, 12: 5 };
export const CREW = {
  5: [2, 3, 2, 3, 3], 6: [2, 3, 4, 3, 4], 7: [2, 3, 3, 4, 4], 8: [3, 4, 4, 5, 5], 9: [3, 4, 4, 5, 5], 10: [3, 4, 4, 5, 5], 11: [3, 4, 5, 5, 6], 12: [3, 4, 5, 5, 6],
};
export const sabotagesNeeded = (n, job) => (n >= 7 && job === 3 ? 2 : 1);

const JOBS = ['Steal the blueprints', 'Bribe the guard', 'Cut the cameras', 'Crack the vault', 'Drive the getaway van'];
const isMole = (s, i) => s.moles.includes(i);
const names = (c, list) => listNames(list.map((i) => c.players[i]));

function card(c, i) {
  const mole = isMole(c.s, i);
  const mates = c.s.moles.filter((x) => x !== i);
  if (mole) return [h('p.lead', 'You’re a'), h('h2.mega', 'Mole'), h('p.lead', `With you: ${names(c, mates)}.`), h('p.note', 'Get on the team, ruin the job, and look shocked.')];
  if (i === c.s.informant) return [h('p.lead', 'You’re the'), h('h2.mega', { style: 'font-size:44px' }, 'Informant'), h('p.lead', `The moles: ${names(c, c.s.moles)}.`), h('p.note', 'Help the crew, but don’t be obvious. If the moles work out who you are, they steal the win.')];
  return [h('p.lead', 'You’re'), h('h2.mega', 'Loyal'), h('p.lead', `There are ${c.s.moles.length} moles on this crew. Find them.`)];
}

const track = (c) => h('div.jobs', { 'aria-label': 'Jobs so far' }, range(5).map((j) => {
  const r = c.s.results[j];
  return h('div.job', { class: r == null ? (j === c.s.job ? 'now' : '') : r.ok ? 'hit' : 'miss' }, h('b', String(CREW[c.n][j])), h('small', r == null ? `Job ${j + 1}` : r.ok ? 'Done' : 'Ruined'));
}));

const nextLeader = (c, patch) => c.go('plan', { leader: (c.s.leader + 1) % c.n, team: [], at: 0, cards: [], ...patch });

function theEnd(c, crew, why) {
  const list = range(c.n).filter((i) => isMole(c.s, i) !== crew);
  c.finish({
    title: crew ? 'The crew wins' : 'The moles win', lead: why, winners: list.map((i) => c.players[i]),
    extra: [...range(c.n)].sort((a, b) => isMole(c.s, b) - isMole(c.s, a)).map((i) => ({ title: c.players[i], text: isMole(c.s, i) ? 'Mole' : i === c.s.informant ? 'Informant' : 'Loyal' })),
  });
}

export default {
  options: () => [
    { id: 'informant', kind: 'switch', label: 'Add an informant', hint: 'One loyal player knows who the moles are. If the crew wins, the moles can still steal it by naming them.', value: false },
  ],
  start(c) {
    const mix = shuffle(range(c.n));
    const moles = mix.slice(0, MOLES[c.n]).sort((a, b) => a - b);
    return { screen: 'deal', at: 0, moles, informant: c.opts.informant ? mix[MOLES[c.n]] : null, leader: int(0, c.n - 1), job: 0, refused: 0, results: [], team: [], cards: [] };
  },
  screens: {
    deal: (c) => deal(c, { front: (i) => card(c, i), then: () => c.go('plan', { at: 0 }) }),
    plan(c) {
      const need = CREW[c.n][c.s.job];
      const two = sabotagesNeeded(c.n, c.s.job) === 2;
      const team = [...c.s.team];
      const grid = h('div');
      const ok = button('', () => c.go('hands', { team }), { kind: 'pop', id: 'propose' });
      const draw = () => {
        grid.replaceChildren(nameGrid({
          names: c.players, picked: team, tag: (i) => (i === c.s.leader ? 'Leader' : null),
          onPick: (i) => { const at = team.indexOf(i); if (at >= 0) team.splice(at, 1); else { if (team.length >= need) team.shift(); team.push(i); } c.set({ team }); draw(); },
        }));
        ok.disabled = team.length !== need;
        ok.querySelector('.btn-label').textContent = team.length === need ? 'Put it to a vote' : `Pick ${plural(need - team.length, 'more person', 'more people')}`;
      };
      draw();
      return c.frame({
        cls: 'topped',
        body: [
          track(c), h('div', h('p.kicker', `Job ${c.s.job + 1}: ${JOBS[c.s.job]}`), h('h1.title', `${c.players[c.s.leader]} leads`)),
          h('p.note', `Pick ${plural(need, 'person', 'people')} for this job. You can pick yourself.${two ? ' It takes two sabotages to ruin this one.' : ''}${c.s.refused ? ` ${plural(c.s.refused, 'team')} turned down in a row. At five, the moles win.` : ''}`),
          grid,
        ],
        foot: [ok, c.s.job === 0 && forgot(c, (i) => card(c, i))],
      });
    },
    hands: (c) => c.frame({
      body: [
        h('p.kicker', `Job ${c.s.job + 1}. ${c.players[c.s.leader]} wants`), h('h1.title', names(c, c.s.team)),
        h('p.lead', `Argue about it first. Then, on three, everyone shows thumbs up or thumbs down. It needs at least ${Math.floor(c.n / 2) + 1} thumbs up.`),
      ],
      foot: h('div.pair',
        button('Turned down', () => {
          const refused = c.s.refused + 1;
          if (refused >= 5) return theEnd(c, false, 'Five teams turned down in a row. The crew fell apart.');
          nextLeader(c, { refused });
        }, { kind: 'alt tall', id: 'refuse' }),
        button('Approved', () => c.go('job', { at: 0, cards: [] }), { kind: 'pop tall', id: 'approve' })),
    }),
    job: (c) => {
      const i = c.s.team[c.s.at];
      return passAct(c, {
        name: c.players[i],
        note: `Job ${c.s.job + 1}. Choose in secret.`,
        build() {
          const mole = isMole(c.s, i);
          const choose = (help) => {
            const cards = [...c.s.cards, help];
            if (c.s.at + 1 < c.s.team.length) return c.go('job', { at: c.s.at + 1, cards });
            const bad = cards.filter((x) => !x).length;
            c.go('result', { cards: [], bad, results: [...c.s.results, { ok: bad < sabotagesNeeded(c.n, c.s.job), bad, team: c.s.team }] });
          };
          return c.frame({
            body: [h('p.kicker', JOBS[c.s.job]), h('h1.title', 'Help or sabotage?'), h('p.lead', mole ? 'You can do either. Nobody will know which card was yours.' : 'You’re loyal, so you can only help.')],
            foot: [button('Help', () => choose(true), { kind: 'pop tall', id: 'help' }), button('Sabotage', () => choose(false), { kind: 'alt tall', disabled: !mole, id: 'sabotage' })],
          });
        },
      });
    },
    result(c) {
      const r = c.s.results[c.s.job];
      const good = c.s.results.filter((x) => x.ok).length;
      const bad = c.s.results.length - good;
      const go = button('Carry on', () => {
        if (good === 3) return c.s.informant == null ? theEnd(c, true, 'Three jobs pulled off. Split the loot.') : c.go('hunt');
        if (bad === 3) return theEnd(c, false, 'Three jobs ruined from the inside.');
        nextLeader(c, { job: c.s.job + 1, refused: 0 });
      }, { kind: 'pop', disabled: true, id: 'result-next' });
      return c.frame({
        body: suspense(() => {
          go.disabled = false;
          play(r.ok ? 'reveal' : 'boom');
          return [h('h1.mega', r.ok ? 'Job done' : 'Ruined'), h('p.big-lead', r.bad ? plural(r.bad, 'sabotage') : 'Nobody sabotaged it'), h('p.lead', `On the job: ${names(c, r.team)}.`), track(c)];
        }, { text: 'The cards are in…', ms: 2200 }),
        foot: go,
      });
    },
    hunt: (c) => pointVote(c, {
      title: 'The moles get one shot', lead: `${names(c, c.s.moles)}, show yourselves. Talk it over, then name the informant. Get it right and you steal the win.`,
      names: c.players, off: c.s.moles, none: null, ask: 'Who do the moles name?',
      onDone: ([i]) => theEnd(c, i !== c.s.informant, i === c.s.informant ? `The moles found the informant. It was ${c.players[i]}.` : `The moles named ${c.players[i]}, but the informant was ${c.players[c.s.informant]}.`),
    }),
  },
};
