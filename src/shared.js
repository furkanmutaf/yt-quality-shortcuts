/**
 * Shared helpers: settings schema, storage access, localisation.
 * Loaded by the bridge content script, the popup and the options page.
 * (Not loaded in the MAIN world, which has no access to chrome.* APIs.)
 */
(function (root) {
  'use strict';

  const KEY = 'settings';
  const QUALITIES = [2160, 1440, 1080, 720, 480];
  const MODIFIERS = ['alt', 'alt+shift', 'ctrl+shift'];

  const DEFAULTS = Object.freeze({
    mode: 0, // 0 = Auto, otherwise one of QUALITIES
    modifier: 'alt',
    toast: true,
    blockCodecs: false, // prefer H.264 (limits quality to 1080p on most videos)
    reduceEffects: false, // hide Ambient Mode + player gradients
    focusPlayer: false, // experimental: focus the player on watch pages
    debug: false,
  });

  function sanitize(input) {
    const s = input && typeof input === 'object' ? input : {};
    const out = { ...DEFAULTS };
    const mode = Number(s.mode);
    out.mode = mode === 0 || QUALITIES.includes(mode) ? mode : DEFAULTS.mode;
    out.modifier = MODIFIERS.includes(s.modifier)
      ? s.modifier
      : DEFAULTS.modifier;
    for (const k of [
      'toast',
      'blockCodecs',
      'reduceEffects',
      'focusPlayer',
      'debug',
    ]) {
      out[k] = typeof s[k] === 'boolean' ? s[k] : DEFAULTS[k];
    }
    return out;
  }

  async function load() {
    const res = await chrome.storage.local.get(KEY);
    return sanitize(res[KEY]);
  }

  async function save(patch) {
    const next = sanitize({ ...(await load()), ...patch });
    await chrome.storage.local.set({ [KEY]: next });
    return next;
  }

  const t = (key) => chrome.i18n.getMessage(key) || key;

  /** Fills [data-i18n] (textContent) and [data-i18n-title] (title attr). */
  function localize(scope) {
    const rootEl = scope || document;
    rootEl.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    rootEl.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.documentElement.lang = chrome.i18n.getUILanguage();
  }

  const MODIFIER_LABEL = {
    alt: 'Alt',
    'alt+shift': 'Alt + Shift',
    'ctrl+shift': 'Ctrl + Shift',
  };

  /** Digit -> quality, in the order shown in the UI. 0 means Auto. */
  const KEYMAP = [
    [1, 1080],
    [2, 720],
    [3, 480],
    [4, 1440],
    [5, 2160],
    [0, 0],
  ];

  root.YTQK = {
    KEY,
    QUALITIES,
    MODIFIERS,
    DEFAULTS,
    MODIFIER_LABEL,
    KEYMAP,
    sanitize,
    load,
    save,
    t,
    localize,
  };
})(globalThis);
