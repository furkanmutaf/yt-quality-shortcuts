(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const label = (q) => (q ? q + 'p' : YTQK.t('modeAuto'));

  function render(s) {
    $('badge').textContent = label(s.mode);
    $('hint').textContent = YTQK.MODIFIER_LABEL[s.modifier] + ' + 0-5';
    const grid = $('grid');
    grid.textContent = '';
    for (const [digit, q] of YTQK.KEYMAP) {
      const b = document.createElement('button');
      b.className = 'q';
      b.type = 'button';
      b.setAttribute('aria-pressed', String(s.mode === q));
      const name = document.createElement('strong');
      name.textContent = label(q);
      const key = document.createElement('kbd');
      key.textContent = String(digit);
      b.append(name, key);
      b.addEventListener('click', async () => render(await YTQK.save({ mode: q })));
      grid.appendChild(b);
    }
  }

  YTQK.localize();
  $('open-options').addEventListener('click', () => chrome.runtime.openOptionsPage());
  YTQK.load().then(render);
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'local' && c[YTQK.KEY]) render(YTQK.sanitize(c[YTQK.KEY].newValue));
  });
})();
