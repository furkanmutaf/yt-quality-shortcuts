(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const BOOLS = ['toast', 'blockCodecs', 'reduceEffects', 'focusPlayer', 'debug'];
  let flashTimer = 0;

  function renderKeys(s) {
    const tbl = $('keys');
    tbl.textContent = '';
    for (const [digit, q] of YTQK.KEYMAP) {
      const tr = tbl.insertRow();
      tr.insertCell().textContent = q ? q + 'p' : YTQK.t('modeAuto');
      const kbd = document.createElement('kbd');
      kbd.textContent = YTQK.MODIFIER_LABEL[s.modifier] + ' + ' + digit;
      tr.insertCell().appendChild(kbd);
    }
  }

  function fill(s) {
    $('modifier').value = s.modifier;
    for (const k of BOOLS) $(k).checked = s[k];
    $('codec-note').hidden = !(s.blockCodecs && s.mode > 1080);
    renderKeys(s);
  }

  function flash() {
    const el = $('saved');
    el.classList.add('on');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => el.classList.remove('on'), 1200);
  }

  async function onChange() {
    const patch = { modifier: $('modifier').value };
    for (const k of BOOLS) patch[k] = $(k).checked;
    fill(await YTQK.save(patch));
    flash();
  }

  YTQK.localize();
  YTQK.load().then(fill);
  $('modifier').addEventListener('change', onChange);
  for (const k of BOOLS) $(k).addEventListener('change', onChange);
  $('reset').addEventListener('click', async () => {
    const { mode, ...rest } = YTQK.DEFAULTS; // keep the pinned quality
    void mode;
    fill(await YTQK.save(rest));
    flash();
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'local' && c[YTQK.KEY]) fill(YTQK.sanitize(c[YTQK.KEY].newValue));
  });
})();
