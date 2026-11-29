# 更新日志 / Changelog

本文件记录 **HALOFLUX · Magpie Edition** 的主要功能更新、视觉修复与性能优化。

---

## [2026-11-29] — 全端光环联动、4 模型染色、高清圆环中文与深度性能优化

### 新增 (Added)
- **6 项 Magpie 主光环深度联动**（全端同步至 `wallpaper/index.html`、`lab.html`、`mobile.html`）：
  - **负载涡轮与报错急停**：根据实时请求负载动态调节圆环转速与节拍，遇到异常请求触发视觉急停反馈。
  - **5 层径向光束按体量爆发**：新请求完成时按 Token 体量分级触发外圈光束爆发与亮度脉冲。
  - **圆环内壁实时数据块**：在旋转圆环内直接渲染实时 `模型占比`、`近 N 分钟流量` 与 `最新调用` 微缩块。
  - **缓存命中率丝网映射**：圈内编织网脉冲亮度随真实缓存命中率变化。
  - **休眠 / 作战态自动运镜**：低负载平稳巡航，高活跃度时平滑推近聚焦圆环。
  - **4 模型独立光环染色**：支持为 **GPT / Gemini / Claude / Grok** 分别指定任意 RGB 颜色，实时派生光束核心、中段、外沿、雾层、大气辉光、彗星与圆环边缘渐变色。
- **Wallpaper Engine 原生取色器**（`wallpaper/project.json`、`wallpaper/wp.js`）：
  - 新增 `模型光环染色` 总开关与 4 个原生颜色选择器（勾选总开关后展开，取消勾选自动折叠）。
- **网页端可视化取色器与离线预览**（`wallpaper/magpie-hud.js`、`lab.html`、`mobile.html`）：
  - 在 `lab.html` / `mobile.html` 的 `CONSOLE` 控制台顶部与页面右上角悬浮 `光环配色` 面板中新增开关、模型预览切换（跟随实时 / GPT / Gemini / Claude / Grok）、4 个独立取色器及「重置默认」按钮。
  - 配色配置自动持久化到 `localStorage`，即使本机遥测离线也能即时预览调色效果；Wallpaper Engine 环境下自动隐藏悬浮按钮。
- **圆环实时块中英文切换**：
  - `wallpaper/magpie-hud.js` 将当前显示语言（`lang`）与流量区间透传给中央圆环，圆环实时数据块自动在中英文之间切换（`模型占比 / 近30分流量 / 总计 / 输出 / 速率 / 缓存 / 在线 / 待机 / 异常`）。

### 视觉与清晰度修复 (Fixed)
- **消除圆环特写糊字与摩尔纹**：
  - 为圆环槽位引入 **4× 高清 + 2× 预滤波双级 Mipmap 贴图**，配合 `imageSmoothingQuality = 'high'`，兼顾特写镜头文字锐利度与全景防混叠。
  - 优化中文小字号字体回退（`Microsoft YaHei / PingFang SC`）与中等字重排版。
  - 圆环内外边缘刻度改用防混叠最小弧距，消除高频旋转波纹。
- **修复扫描线开关不生效问题**：
  - 补齐 `.noscan .stage::after` 样式（关闭扫描线时保留边缘暗角），并在 `project.json`、`wp.js` 与三端 HTML 中默认关闭扫描线（仍可按需手动开启，开启后改为更柔和的 4px 间距）。

### 性能优化 (Performance)
- **全端渲染管线优化**（`wallpaper/index.html`、`lab.html`、`mobile.html`）：
  - 移除每帧全分辨率 `ctx.filter = 'blur(6px)'`，改为 1/4 + 1/8 分辨率的双级低分柔光金字塔（`glowC` → `glowBlurC`）。
  - 圈内大量亮线（`runners`）由每帧数百次独立 `stroke()` 合并为双 `Path2D` 合批绘制（每帧仅 2 次描边）。
  - `DPR` 上限收敛至 `1.5`，圈内离屏画布降为 `1×` 并跳过极低透明度图层；`depthDim <= 0.01` 时跳过远景缓冲绘制。
  - 圆环槽位增加每帧最多新建/刷新 2 块的平滑预热预算，避免启动或首次连接遥测时单帧卡顿。
  - 隐藏 UI 时跳过底部面板绘制，显示 UI 时将差异场 / 波形 / 矩阵 / Agent 日志降频为每 3 帧更新一次。
- **消除 Wallpaper Engine 改设置与重连卡顿**（`wallpaper/wp.js`、`wallpaper/magpie-hud.js`）：
  - `wp.js` 改为按脏标记增量分发属性变更，调整颜色、开关、音量或节拍不再触发 `loadPreset` 与多次 `resizeAll` 全量重建。
  - `magpie-hud.js` 仅在遥测开关、地址或时间窗口变化时才重启轮询，修改配色不再重复发起网络请求。

---

## [2026-11-28] — 采集器可靠性加固与双语文档 (`d7fc1ac`, `4f9726f`)

- 加固本地遥测采集器（`magpie-telemetry.mjs`）开机自启、异常崩溃容错与 HUD 请求超时控制。
- 重写精简版中英文双语 `README.md`。

---

## [2026-11-27] — 初版 Magpie 实时遥测接入 (`91ff2c9`, `7c070a0`)

- 首次将本机 Magpie Token 使用日志接入 HALOFLUX Wallpaper Engine 动态壁纸与本地网页预览版。
- 新增 `wallpaper/magpie-telemetry.mjs`、`wallpaper/magpie-hud.js` 与 Windows 一键安装自启脚本 `install-wallpaper.ps1`。
- 支持顶部实时 KPI、光环浮标、实时调用流、调用明细、今日模型占比、可调区间流量热力图与模型活跃矩阵。
