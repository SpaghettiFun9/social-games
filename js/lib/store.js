// Small wrapper over localStorage. Every key is prefixed so the app can wipe only its own data.
const PREFIX = 'rl.';
const memory = new Map(); // fallback when storage is blocked (private mode, tests)
const box = (() => {
  try {
    const k = PREFIX + 'probe';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return null;
  }
})();

export function load(key, fallback) {
  try {
    const raw = box ? box.getItem(PREFIX + key) : memory.get(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  const raw = JSON.stringify(value);
  try {
    if (box) box.setItem(PREFIX + key, raw);
    else memory.set(key, raw);
    return true;
  } catch {
    return false; // storage full: the game carries on, it just will not survive a restart
  }
}

export function drop(key) {
  if (box) box.removeItem(PREFIX + key);
  else memory.delete(key);
}

export function wipe() {
  if (!box) return memory.clear();
  for (const k of Object.keys(box)) if (k.startsWith(PREFIX)) box.removeItem(k);
}

const DEFAULTS = { adult: false, sound: true, voice: true };
export const settings = { ...DEFAULTS, ...load('settings', {}) };
export function setSetting(key, value) {
  settings[key] = value;
  save('settings', settings);
}
