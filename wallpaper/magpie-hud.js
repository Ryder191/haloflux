(function () {
  'use strict';

  const config = {
    enabled: !window.__magpieAutoFallback,
    url: 'http://127.0.0.1:17425/api/magpie/stats',
    pulseOnCall: true,
    pollMs: 1500,
    lang: 'zh',
    trafficMinutes: 30,
    matrixHours: 24,
  };

  function fmtWindowLabel(minutes, lang) {
    if (minutes >= 60 && minutes % 60 === 0) {
      const hrs = minutes / 60;
      return lang === 'en' ? `${hrs}H` : `${hrs}小时`;
    }
    return lang === 'en' ? `${minutes}M` : `${minutes}分钟`;
  }

  try {
    const sp = new URLSearchParams(window.location.search);
    if (window.__magpieAutoFallback) {
      config.enabled = window.location.protocol === 'file:' && sp.get('magpie') === '1';
    }
    const qp = sp.get('lang');
    if (qp === 'en' || qp === 'zh') config.lang = qp;
    const tm = Number(sp.get('trafficMin'));
    if (Number.isFinite(tm) && tm >= 10 && tm <= 360) config.trafficMinutes = Math.round(tm);
    const mh = Number(sp.get('matrixHours'));
    if (Number.isFinite(mh) && mh >= 4 && mh <= 24) config.matrixHours = Math.round(mh);
  } catch {}

  const I18N = {
    zh: {
      subtitleLive: 'MAGPIE 网关 → 实时 TOKEN 遥测',
      subtitleOffline: 'MAGPIE 遥测离线 · 请运行 START-TELEMETRY',
      kpiLabels: ['今日总 TOKEN', '今日输出', '缓存读取', '请求次数', '实时速度'],
      panelTitles: [
        'MAGPIE 实时调用流',
        'TOKEN 流体场 / 实时状态',
        '最新一次调用明细',
        '流量 / 延迟热力图',
        '今日模型 / TOKEN 占比',
        '实时波形 / 脉冲监测',
        '近期调用 / 输出速率',
        '模型活跃矩阵',
      ],
      panelCaps: {
        0: '左: Token 吞吐 · 右: 延迟/报错热点 · 底: 区间柱状图',
        1: '按今日消耗总量排序（前 6 模型）',
        2: '新请求到达时同步触发波形尖峰',
        3: '近 12 次调用客户端与速率能量条',
        4: '00:00 → 23:00 今日各模型每小时真实消耗热度',
      },
      diffTitle: (w) => `流量 / 延迟热力图（${w}）`,
      idxTitle: (h) => `模型活跃矩阵（×${h}小时）`,
      idxCap: (range) => `${range} 各模型每小时真实消耗热度`,
      diffLeft: (w) => `TOKEN 吞吐 (${w})`,
      diffRight: (w) => `延迟 / 报错 (${w})`,
      advTabs: ['待机 IDLE', '活跃 ACTIVE', '高峰 BURST'],
      advErrTab: '异常 ERR',
      statusBig: (req, tok) => `MAGPIE 实时 · ${req} 次请求 · ${tok} TOK`,
      statusSm: (inTok, outTok, hit, ttft) =>
        `输入 ${inTok} · 输出 ${outTok} · 缓存命中 ${hit}% · 首字 ${ttft}`,
      offlineBig: 'MAGPIE 遥测 · 未连接',
      offlineSm: (url) => `等待本地接口 ${url}`,
      calloutKey: (model, status) => `MAGPIE · ${model} · 状态 ${status}`,
      calloutVal: (inTok, outTok, cacheTok, rate) =>
        `输入 ${inTok} · 输出 ${outTok} · 缓存 ${cacheTok}${rate}`,
      feedTokens: (inTok, outTok) => `输入 ${inTok} / 输出 ${outTok}`,
      codeLines: (latest, allTime, fmtMs, fmtBytes, fmtTokens) => [
        ['模型', latest.model],
        ['来源', `${latest.agent} @ ${latest.provider}`],
        ['令牌', `输入=${latest.in} 输出=${latest.out}`],
        ['缓存', `读取=${latest.cacheRead} 写入=${latest.cacheWrite}`],
        ['思考', `${latest.reasoning || 0} tok`],
        ['延迟', `总计=${fmtMs(latest.ms)} 首字=${fmtMs(latest.ttftMs)}`],
        ['速率', `${latest.tokPerSec || 0} tok/s (流式 ${fmtMs(latest.flowMs)})`],
        ['流量', `上行=${fmtBytes(latest.upBytes)} 下行=${fmtBytes(latest.downBytes)}`],
        ['累计', `${fmtTokens(allTime && allTime.total)} tok (${(allTime && allTime.requests) || 0} 次)`],
      ],
      routeHeaders: ['模型', '次数', '总量', '占比'],
      waiting: '等待数据',
      idle: '空闲',
    },
    en: {
      subtitleLive: 'MAGPIE GATEWAY → LIVE TOKEN TELEMETRY',
      subtitleOffline: 'MAGPIE TELEMETRY OFFLINE · RUN START-TELEMETRY',
      kpiLabels: ['TODAY TOKENS', 'OUTPUT', 'CACHE READ', 'REQUESTS', 'SPEED'],
      panelTitles: [
        'MAGPIE LIVE FEED',
        'TOKEN FLOW FIELD / STATUS',
        'LATEST CALL TELEMETRY',
        'TRAFFIC / LATENCY MAP',
        'MODELS / TOKEN SHARE',
        'VALIDATION / SAMPLE BUFFER',
        'RECENT CALLS / SPEED',
        'MODEL ACTIVITY MATRIX',
      ],
      panelCaps: {
        0: 'left: token load · right: latency/errors · bottom: window bars',
        1: 'ranked by today total tokens (top 6)',
        2: 'spikes on every new Magpie request',
        3: 'last 12 calls · client & speed bars',
        4: '00:00 → 23:00 hourly token heatmap per model today',
      },
      diffTitle: (w) => `TRAFFIC / LATENCY MAP (${w})`,
      idxTitle: (h) => `MODEL ACTIVITY MATRIX (×${h}H)`,
      idxCap: (range) => `${range} hourly token heatmap per model`,
      diffLeft: (w) => `TOKEN LOAD (${w})`,
      diffRight: (w) => `LATENCY / ERR (${w})`,
      advTabs: ['IDLE', 'ACTIVE', 'BURST'],
      advErrTab: 'ERROR',
      statusBig: (req, tok) => `MAGPIE LIVE · ${req} REQ · ${tok} TOK`,
      statusSm: (inTok, outTok, hit, ttft) =>
        `in ${inTok} · out ${outTok} · cache ${hit}% · TTFT ${ttft}`,
      offlineBig: 'MAGPIE TELEMETRY · OFFLINE',
      offlineSm: (url) => `waiting for ${url}`,
      calloutKey: (model, status) => `MAGPIE · ${model} · ${status}`,
      calloutVal: (inTok, outTok, cacheTok, rate) =>
        `in ${inTok} · out ${outTok} · c ${cacheTok}${rate}`,
      feedTokens: (inTok, outTok) => `in ${inTok} / out ${outTok}`,
      codeLines: (latest, allTime, fmtMs, fmtBytes, fmtTokens) => [
        ['model', latest.model],
        ['agent', `${latest.agent} @ ${latest.provider}`],
        ['tokens', `in=${latest.in} out=${latest.out}`],
        ['cache', `read=${latest.cacheRead} write=${latest.cacheWrite}`],
        ['reason', `${latest.reasoning || 0} tok`],
        ['latency', `total=${fmtMs(latest.ms)} ttft=${fmtMs(latest.ttftMs)}`],
        ['speed', `${latest.tokPerSec || 0} tok/s (flow ${fmtMs(latest.flowMs)})`],
        ['traffic', `up=${fmtBytes(latest.upBytes)} down=${fmtBytes(latest.downBytes)}`],
        ['alltime', `${fmtTokens(allTime && allTime.total)} tok (${(allTime && allTime.requests) || 0} req)`],
      ],
      routeHeaders: ['MODEL', 'REQ', 'TOKENS', 'SHARE'],
      waiting: 'waiting',
      idle: 'idle',
    },
  };

  function dict() {
    return I18N[config.lang === 'en' ? 'en' : 'zh'];
  }

  let timer = null;
  let lastSeq = null;
  let inFlight = false;
  let lastSnapshot = null;
  let origCaptured = false;
  const orig = {
    subtitle: '',
    kpiLabels: [],
    panelTitles: [],
    panelCaps: [],
  };

  function esc(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtTokens(value) {
    const num = Number(value) || 0;
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return String(Math.round(num));
  }

  function fmtMs(value) {
    const num = Number(value) || 0;
    if (num >= 1000) return (num / 1000).toFixed(1) + 's';
    return Math.round(num) + 'ms';
  }

  function fmtBytes(value) {
    const num = Number(value) || 0;
    if (num >= 1048576) return (num / 1048576).toFixed(1) + 'MB';
    if (num >= 1024) return (num / 1024).toFixed(1) + 'KB';
    return Math.round(num) + 'B';
  }

  function shortModel(name) {
    const str = String(name || 'unknown');
    return str.length > 18 ? str.slice(0, 17) + '…' : str;
  }

  function captureOriginals() {
    if (origCaptured) return;
    origCaptured = true;
    const sub = document.querySelector('header .brand p');
    if (sub) orig.subtitle = sub.textContent || '';
    orig.kpiLabels = [...document.querySelectorAll('header .kpi .k')].map((el) => el.textContent || '');
    orig.panelTitles = [...document.querySelectorAll('.panels .p h3')].map((el) => el.textContent || '');
    orig.panelCaps = [...document.querySelectorAll('.panels .p .cap')].map((el) => el.textContent || '');
  }

  function applyLiveTitles(isLive, statusNote) {
    captureOriginals();
    const t = dict();
    const sub = document.querySelector('header .brand p');
    if (sub) {
      sub.textContent = isLive
        ? t.subtitleLive
        : statusNote || t.subtitleOffline;
    }

    const kpiLabels = document.querySelectorAll('header .kpi .k');
    kpiLabels.forEach((el, idx) => {
      if (t.kpiLabels[idx]) el.textContent = t.kpiLabels[idx];
    });

    const panelTitles = document.querySelectorAll('.panels .p h3');
    const winLabel = fmtWindowLabel(config.trafficMinutes, config.lang);
    panelTitles.forEach((el, idx) => {
      if (idx === 3) el.textContent = t.diffTitle(winLabel);
      else if (idx === 7) el.textContent = t.idxTitle(config.matrixHours);
      else if (t.panelTitles[idx]) el.textContent = t.panelTitles[idx];
    });

    const panelCaps = document.querySelectorAll('.panels .p .cap');
    const rangeText =
      (lastSnapshot && lastSnapshot.matrixRangeLabel) || '00:00 → 23:00';
    panelCaps.forEach((el, idx) => {
      if (idx === 4) el.textContent = t.idxCap(rangeText);
      else if (t.panelCaps[idx]) el.textContent = t.panelCaps[idx];
    });
  }

  function restoreOriginals() {
    if (!origCaptured) return;
    const sub = document.querySelector('header .brand p');
    if (sub) sub.textContent = orig.subtitle;
    document.querySelectorAll('header .kpi .k').forEach((el, idx) => {
      if (orig.kpiLabels[idx] != null) el.textContent = orig.kpiLabels[idx];
    });
    document.querySelectorAll('.panels .p h3').forEach((el, idx) => {
      if (orig.panelTitles[idx] != null) el.textContent = orig.panelTitles[idx];
    });
    document.querySelectorAll('.panels .p .cap').forEach((el, idx) => {
      if (orig.panelCaps[idx] != null) el.textContent = orig.panelCaps[idx];
    });
    const advOrig = ['ADVECT', 'PROJECT', 'RENDER'];
    document.querySelectorAll('#advBtns span').forEach((el, idx) => {
      if (advOrig[idx]) el.textContent = advOrig[idx];
      el.classList.remove('active', 'burst');
    });
  }

  function renderSnapshot(data) {
    lastSnapshot = data;
    const t = dict();
    const today = data.today || {};
    const latest = data.latest;
    const models = Array.isArray(data.models) ? data.models : [];
    const recent = Array.isArray(data.recent) ? data.recent : [];

    applyLiveTitles(true);

    const k0 = document.getElementById('k0');
    const k1 = document.getElementById('k1');
    const k2 = document.getElementById('k2');
    const k3 = document.getElementById('k3');
    const k4 = document.getElementById('k4');
    const speedVal = today.lastTokPerSec || today.avgTokPerSec || 0;

    if (k0) k0.textContent = fmtTokens(today.total);
    if (k1) k1.textContent = fmtTokens(today.output);
    if (k2) k2.textContent = fmtTokens(today.cacheRead);
    if (k3) k3.textContent = String(today.requests || 0);
    if (k4) k4.textContent = speedVal > 0 ? speedVal.toFixed(0) + ' t/s' : '--';

    const segs = document.querySelectorAll('.kpi .seg i');
    const okRate = today.requests > 0 ? (today.okCount / today.requests) * 100 : 100;
    const outShare = today.total > 0 ? Math.min(100, Math.max(8, (today.output / Math.max(today.input + today.output, 1)) * 100)) : 10;
    const cacheHit = Math.min(100, Math.max(5, Number(today.cacheHitRatio) || 0));
    const speedPct = Math.min(100, Math.max(8, (speedVal / 120) * 100));
    const reqPct = Math.min(100, Math.max(10, (today.requests / 200) * 100));
    const widths = [reqPct, outShare, cacheHit, okRate, speedPct];
    segs.forEach((seg, idx) => {
      if (widths[idx] != null) seg.style.width = Math.round(widths[idx]) + '%';
    });

    const stBig = document.getElementById('stBig');
    const stSm = document.querySelector('.ov.status .sm');
    if (stBig) {
      stBig.textContent = t.statusBig(today.requests || 0, fmtTokens(today.total));
    }
    if (stSm) {
      stSm.textContent = t.statusSm(
        fmtTokens(today.input),
        fmtTokens(today.output),
        today.cacheHitRatio || 0,
        fmtMs(today.avgTtftMs)
      );
    }

    const chkK = document.getElementById('chkK');
    const chkV = document.getElementById('chkV');
    const chkEl = document.getElementById('chk');
    if (chkEl) chkEl.style.opacity = 1;
    if (latest && chkK && chkV) {
      chkK.textContent = t.calloutKey(shortModel(latest.model), latest.status || 200);
      const rateTxt = latest.tokPerSec > 0 ? ` · ${latest.tokPerSec} t/s` : '';
      chkV.textContent = t.calloutVal(
        fmtTokens(latest.in),
        fmtTokens(latest.out),
        fmtTokens(latest.cacheRead),
        rateTxt
      );
    }

    const feedEl = document.getElementById('feed');
    if (feedEl) {
      const rows = recent.slice(-14).map((item) => {
        const ok = item.status >= 200 && item.status < 300;
        const badgeCls = ok ? 'read' : 'qa';
        const badgeText = item.status || 'OK';
        return `<div><span class="n">${esc(item.timeStr)}</span><span class="vb ${badgeCls}">${esc(badgeText)}</span>${esc(shortModel(item.model))} · ${esc(t.feedTokens(fmtTokens(item.in), fmtTokens(item.out)))}</div>`;
      });
      feedEl.innerHTML = rows.join('');
    }

    const codeEl = document.getElementById('code');
    if (codeEl && latest) {
      const lines = t.codeLines(latest, data.allTime, fmtMs, fmtBytes, fmtTokens);
      codeEl.innerHTML = lines
        .map(
          (pair, idx) =>
            `<div><span class="ln">${String(idx + 1).padStart(3, '0')}</span><span class="op">${esc(pair[0])} = </span><span class="fn">${esc(pair[1])}</span></div>`
        )
        .join('');
    }

    const routesEl = document.getElementById('routes');
    if (routesEl) {
      let html = t.routeHeaders.map((h) => `<span class="h">${esc(h)}</span>`).join('');
      const list = models.slice(0, 6);
      if (list.length === 0) {
        html += `<span class="nm">${esc(t.waiting)}</span><span><span class="chip">0</span></span><span><span class="chip">0</span></span><span><span class="chip">0%</span></span>`;
      } else {
        list.forEach((item, idx) => {
          const chipCls = idx === 0 ? 'pk' : idx < 3 ? 'done' : 'on';
          html += `<span class="nm">${esc(shortModel(item.name))}</span>`;
          html += `<span><span class="chip done">${esc(item.requests)}</span></span>`;
          html += `<span><span class="chip on">${esc(fmtTokens(item.total))}</span></span>`;
          html += `<span><span class="chip ${chipCls}">${esc(item.share)}%</span></span>`;
        });
      }
      routesEl.innerHTML = html;
    }

    const agEl = document.getElementById('agents');
    if (agEl) {
      const rows = [...agEl.children];
      const recent12 = recent.slice(-12).reverse();
      rows.forEach((row, idx) => {
        const item = recent12[idx];
        const idEl = row.children[0];
        const rlEl = row.children[1];
        const cells = row.children[2] ? row.children[2].children : [];
        const stEl = row.children[3];
        if (!item) {
          if (idEl) idEl.textContent = String(idx + 1).padStart(2, '0');
          if (rlEl) rlEl.textContent = t.idle;
          for (let k = 0; k < cells.length; k++) cells[k].style.background = '#1d1f24';
          if (stEl) {
            stEl.textContent = '--';
            stEl.className = 'st';
          }
          return;
        }
        const ok = item.status >= 200 && item.status < 300;
        const level = Math.max(1, Math.min(6, Math.ceil((item.tokPerSec || 20) / 20)));
        const col = ok ? (idx === 0 ? '#f0a6c6' : '#98e0cf') : '#f0a6c6';
        if (idEl) idEl.textContent = item.timeStr.slice(3);
        if (rlEl) rlEl.textContent = item.agent.slice(0, 6);
        for (let k = 0; k < cells.length; k++) {
          cells[k].style.background = k < level ? col : '#1d1f24';
        }
        if (stEl) {
          stEl.textContent = item.tokPerSec > 0 ? `${Math.round(item.tokPerSec)}t/s` : fmtMs(item.ms);
          stEl.className = 'st' + (idx === 0 ? ' w' : '');
        }
      });
    }
  }

  function renderOffline() {
    const t = dict();
    applyLiveTitles(false, t.subtitleOffline);
    const stBig = document.getElementById('stBig');
    const stSm = document.querySelector('.ov.status .sm');
    if (stBig) stBig.textContent = t.offlineBig;
    if (stSm) stSm.textContent = t.offlineSm(config.url);
  }

  async function pollOnce() {
    if (!config.enabled || window.__wpPaused || inFlight) return;
    inFlight = true;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const abortTimer = controller ? setTimeout(() => controller.abort(), 3000) : null;
    try {
      const sep = config.url.includes('?') ? '&' : '?';
      const reqUrl = `${config.url}${sep}trafficMin=${encodeURIComponent(config.trafficMinutes)}&matrixHours=${encodeURIComponent(config.matrixHours)}`;
      const fetchOpts = { cache: 'no-store' };
      if (controller) fetchOpts.signal = controller.signal;
      const res = await fetch(reqUrl, fetchOpts);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data || !data.ok || data.fileExists === false) throw new Error('Usage data unavailable');
      window.__magpieActive = true;
      renderSnapshot(data);
      if (lastSeq !== null && data.seq > lastSeq && config.pulseOnCall) {
        if (typeof window.__haloPulse === 'function') {
          window.__haloPulse(data.latest);
        }
      }
      if (lastSeq !== null && data.seq > lastSeq) {
        advBurst = 1.0;
      }
      lastSeq = data.seq;
    } catch {
      if (!lastSnapshot && !window.__magpieAutoFallback) {
        window.__magpieActive = true;
        renderOffline();
      }
    } finally {
      if (abortTimer) clearTimeout(abortTimer);
      inFlight = false;
    }
  }

  function restartPolling() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (!config.enabled) {
      window.__magpieActive = false;
      lastSnapshot = null;
      lastSeq = null;
      restoreOriginals();
      return;
    }
    pollOnce();
    timer = setInterval(pollOnce, config.pollMs);
  }

  window.__magpieHud = {
    configure(next) {
      if (!next) return;
      if (typeof next.enabled === 'boolean') config.enabled = next.enabled;
      if (typeof next.url === 'string' && next.url.trim()) config.url = next.url.trim();
      if (typeof next.pulseOnCall === 'boolean') config.pulseOnCall = next.pulseOnCall;
      if (next.lang === 'zh' || next.lang === 'en') config.lang = next.lang;
      if (Number.isFinite(Number(next.trafficMinutes)) && Number(next.trafficMinutes) >= 10) {
        config.trafficMinutes = Math.round(Number(next.trafficMinutes));
      }
      if (Number.isFinite(Number(next.matrixHours)) && Number(next.matrixHours) >= 4) {
        config.matrixHours = Math.round(Number(next.matrixHours));
      }
      if (config.enabled && lastSnapshot) renderSnapshot(lastSnapshot);
      restartPolling();
    },
    refresh: pollOnce,
  };

  const CANVAS_FONT = 'ui-monospace,"Cascadia Mono","SF Mono",Consolas,monospace';

  let advParticles = [];
  let advLastW = 0;
  let advLastH = 0;
  let advBurst = 0;
  let advPhase = 0;

  function pickParticleKind() {
    const latest = lastSnapshot && lastSnapshot.latest;
    const today = lastSnapshot && lastSnapshot.today;
    const inV = latest ? latest.in : (today ? today.input : 1);
    const outV = latest ? (latest.out + (latest.reasoning || 0)) * 8 : (today ? today.output * 8 : 1);
    const cacheV = latest ? latest.cacheRead * 0.18 : (today ? today.cacheRead * 0.18 : 1);
    const sum = Math.max(1, inV + outV + cacheV);
    const r = Math.random() * sum;
    if (r < outV) return 'out';
    if (r < outV + inV) return 'in';
    return 'cache';
  }

  function ensureAdvParticles(w, h) {
    if (advParticles.length && Math.abs(w - advLastW) < 4 && Math.abs(h - advLastH) < 4) return;
    advLastW = w;
    advLastH = h;
    advParticles = Array.from({ length: 240 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      life: 0.6 + Math.random() * 2.8,
      kind: pickParticleKind(),
    }));
  }

  function syncAdvTabs() {
    const btns = document.querySelectorAll('#advBtns span');
    if (btns.length < 3) return;
    const t = dict();
    const latest = lastSnapshot && lastSnapshot.latest;
    const ageSec = latest && latest.t ? (Date.now() - new Date(latest.t).getTime()) / 1000 : 9999;
    const isErr = !!(latest && latest.status >= 400 && ageSec < 45);
    const isBurst =
      isErr ||
      advBurst > 0.35 ||
      !!(latest && ageSec < 20 && (latest.total >= 150000 || latest.ms >= 20000));
    const isActive = !isBurst && ageSec < 45;

    const activeIdx = isBurst ? 2 : isActive ? 1 : 0;
    btns[0].textContent = t.advTabs[0];
    btns[1].textContent = t.advTabs[1];
    btns[2].textContent = isErr ? t.advErrTab : t.advTabs[2];

    btns.forEach((btn, idx) => {
      btn.classList.toggle('on', idx === activeIdx);
      btn.classList.toggle('active', idx === 1 && activeIdx === 1);
      btn.classList.toggle('burst', idx === 2 && activeIdx === 2);
    });
  }

  window.__drawMagpieAdv = function (canvas, dt, elapsed) {
    const ctx = canvas.x;
    const w = canvas.w;
    const h = canvas.h;
    if (!ctx || !w || !h) return;
    ensureAdvParticles(w, h);

    advBurst = Math.max(0, advBurst - dt * 0.55);
    const latest = lastSnapshot && lastSnapshot.latest;
    const ageSec = latest && latest.t ? (Date.now() - new Date(latest.t).getTime()) / 1000 : 9999;
    const tokRate = latest && ageSec < 45 ? (latest.tokPerSec || 25) : 0;
    const speedMult = (ageSec < 45 ? 0.9 + Math.min(2.8, tokRate / 55) : 0.45) + advBurst * 2.6;
    advPhase += dt * (0.5 + speedMult * 0.35);

    ctx.fillStyle = advBurst > 0.15 ? 'rgba(14,15,18,0.16)' : 'rgba(14,15,18,0.24)';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(120,125,135,0.22)';
    for (let gx = 6; gx < w; gx += 14) {
      for (let gy = 6; gy < h; gy += 14) ctx.fillRect(gx, gy, 1, 1);
    }

    const isErr = !!(latest && latest.status >= 400 && ageSec < 45);
    const groups = { cache: [], in: [], out: [] };
    const stepBase = 24 * speedMult * dt;
    const tailLen = 2.5 + speedMult * 3.2;

    for (let i = 0; i < advParticles.length; i++) {
      const p = advParticles[i];
      const angle =
        Math.sin(p.y * 0.045 + advPhase) * 0.7 +
        Math.cos(p.x * 0.025 - advPhase * 0.7) * 0.45;
      const vx = Math.cos(angle) * stepBase + stepBase * 0.55;
      const vy = Math.sin(angle) * stepBase;
      const nx = p.x + vx;
      const ny = p.y + vy;
      const k = isErr && i % 3 === 0 ? 'out' : p.kind;
      groups[k].push(p.x, p.y, nx + (vx > 0 ? tailLen : -tailLen) * 0.45, ny + vy * 0.45);
      p.x = nx;
      p.y = ny;
      p.life -= dt * (0.7 + speedMult * 0.25);
      if (p.life < 0 || p.x < -4 || p.x > w + 4 || p.y < -4 || p.y > h + 4) {
        p.x = Math.random() < 0.65 ? Math.random() * w * 0.2 : Math.random() * w;
        p.y = Math.random() * h;
        p.life = 0.8 + Math.random() * 2.6;
        p.kind = pickParticleKind();
      }
    }

    const styles = {
      cache: { col: 'rgba(152,224,207,0.78)', lw: 0.95 },
      in: { col: 'rgba(232,236,244,0.72)', lw: 0.85 },
      out: { col: 'rgba(240,166,198,0.88)', lw: 1.15 },
    };
    ['cache', 'in', 'out'].forEach((k) => {
      const pts = groups[k];
      if (!pts.length) return;
      ctx.strokeStyle = styles[k].col;
      ctx.lineWidth = styles[k].lw + advBurst * 0.4;
      ctx.beginPath();
      for (let j = 0; j < pts.length; j += 4) {
        ctx.moveTo(pts[j], pts[j + 1]);
        ctx.lineTo(pts[j + 2], pts[j + 3]);
      }
      ctx.stroke();
    });

    syncAdvTabs();
  };

  window.__drawMagpieDiff = function (canvas, elapsed) {
    const ctx = canvas.x;
    const w = canvas.w;
    const h = canvas.h;
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);

    const t = dict();
    const series =
      lastSnapshot && Array.isArray(lastSnapshot.minuteSeries) && lastSnapshot.minuteSeries.length
        ? lastSnapshot.minuteSeries
        : Array.from({ length: 30 }, () => ({ tokens: 0, requests: 0, avgMs: 0, errCount: 0 }));
    const cols = series.length;
    const rows = 8;
    const gap = 8;
    const mapW = (w - gap) / 2;
    const mapH = h * 0.66;
    const headH = 12;
    const cw = mapW / cols;
    const ch = (mapH - headH) / rows;
    const maxTok = Math.max(1, ...series.map((s) => s.tokens));
    const maxMs = Math.max(8000, ...series.map((s) => s.avgMs));

    ctx.font = `700 8px ${CANVAS_FONT}`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#8b909a';
    const winTag = fmtWindowLabel(config.trafficMinutes, 'en');
    ctx.fillText(t.diffLeft(winTag), 0, 0);
    ctx.fillText(t.diffRight(winTag), mapW + gap, 0);

    for (let i = 0; i < cols; i++) {
      const item = series[i];
      const tokNorm = item.tokens > 0 ? Math.pow(item.tokens / maxTok, 0.55) : 0;
      const tokLit = Math.round(tokNorm * rows);
      const msNorm = item.avgMs > 0 ? Math.min(1, item.avgMs / maxMs) : 0;
      const msLit = item.errCount > 0 ? Math.max(3, Math.round(msNorm * rows)) : Math.round(msNorm * rows);

      for (let r = 0; r < rows; r++) {
        const fromBottom = rows - 1 - r;
        const y = headH + r * ch;
        if (fromBottom < tokLit) {
          const intensity = 0.35 + 0.65 * ((fromBottom + 1) / rows);
          ctx.fillStyle = fromBottom >= rows - 2 ? `rgba(152,224,207,${intensity})` : `rgba(215,220,230,${intensity * 0.85})`;
        } else {
          ctx.fillStyle = '#17191f';
        }
        ctx.fillRect(i * cw, y, Math.max(1, cw - 1), Math.max(1, ch - 1));

        if (fromBottom < msLit) {
          const hot = item.errCount > 0 || item.avgMs >= 18000;
          const alpha = 0.4 + 0.6 * ((fromBottom + 1) / rows);
          ctx.fillStyle = hot ? `rgba(240,166,198,${alpha})` : `rgba(170,176,188,${alpha * 0.8})`;
        } else {
          ctx.fillStyle = '#17191f';
        }
        ctx.fillRect(mapW + gap + i * cw, y, Math.max(1, cw - 1), Math.max(1, ch - 1));
      }
    }

    const barY = mapH + 5;
    const barH = Math.max(8, h - barY);
    const barW = w / cols;
    ctx.fillStyle = '#1f222a';
    ctx.fillRect(0, h - 1, w, 1);

    for (let i = 0; i < cols; i++) {
      const item = series[i];
      const ratio = item.tokens > 0 ? Math.pow(item.tokens / maxTok, 0.6) : 0;
      const bh = item.tokens > 0 ? Math.max(2, ratio * (barH - 2)) : 1;
      const isNow = i === cols - 1;
      if (item.errCount > 0) ctx.fillStyle = '#f0a6c6';
      else if (isNow && item.tokens > 0) ctx.fillStyle = '#98e0cf';
      else if (ratio > 0.72) ctx.fillStyle = '#f0a6c6';
      else if (item.tokens > 0) ctx.fillStyle = '#9aa0ab';
      else ctx.fillStyle = '#252830';
      ctx.fillRect(i * barW, barY + barH - bh, Math.max(1, barW - 1.5), bh);
    }
  };

  window.__drawMagpieIdx = function (canvas, elapsed) {
    const ctx = canvas.x;
    const w = canvas.w;
    const h = canvas.h;
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);

    const list =
      lastSnapshot && Array.isArray(lastSnapshot.modelMatrix) && lastSnapshot.modelMatrix.length
        ? lastSnapshot.modelMatrix.slice(0, 7)
        : [];
    const rows = Math.max(list.length, 6);
    const cols = Math.max(
      4,
      Math.min(24, (lastSnapshot && lastSnapshot.matrixHours) || config.matrixHours || 24)
    );
    const lx = Math.min(76, Math.max(54, w * 0.2));
    const rx = 38;
    const cw = (w - lx - rx) / cols;
    const ch = h / rows;
    const nowHour =
      lastSnapshot && typeof lastSnapshot.matrixNowIndex === 'number'
        ? lastSnapshot.matrixNowIndex
        : Math.min(cols - 1, new Date().getHours());
    const scan = Math.floor((elapsed * 4) % cols);

    let maxCell = 1;
    list.forEach((m) => {
      (m.hours || []).forEach((v) => {
        if (v > maxCell) maxCell = v;
      });
    });

    ctx.font = `600 8px ${CANVAS_FONT}`;
    ctx.textBaseline = 'middle';

    for (let r = 0; r < rows; r++) {
      const item = list[r];
      const yc = r * ch + ch / 2;
      const label = item ? (item.name.length > 10 ? item.name.slice(0, 9) + '…' : item.name) : '--';
      ctx.fillStyle = item ? '#9ea3ad' : '#3d4149';
      ctx.fillText(label, 0, yc);

      for (let c = 0; c < cols; c++) {
        const val = item && item.hours ? item.hours[c] || 0 : 0;
        const norm = val > 0 ? Math.pow(val / maxCell, 0.5) : 0;
        if (norm > 0.72) ctx.fillStyle = '#f0a6c6';
        else if (norm > 0.4) ctx.fillStyle = 'rgba(240,166,198,0.55)';
        else if (norm > 0.15) ctx.fillStyle = '#6f7785';
        else if (val > 0) ctx.fillStyle = '#3c404a';
        else ctx.fillStyle = '#191b21';

        if (c === nowHour) {
          ctx.fillStyle = val > 0 ? '#98e0cf' : '#2f343f';
        } else if (c === scan && val > 0) {
          ctx.fillStyle = '#ffffff';
        }
        ctx.fillRect(lx + c * cw, r * ch + 1.5, Math.max(1, cw - 1.2), Math.max(2, ch - 3));
      }

      if (item) {
        ctx.fillStyle = item.errCount > 0 ? '#f0a6c6' : '#98e0cf';
        ctx.fillText(String(item.requests), w - rx + 5, yc);
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', restartPolling);
  } else {
    restartPolling();
  }
})();
