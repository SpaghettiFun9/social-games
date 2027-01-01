// Plays whole games by itself in a real browser, looking for crashes, dead ends and anything that spills off the screen.
// Open /tests/play.html on the local server to run it. Your own names and scores are put back afterwards.
const NAMES = ['Ann', 'Ben', 'Christopher', 'Dee', 'Maximiliana-Sofia', 'Femi', 'Gus', 'Hana', 'Ivy', 'Jo', 'Kwame', 'Lily-Rose', 'Mo', 'Nkechi', 'Oscar', 'Priyadarshini', 'Quentin', 'Rui', 'Sam', 'Tove'];
const names = (n) => Array.from({ length: n }, (_, i) => NAMES[i % NAMES.length] + (i >= NAMES.length ? ` ${Math.floor(i / NAMES.length) + 1}` : '')).map((x) => x.slice(0, 18));

// Lets promises and events settle without waiting for real time. Works in a background tab, where timers are slowed down.
const settle = () => new Promise((ok) => { const ch = new MessageChannel(); ch.port1.onmessage = () => { ch.port1.close(); ok(); }; ch.port2.postMessage(0); });

// The app runs on a pretend clock that only moves when the bot says so, so a 90-second round takes no time at all.
function pretendClock(win) {
  let t = 1000;
  let id = 1;
  const queue = new Map();
  win.performance.now = () => t;
  win.setTimeout = (fn, ms = 0, ...args) => { queue.set(id, { at: t + Math.max(0, +ms || 0), fn: () => fn(...args) }); return id++; };
  win.setInterval = (fn, ms = 0) => { queue.set(id, { at: t + ms, every: Math.max(1, ms), fn }); return id++; };
  win.clearTimeout = win.clearInterval = (i) => queue.delete(i);
  win.requestAnimationFrame = (fn) => win.setTimeout(() => fn(t), 16);
  return async (ms) => {
    const end = t + ms;
    for (;;) {
      let next = null;
      for (const [i, x] of queue) if (x.at <= end && (!next || x.at < next.x.at)) next = { i, x };
      if (!next) break;
      t = Math.max(t, next.x.at);
      if (next.x.every) next.x.at = t + next.x.every; else queue.delete(next.i);
      next.x.fn();
      await settle();
    }
    t = end;
    await settle();
  };
}

export async function open(frame) {
  await new Promise((ok) => { frame.onload = ok; frame.src = '../index.html?bot'; });
  const win = frame.contentWindow;
  const errors = [];
  win.addEventListener('error', (e) => errors.push(e.message));
  win.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason?.stack || e.reason)));
  const log = win.console.error;
  win.console.error = (...a) => { errors.push(a.map(String).join(' ')); log.apply(win.console, a); };
  const run = pretendClock(win);
  win.__fastTaps = true;
  if (win.speechSynthesis) win.speechSynthesis.speak = (u) => win.setTimeout(() => u.onend?.(), 400);
  const load = (path) => win.eval(`import('${new URL(`../js/${path}`, import.meta.url)}')`);
  const [random, store, roster, session, games, setup] = await Promise.all(['lib/random.js', 'lib/store.js', 'lib/roster.js', 'lib/session.js', 'games/index.js', 'pages/setup.js'].map(load));
  return { win, doc: win.document, errors, run, random, store, roster, session, games, setup };
}

const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

// Everything that is cut off or wider than the phone.
function spills(app) {
  const { win, doc } = app;
  const out = [];
  if (doc.documentElement.scrollWidth > win.innerWidth) out.push(`page is ${doc.documentElement.scrollWidth}px wide`);
  for (const el of doc.querySelectorAll('.fit')) {
    const t = el.firstElementChild;
    if (!seen(el) || !t.textContent) continue;
    if (t.scrollWidth > el.clientWidth + 2 || t.scrollHeight > el.clientHeight + 2) out.push(`text does not fit its box: ${t.textContent.slice(0, 60)}`);
  }
  for (const el of doc.querySelectorAll('button, h1, h2, .line, .slip, .peek-face.front, .beat-num, .letter, .clock-num, .readout, .coin, p')) {
    if (!seen(el) || el.closest('.stage')) continue;
    if (el.scrollWidth > el.clientWidth + 2) out.push(`cut off: ${el.className} ${el.textContent.slice(0, 50)}`);
    if (el.classList.contains('front') && el.scrollHeight > el.clientHeight + 2) out.push(`secret card overflows: ${el.textContent.slice(0, 60)}`);
  }
  const foot = doc.querySelector('.screen > .foot');
  const pad = doc.querySelector('.peek .pad');
  if (pad && seen(pad) && !win.scrollY) {
    const floor = win.innerHeight - (pad.closest('dialog') ? 0 : foot?.offsetHeight || 0);
    if (pad.getBoundingClientRect().bottom > floor + 1) out.push(`the peek button is ${Math.round(pad.getBoundingClientRect().bottom - floor)}px too low`);
  }
  if (foot && foot.offsetHeight > win.innerHeight * 0.55) out.push(`buttons take up ${Math.round((foot.offsetHeight / win.innerHeight) * 100)}% of the screen`);
  return [...new Set(out)];
}

function randomOptions(app, game, n) {
  const { int, pick } = app.random;
  const chosen = {};
  for (let pass = 0; pass < 2; pass++) for (const o of game.options?.(n, chosen) || []) {
    if (chosen[o.id] != null) continue;
    if (o.kind === 'step') chosen[o.id] = Math.min(o.max, o.min + (o.step || 1) * int(0, Math.min(6, Math.floor((o.max - o.min) / (o.step || 1)))));
    if (o.kind === 'pick') chosen[o.id] = pick(o.choices)[0];
    if (o.kind === 'switch') chosen[o.id] = int(0, 1) === 1;
  }
  if (game.levels) chosen.level = pick(['easy', 'standard', 'hard', 'all']);
  if (game.spicy) chosen.cards = pick(['clean', 'mix', 'spicy']);
  if (game.teams && !game.teamsOnly) chosen.mode = pick(['solo', 'teams']);
  return chosen;
}

const SKIP = ['End game', 'How to play', 'Undo', 'Start again'];
const RARE = ['finish', 'forgot', 'other', 'other-word', 'other-scale', 'other-cat', 'back', 'stop', 'undo', 'new-letter', 'unclaim', 'skip-vote', 'refuse', 'swap', 'points', 'early', 'left', 'right'];

async function act(app, tired) {
  const { win, doc, random, run } = app;
  const root = [...doc.querySelectorAll('dialog[open]')].pop() || doc.getElementById('app');
  const fire = (el, type, x = 0.5, y = 0.5) => { const r = el.getBoundingClientRect(); el.dispatchEvent(new win.PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.left + r.width * x, clientY: r.top + r.height * y })); };
  for (const el of root.querySelectorAll('input.field, textarea.field')) if (el.value ? random.chance(0.1) : random.chance(0.9)) { el.value = random.pick(['a wobbly goose', 'Pancakes', 'the sound of Monday', 'zebra crossing', 'to hop sideways', 'Aunt Carol']) + random.int(1, 99); el.dispatchEvent(new win.Event('input', { bubbles: true })); }
  const pads = [...root.querySelectorAll('.pad')].filter(seen);
  const found = [];
  for (const pad of pads) { fire(pad, 'pointerdown'); await run(60); found.push(...spills(app)); fire(pad, 'pointerup'); await run(60); }
  const canvas = root.querySelector('.canvas-wrap');
  if (canvas && random.chance(0.5)) { fire(canvas, 'pointerdown', 0.2, 0.2); for (let i = 1; i < 6; i++) fire(canvas, 'pointermove', 0.2 + i * 0.1, 0.3 + random.random() * 0.4); fire(canvas, 'pointerup', 0.8, 0.5); }
  const dial = root.querySelector('.main > .dial');
  if (dial) { fire(dial, 'pointerdown', random.random(), 0.3); fire(dial, 'pointerup', 0.5, 0.3); }
  const all = [...root.querySelectorAll('button')].filter((b) => !b.disabled && seen(b) && !b.classList.contains('pad') && b.id !== 'park' && !SKIP.includes(b.getAttribute('aria-label')));
  if (!all.length) return { did: null, found };
  const weight = (b) => (tired && b.id === 'finish' ? 99 : RARE.includes(b.id) ? 0.06 : b.classList.contains('pop') ? 3 : 1);
  let r = random.random() * all.reduce((s, b) => s + weight(b), 0);
  let k = 0;
  while (k < all.length - 1 && (r -= weight(all[k])) > 0) k++;
  const what = all[k].id || all[k].textContent.slice(0, 20);
  all[k].click();
  return { did: what, found };
}

export async function playOne(frame, id, n, seed, { options = 'default', adult = false, limit = 9000, trace = false, until = null, notch = false } = {}) {
  const app = await open(frame);
  const { doc, errors, run, random, store, roster, session, games, setup } = app;
  random.setRandom(random.seeded(seed));
  if (notch) { doc.documentElement.style.setProperty('--top', '48px'); doc.documentElement.style.setProperty('--bottom', '34px'); } // what an iPhone XR takes off the top and bottom
  store.setSetting('adult', adult);
  store.setSetting('sound', false);
  store.setSetting('voice', true);
  roster.forgetPeople();
  names(n).forEach((x) => roster.addPeople(x));
  const game = games.findGame(id);
  store.drop('session');
  store.drop('background');
  if (typeof options === 'object') store.save(`opts.${id}`, options);
  else if (options === 'random') store.save(`opts.${id}`, randomOptions(app, game, n));
  else store.drop(`opts.${id}`);
  const found = new Map();
  const note = (list, where) => list.forEach((t) => found.set(`${where}: ${t}`, true));
  setup.setupPage(id);
  await run(50);
  note(spills(app), 'setup');
  doc.getElementById('begin').click();
  const visited = new Map();
  const path = [];
  let idle = 0;
  let steps = 0;
  for (; steps < limit; steps++) {
    await run(random.int(900, 2600));
    const at = session.savedSession(game.background ? 'background' : 'session')?.state?.screen || '?';
    if (!visited.has(at) || visited.get(at) < 6) note(spills(app), at);
    visited.set(at, (visited.get(at) || 0) + 1);
    if (until?.(at, visited.get(at), doc)) return { app, at };
    if (doc.querySelector('.finale') || (game.endless && steps > 200)) break;
    const { did, found: extra } = await act(app, steps > 400);
    if (extra) note(extra, at);
    if (trace) path.push(`${at}:${did}`);
    idle = did ? 0 : idle + 1;
    if (idle > 60) break;
    if (errors.length) break;
  }
  const done = game.endless || !!doc.querySelector('.finale');
  let home = false;
  if (done) { (doc.getElementById('home') || doc.querySelector('[aria-label="End game"]')).click(); await run(50); home = !!doc.querySelector('.home'); }
  return { id, n, seed, options, done, home, steps, screens: [...visited.keys()].join(' '), errors: [...new Set(errors)].slice(0, 4), spills: [...found.keys()], path: path.slice(-30) };
}

// Keeps the real names and scores safe while the bot plays.
export async function withOwnStorage(fn) {
  const mine = Object.entries(localStorage);
  try { return await fn(); } finally { localStorage.clear(); mine.forEach(([k, v]) => localStorage.setItem(k, v)); }
}
