# src

## Overview
後端 Python 套件的 src layout 目錄，只放一個套件 `dragon_data_backend`。

## Subdirectories & Boundaries
- dragon_data_backend: [./dragon_data_backend/README.md](./dragon_data_backend/README.md) - FastAPI 唯讀 API（7 個 `/api/job/*` GET 路由加上 `/`），底下有 `crawlers/`（收集職缺與趨勢資料）和 `database/`（MySQL DDL、連線、寫入）。
