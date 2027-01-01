// Things only a phone can do: staying awake and feeling which way it is tilted.
let lock = null;
let wanted = false;

export const canStayAwake = () => 'wakeLock' in navigator;

async function grab() {
  if (!wanted || lock || !canStayAwake() || document.visibilityState !== 'visible') return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => { lock = null; });
    if (!wanted) releaseLock();
  } catch { lock = null; }
}
function releaseLock() {
  lock?.release().catch(() => {});
  lock = null;
}
export function keepAwake(on) {
  wanted = on;
  if (on) grab();
  else releaseLock();
}
export const isAwake = () => !!lock;
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', grab);

// ---- Tilt ----------------------------------------------------------------------------------
// From the browser's beta/gamma angles, work out how much each side of the phone points at the sky:
//   x: right edge, y: top edge, z: screen. Each is between -1 (at the floor) and 1 (at the ceiling).
// Unlike the raw angles this never jumps when the phone is held upright in landscape.
export function skyVector(beta, gamma) {
  const b = (beta * Math.PI) / 180;
  const g = (gamma * Math.PI) / 180;
  return { x: -Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) };
}

export const TILT = { fire: 0.64, rearm: 0.34 };

// Turns a stream of z values into 'down' (screen to the floor) and 'up' (screen to the ceiling) events.
// The phone has to come back to upright before it can fire again.
export function tiltReader(onTilt) {
  let armed = false;
  return (z) => {
    if (Math.abs(z) < TILT.rearm) armed = true;
    else if (armed && Math.abs(z) > TILT.fire) {
      armed = false;
      onTilt(z < 0 ? 'down' : 'up');
    }
  };
}

export const canTilt = () => typeof DeviceOrientationEvent !== 'undefined';

// Must be called from a tap: iOS shows a permission prompt the first time.
export async function askForTilt() {
  if (!canTilt()) return false;
  if (typeof DeviceOrientationEvent.requestPermission !== 'function') return true;
  try { return (await DeviceOrientationEvent.requestPermission()) === 'granted'; } catch { return false; }
}

export function watchSky(fn) {
  const handler = (e) => { if (e.beta != null && e.gamma != null) fn(skyVector(e.beta, e.gamma)); };
  window.addEventListener('deviceorientation', handler);
  return () => window.removeEventListener('deviceorientation', handler);
}
