// Installs the service worker, which keeps a full copy of the app on the phone.
export async function goOffline() {
  if (!('serviceWorker' in navigator)) return;
  navigator.storage?.persist?.().catch(() => {}); // asks the phone not to clear saved names and packs
  try { await navigator.serviceWorker.register('sw.js'); } catch (err) { console.warn('offline copy failed', err); }
}

export async function offlineState() {
  if (!('serviceWorker' in navigator)) return { ok: false, text: 'This browser can’t save the app. Open it in Safari.' };
  const ready = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 6000))]);
  if (!ready) return { ok: false, text: 'Not saved yet. Stay online for a moment, then open this page again.' };
  const names = (await caches.keys()).filter((k) => k.startsWith('ringleader-app-'));
  if (!names.length) return { ok: false, text: 'Not saved yet. Stay online and open the app again.' };
  const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  return { ok: true, text: home ? 'Saved. You can switch to flight mode.' : 'Saved in this browser. For the full-screen app, use Share, then Add to Home Screen.' };
}
