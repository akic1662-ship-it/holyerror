# HOLY ERROR · Architecture, Scene State & ACT 02 Interfaces

## 1. Unified Scene State & Integrity (`src/core/scene.ts`)

Independent reactive store persisted to `localStorage` (`holyerror:scene`), completely decoupled from Vue page components:

| SceneState | Default Integrity | Description |
| --- | --- | --- |
| `ACT_01_NORMAL` | `100%` | Initial normal 2000s girly browser (zero glitch/altar hints) |
| `ACT_02_SUBTLE` | `92%` | Entered via clicking **ARCHIVE**; browser shell & browsing state preserved |
| `ACT_02_CORRUPTED` | `55%` | Active corruption across chrome, text, images, and decorations |
| `ACT_03_COLLAPSE` | `20%` | Structural collapse of browser chrome |
| `ACT_03_ALTAR` | `0%` | Final digital altar state |

Key exports:
- `scene` (`state`, `integrity`, `archiveEnteredAt`, `transitionCount`, `history`)
- `setScene(next, trigger?, opts?)`, `setIntegrity(v)`, `damageIntegrity(delta)`
- `enterArchiveSequence(trigger?)` — shifts `ACT_01_NORMAL` → `ACT_02_SUBTLE`
- `onSceneChange(fn)` + `window` event `holyerror:scene-change`
- `resetScene()`

## 2. ACT 02 / ACT 03 Manipulation Channels (`src/core/director.ts`)

All 7 anomaly channels can be invoked independently (also exposed on `window.__HOLY_ERROR__.effects`):

1. **窗口错位** (`setWindowOffset(targetId, { x, y, rot, scale })`): shifts `browser.shell` or any `[data-layer="window"]` panel.
2. **标签页复制** (`duplicateTab(tabId?, { titleOverride, count })`, `clearDuplicatedTabs()`): clones browser tabs cleanly inside `browser.ts`.
3. **图片失真** (`setImageDistortion(layerId | '*', { blur, hue, contrast, saturate, invert, scale })`): applies per-image or global distortion filters.
4. **文字替换** (`replaceText(layerId, text)`, `restoreText(layerId?)`): replaces any `[data-layer="text"]` node and caches original copy for lossless restore.
5. **背景变化** (`setBackgroundShift({ filter, tint, opacity, image })`): shifts desktop wallpaper and viewport tint overlay.
6. **装饰元素脱离原位置** (`detachDeco(layerId, { dx, dy, rot, scale, drift })`, `reattachAllDecos()`): detaches any `<Deco>` layer from its anchor.
7. **浏览器结构崩坏** (`setChromeCollapse(level, parts?)`): displaces/tilts individual chrome bars (`titlebar`, `tabs`, `navbar`, `bookmarks`, `statusbar`).

## 3. ARCHIVE Handoff (`BrowserShell.vue` + `src/core/stage.ts`)

Clicking **ARCHIVE** (or typing `/archive/` in the address bar):
1. Keeps `BrowserShell` mounted and preserves all user state (tabs, history, guestbook entries, player track/position, mood, starred pages, hit counter).
2. Navigates to `ArchivePage.vue`.
3. Calls `enterArchiveSequence('bookmark:archive')` (`ACT_01_NORMAL` → `ACT_02_SUBTLE`, `integrity: 92%`).
4. Calls `requestAct('ACT_02', 'bookmark:archive', payload)` to snapshot all `[data-layer]` nodes (`collectLayers()`) and notify any registered ACT 02 module.
