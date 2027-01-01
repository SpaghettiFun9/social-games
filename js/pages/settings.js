import { h, show, onLeave } from '../lib/dom.js';
import { button, iconButton, bar, toggle, ask, toast } from '../lib/ui.js';
import { settings, setSetting, wipe } from '../lib/store.js';
import { nav } from '../lib/session.js';
import { play, say, canSpeak, unlockAudio } from '../lib/audio.js';
import { canStayAwake, keepAwake, isAwake, askForTilt, watchSky, canTilt } from '../lib/device.js';
import { forgetUsed } from '../lib/deck.js';
import { COLORS } from '../games/meta.js';
import { offlineState } from '../lib/offline.js';
import { allowAdult } from './setup.js';

export function settingsPage() {
  show(() => h('div.screen.topped',
    bar({ left: iconButton('back', 'All games', () => nav.home()), title: 'Settings' }),
    h('main.main',
      h('div.opts',
        toggle({ label: '18+ cards', hint: 'Drinking, dating and innuendo. Off means everything is family friendly.', value: settings.adult, onChange: async (v) => { if (v) return allowAdult(); setSetting('adult', false); return true; } }),
        toggle({ label: 'Sounds', hint: 'Buzzers, ticking and fanfares.', value: settings.sound, onChange: (v) => { setSetting('sound', v); if (v) play('good'); } }),
        toggle({ label: 'Spoken narration', hint: 'The phone reads the night phase in Nightfall out loud.', value: settings.voice, onChange: (v) => setSetting('voice', v) })),
      phoneCheck(),
      h('h2.group-title', 'Start fresh'),
      button('Shuffle used cards back in', async () => { forgetUsed(); toast('Every card is back in play.'); }, { kind: 'alt' }),
      button('Erase everything', async () => {
        if (!(await ask({ title: 'Erase everything?', text: 'Names, scores, settings and your own word packs will be deleted from this phone. This can’t be undone.', yes: 'Erase everything', danger: true }))) return;
        wipe();
        location.reload();
      }, { kind: 'quiet' }))), { theme: COLORS.plum });
}

// Lets the host confirm on the actual phone that everything the games rely on is working.
function phoneCheck() {
  const row = (title, text, action) => {
    const small = h('small', text);
    const el = h('div.line', h('span', h('b', title), small), action);
    el.say = (t, ok) => { small.textContent = t; el.classList.toggle('hit', ok === true); el.classList.toggle('miss', ok === false); };
    return el;
  };
  const offline = row('Works offline', 'Checking.');
  offlineState().then((s) => offline.say(s.text, s.ok));
  const awake = row('Stays awake', canStayAwake() ? 'Keeps the screen on during games.' : 'This version of iOS can’t do it. Set Auto-Lock to 5 minutes before you play.', canStayAwake() && button('Test', async () => {
    keepAwake(true);
    setTimeout(() => { awake.say(isAwake() ? 'Working.' : 'Blocked. Update iOS, turn off Low Power Mode, or set Auto-Lock to 5 minutes.', isAwake()); keepAwake(false); }, 500);
  }, { kind: 'slim alt' }));
  const tilt = row('Tilt for Forehead', canTilt() ? 'Needs your permission the first time.' : 'Not available. Forehead works with taps instead.', canTilt() && button('Test', async () => {
    if (!(await askForTilt())) return tilt.say('Not allowed. Close the app, open it again and tap Allow.', false);
    tilt.say('Now tilt the phone.');
    let seen = false;
    const stop = watchSky(({ z }) => { seen = true; tilt.say(z > 0.64 ? 'Facing the ceiling: pass.' : z < -0.64 ? 'Facing the floor: got it.' : 'Upright: ready.', true); });
    onLeave(stop);
    setTimeout(() => { if (!seen) tilt.say('No movement felt. Forehead works with taps instead.', false); }, 2500);
  }, { kind: 'slim alt' }));
  const voice = row('Sound and voice', canSpeak() ? 'Plays even when the silent switch is on.' : 'This phone has no built-in voice. Nightfall shows the text instead.', button('Test', async () => {
    unlockAudio();
    play('good');
    await say('Night falls. Everyone, close your eyes.');
  }, { kind: 'slim alt' }));
  return h('section.stack', h('h2.group-title', 'Phone check'), h('p.note', 'Run through these once before your first game night.'), h('div.lines', offline, awake, tilt, voice));
}
