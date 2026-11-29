// Fails if any locale is missing keys that the default locale has.
const fs = require('fs');
const dir = '_locales';
const load = (l) => JSON.parse(fs.readFileSync(`${dir}/${l}/messages.json`, 'utf8'));
const base = Object.keys(load('en'));
let bad = false;
for (const l of fs.readdirSync(dir)) {
  const keys = new Set(Object.keys(load(l)));
  const missing = base.filter((k) => !keys.has(k));
  if (missing.length) {
    bad = true;
    console.error(`${l} is missing: ${missing.join(', ')}`);
  }
}
process.exit(bad ? 1 : 0);
