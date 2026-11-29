/**
 * YT Quality Shortcuts: page-world script (MAIN).
 * Has no chrome.* access; talks to bridge.js through window.postMessage.
 */
(() => {
  'use strict';
  if (window.__ytqk) return;
  window.__ytqk = true;

  const FROM_BRIDGE = 'ytqk-bridge';
  const TO_BRIDGE = 'ytqk-main';
  const CACHE_KEY = 'ytqk-settings'; // localStorage cache so we can act at document_start
  const YT_KEY = 'yt-player-quality';
  const TEN_YEARS = 315360000000;
  const MAX_TRIES = 8;

  const CODES = {
    Digit1: 1080, Numpad1: 1080,
    Digit2: 720, Numpad2: 720,
    Digit3: 480, Numpad3: 480,
    Digit4: 1440, Numpad4: 1440,
    Digit5: 2160, Numpad5: 2160,
    Digit0: 0, Numpad0: 0,
  };
  const LEVEL = {
    2160: 'hd2160',
    1440: 'hd1440',
    1080: 'hd1080',
    720: 'hd720',
    480: 'large',
  };
  const ORDER = [
    'highres', 'hd2880', 'hd2160', 'hd1440', 'hd1080',
    'hd720', 'large', 'medium', 'small', 'tiny',
  ];
  const HEIGHT = {
    highres: 4320, hd2880: 2880, hd2160: 2160, hd1440: 1440, hd1080: 1080,
    hd720: 720, large: 480, medium: 360, small: 240, tiny: 144,
  };
  const MODIFIER_OK = {
    alt: (e) => e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey,
    'alt+shift': (e) => e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey,
    'ctrl+shift': (e) => e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey,
  };

  const state = {
    settings: {
      mode: 0,
      modifier: 'alt',
      toast: true,
      blockCodecs: false,
      reduceEffects: false,
      focusPlayer: false,
      debug: false,
    },
    i18n: {
      toastPinned: '{q}p pinned',
      toastAuto: 'Auto quality',
      toastFallback: '{q}p unavailable, playing {h}p',
    },
  };

  const log = (...a) => {
    if (state.settings.debug) console.debug('[ytqk]', ...a);
  };
  const fmt = (tpl, vars) =>
    tpl.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const getPlayer = () => document.getElementById('movie_player');
  const isTyping = (el) =>
    !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  // ---------------------------------------------------------------- settings
  function mergeSettings(src) {
    if (!src || typeof src !== 'object') return;
    const s = state.settings;
    for (const k of Object.keys(s)) {
      if (typeof src[k] !== typeof s[k]) continue;
      if (k === 'mode' && !(src[k] === 0 || LEVEL[src[k]])) continue;
      if (k === 'modifier' && !MODIFIER_OK[src[k]]) continue;
      s[k] = src[k];
    }
  }

  try {
    mergeSettings(JSON.parse(localStorage.getItem(CACHE_KEY)));
  } catch (e) {
    log('cache read failed', e);
  }
  let lastMode = state.settings.mode;

  // ------------------------------------------------- optional codec preference
  // Off by default. When on, YouTube falls back to H.264, which is usually
  // limited to 1080p. Evaluated per call, so toggling needs no reload logic.
  try {
    const orig = window.MediaSource && window.MediaSource.isTypeSupported;
    if (orig) {
      window.MediaSource.isTypeSupported = function (type) {
        if (state.settings.blockCodecs && /av01|vp0?9/i.test(String(type))) {
          return false;
        }
        return orig.apply(this, arguments);
      };
    }
  } catch (e) {
    log('codec hook failed', e);
  }

  // ------------------------------------------------------------------ styles
  const CSS_BUSY =
    'html.ytqk-busy .ytp-popup{opacity:0!important;pointer-events:none!important}';
  const CSS_EFFECTS =
    '#cinematics,.ytp-gradient-bottom,.ytp-gradient-top{display:none!important}';

  function applyStyle() {
    try {
      let el = document.getElementById('ytqk-style');
      if (!el) {
        el = document.createElement('style');
        el.id = 'ytqk-style';
        (document.head || document.documentElement).appendChild(el);
      }
      el.textContent = CSS_BUSY + (state.settings.reduceEffects ? CSS_EFFECTS : '');
    } catch (e) {
      log('style failed', e);
    }
  }

  // ------------------------------------------------------------------- toast
  let toastTimer = 0;
  function toast(text) {
    if (!state.settings.toast) return;
    try {
      const host =
        document.fullscreenElement || getPlayer() || document.body;
      if (!host) return;
      let el = document.getElementById('ytqk-toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'ytqk-toast';
        el.setAttribute('role', 'status');
      }
      const inPlayer = host.id === 'movie_player';
      el.style.cssText =
        `position:${inPlayer ? 'absolute' : 'fixed'};top:${inPlayer ? '8%' : '70px'};` +
        'left:50%;transform:translateX(-50%);background:rgba(0,0,0,.85);color:#fff;' +
        'padding:8px 16px;border-radius:8px;font:14px/1.3 Roboto,Arial,sans-serif;' +
        'z-index:2147483647;pointer-events:none;transition:opacity .25s;opacity:1';
      if (el.parentNode !== host) host.appendChild(el);
      el.textContent = text;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.style.opacity = '0';
      }, 1400);
    } catch (e) {
      log('toast failed', e);
    }
  }

  // ----------------------------------------------------------- quality storage
  function writeQuality(q) {
    try {
      const raw = localStorage.getItem(YT_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        const d = JSON.parse(o.data);
        if (d.quality === q && o.expiration - Date.now() > TEN_YEARS / 2) return;
      }
    } catch (e) {
      log('quality read failed', e);
    }
    try {
      const t = Date.now();
      localStorage.setItem(
        YT_KEY,
        JSON.stringify({
          data: JSON.stringify({ quality: q, previousQuality: q }),
          expiration: t + TEN_YEARS,
          creation: t,
        }),
      );
    } catch (e) {
      log('quality write failed', e);
    }
  }

  function removeQuality() {
    try {
      localStorage.removeItem(YT_KEY);
    } catch (e) {
      log('quality remove failed', e);
    }
  }

  // ------------------------------------------------- applying quality (API+UI)
  let timer = 0;
  let runId = 0;
  let announce = false;

  const currentHeight = (p) => {
    try {
      return HEIGHT[p.getPlaybackQuality()] || 0;
    } catch {
      return 0;
    }
  };

  function targetLevel(p, q) {
    const want = LEVEL[q];
    let avail = [];
    try {
      avail = (p.getAvailableQualityLevels && p.getAvailableQualityLevels()) || [];
    } catch (e) {
      log('avail failed', e);
    }
    if (!avail.length || avail.includes(want)) return want;
    for (let i = ORDER.indexOf(want) + 1; i < ORDER.length; i++) {
      if (avail.includes(ORDER[i])) return ORDER[i];
    }
    return want;
  }

  /** Fallback that drives the player's own settings menu. Best effort. */
  async function menuSelect(p, q) {
    const root = document.documentElement;
    root.classList.add('ytqk-busy');
    let ok = false;
    try {
      const btn = p.querySelector('.ytp-settings-button');
      if (!btn) return false;
      btn.click();
      await sleep(150);
      const items = p.querySelectorAll(
        '.ytp-settings-menu .ytp-panel-menu > .ytp-menuitem',
      );
      const qualityItem = items[items.length - 1];
      if (!qualityItem) return false;
      qualityItem.click();
      await sleep(150);
      const opts = [
        ...p.querySelectorAll('.ytp-settings-menu .ytp-quality-menu .ytp-menuitem'),
      ];
      let target;
      if (q === 'auto') {
        target = opts[opts.length - 1];
      } else {
        const re = new RegExp('^\\s*' + q + 'p');
        target = opts
          .filter((o) => re.test(o.textContent))
          .sort((a, b) => a.textContent.length - b.textContent.length)[0];
      }
      if (target) {
        target.click();
        ok = true;
      }
    } catch (e) {
      log('menu fallback failed', e);
    } finally {
      await sleep(100);
      const b = p.querySelector('.ytp-settings-button');
      if (b && b.getAttribute('aria-expanded') === 'true') b.click();
      root.classList.remove('ytqk-busy');
    }
    return ok;
  }

  function finish(p, q) {
    if (!announce) return;
    announce = false;
    const h = p ? currentHeight(p) : 0;
    if (h && h !== q) toast(fmt(state.i18n.toastFallback, { q, h }));
  }

  function attempt(id, n) {
    if (id !== runId) return;
    const q = state.settings.mode;
    if (!q || location.pathname !== '/watch') return;
    const p = getPlayer();

    if (p && typeof p.setPlaybackQualityRange === 'function') {
      try {
        const lv = targetLevel(p, q);
        if (typeof p.getPlaybackQuality === 'function' && p.getPlaybackQuality() === lv) {
          finish(p, q);
          return;
        }
        p.setPlaybackQualityRange(lv, lv);
        if (typeof p.setPlaybackQuality === 'function') p.setPlaybackQuality(lv);
      } catch (e) {
        log('player API failed', e);
      }
    }

    if (n === 4 && p) {
      log('API did not settle, trying menu fallback');
      menuSelect(p, q);
    }
    if (n < MAX_TRIES) {
      timer = setTimeout(() => attempt(id, n + 1), n < 2 ? 300 : 800);
    } else {
      finish(p, q);
    }
  }

  function schedule(wait) {
    clearTimeout(timer);
    const id = ++runId;
    timer = setTimeout(() => attempt(id, 0), wait === undefined ? 150 : wait);
  }

  function reloadAuto() {
    try {
      const u = new URL(location.href);
      if (u.pathname === '/watch') {
        const p = getPlayer();
        const s = p && p.getCurrentTime ? Math.floor(p.getCurrentTime()) : 0;
        if (s > 0) u.searchParams.set('t', s + 's');
        location.assign(u.toString());
      } else {
        location.reload();
      }
    } catch (e) {
      log('reload failed', e);
    }
  }

  function applyAuto() {
    clearTimeout(timer);
    runId++;
    removeQuality();
    if (location.pathname !== '/watch') return;
    const p = getPlayer();
    if (!p) return;
    // Prefer the player's own "Auto" entry; reload only as a last resort.
    menuSelect(p, 'auto').then((ok) => {
      setTimeout(removeQuality, 400);
      if (!ok) reloadAuto();
    });
  }

  function changeMode(q, announceChange) {
    lastMode = q;
    if (q) {
      writeQuality(q);
      announce = announceChange;
      schedule(0);
    } else {
      applyAuto();
    }
  }

  // ------------------------------------------------------------ player focus
  let focusDone = true;
  function tryFocus(n) {
    if (focusDone || !state.settings.focusPlayer) return;
    if (location.pathname !== '/watch' || document.hidden) return;
    if (isTyping(document.activeElement)) {
      focusDone = true;
      return;
    }
    const p = getPlayer();
    if (p && typeof p.focus === 'function') {
      p.focus({ preventScroll: true });
      if (p.contains(document.activeElement)) {
        focusDone = true;
        return;
      }
    }
    if (n < 10) setTimeout(() => tryFocus(n + 1), 300);
  }
  function armFocus() {
    focusDone = false;
    tryFocus(0);
  }

  // ---------------------------------------------------------------- messaging
  const post = (type, extra) =>
    window.postMessage({ source: TO_BRIDGE, type, ...extra }, location.origin);

  function cache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(state.settings));
    } catch (e) {
      log('cache write failed', e);
    }
  }

  function applySettings(incoming) {
    const prevFocus = state.settings.focusPlayer;
    mergeSettings(incoming);
    cache();
    applyStyle();
    if (state.settings.mode !== lastMode) changeMode(state.settings.mode, false);
    else if (state.settings.mode) schedule();
    if (state.settings.focusPlayer && !prevFocus) armFocus();
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    const d = e.data;
    if (!d || d.source !== FROM_BRIDGE || d.type !== 'settings') return;
    if (d.i18n && typeof d.i18n === 'object') {
      for (const k of Object.keys(state.i18n)) {
        if (typeof d.i18n[k] === 'string' && d.i18n[k]) state.i18n[k] = d.i18n[k];
      }
    }
    applySettings(d.settings);
  });

  // --------------------------------------------------------------- shortcuts
  window.addEventListener(
    'keydown',
    (e) => {
      try {
        if (e.repeat || e.isComposing) return;
        if (!(e.code in CODES)) return;
        if (!MODIFIER_OK[state.settings.modifier](e)) return;
        if (isTyping(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
        const q = CODES[e.code];
        state.settings.mode = q;
        cache();
        post('set-mode', { mode: q });
        toast(q ? fmt(state.i18n.toastPinned, { q }) : state.i18n.toastAuto);
        changeMode(q, true);
      } catch (err) {
        log('keydown failed', err);
      }
    },
    true,
  );

  // -------------------------------------------------------------------- boot
  if (state.settings.mode) writeQuality(state.settings.mode);

  window.addEventListener('yt-navigate-finish', () => {
    schedule();
    armFocus();
  });
  document.addEventListener('DOMContentLoaded', () => {
    applyStyle();
    schedule();
    armFocus();
  });
  document.addEventListener(
    'loadstart',
    (e) => {
      if (e.target && e.target.tagName === 'VIDEO') schedule();
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !focusDone) tryFocus(0);
  });

  applyStyle();
  post('ready');
})();
