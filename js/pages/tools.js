import { h, show, onLeave, listNames, plural } from '../lib/dom.js';
import { button, iconButton, bar, choice, stepper, countdown, scoreList, ask, screen } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { int, pick, random, shuffle } from '../lib/random.js';
import { load, save } from '../lib/store.js';
import { present } from '../lib/roster.js';
import { splitTeams } from '../lib/teams.js';
import { nav } from '../lib/session.js';
import { keepAwake } from '../lib/device.js';
import { COLORS } from '../games/meta.js';
import { openRoster } from './roster.js';

const TOOLS = [
  { name: 'Finger picker', text: 'Everyone puts a finger on the screen. One gets chosen.', open: fingers },
  { name: 'Spinner', text: 'Put the phone in the middle and spin the arrow.', open: spinner },
  { name: 'Name picker', text: 'Picks someone at random from the people here.', open: namePicker },
  { name: 'Team maker', text: 'Splits everyone into fair, random teams.', open: teams },
  { name: 'Dice, coins and letters', text: 'For when somebody lost the dice.', open: dice },
  { name: 'Timer', text: 'Big numbers the whole room can read.', open: timer },
  { name: 'Scorekeeper', text: 'For any other game you’re playing.', open: keeper },
];

const frame = (title, body, foot, cls = '') => screen({ cls, head: bar({ left: iconButton('back', 'Toolbox', () => toolsPage()), title }), body, foot });
const needNames = (title, again) => frame(title, [h('h1.title', 'Who’s here?'), h('p.lead', 'Add a few names first.')], button('Add names', () => openRoster(again), { kind: 'pop', id: 'add-names' }));

export function toolsPage() {
  keepAwake(false);
  show(() => h('div.screen.topped',
    bar({ left: iconButton('back', 'All games', () => nav.home()), title: '' }),
    h('main.main', h('h1.mega.small', 'Toolbox'),
      h('div.lines', TOOLS.map((t) => h('button.line', { type: 'button', onclick: () => { play('flip'); keepAwake(true); t.open(); } }, h('span', h('b', t.name), h('small', t.text))))))), { theme: COLORS.navy });
}

// ---- Finger picker -------------------------------------------------------------------------
const TINTS = ['#f7d038', '#ff8fab', '#5bd1a5', '#ff7a4d', '#9ec9ff', '#d9b3ff', '#fff4de', '#b6e24a', '#ffb347', '#7de0e6'];
function fingers() {
  show(() => {
    let mode = 'one';
    let done = false;
    let timer = 0;
    const down = new Map(); // pointerId -> dot
    const hint = h('p.big-lead.center', 'Everyone, put a finger here and hold still');
    const area = h('div.touch', hint);
    const dot = (e) => { const r = area.getBoundingClientRect(); return { left: `${e.clientX - r.left}px`, top: `${e.clientY - r.top}px` }; };
    const arm = () => {
      clearTimeout(timer);
      area.classList.remove('arming');
      if (done || down.size < 2) return;
      void area.offsetWidth;
      area.classList.add('arming');
      timer = setTimeout(choose, 2200);
    };
    const choose = () => {
      done = true;
      const dots = shuffle([...down.values()]);
      play('reveal');
      if (mode === 'one') dots.forEach((d, i) => d.classList.add(i ? 'lost' : 'won'));
      else dots.forEach((d, i) => { d.classList.add('won'); d.style.setProperty('--c', TINTS[i % 2 ? 3 : 2]); d.textContent = i % 2 ? 'B' : 'A'; });
      hint.textContent = mode === 'one' ? 'That one!' : 'A against B';
      hint.hidden = false;
    };
    const reset = () => { done = false; down.forEach((d) => d.remove()); down.clear(); area.querySelectorAll('.finger').forEach((d) => d.remove()); hint.hidden = false; hint.textContent = 'Everyone, put a finger here and hold still'; };
    area.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    area.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (done) { if (!down.size) reset(); else return; }
      const used = [...down.values()].map((d) => d.dataset.tint);
      const tint = TINTS.find((t) => !used.includes(t)) || pick(TINTS);
      const d = h('div.finger', { 'data-tint': tint, style: { '--c': tint, ...dot(e) } });
      down.set(e.pointerId, d);
      area.append(d);
      hint.hidden = true;
      play('tap');
      arm();
    });
    area.addEventListener('pointermove', (e) => { const d = down.get(e.pointerId); if (d && !done) Object.assign(d.style, dot(e)); });
    for (const t of ['pointerup', 'pointercancel']) area.addEventListener(t, (e) => {
      const d = down.get(e.pointerId);
      if (!d) return;
      down.delete(e.pointerId);
      if (!done) { d.remove(); hint.hidden = down.size > 0; arm(); } else if (!down.size) hint.textContent = `${hint.textContent} Tap to go again.`;
    });
    onLeave(() => clearTimeout(timer));
    return frame('Finger picker', [choice({ label: 'Pick', options: [['one', 'One person'], ['two', 'Two teams']], value: mode, onChange: (v) => { mode = v; reset(); } }), area, h('p.note.center', 'iPhones can feel five fingers at once. For more people, use the name picker.')], null, 'tall-body');
  }, { theme: COLORS.navy });
}

// ---- Spinner -------------------------------------------------------------------------------
function spinner() {
  show(() => {
    let turn = 0;
    let busy = false;
    const arrow = h('div.arrow', { svg: '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="var(--soft)"/><path d="M100 12l34 62h-20v86a14 14 0 0 1-28 0V74H66z" fill="var(--pop)"/><circle cx="100" cy="100" r="11" fill="var(--ground)"/></svg>' });
    const spin = () => {
      if (busy) return;
      busy = true;
      play('flip');
      turn += 360 * int(4, 7) + random() * 360;
      arrow.style.transform = `rotate(${turn}deg)`;
      id = setTimeout(() => { busy = false; play('chime'); }, 3300);
    };
    let id = 0;
    onLeave(() => clearTimeout(id));
    arrow.addEventListener('click', spin);
    return frame('Spinner', arrow, button('Spin', spin, { kind: 'pop tall', sound: '', id: 'spin' }));
  }, { theme: COLORS.bottle });
}

function namePicker() {
  show(() => {
    const names = present();
    if (names.length < 2) return needNames('Name picker', namePicker);
    const out = h('h1.mega', 'Ready?');
    const note = h('p.note', listNames(names));
    let id = 0;
    onLeave(() => clearTimeout(id));
    let bag = [];
    const go = button('Pick someone', () => {
      go.disabled = true;
      if (!bag.length) bag = shuffle(names);
      const winner = bag.pop();
      let k = 0;
      const step = () => {
        if (k++ < 16) { out.textContent = pick(names); play('tick'); id = setTimeout(step, 50 + k * 9); return; }
        out.textContent = winner;
        note.textContent = bag.length ? `${plural(bag.length, 'person hasn’t', 'people haven’t')} been picked yet.` : 'That’s everyone. Next time it starts over.';
        play('reveal');
        go.disabled = false;
      };
      step();
    }, { kind: 'pop tall', sound: '', id: 'pick-name' });
    return frame('Name picker', h('div.center', out, note), go);
  }, { theme: COLORS.pink });
}

// ---- Teams ---------------------------------------------------------------------------------
function teams() {
  show(() => {
    const names = present();
    if (names.length < 2) return needNames('Team maker', teams);
    let k = 2;
    const list = h('div.lines');
    const draw = () => list.replaceChildren(...splitTeams(names, k).map((t) => h('div.line', h('span', h('b', t.name), h('small', listNames(t.members))), h('b', String(t.members.length)))));
    draw();
    return frame('Team maker', [stepper({ label: 'Teams', value: k, min: 2, max: Math.min(names.length, 12), onChange: (v) => { k = v; draw(); } }), list], button('Shuffle again', draw, { kind: 'pop', sound: 'flip', id: 'shuffle' }), 'topped');
  }, { theme: COLORS.cobalt });
}

// ---- Dice and friends ----------------------------------------------------------------------
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const die = (n) => h('div.die', { role: 'img', 'aria-label': String(n) }, Array.from({ length: 9 }, (_, i) => h('i', { class: PIPS[n].includes(i + 1) ? 'on' : '' })));
function dice() {
  show(() => {
    let many = load('dice', 2);
    const out = h('div.stack.center');
    const put = (...kids) => { out.replaceChildren(...kids); out.classList.remove('beat'); void out.offsetWidth; out.classList.add('pop-in'); };
    const roll = () => { const got = Array.from({ length: many }, () => int(1, 6)); put(h('div.dice', got.map(die)), h('p.big-lead', many > 1 ? `Total: ${got.reduce((a, b) => a + b, 0)}` : '')); };
    roll();
    return frame('Dice, coins and letters', [out, stepper({ label: 'Dice', value: many, min: 1, max: 6, onChange: (v) => { many = v; save('dice', v); roll(); } })], [
      button('Roll the dice', roll, { kind: 'pop tall', sound: 'flip', id: 'roll' }),
      h('div.pair', button('Flip a coin', () => put(h('div.coin', pick(['Heads', 'Tails']))), { kind: 'alt', sound: 'flip', id: 'coin' }), button('Random letter', () => put(h('div.letter', pick([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']))), { kind: 'alt', sound: 'flip', id: 'letter' })),
    ]);
  }, { theme: COLORS.rust });
}

// ---- Timer ---------------------------------------------------------------------------------
function timer() {
  show(() => {
    let seconds = load('timer', 60);
    let clock = null;
    const slot = h('div');
    const foot = h('div.stack');
    const text = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s / 60} min`);
    const idle = () => {
      clock?.stop();
      clock = countdown({ seconds, big: true, auto: false, ticks: 5, onEnd: () => { play('timeup'); setTimeout(() => play('timeup'), 700); foot.replaceChildren(button('Again', idle, { kind: 'pop tall', id: 'again' })); } });
      slot.replaceChildren(clock.el);
      foot.replaceChildren(
        h('div.chips', { style: 'justify-content:center' }, [15, 30, 60, 90, 120, 180, 300, 600].map((s) => h('button.chip', { type: 'button', 'aria-pressed': String(s === seconds), onclick: () => { play('tap'); seconds = s; save('timer', s); idle(); } }, text(s)))),
        button('Start', run, { kind: 'pop tall', id: 'start' }));
    };
    const run = () => {
      clock.start();
      const hold = button('Pause', () => { if (clock.running) clock.pause(); else clock.start(); hold.querySelector('.btn-label').textContent = clock.running ? 'Pause' : 'Carry on'; }, { kind: 'pop tall', id: 'pause' });
      foot.replaceChildren(hold, h('div.pair', button('Add 15 s', () => clock.add(15), { kind: 'alt', id: 'more' }), button('Stop', idle, { kind: 'alt', id: 'stop' })));
    };
    idle();
    return frame('Timer', slot, foot);
  }, { theme: COLORS.plum });
}

// ---- Scorekeeper ---------------------------------------------------------------------------
function keeper() {
  show(() => {
    const names = present();
    if (!names.length) return needNames('Scorekeeper', keeper);
    const scores = load('tally', {});
    let step = 1;
    const grid = h('div.lines');
    const draw = () => grid.replaceChildren(...names.map((n) => h('div.line.keep', h('b', n), h('div.stepper',
      iconButton('minus', `Take ${step} from ${n}`, () => bump(n, -step)), h('output', String(scores[n] || 0)), iconButton('plus', `Give ${n} ${step}`, () => bump(n, step))))));
    const bump = (n, d) => { scores[n] = (scores[n] || 0) + d; save('tally', scores); draw(); };
    draw();
    return frame('Scorekeeper', [choice({ label: 'Each tap', options: [[1, '1'], [5, '5'], [10, '10']], value: 1, onChange: (v) => { step = v; draw(); } }), grid], [
      button('Show the ranking', () => { play('win'); show(() => frame('Scorekeeper', [h('h1.title', 'Ranking'), scoreList(names.map((name) => ({ name, score: scores[name] || 0 })))], button('Back to scoring', keeper, { kind: 'pop' }), 'topped'), { theme: COLORS.marigold }); }, { kind: 'pop', sound: '', id: 'rank' }),
      button('Start from zero', async () => { if (await ask({ title: 'Reset the scores?', yes: 'Reset', danger: true })) { save('tally', {}); keeper(); } }, { kind: 'quiet', id: 'reset' }),
    ], 'topped');
  }, { theme: COLORS.marigold });
}
