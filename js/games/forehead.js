import { h, bigText, onLeave } from '../lib/dom.js';
import { button, countdown, threeTwoOne } from '../lib/ui.js';
import { play } from '../lib/audio.js';
import { askForTilt, tiltReader, watchSky } from '../lib/device.js';
import { drawWords } from '../lib/words.js';
import { startTurns, turnScreens } from '../lib/turns.js';

const CLUES = {
  any: 'Describe it, act it out or hum it. You can’t say any part of it.',
  talk: 'Words only. No acting, no pointing, no humming.',
  act: 'Acting only. No words and no sounds.',
};

// The screen on someone's forehead. It is always landscape and always the right way up for the people reading it.
function stage(c, done) {
  const word = bigText('Phone on your forehead', 190);
  const top = h('div.stage-num', '');
  const hint = h('div.hint', 'Sideways, with the screen facing your friends.');
  const stop = button('Stop', () => end(), { kind: 'slim alt', id: 'stop' });
  stop.hidden = true;
  const pass = h('button.stage-half', { type: 'button', style: 'left:0', 'aria-label': 'Pass', id: 'half-pass', onclick: () => tap(0) });
  const got = h('button.stage-half', { type: 'button', style: 'right:0', 'aria-label': 'Got it', id: 'half-got', onclick: () => tap(1) });
  const el = h('div.stage', h('div.stage-in', pass, got, top, word, h('div.stage-foot', hint, stop)));

  let mode = 'wait'; // wait, count, go, over
  let tilting = false; // true once the sensors have reported in
  let busy = false;
  let heldSince = 0;
  let card = null;
  const log = [];
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const turnToFit = () => el.classList.toggle('turn', innerHeight >= innerWidth);
  turnToFit();
  window.addEventListener('resize', turnToFit);

  const read = tiltReader((way) => answer(way === 'down' ? 1 : 0));
  const stopSky = c.s.tilt ? watchSky((v) => {
    tilting = true;
    if (Math.abs(v.x) > 0.5) el.style.setProperty('--turn', v.x > 0 ? '90deg' : '-90deg');
    if (mode === 'go' && !busy) read(v.z);
    if (mode !== 'wait') return;
    const now = performance.now();
    if (Math.abs(v.x) < 0.75 || Math.abs(v.z) > 0.35) heldSince = 0;
    else if (!heldSince) heldSince = now;
    else if (now - heldSince > 900) count();
  }) : () => {};
  onLeave(() => { stopSky(); timers.forEach(clearTimeout); window.removeEventListener('resize', turnToFit); });

  later(() => {
    if (mode !== 'wait') return;
    hint.textContent = tilting ? 'It starts by itself when you hold it still. Or tap the screen.' : 'Tap the screen when you’re ready.';
  }, 1200);

  const tap = (r) => {
    if (mode === 'wait') count();
    else if (mode === 'go' && !tilting) answer(r);
  };

  function count() {
    mode = 'count';
    hint.textContent = tilting ? 'Floor means got it. Ceiling means pass.' : 'Tap the right side for got it, the left side to pass.';
    threeTwoOne({ // writes into the big word so it stays readable from across the room
      set textContent(t) { word.setText(t); },
      classList: word.classList, get offsetWidth() { return word.offsetWidth; },
    }, () => {
      word.classList.remove('beat');
      mode = 'go';
      stop.hidden = false;
      top.textContent = c.opts.seconds;
      clock.start();
      next();
    });
  }
  const clock = countdown({ seconds: c.opts.seconds, auto: false, onSecond: (s) => { top.textContent = s; }, onEnd: () => end() });

  function next() {
    if (mode !== 'go') return;
    [card] = drawWords(1, { packs: c.opts.packs, level: c.opts.level, tag: 'say' });
    word.setText(card.w);
  }
  function answer(r) {
    if (mode !== 'go' || busy) return;
    busy = true;
    log.push({ w: card.w, r });
    c.set({ log });
    play(r ? 'good' : 'skip');
    el.classList.add(r ? 'good' : 'skip');
    word.setText(r ? 'Got it!' : 'Pass');
    later(() => { el.classList.remove('good', 'skip'); busy = false; next(); }, 650);
  }
  function end() {
    if (mode === 'over') return;
    if (mode === 'go' && !busy) log.push({ w: card.w, r: 0, free: true });
    mode = 'over';
    clock.stop();
    play('timeup');
    el.classList.remove('good', 'skip');
    word.setText('Time’s up');
    hint.textContent = '';
    stop.hidden = true;
    later(() => done(log), 1500);
  }
  return el;
}

const isSolo = (n, o) => (o?.mode ?? (n >= 6 ? 'teams' : 'solo')) === 'solo';

export default {
  packs: 'say',
  levels: true,
  options: (n, o) => [
    { id: 'seconds', kind: 'step', label: 'Time per turn', value: 60, min: 30, max: 120, step: 15, format: (s) => `${s} s` },
    { id: 'rounds', kind: 'step', label: isSolo(n, o) ? 'Turns each' : 'Turns per team', value: isSolo(n, o) ? (n > 5 ? 1 : 2) : 3, min: 1, max: 8 },
    { id: 'clues', kind: 'pick', label: 'Clues', choices: [['any', 'Anything goes'], ['talk', 'Talking only'], ['act', 'Acting only']], value: 'any' },
    { id: 'tilt', kind: 'switch', label: 'Tilt to answer', hint: 'Off means tapping: right side for got it, left side to pass.', value: true },
  ],
  start: (c) => startTurns(c, { rounds: c.opts.rounds, solo: c.opts.mode === 'solo' }),
  safe: { play: 'ready' },
  screens: turnScreens({
    readyText: (c, { side, person }) => `${side.members && person ? `${side.name} give the clues.` : side.members ? 'Your team gives the clues.' : 'Everyone gives you clues.'} ${CLUES[c.opts.clues]}`,
    startLabel: 'Start',
    onStart(c) {
      const go = (tilt) => c.go('play', { tilt, log: [] });
      if (c.opts.tilt) askForTilt().then(go); // has to run straight from the tap, or iOS refuses
      else go(false);
    },
    play: stage,
  }),
};
