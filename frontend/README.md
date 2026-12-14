# frontend

## Overview
職缺分析儀表板的前端，用 React 19 + Vite 8 + antd 6。目前只有版面骨架（側邊欄、標題列、明暗主題切換、佔位內容區），還沒有呼叫後端 API 或畫圖表的程式碼。

## Interface
- npm scripts [package.json:scripts]：
  - `npm run dev`：`vite`，啟動開發伺服器。
  - `npm run build`：`vite build`。
  - `npm run lint`：`eslint .`。
  - `npm run preview`：`vite preview`。
- 依賴 [package.json:dependencies]：`react`、`react-dom`、`antd`、`@ant-design/icons`。
- `vite.config.js` [vite.config.js:defineConfig.plugins]：只有 `@vitejs/plugin-react`。沒有 `server` 區塊，沒有設定 port 或 proxy，開發伺服器用 Vite 預設的 5173 埠。
- `eslint.config.js`：套用到 `**/*.{js,jsx}`，忽略 `dist`，使用 `js.configs.recommended`、`react-hooks` 和 `react-refresh` 的建議規則，沒有自訂規則 [eslint.config.js:extends]。
- `index.html`：`<div id="root">`，進入點 `/src/main.jsx`，頁面標題 `Job Analysis Dashboard`，`lang="en"` [index.html:div#root]、[index.html:script[type=module]]。
- 子目錄：
  - [src](./src/README.md)：`main.jsx` 掛載 `App`；`App` 管理明暗主題並用 antd `ConfigProvider` 套用配色；`components/AppLayout` 負責畫面。

## Invariants
- `index.html` 的 `#root` 和 `src/main.jsx` 的 `document.getElementById('root')` 必須一致 [index.html:div#root]、[src/main.jsx:createRoot]。
- 後端 CORS 只允許 `http://localhost:5173` 和 `http://127.0.0.1:5173`（`backend/src/dragon_data_backend/main.py` 的 `origins`）。這裡沒有設定 port，靠的是 Vite 預設的 5173；改了 port 或用 `vite preview`（預設 4173）呼叫後端，請求會被瀏覽器的 CORS 擋下。

## Side Effects
- None：`src/` 沒有網路請求，也不使用瀏覽器儲存空間。

## Verification
- Run: `npm run lint`（`package.json` 沒有 `test` script）

## 原始 Vite 範本說明

以下是建立專案時 Vite 範本附的說明，予以保留。

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

### React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

### Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
