# 台灣 Python／AI 工程師職缺與技能需求分析系統

## System Overview
這個系統收集台灣 Python／AI 相關職缺和產業薪資資料，存進 MySQL，再透過 API 提供給前端儀表板。資料流分三段：

1. **收集**（批次執行）：`backend/.../crawlers` 呼叫兩個外部 API，並讀本地的勞動部 CSV。
   - Yourator：`https://www.yourator.co/api/v4/jobs`
   - iPAS：`https://talent.ipas.org.tw/back/proxy/api/talent/search/job`
   - 勞動部 CSV：`backend/job_salary_111.csv`～`backend/job_salary_114.csv`
2. **寫入**（批次執行）：`backend/.../database/write_to_database.py` 用寫入帳號（`.env` 的 `CONNECT_*`）把資料寫進 MySQL 資料庫 `job_analysis`。
3. **讀取**（同步 HTTP）：`backend/.../main.py` 的 FastAPI 用唯讀帳號（`.env` 的 `DB_*`）查 MySQL，提供 `/api/job/*` GET 路由。`frontend/` 的 React 儀表板呼叫這些路由，用 Recharts 畫圖。

```
Yourator API ─┐
iPAS API ─────┼─> crawlers ──> write_to_database ──> MySQL job_analysis ──> FastAPI (main.py) ──> frontend
勞動部 CSV ───┘                 (CONNECT_*)          jobs / skills / trend    (DB_*, GET only)    (React + Recharts)
```

## Local Interface & Invariants
- `schema.sql`：建立資料庫 `job_analysis`（`utf8mb4` / `utf8mb4_unicode_ci`）和三張表 [schema.sql:CREATE DATABASE IF NOT EXISTS job_analysis]：
  - `jobs`：主鍵 `job_id`。
  - `skills`：主鍵 `(job_id, skill_demand)`，外鍵 `job_id` → `jobs(job_id)`。
  - `trend`：主鍵 `(year, industry, job_cate)`。

  欄位細節見 [database](./backend/src/dragon_data_backend/database/README.md)。
- 全部使用 `CREATE ... IF NOT EXISTS`：已存在的資料庫和表不會被修改，這份檔案不能拿來改欄位 [schema.sql:CREATE TABLE IF NOT EXISTS jobs]。
- 外鍵沒有指定 `ENGINE`，只有在支援外鍵的引擎（例如 MySQL 預設的 InnoDB）上才會生效 [schema.sql:CREATE TABLE IF NOT EXISTS skills]。
- 這份檔案和 `backend/src/dragon_data_backend/database/schema.sql` 的 SQL 相同，只差換行字元（這份是 CRLF，那份是 LF）。程式碼裡沒有機制讓兩份保持同步，改其中一份時要手動同步另一份。

## Subdirectories & System Boundaries
- backend: [./backend/README.md](./backend/README.md) - uv 管理的 Python 後端：爬蟲、MySQL 寫入、FastAPI 唯讀 API；指令要在 `backend/` 執行。
- frontend: [./frontend/README.md](./frontend/README.md) - React 19 + Vite + antd + Recharts 儀表板，五個頁面呼叫 `/api/job/*` 畫圖表與表格。

## Global Invariants
- **CORS 綁定 5173 埠**：API 只允許 `http://localhost:5173` 和 `http://127.0.0.1:5173` 的 GET 請求（`main.py` 的 `origins`）。前端靠 Vite 預設的 5173 埠，`vite.config.js` 沒有設定 port 或 proxy。改了前端 port 或部署到別的網域時，`origins` 要跟著改。
- **`job_id` 加來源前綴**：前綴是 `yourator_` 或 `ipas_`，讓兩個來源的職缺可以放在同一張 `jobs` 表而不撞號。
- **技能關鍵字固定**：`Python`、`Linux`、`Cloud`、`SQL`、`API`、`AI`。爬蟲用它們搜尋，`skills` 表也只存這幾個值；API 的 `skill` 參數必須用同樣的大小寫才比對得到。
- **寫入順序**：`skills` 有外鍵指向 `jobs`，所以必須先寫 `jobs`。
- **薪資只算月薪**：API 的薪資統計（`/api/job/salary`、`/api/job/skills/salary`）只算 `salary_type = '月薪'` 且有最小值、最大值的職缺。
- **從 `backend/` 執行**：`.env` 和 CSV 都用相對路徑讀，後端指令必須在 `backend/` 執行。

## Global Side Effects
- **外部網路**：爬蟲對 `www.yourator.co` 和 `talent.ipas.org.tw` 發 GET，每次請求間隔 3 秒。
- **MySQL `job_analysis`**：
  - 寫入：`write_to_database.py` 一被 import 就會爬資料並寫入。`jobs`、`trend` 是 upsert，`skills` 是 `INSERT IGNORE`。三張表各自 commit，不是原子操作。
  - 讀取：API 每個請求開一條新連線，只執行 `SELECT`。
- **本地檔案**：讀 `backend/.env`（不在版本控制內，要自己建立）和 `backend/job_salary_*.csv`。

## System Verification
- 後端：`cd backend && uv run pytest`（目前專案裡沒有測試檔）
- 前端：`cd frontend && npm run lint`（`package.json` 沒有 `test` script）

## 專案結構

```
dragon_data_backend
        |
     backend/
        |
        |_ 
        |
    frontend/
```

## 執行方式

```bash=
git clone https://github.com/Allen-1231/dragon_data_backend
cd dragon_data_backend
uv sync
```

後端 FastAPI：
```bash=
cd backend
uv run uvicorn src.dragon_data_backend.main:app --reload
```

前端 Dashboard（需要 Node.js；先啟動後端）：
```bash=
cd frontend
npm install
npm run dev
```
然後打開 http://localhost:5173 。
