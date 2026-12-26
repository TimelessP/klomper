// Registers the service worker and applies updates as soon as they arrive.
// Keys and message types carry a "klomper" prefix: IdleGames and Soccer live on the same origin (timelessp.github.io),
// so localStorage and Cache Storage are shared with them.
const VERSION_KEY = 'klomper-sw-version';
const NOTIFIED_KEY = 'klomper-last-notified-version';
const versionModulePromise = import(`./version.js?cache-bust=${Date.now().toString(36)}`).catch(() => ({}));

function notice(message, ms = 5000) {
  if (document.getElementById('klomper-update-notice')) return;
  const el = document.createElement('div');
  el.id = 'klomper-update-notice';
  el.textContent = message;
  Object.assign(el.style, {
    position: 'fixed', left: '50%', bottom: '20px', transform: 'translateX(-50%)', zIndex: 100000,
    background: '#f3b61f', color: '#3a2a00', padding: '10px 16px', borderRadius: '4px',
    font: '17px "Averia Serif Libre", Georgia, serif', boxShadow: '0 6px 24px rgba(0,0,0,.4)',
    transition: 'opacity .3s ease',
  });
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 350); }, ms);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const { APP_VERSION } = await versionModulePromise;
      const url = new URL('./sw.js', window.location.href);
      if (APP_VERSION) url.searchParams.set('version', APP_VERSION);
      // sw.js only exists in a build (dist/): running from the sources there is nothing to register
      const head = await fetch(url, { method: 'HEAD', cache: 'no-store' }).catch(() => null);
      if (!head || !head.ok) { console.info('Klomper: no service worker here, so no offline use.'); return; }
      const registration = await navigator.serviceWorker.register(url, { scope: './', updateViaCache: 'none' });
      const apply = (worker) => { if (worker) worker.postMessage({ type: 'klomper-skip-waiting' }); };
      const track = (worker) => worker && worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) apply(worker);
      });
      if (registration.waiting) apply(registration.waiting);
      track(registration.installing);
      registration.addEventListener('updatefound', () => track(registration.installing));
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'klomper-sw-version') {
          try { localStorage.setItem(VERSION_KEY, event.data.appVersion || 'unknown'); } catch { }
        }
      });
      try {
        const v = localStorage.getItem(VERSION_KEY);
        const told = localStorage.getItem(NOTIFIED_KEY);
        if (v && v !== told) { if (told)  notice(`Klomper is now version ${v}`); localStorage.setItem(NOTIFIED_KEY, v); }
      } catch { }
      // the first worker ever to take charge brings nothing new, so only a change of worker reloads. The page keeps the machine as it goes
      let refreshing = !navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) { refreshing = false; return; }
        refreshing = true;
        window.location.reload();
      });
    } catch (error) {
      console.error('Klomper: service worker registration failed', error);
    }
  });
}

// A launch from the OS opens the URL it was given, not always start_url
if ('launchQueue' in window && typeof window.launchQueue.setConsumer === 'function') {
  window.launchQueue.setConsumer((params) => {
    const target = params?.targetURL;
    if (target && target !== window.location.href) window.location.href = target;
  });
}
