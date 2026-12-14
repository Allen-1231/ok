# backend

## Overview
後端專案，用 uv 管理（`pyproject.toml`，Python ≥ 3.12）。內容包括：
- Python 套件：放在 `src/`。
- 勞動部薪資統計資料：`job_salary_111.csv`～`job_salary_114.csv`，給 `crawlers/crawler_trend.py` 讀。
- 資料表結構圖：`docs/schema_image.png`。
- 連線設定 `.env`：要自己建立，已列在 `.gitignore`。

`crawler_trend.py` 用相對路徑讀 CSV，`connection.py` 用相對路徑讀 `.env`，兩者都取決於啟動程式時的工作目錄。所以後端的指令（啟動 API、執行 `write_to_database`）都要在 `backend/` 這一層執行。

## Subdirectories & Boundaries
- src: [./src/README.md](./src/README.md) - Python 套件 `dragon_data_backend`：FastAPI 唯讀 API、爬蟲、MySQL 存取。
