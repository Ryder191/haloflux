import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const PORT = Number(process.env.HALOFLUX_MAGPIE_PORT || 17425);
const HOST = '127.0.0.1';
const USAGE_PATH =
  process.env.MAGPIE_USAGE_PATH ||
  path.join(os.homedir(), '.config', 'magpie', 'usage.jsonl');

function localDayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatTime(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function safeNum(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function createDayBucket() {
  return {
    requests: 0,
    okCount: 0,
    errCount: 0,
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    reasoning: 0,
    total: 0,
    ttftSum: 0,
    ttftCount: 0,
    tokRateSum: 0,
    tokRateCount: 0,
    lastTokPerSec: 0,
  };
}

const state = {
  filePath: USAGE_PATH,
  fileOffset: 0,
  partialLine: '',
  dayKey: localDayKey(new Date()),
  seq: 0,
  updatedAt: null,
  fileExists: false,
  today: createDayBucket(),
  allTime: {
    requests: 0,
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    reasoning: 0,
    total: 0,
  },
  modelsToday: new Map(),
  agentsToday: new Map(),
  modelHourlyToday: new Map(),
  modelHourlyRolling: new Map(),
  recent: [],
  minuteBuckets: new Map(),
};

function resetTodayIfNeeded() {
  const currentDay = localDayKey(new Date());
  if (currentDay !== state.dayKey) {
    state.dayKey = currentDay;
    state.today = createDayBucket();
    state.modelsToday.clear();
    state.agentsToday.clear();
    state.modelHourlyToday.clear();
  }
}

function ingestLine(rawLine, isInitialLoad) {
  const trimmed = rawLine.trim();
  if (!trimmed) return;
  let record;
  try {
    record = JSON.parse(trimmed);
  } catch {
    return;
  }

  const parsedDate = record.t ? new Date(record.t) : new Date();
  if (Number.isNaN(parsedDate.getTime())) return;

  const inputTokens = safeNum(record.in);
  const outputTokens = safeNum(record.out);
  const cacheRead = safeNum(record.cache_read);
  const cacheWrite = safeNum(record.cache_write);
  const reasoning = safeNum(record.reasoning);
  const totalTokens = inputTokens + outputTokens + cacheRead + cacheWrite;
  const ms = safeNum(record.ms);
  const ttftMs = safeNum(record.ttft_ms);
  const flowMs = safeNum(record.flow_ms);
  const status = Number(record.status) || 0;
  const model = String(record.served || record.model || 'unknown');
  const agent = String(record.agent || 'unknown');
  const provider = String(record.provider || 'unknown');
  const tokPerSec =
    outputTokens > 0 && flowMs > 50
      ? Number(((outputTokens / flowMs) * 1000).toFixed(1))
      : outputTokens > 0 && ms > 50
        ? Number(((outputTokens / ms) * 1000).toFixed(1))
        : 0;

  state.allTime.requests += 1;
  state.allTime.input += inputTokens;
  state.allTime.output += outputTokens;
  state.allTime.cacheRead += cacheRead;
  state.allTime.cacheWrite += cacheWrite;
  state.allTime.reasoning += reasoning;
  state.allTime.total += totalTokens;

  const recordDay = localDayKey(parsedDate);
  if (recordDay === state.dayKey) {
    const today = state.today;
    today.requests += 1;
    if (status >= 200 && status < 300) today.okCount += 1;
    else if (status >= 400) today.errCount += 1;
    today.input += inputTokens;
    today.output += outputTokens;
    today.cacheRead += cacheRead;
    today.cacheWrite += cacheWrite;
    today.reasoning += reasoning;
    today.total += totalTokens;
    if (ttftMs > 0) {
      today.ttftSum += ttftMs;
      today.ttftCount += 1;
    }
    if (tokPerSec > 0) {
      today.tokRateSum += tokPerSec;
      today.tokRateCount += 1;
      today.lastTokPerSec = tokPerSec;
    }

    let modelEntry = state.modelsToday.get(model);
    if (!modelEntry) {
      modelEntry = {
        name: model,
        requests: 0,
        input: 0,
        output: 0,
        cacheRead: 0,
        total: 0,
        lastStatus: status,
      };
      state.modelsToday.set(model, modelEntry);
    }
    modelEntry.requests += 1;
    modelEntry.input += inputTokens;
    modelEntry.output += outputTokens;
    modelEntry.cacheRead += cacheRead;
    modelEntry.total += totalTokens;
    modelEntry.lastStatus = status;
    if (status >= 400) modelEntry.errCount = (modelEntry.errCount || 0) + 1;

    let hourEntry = state.modelHourlyToday.get(model);
    if (!hourEntry) {
      hourEntry = new Array(24).fill(0);
      state.modelHourlyToday.set(model, hourEntry);
    }
    hourEntry[parsedDate.getHours()] += totalTokens;

    let agentEntry = state.agentsToday.get(agent);
    if (!agentEntry) {
      agentEntry = {
        name: agent,
        requests: 0,
        total: 0,
        lastAt: parsedDate.toISOString(),
      };
      state.agentsToday.set(agent, agentEntry);
    }
    agentEntry.requests += 1;
    agentEntry.total += totalTokens;
    agentEntry.lastAt = parsedDate.toISOString();
  }

  const minuteKey = Math.floor(parsedDate.getTime() / 60000);
  const nowMinute = Math.floor(Date.now() / 60000);
  const hourKey = Math.floor(parsedDate.getTime() / 3600000);
  const nowHourKey = Math.floor(Date.now() / 3600000);
  if (hourKey >= nowHourKey - 48) {
    let rollingMap = state.modelHourlyRolling.get(model);
    if (!rollingMap) {
      rollingMap = new Map();
      state.modelHourlyRolling.set(model, rollingMap);
    }
    rollingMap.set(hourKey, (rollingMap.get(hourKey) || 0) + totalTokens);
  }

  if (minuteKey >= nowMinute - 370) {
    let bucket = state.minuteBuckets.get(minuteKey);
    if (!bucket) {
      bucket = { tokens: 0, requests: 0, msSum: 0, errCount: 0 };
      state.minuteBuckets.set(minuteKey, bucket);
    }
    bucket.tokens += totalTokens;
    bucket.requests += 1;
    bucket.msSum += ms;
    if (status >= 400) bucket.errCount += 1;
  }

  const recentItem = {
    t: parsedDate.toISOString(),
    timeStr: formatTime(parsedDate),
    model,
    agent,
    provider,
    in: inputTokens,
    out: outputTokens,
    cacheRead,
    cacheWrite,
    reasoning,
    total: totalTokens,
    ms,
    ttftMs,
    flowMs,
    tokPerSec,
    status,
    upBytes: safeNum(record.up_bytes),
    downBytes: safeNum(record.down_bytes),
  };

  state.recent.push(recentItem);
  if (state.recent.length > 24) state.recent.shift();

  if (!isInitialLoad) {
    state.seq += 1;
  }
  state.updatedAt = new Date().toISOString();
}

function resetAllState() {
  state.fileOffset = 0;
  state.partialLine = '';
  state.dayKey = localDayKey(new Date());
  state.today = createDayBucket();
  state.allTime = {
    requests: 0,
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    reasoning: 0,
    total: 0,
  };
  state.modelsToday.clear();
  state.agentsToday.clear();
  state.modelHourlyToday.clear();
  state.modelHourlyRolling.clear();
  state.recent = [];
  state.minuteBuckets.clear();
}

function syncFromDisk(isInitialLoad = false) {
  resetTodayIfNeeded();
  let stat;
  try {
    stat = fs.statSync(USAGE_PATH);
    state.fileExists = true;
  } catch {
    state.fileExists = false;
    return;
  }

  if (stat.size < state.fileOffset) {
    resetAllState();
    isInitialLoad = true;
  }
  if (stat.size === state.fileOffset) return;

  const length = stat.size - state.fileOffset;
  const fd = fs.openSync(USAGE_PATH, 'r');
  try {
    const chunkSize = 1024 * 1024;
    let remaining = length;
    let pos = state.fileOffset;
    const buffer = Buffer.allocUnsafe(Math.min(chunkSize, remaining));
    while (remaining > 0) {
      const toRead = Math.min(buffer.length, remaining);
      const bytesRead = fs.readSync(fd, buffer, 0, toRead, pos);
      if (bytesRead <= 0) break;
      const text = state.partialLine + buffer.subarray(0, bytesRead).toString('utf8');
      const lines = text.split('\n');
      state.partialLine = lines.pop() || '';
      for (const line of lines) {
        ingestLine(line, isInitialLoad);
      }
      pos += bytesRead;
      remaining -= bytesRead;
    }
    state.fileOffset = pos;
  } finally {
    fs.closeSync(fd);
  }
}

function buildSnapshot(options = {}) {
  resetTodayIfNeeded();
  const trafficMinutes = Math.max(
    10,
    Math.min(360, Number(options.trafficMinutes) || 30)
  );
  const matrixHours = Math.max(
    4,
    Math.min(24, Number(options.matrixHours) || 24)
  );
  const today = state.today;
  const totalToday = Math.max(today.total, 1);
  const models = [...state.modelsToday.values()]
    .sort((left, right) => right.total - left.total)
    .slice(0, 6)
    .map((item) => ({
      ...item,
      share: Number(((item.total / totalToday) * 100).toFixed(1)),
    }));

  const agents = [...state.agentsToday.values()]
    .sort((left, right) => right.total - left.total)
    .slice(0, 6);

  const nowMinute = Math.floor(Date.now() / 60000);
  const rateHistory = [];
  const minuteSeries = [];
  const cols = trafficMinutes <= 30 ? trafficMinutes : 30;
  const stepMin = trafficMinutes / cols;
  const windowStartMin = nowMinute - trafficMinutes + 1;
  for (let c = 0; c < cols; c += 1) {
    const segStart = Math.floor(windowStartMin + c * stepMin);
    const segEnd = Math.max(segStart, Math.floor(windowStartMin + (c + 1) * stepMin) - 1);
    let tokens = 0;
    let requests = 0;
    let msSum = 0;
    let errCount = 0;
    for (let mk = segStart; mk <= segEnd; mk += 1) {
      const bucket = state.minuteBuckets.get(mk);
      if (bucket) {
        tokens += bucket.tokens;
        requests += bucket.requests;
        msSum += bucket.msSum;
        errCount += bucket.errCount;
      }
    }
    const avgMs = requests > 0 ? Math.round(msSum / requests) : 0;
    rateHistory.push(tokens);
    minuteSeries.push({ tokens, requests, avgMs, errCount });
  }
  for (const key of state.minuteBuckets.keys()) {
    if (key < nowMinute - 380) state.minuteBuckets.delete(key);
  }

  const nowHourKey = Math.floor(Date.now() / 3600000);
  const nowHour = new Date().getHours();
  let matrixRangeLabel = '00:00 → 23:00';
  let matrixNowIndex = nowHour;
  if (matrixHours < 24) {
    const startDate = new Date((nowHourKey - matrixHours + 1) * 3600000);
    const endDate = new Date(nowHourKey * 3600000);
    const sh = String(startDate.getHours()).padStart(2, '0');
    const eh = String(endDate.getHours()).padStart(2, '0');
    matrixRangeLabel = `${sh}:00 → ${eh}:00`;
    matrixNowIndex = matrixHours - 1;
  }

  const modelMatrix = [...state.modelsToday.values()]
    .sort((left, right) => right.total - left.total)
    .slice(0, 8)
    .map((item) => {
      let hours;
      if (matrixHours === 24) {
        hours = state.modelHourlyToday.get(item.name) || new Array(24).fill(0);
      } else {
        const rollingMap = state.modelHourlyRolling.get(item.name);
        hours = [];
        for (let offset = matrixHours - 1; offset >= 0; offset -= 1) {
          const hk = nowHourKey - offset;
          hours.push(rollingMap ? rollingMap.get(hk) || 0 : 0);
        }
      }
      return {
        name: item.name,
        requests: item.requests,
        total: item.total,
        errCount: item.errCount || 0,
        hours,
      };
    });

  return {
    ok: true,
    fileExists: state.fileExists,
    dayKey: state.dayKey,
    seq: state.seq,
    updatedAt: state.updatedAt,
    today: {
      requests: today.requests,
      okCount: today.okCount,
      errCount: today.errCount,
      input: today.input,
      output: today.output,
      cacheRead: today.cacheRead,
      cacheWrite: today.cacheWrite,
      reasoning: today.reasoning,
      total: today.total,
      avgTtftMs:
        today.ttftCount > 0 ? Math.round(today.ttftSum / today.ttftCount) : 0,
      avgTokPerSec:
        today.tokRateCount > 0
          ? Number((today.tokRateSum / today.tokRateCount).toFixed(1))
          : 0,
      lastTokPerSec: today.lastTokPerSec,
      cacheHitRatio:
        today.input + today.cacheRead > 0
          ? Number(
              ((today.cacheRead / (today.input + today.cacheRead)) * 100).toFixed(1)
            )
          : 0,
    },
    allTime: state.allTime,
    models,
    agents,
    modelMatrix,
    matrixHours,
    matrixRangeLabel,
    matrixNowIndex,
    trafficMinutes,
    recent: state.recent.slice(-16),
    latest: state.recent.length > 0 ? state.recent[state.recent.length - 1] : null,
    rateHistory,
    minuteSeries,
  };
}

try {
  syncFromDisk(true);
} catch {
  // Retry on the next polling tick if usage.jsonl is momentarily busy at boot
}

let syncTimer = null;
function scheduleSync() {
  if (syncTimer) return;
  syncTimer = setTimeout(() => {
    syncTimer = null;
    try {
      syncFromDisk(false);
    } catch {
      // Ignore transient read errors while Magpie is appending
    }
  }, 150);
}

try {
  const watchDir = path.dirname(USAGE_PATH);
  const watchName = path.basename(USAGE_PATH).toLowerCase();
  if (fs.existsSync(watchDir)) {
    const watcher = fs.watch(watchDir, (_eventType, filename) => {
      if (!filename || filename.toLowerCase() === watchName) {
        scheduleSync();
      }
    });
    watcher.on('error', () => {
      // Polling interval below keeps syncing if fs.watch emits an error
    });
  }
} catch {
  // Polling interval below acts as fallback
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception in telemetry collector:', err);
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection in telemetry collector:', err);
});

setInterval(() => {
  try {
    syncFromDisk(false);
  } catch {
    // Ignore transient read errors
  }
}, 1000);

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');
  const isAllowedOrigin =
    origin === 'null' ||
    origin === 'file://' ||
    (typeof origin === 'string' && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin));
  if (isAllowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (origin) {
    res.writeHead(403);
    res.end();
    return;
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const reqPath = parsedUrl.pathname;
  if (reqPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, fileExists: state.fileExists, seq: state.seq }));
    return;
  }

  if (reqPath === '/api/magpie/stats') {
    const trafficMinutes = Number(parsedUrl.searchParams.get('trafficMin')) || 30;
    const matrixHours = Number(parsedUrl.searchParams.get('matrixHours')) || 24;
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(buildSnapshot({ trafficMinutes, matrixHours })));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: 'not_found' }));
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    process.exit(0);
  }
  console.error(err);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`HALOFLUX Magpie telemetry listening on http://${HOST}:${PORT}`);
});
