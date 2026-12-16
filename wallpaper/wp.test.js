const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function loadBridge() {
  const calls = [];
  const sandbox = {
    window: {
      __bgm: {
        set(v) { calls.push(['set', v]); },
        setVol(v) { calls.push(['setVol', v]); },
        kick() { calls.push(['kick']); }
      },
      addEventListener() {},
      removeEventListener() {}
    },
    document: {
      readyState: 'complete',
      querySelector() { return null; },
      querySelectorAll() { return []; },
      getElementById() { return null; },
      body: { classList: { toggle() {} } },
      addEventListener() {}
    },
    setTimeout() { return 0; },
    clearTimeout() {},
    requestAnimationFrame() { return 0; },
    console
  };
  vm.createContext(sandbox);
  const code = fs.readFileSync(path.join(__dirname, 'wp.js'), 'utf8');
  vm.runInContext(code, sandbox, { filename: 'wp.js' });
  return { listener: sandbox.window.wallpaperPropertyListener, calls };
}

test('applyUserProperties keeps music muted after setAudioMuted(true)', () => {
  const { listener, calls } = loadBridge();
  calls.length = 0;
  listener.setAudioMuted(true);
  const afterMute = calls.filter(c => c[0] === 'set');
  assert.deepEqual(afterMute, [['set', false]], 'setAudioMuted(true) must turn music off');

  calls.length = 0;
  listener.applyUserProperties({ tempo: { value: 1.2 } });
  const sets = calls.filter(c => c[0] === 'set');
  assert.ok(
    sets.length > 0 && sets.every(c => c[1] === false),
    'changing a wallpaper property while muted must not resume music, got ' + JSON.stringify(sets)
  );
});
