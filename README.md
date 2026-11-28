# HALOFLUX · Magpie Edition

> 基于 [HALOFLUX by Ryder191](https://github.com/Ryder191/haloflux) 修改的 Magpie 实时 Token 监控仪表盘（支持 Wallpaper Engine 动态壁纸与本地网页版）

**中文** | [English](#english)

![HALOFLUX Preview](preview.png)

> 仅限非商业用途（[PolyForm Noncommercial 1.0.0](LICENSE)）。分享视频或截图请注明原作来源：`https://github.com/Ryder191/haloflux`。

## 主要特性

- **全盘真实遥测**：顶部 KPI、光环浮标、实时调用流、调用明细、今日模型占比、近期输出速率均直连本机 Magpie 实时刷新。
- **请求联动视觉**：新请求完成时触发主光环光束脉冲与波形尖峰；`TOKEN 流体场` 按真实速率与 Token 构成驱动粒子流速与状态灯（待机 / 活跃 / 高峰）。
- **可调时间区间**：`流量 / 延迟热力图`（15 分钟 ~ 6 小时）与 `模型活跃矩阵`（6 / 12 / 24 小时）均可在壁纸属性栏实时切换。
- **开箱即用**：内置中英文切换、Windows 底部任务栏避让滑块与本地采集器开机自启。

## 快速安装（Wallpaper Engine 版）

**环境要求**：Windows + Wallpaper Engine + Node.js + 本机运行的 Magpie。

1. 前往 [Releases](https://github.com/spake404/haloflux/releases/latest) 下载 `HALOFLUX-Magpie-Wallpaper-Engine-*.zip` 并解压。
2. 在解压目录运行：

```powershell
pwsh -NoProfile -File .\install-wallpaper.ps1
```

脚本会自动把壁纸同步到 Wallpaper Engine、启动本机采集器、注册登录自启并应用壁纸。

<details>
<summary>手动安装 / 壁纸可调属性</summary>

- **手动安装**：将 `wallpaper/` 复制为 `<Wallpaper Engine>\projects\myprojects\HALOFLUX`，启动采集器 `node .\wallpaper\magpie-telemetry.mjs`，重启 Wallpaper Engine 后在「已安装」中应用。
- **壁纸属性**：支持中英文切换、请求脉冲开关、底部任务栏避让（`0–120px`）、流量热力图区间（15m / 30m / 1h / 2h / 6h）、模型活跃矩阵区间（6h / 12h / 24h），以及原版视觉预设、节拍、运镜与 BGM 控制。

</details>

## 文件与版本

| 路径 | 说明 |
|---|---|
| `wallpaper/` | **Wallpaper Engine 动态壁纸版**（含 Magpie HUD 与本机采集器） |
| `install-wallpaper.ps1` | Windows 一键安装与自启脚本 |
| `lab.html` | 桌面浏览器版（支持完整 Magpie 实时功能；`F` 全屏、`C` 调参、`M` 开关音乐） |
| `mobile.html` | 移动端浏览器版（横竖屏自适应、轻量粒子，本机打开同样支持 `?magpie=1`） |
| `index.html` | 自动入口：触屏设备跳转 `mobile.html`，桌面端跳转 `lab.html` |
| `audio/sw421k.mp3` | 背景音乐（CC0，见致谢） |

网页版默认播放原版演示；只要本机已启动采集器（`node .\wallpaper\magpie-telemetry.mjs`），在浏览器直接打开本地 HTML 文件并加上 `?magpie=1` 即可启用与壁纸版相同的全部实时面板、粒子场和可调区间热力图：

```text
file:///.../lab.html?magpie=1&lang=zh&trafficMin=60&matrixHours=12
```

## 本地数据与隐私

本机采集器（`wallpaper/magpie-telemetry.mjs`）仅以只读方式解析 `~/.config/magpie/usage.jsonl`，并在 `127.0.0.1:17425` 提供统计摘要。数据完全留在本地，不上传任何云端；接口无鉴权，请勿对外网暴露。

## 致谢与许可证

- **原作**：[HALOFLUX](https://github.com/Ryder191/haloflux) by **Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT)**，演示视频：https://b23.tv/mBUoC3r
- **音乐**：The Cynic Project (cynicmusic) — *"Synthwave 421k"*（[OpenGameArt](https://opengameart.org/users/cynicmusic)，CC0）
- **许可证**：沿用原作 [PolyForm Noncommercial License 1.0.0](LICENSE)。个人学习、研究与非商业分享免费；**严格禁止任何商业用途或盈利性二次分发**。转载、二创或转发到壁纸平台须保留版权声明并注明原作作者与链接（`https://github.com/Ryder191/haloflux`）。

---

## English

A noncommercial fork of [HALOFLUX by Ryder191](https://github.com/Ryder191/haloflux) that turns both the Wallpaper Engine and local browser editions into a real-time **Magpie** token telemetry dashboard.

### Features

- **Live Magpie Telemetry**: Top KPIs, halo callout, live request feed, call details, daily model share, and recent speed bars update from local Magpie usage logs.
- **Reactive Visuals**: Incoming requests trigger ring beam pulses and waveform spikes; the token flow particle field reacts to live throughput, token mix, and activity state (`IDLE` / `ACTIVE` / `BURST`).
- **Configurable Windows**: Switchable intervals for the **Traffic / Latency Heatmap** (`15m`–`6h`) and **Model Activity Matrix** (`6h` / `12h` / `24h`) right inside Wallpaper Engine properties.
- **Ready for Daily Use**: Built-in Chinese/English toggle, Windows taskbar clearance slider, and logon autostart for the collector.

### Quick Start (Wallpaper Engine)

**Requirements**: Windows, Wallpaper Engine, Node.js, and Magpie on the same machine.

1. Download `HALOFLUX-Magpie-Wallpaper-Engine-*.zip` from [Releases](https://github.com/spake404/haloflux/releases/latest) and extract it.
2. Run in the extracted folder:

```powershell
pwsh -NoProfile -File .\install-wallpaper.ps1
```

The script copies the project into Wallpaper Engine, starts the local collector, registers logon autostart, and applies the wallpaper.

<details>
<summary>Manual Install & Properties</summary>

- **Manual install**: Copy `wallpaper/` to `<Wallpaper Engine>\projects\myprojects\HALOFLUX`, run `node .\wallpaper\magpie-telemetry.mjs`, then restart Wallpaper Engine and apply `HALOFLUX`.
- **Properties**: Language (`zh`/`en`), request pulse toggle, taskbar clearance (`0–120px`), traffic window (`15m`/`30m`/`1h`/`2h`/`6h`), model matrix window (`6h`/`12h`/`24h`), plus all original visual/BGM controls.

</details>

### Files

| Path | Description |
|---|---|
| `wallpaper/` | **Wallpaper Engine edition** with Magpie HUD and local collector |
| `install-wallpaper.ps1` | Windows installer & autostart script |
| `lab.html` | Desktop browser edition (full Magpie telemetry via `?magpie=1`; `F` fullscreen, `C` console, `M` BGM) |
| `mobile.html` | Mobile browser edition (adaptive layout, lighter particles; supports `?magpie=1` locally) |
| `index.html` | Entry redirect (`mobile.html` on touch devices, `lab.html` otherwise) |
| `audio/sw421k.mp3` | Background music (CC0) |

Browser editions run in demo mode by default. With the collector running (`node .\wallpaper\magpie-telemetry.mjs`), open a local HTML file on the same PC with `?magpie=1` to enable the full live dashboard, particle field, and configurable heatmaps:

```text
file:///.../lab.html?magpie=1&lang=en&trafficMin=60&matrixHours=12
```

### Local Data & Privacy

`wallpaper/magpie-telemetry.mjs` reads `~/.config/magpie/usage.jsonl` in read-only mode and serves summaries on `127.0.0.1:17425`. Everything stays local; do not expose this unauthenticated port externally.

### Credits & License

- **Original Work**: [HALOFLUX](https://github.com/Ryder191/haloflux) by **Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT)**
- **Music**: *"Synthwave 421k"* by The Cynic Project ([OpenGameArt](https://opengameart.org/users/cynicmusic), CC0)
- **License**: [PolyForm Noncommercial License 1.0.0](LICENSE). Free for noncommercial use only; **commercial use and monetization are strictly prohibited**. Keep attribution and link to `https://github.com/Ryder191/haloflux` when sharing or remixing.
