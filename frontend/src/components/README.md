# components

## Overview
前端的版面元件。目前只有 `AppLayout`：一個 antd `Layout`，含可收合的側邊欄、標題列（標題與明暗主題切換鈕）和內容區。選單與內容區都還是佔位用的靜態內容，尚未接上後端 API。

## Interface
- `AppLayout({ theme, setTheme })` [AppLayout.jsx:AppLayout]：default export 的函式元件。
  - `theme`：字串，傳給 `Sider` 與 `Menu` 的 `theme`；只有 `'dark'` 會被當成暗色。
  - `setTheme`：父元件的 state setter，切換鈕會呼叫它。
- 選單項目 [AppLayout.jsx:items]：key `'1'`～`'4'`，標籤 `'nav 1'`～`'nav 4'`，圖示依序為 `PieChartOutlined`、`DesktopOutlined`、`TeamOutlined`、`FileOutlined`。`Menu` 沒有 `onClick` 或 `onSelect` 處理器 [AppLayout.jsx:Menu]。
- 側邊欄 [AppLayout.jsx:Sider]：`collapsible`，展開寬度 170，收合寬度 50；收合狀態由內部的 `collapsed` state 管理 [AppLayout.jsx:collapsed]。
- 標題列 [AppLayout.jsx:Header]：靜態標題「台灣 Python／AI 工程師職缺與技能需求分析系統」，加一顆切換明暗的 `Button`（暗色時顯示 `SunOutlined`，亮色時顯示 `MoonOutlined`）。
- 內容區 [AppLayout.jsx:Content]：只有一個 div 和佔位文字「好多圖表ㄛ」，不渲染 children 或路由。
- 依賴 [AppLayout.jsx:imports]：`react`、`antd`（`Button`、`Layout`、`Menu`、`theme`）、`@ant-design/icons`。

## Invariants
- 只有字串 `'dark'` 會走暗色分支，其他任何值都視為亮色 [AppLayout.jsx:isDark]。
- 切換鈕只會把 `'light'` 或 `'dark'` 傳給 `setTheme` [AppLayout.jsx:Button.onClick]。
- 選單 key 一律是字串 `'1'`～`'4'`（由 `String(index + 1)` 產生），預設選中 `'1'` [AppLayout.jsx:items]、[AppLayout.jsx:Menu]。

## Side Effects
- 點切換鈕會呼叫父元件的 `setTheme`，改變父元件的 state [AppLayout.jsx:Button.onClick]。
- 收合側邊欄會呼叫 `setCollapsed`，更新元件自己的 state [AppLayout.jsx:Sider]。
- 沒有網路請求（沒有 `fetch` 或 axios），沒有 localStorage／sessionStorage，沒有 `useEffect`，也不直接操作 DOM。

## Verification
- Run: `npm run lint`（在 `frontend/` 執行；`package.json` 沒有 `test` script）
