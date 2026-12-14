# src

## Overview
前端的 React 原始碼。`main.jsx` 把 `App` 掛到頁面上，`App` 管理明暗主題並用 antd `ConfigProvider` 套用配色，畫面本身由 `components/AppLayout` 負責。目前沒有任何呼叫後端 API 的程式碼。

## Interface
- `main.jsx` [main.jsx:createRoot]：`createRoot(document.getElementById('root'))`，在 `<StrictMode>` 裡渲染 `<App />`，並先 import `./index.css`。
- `App()` [App.jsx:App]：default export，沒有 props。渲染 `<ConfigProvider>` 包住 `<AppLayout theme={theme} setTheme={setTheme} />`。
- 主題 state [App.jsx:useState]：`const [theme, setTheme] = useState("dark")`，初始值是 `"dark"`。
- antd 主題設定 [App.jsx:ConfigProvider.theme.algorithm]、[App.jsx:ConfigProvider.theme.token]：
  - `theme === "dark"` 用 `darkAlgorithm`，否則用 `defaultAlgorithm`。
  - 暗色／亮色的 `colorPrimary` 是 `#00d4ff` / `#0891b2`；`borderRadius 12` 和 `fontSize 16` 兩種主題相同。
  - 配色常數 [App.jsx:BG,CHROME,CARD,LINE]：`BG #050b18`、`CHROME #0a1220`、`CARD #0f1b2e`、`LINE #1e3a5f`。
- `index.css` [index.css:body]：只有 `body { margin: 0; }`。
- 子目錄：
  - [components](./components/README.md)：`AppLayout({ theme, setTheme })`，側邊欄、標題列、明暗切換鈕和佔位內容區。

## Invariants
- 主題 state 只存在 `App` 裡；`AppLayout` 只能透過 `setTheme` prop 改它 [App.jsx:useState]。
- 只有 `theme === "dark"` 會用暗色演算法和暗色 token，其他值一律用亮色 [App.jsx:ConfigProvider.theme.algorithm]。
- `Layout` 的 `siderBg`、`triggerBg`、`zeroTriggerBg` 和 `Menu` 的 `darkItemBg`、`darkSubMenuItemBg` 固定為 `CHROME`，不隨主題改變 [App.jsx:ConfigProvider.theme.components]。

## Side Effects
- 把 React 樹掛到 id 為 `root` 的 DOM 元素 [main.jsx:createRoot]。
- 套用全域 CSS（`body` 邊距為 0）[main.jsx:import './index.css']。
- 沒有網路請求，沒有 localStorage／sessionStorage／cookie；主題只存在記憶體，重新整理後回到 `"dark"`。

## Verification
- Run: `npm run lint`（在 `frontend/` 執行；`package.json` 沒有 `test` script）
