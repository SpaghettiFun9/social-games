import { h, listNames, plural, onLeave } from '../lib/dom.js';
import { button, iconButton, nameGrid, toggle, markChange } from '../lib/ui.js';
import { play, say, hush, mute, canSpeak } from '../lib/audio.js';
import { settings } from '../lib/store.js';
import { int, pick, range, shuffle } from '../lib/random.js';
import { deal, forgot, passAct, pointVote, suspense } from '../lib/pass.js';
import { talkClock } from '../lib/secret.js';

export const ROLES = {
  wolf: { name: 'Werewolf', many: 'Werewolves', text: 'Every night your pack eats someone. By day, act innocent.' },
  villager: { name: 'Villager', many: 'Villagers', text: 'No powers. Watch, listen and work out who the werewolves are.' },
  seer: { name: 'Seer', text: 'Every night you check one person and learn whether they’re a werewolf.' },
  doctor: { name: 'Doctor', text: 'Every night you protect one person, yourself included. Never the same one twice in a row.' },
  hunter: { name: 'Hunter', text: 'If you die, you take someone with you.' },
  witch: { name: 'Witch', text: 'You have two potions. One saves whoever was attacked, one kills. Each works once.' },
  jester: { name: 'Jester', text: 'You win if the village votes you out. Be just suspicious enough.' },
  twin: { name: 'Twin', many: 'Twins', text: 'You and the other twin know each other, so there’s one person you can trust.' },
};
const SPECIALS = ['seer', 'doctor', 'hunter', 'witch', 'jester', 'twins']; // when there isn’t room for all, the last ones are dropped

// ---- Rules, kept apart from the screens so they can be tested --------------------------------
export function castRoles(n, opts) {
  const cast = Array(Math.min(opts.wolves, Math.floor((n - 1) / 2))).fill('wolf');
  for (const id of SPECIALS) {
    if (!opts[id]) continue;
    const add = id === 'twins' ? ['twin', 'twin'] : [id];
    if (cast.length + add.length <= n) cast.push(...add);
  }
  while (cast.length < n) cast.push('villager');
  return cast;
}

export function resolveNight({ victim = null, guard = null, heal = false, poison = null }) {
  const deaths = [];
  if (victim != null && victim !== guard && !heal) deaths.push(victim);
  if (poison != null && !deaths.includes(poison)) deaths.push(poison);
  return deaths;
}

export function whoWon(roles, dead) {
  const left = roles.filter((_, i) => !dead.includes(i));
  const wolves = left.filter((r) => r === 'wolf').length;
  if (!left.length) return 'nobody';
  if (!wolves) return 'village';
  return wolves >= left.length - wolves ? 'wolves' : null;
}

// ---- Shared bits ---------------------------------------------------------------------------
const alive = (s) => range(s.roles.length).filter((i) => !s.dead.includes(i));
const holders = (s, role) => range(s.roles.length).filter((i) => s.roles[i] === role);
const living = (s, role) => holders(s, role).filter((i) => !s.dead.includes(i));
const a = (role) => (role === 'villager' ? 'a villager' : role === 'wolf' ? 'a werewolf' : role === 'twin' ? 'a twin' : `the ${ROLES[role].name}`);
const quietNight = (c) => c.opts.quiet && c.s.night === 1;
const spoken = (c) => c.opts.style === 'voice' && settings.voice && canSpeak();

function castList(roles) {
  const order = ['wolf', 'seer', 'doctor', 'hunter', 'witch', 'jester', 'twin', 'villager'];
  return order.map((r) => [r, roles.filter((x) => x === r).length]).filter(([, k]) => k);
}

function roleCard(c, i) {
  const role = c.s.roles[i];
  const mates = (role === 'wolf' || role === 'twin') ? holders(c.s, role).filter((x) => x !== i).map((x) => c.players[x]) : [];
  return [
    h('p.lead', 'You’re'), h('h2.mega', { style: ROLES[role].name.length > 7 ? 'font-size:46px' : null }, ROLES[role].name), h('p.lead', ROLES[role].text),
    mates.length > 0 && h('p.note', role === 'wolf' ? `Your pack: ${listNames(mates)}.` : `The other twin: ${listNames(mates)}.`),
  ];
}

function startNight(c, patch = {}) {
  c.go('dusk', { ...patch, night: c.s.night + 1, at: 0, acts: {}, hunches: [] });
}
function endNight(c) {
  const { acts } = c.s;
  const deaths = quietNight(c) ? [] : resolveNight(acts);
  const story = [...c.s.story];
  const name = (i) => c.players[i];
  if (!quietNight(c)) {
    const bits = [];
    if (acts.victim != null) bits.push(`the werewolves went for ${name(acts.victim)}${acts.victim === acts.guard ? ', but the Doctor was there' : acts.heal ? ', but the Witch saved them' : ''}`);
    if (acts.poison != null) bits.push(`the Witch poisoned ${name(acts.poison)}`);
    if (bits.length) story.push({ title: `Night ${c.s.night}`, text: `${bits.join(', and ')}.`.replace(/^t/, 'T') });
  }
  c.go('dawn', {
    dead: [...c.s.dead, ...deaths], deaths, story, guard: acts.guard ?? null, at: 0,
    potions: { heal: c.s.potions.heal && !acts.heal, poison: c.s.potions.poison && acts.poison == null },
  });
}
// After any death: the Hunter shoots, then someone may have won, then the game moves on.
function afterDeaths(c, deaths, then) {
  const hunter = deaths.find((i) => c.s.roles[i] === 'hunter');
  if (hunter != null && !c.s.shot && alive(c.s).length) return c.go('hunter', { hunter, then, shot: true });
  const won = whoWon(c.s.roles, c.s.dead);
  if (won) return theEnd(c, won);
  if (then === 'day') c.go('day');
  else startNight(c);
}
function theEnd(c, won) {
  const { roles, jester } = c.s;
  const side = range(c.n).filter((i) => (won === 'wolves' ? roles[i] === 'wolf' : won === 'village' ? roles[i] !== 'wolf' && roles[i] !== 'jester' : false));
  if (jester != null) side.push(jester);
  c.finish({
    title: won === 'wolves' ? 'The werewolves win' : won === 'village' ? 'The village wins' : 'Nobody is left',
    lead: jester != null ? `${c.players[jester]} wins too, for getting voted out as the Jester.` : won === 'wolves' ? 'There aren’t enough villagers left to stop them.' : won === 'village' ? 'Every last werewolf is gone.' : 'Nobody wins this one.',
    winners: side.map((i) => c.players[i]),
    extra: [
      ...[...range(c.n)].sort((x, y) => (roles[y] === 'wolf') - (roles[x] === 'wolf')).map((i) => ({ title: c.players[i], text: `${ROLES[roles[i]].name}${c.s.dead.includes(i) ? '' : ', still alive'}` })),
      ...c.s.story,
    ],
  });
}

// A grid where you pick one name and then confirm it.
function chooser({ names, off, go, onPick, none, sel = null }) {
  const box = h('div.stack');
  const ok = button(go, () => onPick(sel), { kind: 'pop', disabled: sel == null && !none, id: 'choose' });
  const label = ok.querySelector('.btn-label');
  const draw = () => {
    label.textContent = sel == null && none ? none : go;
    box.replaceChildren(nameGrid({ names, off, picked: sel == null ? [] : [sel], onPick: (i) => { sel = none && sel === i ? null : i; ok.disabled = sel == null && !none; draw(); } }));
  };
  draw();
  return [box, ok];
}

// ---- The spoken night: eyes closed, phone in the middle --------------------------------------
const STOP = Symbol('left the night');
function spokenNight(c) {
  const stage = h('div.stack');
  const el = h('div.hush', h('div.hush-exit', iconButton('close', 'End game', () => c.quit())), stage);
  let gone = false;
  onLeave(() => { gone = true; mute(false); hush(); });
  const s = c.s;
  const put = (...kids) => { stage.replaceChildren(...kids.flat(3).filter(Boolean)); markChange(); };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, globalThis.__fastTaps ? 5 : ms)).then(() => { if (gone) throw STOP; });
  const speak = async (text) => { put(h('p.big-lead', text)); await say(text); if (gone) throw STOP; };
  const choose = (title, opts, note) => new Promise((ok) => put(h('h1.title', title), note && h('p.lead', note), chooser({ names: c.players, ...opts, onPick: ok })));
  const tapOn = (text, ...kids) => new Promise((ok) => put(...kids, button(text, ok, { kind: 'pop', id: 'night-ok' })));

  // Wakes one role up. If the last one holding it is dead and nobody has been told, the phone pretends.
  async function wake(role, open, act, shut) {
    if (!s.roles.includes(role)) return;
    const here = living(s, role).length > 0;
    if (!here && c.opts.reveal) return;
    await speak(open);
    if (here) await act();
    else await wait(int(5000, 10000));
    await wait(500);
    await speak(shut);
    await wait(1400);
  }
  const dead = s.dead;
  const wolves = living(s, 'wolf');
  const pack = wolves.length > 1 ? 'Werewolves' : 'Werewolf';
  const quiet = quietNight(c);

  (async () => {
    mute(true);
    await speak('Night falls. Everyone, close your eyes.');
    await wait(2500);
    if (quiet) {
      if (wolves.length > 1) await wake('wolf', 'Werewolves, open your eyes and find each other.', () => wait(7000), 'Werewolves, close your eyes.');
    } else {
      await wake('wolf', `${pack}, open your eyes. Pick someone to eat.`, async () => { s.acts.victim = await choose('Who’s dinner?', { off: [...dead, ...wolves], go: 'Eat them' }, wolves.length > 1 && 'Agree without a sound.'); }, `${pack}, close your eyes.`);
    }
    await wake('seer', 'Seer, open your eyes. Pick someone to check.', async () => {
      const i = await choose('Who do you check?', { off: [...dead, ...living(s, 'seer')], go: 'Check them' });
      await tapOn('Got it', h('p.big-lead', `${c.players[i]} is`), h('h1.mega.small', s.roles[i] === 'wolf' ? 'A werewolf' : 'Not a werewolf'));
    }, 'Seer, close your eyes.');
    if (!quiet) {
      await wake('doctor', 'Doctor, open your eyes. Pick someone to protect.', async () => { s.acts.guard = await choose('Who do you protect?', { off: [...dead, ...(s.guard == null ? [] : [s.guard])], go: 'Protect them' }); }, 'Doctor, close your eyes.');
      await wake('witch', 'Witch, open your eyes. Use a potion if you want to.', async () => {
        if (!s.potions.heal && !s.potions.poison) return tapOn('OK', h('p.big-lead', 'Your potions are gone.'));
        if (s.potions.heal && s.acts.victim != null) {
          s.acts.heal = await new Promise((ok) => put(h('p.big-lead', `${c.players[s.acts.victim]} was attacked tonight.`), button('Save them', () => ok(true), { kind: 'pop', id: 'heal' }), button('Let it happen', () => ok(false), { kind: 'alt', id: 'no-heal' })));
        }
        if (s.potions.poison) s.acts.poison = await choose('Poison anyone?', { off: [...dead, ...living(s, 'witch')], go: 'Poison them', none: 'Not tonight' });
      }, 'Witch, close your eyes.');
    }
    await speak('Morning has come. Everyone, open your eyes.');
    mute(false);
    endNight(c);
  })().catch((err) => { if (err !== STOP) throw err; });
  return el;
}

// ---- The passed night: everybody gets the phone and taps a name, whatever their role -----------
function passedNight(c) {
  const s = c.s;
  const order = alive(s);
  const me = order[s.at];
  const role = s.roles[me];
  const quiet = quietNight(c);
  const mates = role === 'wolf' ? living(s, 'wolf').filter((i) => i !== me) : [];
  const last = s.at + 1 >= order.length;
  return passAct(c, {
    name: c.players[me],
    note: `Night ${s.night}. ${s.at + 1} of ${order.length}. Everyone taps something, so nobody can tell who’s who.`,
    build() {
      const decoy = !['wolf', 'seer', 'doctor', 'witch'].includes(role) || (quiet && role !== 'seer');
      let heal = false;
      const ask = {
        wolf: { title: 'Who’s dinner?', note: mates.length ? `Your pack: ${listNames(mates.map((i) => c.players[i]))}.${s.acts.victim != null ? ` They picked ${c.players[s.acts.victim]}.` : ''} The last werewolf to choose decides.` : 'You hunt alone.', off: living(s, 'wolf'), sel: s.acts.victim ?? null },
        seer: { title: 'Who do you check?', off: [me] },
        doctor: { title: 'Who do you protect?', note: 'You can pick yourself, but nobody twice in a row.', off: s.guard == null ? [] : [s.guard] },
        witch: { title: s.potions.poison ? 'Poison anyone?' : 'Who seems shifty?', off: [me], none: 'Nobody tonight' },
      };
      const q = decoy ? { title: 'Who seems shifty?', note: quiet && role === 'wolf' ? `${mates.length ? `Your pack: ${listNames(mates.map((i) => c.players[i]))}. ` : ''}Nobody gets eaten tonight.` : 'Just a hunch. The phone counts them up.', off: [me] } : ask[role];
      const done = (i) => {
        const acts = { ...s.acts };
        let result = 'Noted. Pass it on.';
        if (decoy) c.set({ hunches: [...s.hunches, i] });
        else if (role === 'wolf') { acts.victim = i; result = `${c.players[i]} it is.`; }
        else if (role === 'seer') result = `${c.players[i]} is ${s.roles[i] === 'wolf' ? 'a werewolf' : 'not a werewolf'}.`;
        else if (role === 'doctor') { acts.guard = i; result = `${c.players[i]} ${i === me ? 'will stay safe. That’s you' : 'is safe tonight'}.`; }
        else if (role === 'witch') { if (s.potions.poison) acts.poison = i; acts.heal = heal; result = [heal && 'The healing potion is ready.', s.potions.poison && i != null && `${c.players[i]} won’t wake up.`].filter(Boolean).join(' ') || 'Potions saved for later.'; }
        c.set({ acts });
        view.querySelector('.main').replaceChildren(h('p.big-lead.center', result));
        view.querySelector('.foot').replaceChildren(button(last ? 'End the night' : `Pass to ${c.players[order[s.at + 1]]}`, () => (last ? endNight(c) : c.go('night', { at: s.at + 1 })), { kind: 'pop', id: 'night-next' }));
        markChange();
      };
      const [grid, ok] = chooser({ names: c.players, off: [...s.dead, ...(q.off || [])], go: 'Lock it in', onPick: done, none: q.none, sel: q.sel ?? null });
      const view = c.frame({
        cls: 'topped',
        body: [
          h('h1.title', q.title), q.note && h('p.note', q.note),
          role === 'witch' && !decoy && s.potions.heal && toggle({ label: 'Use the healing potion', hint: 'Saves whoever is attacked tonight.', value: false, onChange: (v) => { heal = v; } }),
          grid,
        ],
        foot: ok,
      });
      return view;
    },
  });
}

const DAWN = ['The cock crows, a little nervously.', 'The village wakes up to cold porridge.', 'The bell rings in the square.', 'Mist lifts off the fields.', 'Somebody left muddy paw prints by the well.'];

export default {
  options: (n) => [
    { id: 'wolves', kind: 'step', label: 'Werewolves', value: Math.max(1, Math.floor((n + 1) / 4)), min: 1, max: Math.max(1, Math.floor((n - 1) / 2)) },
    { id: 'style', kind: 'pick', label: 'How nights work', hint: 'Out loud: eyes closed, the phone talks you through it. Passed round: everyone taps a name in secret.', choices: [['voice', 'Out loud'], ['pass', 'Passed round']], value: 'voice' },
    { id: 'seer', kind: 'switch', label: 'Seer', hint: 'Checks one person a night.', value: true },
    { id: 'doctor', kind: 'switch', label: 'Doctor', hint: 'Protects one person a night.', value: n >= 6 },
    { id: 'hunter', kind: 'switch', label: 'Hunter', hint: 'Takes someone with them when they die.', value: n >= 8 },
    { id: 'witch', kind: 'switch', label: 'Witch', hint: 'One potion to save, one to kill.', value: n >= 9 },
    { id: 'jester', kind: 'switch', label: 'Jester', hint: 'Wants to be voted out.', value: n >= 11 },
    { id: 'twins', kind: 'switch', label: 'Twins', hint: 'Two villagers who know each other.', value: n >= 13 },
    { id: 'quiet', kind: 'switch', label: 'Quiet first night', hint: 'Nobody dies before they’ve had a chance to play.', value: true },
    { id: 'reveal', kind: 'switch', label: 'Show roles of the dead', value: true },
    { id: 'talk', kind: 'step', label: 'Talking time each day', value: 4, min: 0, max: 15, format: (m) => (m ? `${m} min` : 'Off') },
  ],
  start: (c) => ({
    screen: 'cast', at: 0, roles: shuffle(castRoles(c.n, c.opts)), dead: [], deaths: [], night: 0, acts: {}, hunches: [], guard: null,
    potions: { heal: true, poison: true }, jester: null, shot: false, story: [],
  }),
  safe: { night: 'dusk' }, // a night that gets interrupted starts again from dusk
  screens: {
    cast: (c) => c.frame({
      body: [
        h('h1.title', 'Tonight’s cast'),
        h('div.lines', castList(c.s.roles).map(([r, k]) => h('div.line', h('span', h('b', k > 1 ? `${k} ${ROLES[r].many || ROLES[r].name}` : ROLES[r].name), h('small', ROLES[r].text))))),
      ],
      foot: button('Hand out the roles', () => c.go('deal'), { kind: 'pop', id: 'deal' }),
    }),
    deal: (c) => deal(c, { front: (i) => roleCard(c, i), then: () => startNight(c) }),
    dusk: (c) => c.frame({
      body: [
        h('p.kicker', `Night ${c.s.night}`), h('h1.mega', 'Night falls'),
        h('p.lead', spoken(c) ? 'Put the phone where everyone can reach it and turn the volume up. Then close your eyes and do what it says.' : 'Pass the phone round. Everyone still alive taps a name, whatever their role.'),
        quietNight(c) && h('p.note', 'It’s a quiet one. Nobody dies tonight.'),
        c.opts.style === 'voice' && !spoken(c) && h('p.note', 'Spoken narration is off, so nights are passed round instead. You can turn it on in Settings.'),
      ],
      foot: [button(spoken(c) ? 'Begin the night' : 'Start passing', () => c.go('night', { at: 0, acts: {}, hunches: [] }), { kind: 'pop tall', id: 'begin-night' }), c.s.night === 1 && forgot(c, (i) => roleCard(c, i))],
    }),
    night: (c) => (spoken(c) ? spokenNight(c) : passedNight(c)),
    dawn(c) {
      const { deaths, hunches } = c.s;
      const names = deaths.map((i) => c.players[i]);
      const top = tally(hunches);
      play(deaths.length ? 'doom' : 'chime');
      return c.frame({
        body: [
          h('p.kicker', `Morning ${c.s.night}`), h('h1.mega.small', deaths.length ? `${listNames(names)} ${deaths.length > 1 ? 'are' : 'is'} dead` : 'Everyone survived'),
          h('p.lead', pick(DAWN)),
          deaths.length > 0 && c.opts.reveal && h('p.lead', deaths.map((i) => `${c.players[i]} was ${a(c.s.roles[i])}.`).join(' ')),
          top && h('p.note', `Most hunches last night: ${c.players[top.i]}, with ${top.n}.`),
        ],
        foot: button('Carry on', () => afterDeaths(c, deaths, 'day'), { kind: 'pop', id: 'dawn-next' }),
      });
    },
    hunter(c) {
      const i = c.s.hunter;
      const [grid, ok] = chooser({
        names: c.players, off: c.s.dead, go: 'Take them with you',
        onPick: (k) => {
          play('doom');
          c.go('shot', { dead: [...c.s.dead, k], deaths: [k], story: [...c.s.story, { title: 'The Hunter', text: `${c.players[i]} took ${c.players[k]} with them.` }] });
        },
      });
      return c.frame({ cls: 'topped', body: [h('p.kicker', `${c.players[i]} was the Hunter`), h('h1.title', 'Take someone with you'), grid], foot: ok });
    },
    shot(c) {
      const [k] = c.s.deaths;
      return c.frame({
        body: [h('h1.mega.small', `${c.players[k]} is dead`), h('p.lead', c.opts.reveal ? `They were ${a(c.s.roles[k])}.` : 'The Hunter never misses.')],
        foot: button('Carry on', () => afterDeaths(c, c.s.deaths, c.s.then), { kind: 'pop', id: 'shot-next' }),
      });
    },
    day: (c) => c.frame({
      body: [
        h('p.kicker', `Day ${c.s.night}`), h('h1.mega', 'Talk it over'),
        h('p.lead', `${plural(alive(c.s).length, 'person is', 'people are')} still alive. The dead stay quiet.`),
        talkClock(c.opts.talk),
        h('div.chips', alive(c.s).map((i) => h('span.chip', c.players[i]))),
      ],
      foot: [button('Time to vote', () => c.go('vote'), { kind: 'pop tall', id: 'vote' }), button('Skip the vote', () => startNight(c), { kind: 'quiet', id: 'skip-vote' })],
    }),
    vote: (c) => pointVote(c, {
      title: 'Who do you vote out?', lead: 'On three, everyone alive points at someone.', names: c.players, off: c.s.dead, none: 'It’s a tie, nobody is out',
      onDone: ([i]) => {
        if (i == null) return startNight(c);
        c.go('gallows', { dead: [...c.s.dead, i], deaths: [i], jester: c.s.roles[i] === 'jester' ? i : c.s.jester, story: [...c.s.story, { title: `Day ${c.s.night}`, text: `The village voted out ${c.players[i]}, ${a(c.s.roles[i])}.` }] });
      },
    }),
    gallows(c) {
      const [i] = c.s.deaths;
      const role = c.s.roles[i];
      const show = c.opts.reveal || role === 'jester';
      const go = button('Carry on', () => afterDeaths(c, c.s.deaths, 'night'), { kind: 'pop', disabled: true, id: 'gallows-next' });
      return c.frame({
        body: suspense(() => {
          go.disabled = false;
          play(role === 'wolf' && show ? 'reveal' : 'doom');
          if (!show) return [h('h1.mega.small', `${c.players[i]} is out`), h('p.lead', 'You’ll find out what they were at the end.')];
          return [h('p.big-lead', `${c.players[i]} was`), h('h1.mega.small', a(role)), role === 'jester' && h('p.lead', 'That’s exactly what they wanted. The Jester wins, and the game goes on without them.')];
        }, { text: show ? `${c.players[i]} was…` : 'The village has spoken.' }),
        foot: go,
      });
    },
  },
};

// The name with the most hunches, if anyone stands out.
function tally(list) {
  const count = new Map();
  for (const i of list) count.set(i, (count.get(i) || 0) + 1);
  const [best, next] = [...count].map(([i, n]) => ({ i, n })).sort((x, y) => y.n - x.n);
  return best && best.n > 1 && best.n > (next?.n || 0) ? best : null;
}
