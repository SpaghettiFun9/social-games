import { nav } from './lib/session.js';
import { unlockAudio } from './lib/audio.js';
import { homePage } from './pages/home.js';
import { setupPage } from './pages/setup.js';
import { goOffline } from './lib/offline.js';

nav.home = () => homePage();
nav.setup = setupPage;

// iOS only lets sound start from a tap, and may suspend it again after a call.
document.addEventListener('pointerdown', unlockAudio, { passive: true });
// Two fingers on a passed-around phone should not zoom the page.
document.addEventListener('gesturestart', (e) => e.preventDefault());

homePage({ keepScroll: false });
goOffline();
