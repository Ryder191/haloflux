/*!
 * HALOFLUX - Copyright (c) 2026 Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT). All rights reserved.
 * Licensed under the PolyForm Noncommercial License 1.0.0 (see LICENSE).
 * Noncommercial use only. ANY COMMERCIAL USE IS STRICTLY PROHIBITED.
 * 仅限非商业用途，严格禁止任何商业用途。转载或二创须保留本声明并注明出处。
 */
/* =========================================================
   HALOFLUX — Wallpaper Engine bridge
   属性由 project.json 的 general.properties 定义：
   预设 / 节拍 / 柔光 / 圆环转速 / 光束辉光 / 扫描线 / 界面 / 音乐 / 音量
   在普通浏览器里打开时用下面的默认值，方便预览
   ========================================================= */
(function () {
  'use strict';
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

  const DEFAULTS = {
    preset: 'MINE',
    tempo: 0.6,
    glow: 1.1,
    ringSpeed: 0.6,
    beamGlow: 2.6,
    camera: true,
    camZoom: 1,
    showui: true,
    scanlines: false,
    music: true,
    volume: 55,
    magpie: true,
    magpieUrl: 'http://127.0.0.1:17425/api/magpie/stats',
    magpiePulse: true,
    magpieModelColor: (function () {
      try {
        const q = new URLSearchParams(window.location.search).get('modelColor');
        if (q === '1' || q === 'true') return true;
      } catch (e) { }
      return false;
    })(),
    modelColors: {
      gpt: '1 1 1',
      gemini: '0.26 0.52 0.96',
      claude: '0.85 0.47 0.34',
      grok: '0.72 0.75 0.80'
    },
    taskbarPad: 56,
    trafficWindow: 30,
    matrixHours: 24,
    magpieLang: (function () {
      try {
        const q = new URLSearchParams(window.location.search).get('lang');
        if (q === 'en' || q === 'zh') return q;
      } catch (e) { }
      return 'zh';
    })()
  };
  const P = { ...DEFAULTS };
  let wired = false;
  let lastPreset = null;
  let lastShowUI = null;
  let lastTaskbarPad = null;
  let uiResizeTimer = null;

  function hasFn(n) { return typeof window[n] === 'function'; }

  /* ---------- 参数 ---------- */
  function applyParams(forcePreset) {
    if ((forcePreset || lastPreset !== P.preset) && hasFn('loadPreset')) {
      lastPreset = P.preset;
      try { loadPreset(P.preset, null); } catch (e) { }
    }
    if (!hasFn('setParam')) return;
    const set = (k, v) => { try { setParam(k, v, true); } catch (e) { } };
    set('tempo', P.tempo);
    set('glow', P.glow);
    set('ringSpeed', P.ringSpeed);
    set('beamGlow', P.beamGlow);
    set('scan', P.scanlines ? 1 : 0);
    set('camera', P.camera ? 1 : 0);
    set('camZoom', P.camZoom);
  }

  /* ---------- 界面：默认只留中间的圆环 ---------- */
  function applyUI(force) {
    const show = !!P.showui;
    const pad = Math.max(0, Math.round(P.taskbarPad));
    document.body.classList.toggle('noscan', !P.scanlines);
    window.__wpShowUI = show;
    if (!force && lastShowUI === show && lastTaskbarPad === pad) return;
    const layoutChanged = lastShowUI !== show || lastTaskbarPad !== pad;
    lastShowUI = show;
    lastTaskbarPad = pad;
    const app = document.querySelector('.app');
    document.documentElement.style.setProperty('--taskbar-pad', pad + 'px');
    // 不能用 display:none：面板里的小画布尺寸归零会让绘制循环卡死。
    // 改为脱离布局 + 不可见，尺寸保持不变。
    document.querySelectorAll('header, .panels').forEach(el => {
      el.style.position = show ? '' : 'absolute';
      el.style.left = el.style.right = show ? '' : '0';
      el.style.visibility = show ? '' : 'hidden';
      el.style.pointerEvents = show ? '' : 'none';
      if (el.tagName === 'HEADER') el.style.top = show ? '' : '0';
      else el.style.bottom = show ? '' : '0';
    });
    if (app) app.style.gridTemplateRows = show ? '' : 'minmax(0,1fr)';
    // 布局真的变化时才触发一次防抖重算
    if (layoutChanged && hasFn('resizeAll')) {
      clearTimeout(uiResizeTimer);
      uiResizeTimer = setTimeout(() => { requestAnimationFrame(() => resizeAll()); }, 80);
    }
  }

  /* ---------- 音乐 ---------- */
  function applyAudio() {
    if (!window.__bgm) return;
    window.__bgm.set(P.music);
    window.__bgm.setVol(P.volume);
  }

  let fromWE = false;
  function applyMagpie() {
    if (!window.__magpieHud) return;
    window.__magpieHud.configure({
      enabled: P.magpie,
      url: P.magpieUrl,
      pulseOnCall: P.magpiePulse,
      modelColor: P.magpieModelColor,
      modelColors: P.modelColors,
      fromWallpaperEngine: fromWE,
      lang: P.magpieLang,
      trafficMinutes: P.trafficWindow,
      matrixHours: P.matrixHours
    });
  }

  function applyAll() { applyParams(false); applyUI(true); applyAudio(); applyMagpie(); }

  /* ---------- Wallpaper Engine 回调 ---------- */
  window.wallpaperPropertyListener = {
    applyUserProperties(props) {
      if (!props) return;
      const firstWE = !fromWE;
      fromWE = true;
      let dirtyPreset = false;
      let dirtyParams = false;
      let dirtyUI = false;
      let dirtyAudio = false;
      let dirtyMagpie = firstWE;

      if (props.preset && props.preset.value) {
        const next = String(props.preset.value).toUpperCase();
        if (next !== P.preset) { P.preset = next; dirtyPreset = true; dirtyParams = true; }
      }
      if (props.tempo) { P.tempo = num(props.tempo.value, DEFAULTS.tempo); dirtyParams = true; }
      if (props.glow) { P.glow = num(props.glow.value, DEFAULTS.glow); dirtyParams = true; }
      if (props.ringspeed) { P.ringSpeed = num(props.ringspeed.value, DEFAULTS.ringSpeed); dirtyParams = true; }
      if (props.beamglow) { P.beamGlow = num(props.beamglow.value, DEFAULTS.beamGlow); dirtyParams = true; }
      if (props.camera) { P.camera = props.camera.value !== false; dirtyParams = true; }
      if (props.camzoom) { P.camZoom = num(props.camzoom.value, DEFAULTS.camZoom); dirtyParams = true; }
      if (props.showui) { P.showui = props.showui.value !== false; dirtyUI = true; }
      if (props.scanlines) { P.scanlines = props.scanlines.value !== false; dirtyParams = true; dirtyUI = true; }
      if (props.music) { P.music = props.music.value !== false; dirtyAudio = true; }
      if (props.volume) { P.volume = num(props.volume.value, DEFAULTS.volume); dirtyAudio = true; }
      if (props.magpie) { P.magpie = props.magpie.value !== false; dirtyMagpie = true; }
      if (props.magpie_url && typeof props.magpie_url.value === 'string' && props.magpie_url.value.trim()) {
        P.magpieUrl = props.magpie_url.value.trim(); dirtyMagpie = true;
      }
      if (props.magpie_pulse) { P.magpiePulse = props.magpie_pulse.value !== false; dirtyMagpie = true; }
      if (props.magpie_model_color) { P.magpieModelColor = props.magpie_model_color.value === true; dirtyMagpie = true; }
      if (props.color_gpt && typeof props.color_gpt.value === 'string') { P.modelColors = { ...P.modelColors, gpt: props.color_gpt.value }; dirtyMagpie = true; }
      if (props.color_gemini && typeof props.color_gemini.value === 'string') { P.modelColors = { ...P.modelColors, gemini: props.color_gemini.value }; dirtyMagpie = true; }
      if (props.color_claude && typeof props.color_claude.value === 'string') { P.modelColors = { ...P.modelColors, claude: props.color_claude.value }; dirtyMagpie = true; }
      if (props.color_grok && typeof props.color_grok.value === 'string') { P.modelColors = { ...P.modelColors, grok: props.color_grok.value }; dirtyMagpie = true; }
      if (props.taskbar_pad) { P.taskbarPad = num(props.taskbar_pad.value, DEFAULTS.taskbarPad); dirtyUI = true; }
      if (props.traffic_window && props.traffic_window.value != null) {
        const tv = Number(props.traffic_window.value);
        if (isFinite(tv) && tv >= 10) { P.trafficWindow = tv; dirtyMagpie = true; }
      }
      if (props.matrix_hours && props.matrix_hours.value != null) {
        const mv = Number(props.matrix_hours.value);
        if (isFinite(mv) && mv >= 4) { P.matrixHours = mv; dirtyMagpie = true; }
      }
      if (props.magpie_lang && typeof props.magpie_lang.value === 'string') {
        const lv = props.magpie_lang.value.toLowerCase();
        if (lv === 'zh' || lv === 'en') { P.magpieLang = lv; dirtyMagpie = true; }
      }
      wired = true;
      if (dirtyParams || dirtyPreset) applyParams(dirtyPreset);
      if (dirtyUI) applyUI(false);
      if (dirtyAudio) applyAudio();
      if (dirtyMagpie) applyMagpie();
    },
    setPaused(p) {
      window.__wpPaused = !!p;
      // 全屏游戏 / 其他程序遮挡时，音乐也一起停；恢复后再接着放
      const au = document.getElementById('bgmAudio');
      if (p) { if (au && !au.paused) au.pause(); }
      else if (P.music && window.__bgm) window.__bgm.kick();
    },
    setAudioMuted(m) {
      if (!window.__bgm) return;
      if (m) window.__bgm.set(false);
      else if (P.music) { window.__bgm.set(true); window.__bgm.setVol(P.volume); }
    }
  };

  /* ---------- 启动：先套默认，再等壁纸属性覆盖 ---------- */
  function boot() {
    applyAll();
    // 主脚本初始化较晚时再校一次
    setTimeout(() => { if (!wired) applyAll(); }, 500);
    // Wallpaper Engine 的浏览器允许自动播放；万一被拦就重试几次
    [1200, 3000, 6000].forEach(t => setTimeout(() => { if (window.__bgm) window.__bgm.kick(); }, t));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
