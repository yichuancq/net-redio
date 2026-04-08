# NetRadio（net-redio）

基于 **Vue 3** 的网络收音机：从本地 `stations.json` 加载电台清单，在浏览器或 **Electron 桌面端**直连公开直播流（MP3 / AAC 等直链与 **HLS**），无需自建音频后端。

## 功能概览

- **电台列表**：运行时 `fetch` `public/stations.json`；支持根为数组，或 `{ "channels": [...] }` / `{ "stations": [...] }`（与 [SomaFM channels.json](https://api.somafm.com/channels.json) 等字段对齐时可带封面、genre、`lastPlaying` 等）。
- **浏览与搜索**：默认「所有电台」按热度排序；侧栏按大洲/国家筛选（`countrycode`）；顶栏搜索匹配名称、国家、标签、genre、描述、DJ、在播曲目等。
- **收藏**：顶栏星标进入收藏列表；卡片上星标添加/移除；数据存 `localStorage`（与 `stationMergeKey` 一致）。
- **播放**：选中即播；Icecast 类直链与 `.m3u8`（**hls.js**，Safari 可原生 HLS）；底栏音量、静音、播放/暂停。
- **主界面**：深浅色主题（`html.theme-light`，本地记忆）；侧栏可折叠；上方黑胶舞台（可选唱臂、多色唱片底、转速）；封面主色轻染舞台背景；下方网格单独滚动；底栏含**示意性**电平动画（非 Web Audio 真实频谱）、封面与曲目信息。
- **设置页**：主题强调色（色板 + 最近使用，写入 `--accent` 等 CSS 变量）；唱片底片颜色/转速；是否显示唱臂、是否显示示波器区域；均持久化 `localStorage`。

## 界面截图

以下图片使用仓库内相对路径，发布到 GitHub 仓库页面后可直接显示。

### 播放界面

![播放界面](./外部资源/播放界面.png)

### 设置页面

![设置页面](./外部资源/设置页面.png)

### 切换主题

![切换主题](./外部资源/切换主题.png)

### 收听历史

![收听历史](./外部资源/收听历史.png)

## Electron 桌面版

- **开发**：`npm run electron:dev`（先起 `vue-cli-service serve`，再开 Electron 加载 `http://127.0.0.1:8080`）。
- **打包 Windows x64**：`npm run electron:build`（`ELECTRON_BUILD=1` 下构建 `dist/`，再执行 `electron-builder`）。
- **产物**：安装包 `release/NetRadio Setup 0.1.0.exe`；免安装目录 `release/win-unpacked/NetRadio.exe`。
- **说明**：`vue.config.js` 在 `ELECTRON_BUILD=1` 时使用 `publicPath: './'`，保证 `file://` 下资源路径正确；`main.js` 对 `file:` 协议为根节点增加 `netradio-desktop` 类以铺满窗口。清单地址在 `App.vue` 中用 `new URL('stations.json', window.location.href)` 解析，避免 Electron 下错误指向 `file:///stations.json`。

详细打包选项见根目录 `electron-builder.yml`；主进程入口为 `electron/main.js`。

## 更新电台数据（SomaFM）

```bash
npm run stations:somafm
```

需可访问外网；脚本合并数据后写回 `public/stations.json`（常为 `{ "channels": [ ... ] }` 形式）。逻辑见 `scripts/update-somafm-stations.mjs`。

## 项目结构

```
net-redio/
├── electron/
│   └── main.js                 # Electron 主进程（窗口、生产环境加载 dist/index.html）
├── public/
│   ├── index.html
│   ├── stations.json           # 运行时加载的电台清单（路径与 App.vue 中 fetch 逻辑一致）
│   └── favicon.ico
├── scripts/
│   └── update-somafm-stations.mjs
├── src/
│   ├── App.vue                 # 根布局、清单/导航/播放/HLS（核心）
│   ├── main.js
│   ├── composables/
│   │   ├── useNetRadioTheme.js    # 明暗主题 + html 类名
│   │   ├── useThemeAccentColor.js # 自定义强调色、最近色、CSS 变量
│   │   ├── useVinylAppearance.js  # 唱片色/转速、示波器、唱臂；localStorage
│   │   ├── useRadioFavorites.js   # 收藏 ID
│   │   └── useStationArtAccent.js # 封面主色采样（canvas，供舞台背景）
│   ├── data/
│   │   ├── stationCatalog.js       # 解析、规范化、搜索/排序/按国家
│   │   ├── radioContinentNav.js    # 侧栏大洲 → 国家
│   │   ├── continentNavCountries.js  # 各洲 ISO2 与中文名
│   │   └── themeAccentPalette.js   # 设置页主题色色板
│   ├── styles/
│   │   ├── net-tv-tokens.css       # CSS 变量（明暗、强调色默认值等）
│   │   └── net-tv-global.css
│   └── views/net-radio/            # 侧栏、工具栏、舞台、网格、底栏、示波器、设置
├── electron-builder.yml
├── vue.config.js               # publicPath、devServer；Electron 构建见上文
├── package.json
└── README.md
```

## 开发与构建

```bash
npm install
npm run serve           # 网页开发调试
npm run build           # 生产构建 → dist/（默认 publicPath /）
npm run lint            # ESLint
npm run electron:dev    # Electron + 本地 dev server
npm run electron:build  # 桌面安装包（Windows x64）
```

## 实现要点（查阅代码时）

| 位置 | 说明 |
|------|------|
| `App.vue` | `stationsCatalog` 全量；`filteredStations` 由 `activeNavKey`（`all` / `favorites` / `country:xx`）与搜索共同决定。`stationMergeKey`：UUID 优先，否则 `u:`+URL，作收藏与当前台 id。`attachStream` 先 `destroyHls()`，再区分 HLS 与直链。 |
| `stationCatalog.js` | `normalizeStation` 须存在 `url_resolved` 或 `url`；兼容多种 API 字段；`parseStationsPayload` 识别数组或 `channels` / `stations`。 |
| `useThemeAccentColor.js` | 有存储时覆盖 `documentElement` 的 `--accent`、`--accent-dim`、`--brand-end`、`--card-active-border`；无存储则沿用 `net-tv-tokens.css`。 |
| `useVinylAppearance.js` | 黑胶渐变背景定义在同文件导出的 `VINYL_DISC_BACKGROUNDS`（`NetRadioStage` 使用）。 |
| 收藏 | `useRadioFavorites` 的 id 与网格 `stationMergeKey` 一致；收藏列表从全量 `stationsCatalog` 过滤，避免子列表截断导致「收藏消失」。 |

## 技术栈

Vue 3（`<script setup>`）、Vue CLI 5、`hls.js`；可选 **Electron** + **electron-builder**（Windows NSIS）。

## 参考

- [Vue CLI 配置](https://cli.vuejs.org/config/)
- [Electron](https://www.electronjs.org/) / [electron-builder](https://www.electron.build/)
