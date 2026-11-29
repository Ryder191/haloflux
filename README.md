# HALOFLUX · Magpie Edition

> 基于 [HALOFLUX by Ryder191](https://github.com/Ryder191/haloflux) 修改的 Magpie 实时 Token 监控仪表盘（支持 Wallpaper Engine 动态壁纸、桌面浏览器与移动端）

**中文** | [English](#english) | [更新日志 (CHANGELOG)](CHANGELOG.md)

![HALOFLUX Preview](preview.png)

> 仅限非商业用途（[PolyForm Noncommercial 1.0.0](LICENSE)）。分享视频或截图请注明原作来源：`https://github.com/Ryder191/haloflux`。

## 主要特性

- **全盘真实遥测**：顶部 KPI、光环浮标、实时调用流、调用明细、今日模型占比、近期输出速率均直连本机 Magpie 实时刷新。
- **6 项主光环深度联动**（全端同步）：
  1. **负载涡轮与报错急停**：圆环转速与节拍随实时吞吐动态加速，遇到异常请求触发视觉急停反馈。
  2. **5 层径向光束按体量爆发**：新请求完成时按 Token 体量触发分层光束与波形尖峰。
  3. **圆环内壁实时微缩屏**：在旋转圆环内直接渲染 `模型占比 / 近30分流量 / 最新调用` 等实时块，支持**中英文切换**与 **4× / 2× 双级高清贴图**（特写锐利、全景防摩尔纹）。
  4. **缓存命中率丝网映射**：圈内编织网脉冲亮度随真实缓存命中率实时呼吸。
  5. **休眠 / 作战态自动运镜**：无请求时平稳巡航，高负载时自动推近聚焦圆环细节。
  6. **4 模型独立光环染色**：支持为 **GPT / Gemini / Claude / Grok** 分别自定义任意 RGB 颜色，实时派生整套光束、大气辉光、彗星与边缘渐变；支持 Wallpaper Engine 原生取色器、网页端 `CONSOLE` 面板与右上角悬浮 `光环配色` 面板（离线亦可即时预览，`localStorage` 持久化）。
- **可调时间区间**：`流量 / 延迟热力图`（15 分钟 ~ 6 小时）与 `模型活跃矩阵`（6 / 12 / 24 小时）均可在壁纸属性栏实时切换。
- **深度渲染与交互优化**：双级低分柔光金字塔替代全屏 `blur(6px)`、圈内亮线双 `Path2D` 合批、槽位分帧预热预算、防混叠圆环刻度与默认关闭扫描线（保留开关），以及 `wp.js` 脏标记增量更新（调整设置/配色不再触发整画布重建卡顿）。

## 快速安装（Wallpaper Engine 版）

**环境要求**：Windows + Wallpaper Engine + Node.js + 本机运行的 Magpie。

1. 前往 [Releases](https://github.com/spake404/haloflux/releases/latest) 下载 `HALOFLUX-Magpie-Wallpaper-Engine-*.zip` 并解压。
2. 在解压目录运行：

```powershell
pwsh -NoProfile -File .\install-wallpaper.ps1
```

脚本会自动把壁纸同步到 Wallpaper Engine、启动本机采集器、注册登录自启并应用壁纸。

> **流畅度提示**：建议在 Wallpaper Engine「设置 → 性能」中将 FPS 上限设为 `60`，并确保开启硬件加速（或在 Windows「图形设置」中为 `webwallpaper32.exe` / `wallpaper64.exe` 指定高性能 GPU）。

<details>
<summary>手动安装 / 壁纸可调属性</summary>

- **手动安装**：将 `wallpaper/` 复制为 `<Wallpaper Engine>\projects\myprojects\HALOFLUX`，启动采集器 `node .\wallpaper\magpie-telemetry.mjs`，重启 Wallpaper Engine 后在「已安装」中应用。
- **壁纸属性**：
  - **Magpie 遥测**：启用开关、中英文切换、请求脉冲开关、底部任务栏避让（`0–120px`）、流量热力图区间（15m / 30m / 1h / 2h / 6h）、模型活跃矩阵区间（6h / 12h / 24h）。
  - **模型光环染色**：总开关 + 4 个原生取色器（`GPT` / `Gemini` / `Claude` / `Grok`）。
  - **视觉与音频**：视觉预设、整体节拍、自动运镜、扫描线质感（默认关闭）、背景音乐开关与音量。

</details>

## 文件与版本

| 路径 | 说明 |
|---|---|
| `wallpaper/` | **Wallpaper Engine 动态壁纸版**（含 Magpie HUD、原生属性配置与本机采集器） |
| `install-wallpaper.ps1` | Windows 一键安装与自启脚本 |
| `lab.html` | 桌面浏览器版（完整同步光环联动、性能优化与 `CONSOLE` 取色器；`F` 全屏、`C` 控制台、`M` 音乐） |
| `mobile.html` | 移动端浏览器版（完整同步光环联动、双级高清圆环贴图与轻量化性能优化，横竖屏自适应） |
| `index.html` | 自动入口：触屏设备跳转 `mobile.html`，桌面端跳转 `lab.html`（透传 URL 参数） |
| `CHANGELOG.md` | 版本更新日志 |
| `audio/sw421k.mp3` | 背景音乐（CC0，见致谢） |

网页版默认播放原版演示（可直接打开右上角 `光环配色` 或 `CONSOLE` 预览 4 模型配色）；只要本机已启动采集器（`node .\wallpaper\magpie-telemetry.mjs`），在浏览器打开本地 HTML 并加上 `?magpie=1` 即可启用与壁纸版一致的全部实时遥测与光环联动：

```text
file:///.../lab.html?magpie=1&lang=zh&modelColor=1&trafficMin=60&matrixHours=12
```

## 本地数据与隐私

本机采集器（`wallpaper/magpie-telemetry.mjs`）仅以只读方式解析 `~/.config/magpie/usage.jsonl`，并在 `127.0.0.1:17425` 提供统计摘要。数据完全留在本地，不上传任何云端；接口无鉴权，请勿对外网暴露。

## 致谢与许可证

- **原作**：[HALOFLUX](https://github.com/Ryder191/haloflux) by **Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT)**，演示视频：https://b23.tv/mBUoC3r
- **音乐**：The Cynic Project (cynicmusic) — *"Synthwave 421k"*（[OpenGameArt](https://opengameart.org/users/cynicmusic)，CC0）
- **许可证**：沿用原作 [PolyForm Noncommercial License 1.0.0](LICENSE)。个人学习、研究与非商业分享免费；**严格禁止任何商业用途或盈利性二次分发**。转载、二创或转发到壁纸平台须保留版权声明并注明原作作者与链接（`https://github.com/Ryder191/haloflux`）。

---

## English

A noncommercial fork of [HALOFLUX by Ryder191](https://github.com/Ryder191/haloflux) that turns the Wallpaper Engine, desktop browser, and mobile editions into a real-time **Magpie** token telemetry dashboard. See [CHANGELOG.md](CHANGELOG.md) for full release notes.

### Features

- **Live Magpie Telemetry**: Top KPIs, halo callout, live request feed, call details, daily model share, and recent speed bars update in real time from local Magpie usage logs.
- **6-Way Reactive Halo** (synced across Wallpaper Engine, `lab.html`, and `mobile.html`):
  1. **Workload Turbine & Error Brake**: Ring rotation speed and tempo scale with live throughput; failed requests trigger a braking impulse.
  2. **5-Layer Token-Scaled Beam Bursts**: Completed requests fire radial beam bursts and waveform spikes scaled by token volume.
  3. **Live Inner-Ring Telemetry Blocks**: Renders live `Model Share`, `Traffic`, and `Latest Call` blocks inside the rotating ring with **Chinese/English labels** and **4× / 2× dual-mip offscreen textures** for crisp close-ups without wide-view moiré.
  4. **Cache-Hit Web Illumination**: Inner woven web pulse brightness tracks live cache hit ratio.
  5. **Idle / Active Adaptive Camera**: Smooth cruising when idle, closer framing on active bursts.
  6. **4-Model Independent Halo Tinting**: Custom RGB tinting for **GPT / Gemini / Claude / Grok**, dynamically deriving beam, haze, comet, and rim gradients. Configurable via Wallpaper Engine native color pickers or the browser `CONSOLE` / floating color popover (persisted in `localStorage`, with offline preview).
- **Configurable Windows**: Switchable intervals for the **Traffic / Latency Heatmap** (`15m`–`6h`) and **Model Activity Matrix** (`6h` / `12h` / `24h`).
- **Rendering & Responsiveness Optimizations**: 2-stage low-res glow pyramid replacing full-res `ctx.filter = 'blur(6px)'`, dual-`Path2D` runner batching, per-frame slot render budgeting, anti-aliased rim ticks, scanlines off by default (toggleable), and dirty-flagged `wp.js` property updates that eliminate rebuild stutter when changing settings.

### Quick Start (Wallpaper Engine)

**Requirements**: Windows, Wallpaper Engine, Node.js, and Magpie on the same machine.

1. Download `HALOFLUX-Magpie-Wallpaper-Engine-*.zip` from [Releases](https://github.com/spake404/haloflux/releases/latest) and extract it.
2. Run in the extracted folder:

```powershell
pwsh -NoProfile -File .\install-wallpaper.ps1
```

The script copies the project into Wallpaper Engine, starts the local collector, registers logon autostart, and applies the wallpaper.

> **Performance Tip**: In Wallpaper Engine **Settings → Performance**, set FPS to `60` and make sure GPU hardware acceleration is enabled for `webwallpaper32.exe` / `wallpaper64.exe`.

<details>
<summary>Manual Install & Properties</summary>

- **Manual install**: Copy `wallpaper/` to `<Wallpaper Engine>\projects\myprojects\HALOFLUX`, run `node .\wallpaper\magpie-telemetry.mjs`, then restart Wallpaper Engine and apply `HALOFLUX`.
- **Properties**:
  - **Magpie Telemetry**: Enable toggle, language (`zh`/`en`), request pulse toggle, taskbar clearance (`0–120px`), traffic window (`15m`/`30m`/`1h`/`2h`/`6h`), model matrix window (`6h`/`12h`/`24h`).
  - **Model Halo Tinting**: Master toggle + 4 native color pickers (`GPT` / `Gemini` / `Claude` / `Grok`).
  - **Visual & Audio**: Visual preset, tempo, auto-camera, scanlines (off by default), and BGM controls.

</details>

### Files

| Path | Description |
|---|---|
| `wallpaper/` | **Wallpaper Engine edition** with Magpie HUD, native properties, and local collector |
| `install-wallpaper.ps1` | Windows installer & autostart script |
| `lab.html` | Desktop browser edition (synced reactive halo, optimizations, and `CONSOLE` color picker; `F` fullscreen, `C` console, `M` BGM) |
| `mobile.html` | Mobile browser edition (synced reactive halo, dual-mip crisp ring, and mobile optimizations) |
| `index.html` | Entry redirect (`mobile.html` on touch devices, `lab.html` otherwise, forwarding query params) |
| `CHANGELOG.md` | Release changelog |
| `audio/sw421k.mp3` | Background music (CC0) |

Browser editions run in demo mode by default (you can still preview model colors in `CONSOLE` or the floating color button). With the collector running (`node .\wallpaper\magpie-telemetry.mjs`), open a local HTML file on the same PC with `?magpie=1` to enable live telemetry:

```text
file:///.../lab.html?magpie=1&lang=en&modelColor=1&trafficMin=60&matrixHours=12
```

### Local Data & Privacy

`wallpaper/magpie-telemetry.mjs` reads `~/.config/magpie/usage.jsonl` in read-only mode and serves summaries on `127.0.0.1:17425`. Everything stays local; do not expose this unauthenticated port externally.

### Credits & License

- **Original Work**: [HALOFLUX](https://github.com/Ryder191/haloflux) by **Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT)**
- **Music**: *"Synthwave 421k"* by The Cynic Project ([OpenGameArt](https://opengameart.org/users/cynicmusic), CC0)
- **License**: [PolyForm Noncommercial License 1.0.0](LICENSE). Free for noncommercial use only; **commercial use and monetization are strictly prohibited**. Keep attribution and link to `https://github.com/Ryder191/haloflux` when sharing or remixing.
