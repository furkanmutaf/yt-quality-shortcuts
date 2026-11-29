/**
 * Bridge (ISOLATED world).
 * The page-world script cannot use chrome.* APIs, so this script relays
 * settings from chrome.storage to it and writes mode changes back.
 */
(() => {
  'use strict';

  const TO_MAIN = 'ytqk-bridge';
  const FROM_MAIN = 'ytqk-main';
  const I18N_KEYS = ['toastPinned', 'toastAuto', 'toastFallback'];

  const i18n = {};
  for (const k of I18N_KEYS) i18n[k] = YTQK.t(k);

  let current = YTQK.DEFAULTS;
  const loaded = YTQK.load()
    .then((s) => (current = s))
    .catch(() => current);

  const post = () => {
    window.postMessage(
      { source: TO_MAIN, type: 'settings', settings: current, i18n },
      location.origin,
    );
  };

  loaded.then(post);

  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !changes[YTQK.KEY]) return;
      current = YTQK.sanitize(changes[YTQK.KEY].newValue);
      post();
    });
  } catch {
    /* extension context invalidated (e.g. update); a page reload fixes it */
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window || e.origin !== location.origin) return;
    const d = e.data;
    if (!d || d.source !== FROM_MAIN) return;

    if (d.type === 'ready') {
      loaded.then(post);
    } else if (d.type === 'set-mode') {
      YTQK.save({ mode: d.mode }).catch(() => {});
    }
  });
})();
