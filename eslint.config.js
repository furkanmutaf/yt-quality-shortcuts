const js = require('@eslint/js');

const browser = {
  window: 'readonly', document: 'readonly', location: 'readonly',
  localStorage: 'readonly', console: 'readonly', setTimeout: 'readonly',
  clearTimeout: 'readonly', URL: 'readonly', Promise: 'readonly',
  globalThis: 'readonly', chrome: 'readonly', YTQK: 'readonly',
};

module.exports = [
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: browser },
  },
  {
    files: ['scripts/**/*.js', 'eslint.config.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: { require: 'readonly', process: 'readonly', console: 'readonly' },
    },
  },
];
