const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function initCfgSource(file) {
  const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const start = html.indexOf('// ---- initial state:');
  const end = html.indexOf('/* =========================================================', start);
  assert.notEqual(start, -1, `${file}: initCfg marker must exist`);
  assert.notEqual(end, -1, `${file}: BGM marker must exist after initCfg`);
  return html.slice(start, end);
}

function runInitCfg(source, { search, hash = '', saved, presets }) {
  const C = {};
  const context = {
    URLSearchParams,
    location: { search, hash },
    lsGet: () => saved,
    PRESETS: presets,
    C,
    curPreset: null,
    setParam(k, v) { C[k] = v; },
    panel: { classList: { add() {} } },
    syncPanel() {},
  };
  vm.runInNewContext(source, context);
  return context;
}

for (const file of ['lab.html', 'mobile.html']) {
  test(`${file}: ?preset= wins over values saved for the same preset`, () => {
    const ctx = runInitCfg(initCfgSource(file), {
      search: '?preset=a',
      saved: { preset: 'A', values: { speed: 0.9, glow: 0.9 } },
      presets: {
        A: { speed: 0.6, glow: 0.6 },
        B: { speed: 0.4, glow: 0.4 },
      },
    });

    assert.equal(ctx.curPreset, 'A');
    assert.deepEqual(ctx.C, { speed: 0.6, glow: 0.6 });
  });
}
