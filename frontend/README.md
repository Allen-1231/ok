# frontend

## Overview
職缺分析儀表板的前端，用 React 19 + Vite 8 + antd 6 + Recharts 3。五個頁面（技能需求、地區分布、薪資分布、產業趨勢、職缺列表）呼叫後端 `/api/job/*` 並畫成圖表或表格。

啟動前要先在 `backend/` 啟動 API（預設 `http://127.0.0.1:8000`；要改位址就在 `frontend/.env.local` 設 `VITE_API_BASE`），再執行 `npm install`、`npm run dev`，打開 `http://localhost:5173`。

## Interface
- npm scripts [package.json:scripts]：
  - `npm run dev`：`vite`，啟動開發伺服器。
  - `npm run build`：`vite build`。
  - `npm run lint`：`eslint .`。
  - `npm run preview`：`vite preview`。
- 依賴 [package.json:dependencies]：`react`、`react-dom`、`antd`、`@ant-design/icons`、`recharts`。
- `vite.config.js` [vite.config.js:defineConfig.plugins]：只有 `@vitejs/plugin-react`。沒有 `server` 區塊，沒有設定 port 或 proxy，開發伺服器用 Vite 預設的 5173 埠。
- `eslint.config.js`：套用到 `**/*.{js,jsx}`，忽略 `dist`，使用 `js.configs.recommended`、`react-hooks` 和 `react-refresh` 的建議規則，沒有自訂規則 [eslint.config.js:extends]。
- `index.html`：`<div id="root">`，進入點 `/src/main.jsx`，頁面標題 `Job Analysis Dashboard`，`lang="en"` [index.html:div#root]、[index.html:script[type=module]]。
- 子目錄：
  - [src](./src/README.md)：`App` 管理明暗主題；`components/` 是版面與圖表卡片；`pages/` 是五個頁面；`api.js` 封裝 API 呼叫；`charts/chartTheme.jsx` 是圖表配色。

## Invariants
- `index.html` 的 `#root` 和 `src/main.jsx` 的 `document.getElementById('root')` 必須一致 [index.html:div#root]、[src/main.jsx:createRoot]。
- 後端 CORS 只允許 `http://localhost:5173` 和 `http://127.0.0.1:5173`（`backend/src/dragon_data_backend/main.py` 的 `origins`）。這裡沒有設定 port，靠的是 Vite 預設的 5173；改了 port 或用 `vite preview`（預設 4173）呼叫後端，請求會被瀏覽器的 CORS 擋下。

## Side Effects
- 瀏覽器對後端 API（`VITE_API_BASE`，預設 `http://127.0.0.1:8000`）發 GET 請求；不使用瀏覽器儲存空間。

## Verification
- Run: `npm run lint` 和 `npm run build`（`package.json` 沒有 `test` script）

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
