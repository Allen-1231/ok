# crawlers

## Overview
資料收集層。從兩個求職網站的公開 API 抓職缺，再讀本地的勞動部薪資 CSV，整理成三個 pandas DataFrame（`jobs`、`skills`、`trend`），交給 `../database/write_to_database.py` 寫進 MySQL。這個目錄本身不寫檔案、也不碰資料庫。

## Interface
- `run_all_crawler.main()` [run_all_crawler.py:main]：依序呼叫 yourator → ipas → trend，回傳 `(jobs, skills, trend)`。
  - `jobs`：兩個網站的職缺合併，欄位 `job_id, job_title, city, salary_type, salary_min, salary_max`。
  - `skills`：只留 `job_id, skill_demand` 兩欄。
  - `trend`：`crawler_trend.main()` 的結果。
- `crawler_yourator.main()` [crawler_yourator.py:main]：回傳 `(jobs_df, skill_df)`。
  - 來源：`GET https://www.yourator.co/api/v4/jobs`，參數 `pagination=cursor`、`sort=most_related`、`term[]=<關鍵字>`，之後的頁數加 `cursor=<nextCursor>` [crawler_yourator.py:get_job_data]。
  - 翻頁：`payload.hasMore` 為真就繼續。
  - 欄位對應：`id`→`job_id`、`name`→`job_title`、`salary`→`salary`、`tags`→`skill_demand`、`location`→`city`。
- `crawler_ipas.main()` [crawler_ipas.py:main]：回傳 `(jobs_df, skill_df)`。
  - 來源：`GET https://talent.ipas.org.tw/back/proxy/api/talent/search/job`，參數 `page=<n>`、`count=20`、`query=<關鍵字>` [crawler_ipas.py:get_job_data]。
  - 翻頁：`data.next` 為真就繼續。
  - 欄位對應：`code`→`job_id`、`title`→`job_title`、`salary`→`salary`、`place`→`city`；技能由 `extract_skills(description)` 從職缺描述中比對 [crawler_ipas.py:extract_skills]。
- `crawler_trend.main()` [crawler_trend.py:main]：讀 `job_salary_111.csv`～`job_salary_114.csv`，回傳欄位 `year, industry, job_cate, people, salary_month, salary_year` 的 DataFrame，共 16 列（4 年 × 2 行業 × 2 職類）。
- 模組內的輔助函式：`get_job_data`、`salary_handling`、`clean_text`（yourator 和 ipas 各有一份相同的實作）、`extract_skills`（只有 ipas）、`to_number`（只有 trend）。

## Invariants
- 兩個網站都搜尋同一組關鍵字 `['Python', 'Linux', 'Cloud', 'SQL', 'API', 'AI']` [crawler_yourator.py:main]、[crawler_ipas.py:main]。`skill_df` 只保留 `skill_demand` 完全符合（大小寫也要一樣）這組關鍵字的列。
- `job_id` 加來源前綴避免撞號：`yourator_<id>` [crawler_yourator.py:main]、`ipas_<code>` [crawler_ipas.py:main]。加前綴前先用 `drop_duplicates(subset=["job_id"])` 去重，因為同一職缺可能被多個關鍵字搜到。
- `salary_min`、`salary_max` 轉成 pandas 的 `Int64`（可為空的整數）。
- 薪資解析規則 [crawler_yourator.py:salary_handling]、[crawler_ipas.py:salary_handling]：
  1. 去掉所有空白和千分逗號，`None` 視為空字串。
  2. 以「面議」開頭 → `("面議", None, None)`。
  3. 依序檢查「月薪」「年薪」「時薪」，迴圈沒有 `break`，同時出現多個時取清單中最後符合的那個。
  4. 抓出所有數字；沒有薪資類型或沒有數字 → `(salary_type, None, None)`。
  5. 第一個數字是最小值，第二個是最大值；只有一個數字時最大值等於最小值。
- `city`：ipas 只取清理後地點的前 3 個字（縣市名）[crawler_ipas.py:main]；yourator 不截斷 [crawler_yourator.py:main]。
- `extract_skills` 的比對規則是 `(?<![a-z])<skill>(?![a-z])` 加 `re.IGNORECASE`，回傳標準寫法的技能名稱；描述為空時回傳 `[]`（註解寫回傳 None，但程式碼回傳 `[]`）[crawler_ipas.py:extract_skills]。
- trend 的 CSV 版面是寫死的 [crawler_trend.py:main]：
  - `year = 民國年 + 1911`。
  - 第 2 欄是「電腦程式設計、諮詢及相關服務業」，第 3 欄是「資訊服務業」。
  - 第 0、1 列是職類與人數，第 2、3 列是月薪，第 4、5 列是年薪（乘以 10000）。
  - 職類名稱改寫成「資訊專業人員」和「資訊管理維護技術員」。
  - CSV 格式一變，這段就會讀錯。
- `.astype(str)` 在 `dropna(how="all")` 之前執行，NaN 已經變成字串 `'nan'`，所以 `dropna` 實際上不會移除任何列 [crawler_trend.py:main]。
- 只有第一頁會檢查 HTTP 狀態碼；之後的頁直接呼叫 `response.json()` [crawler_yourator.py:get_job_data]、[crawler_ipas.py:get_job_data]。
- 第一頁不是 200 時 `get_job_data` 回傳 `None`，接著 `main` 裡的 `all_data.extend(None)` 會丟 `TypeError`，整個執行中止，不會跳過該關鍵字。

## Side Effects
- 對 `www.yourator.co` 和 `talent.ipas.org.tw` 發 HTTP GET，`timeout=10` [crawler_yourator.py:get_job_data]、[crawler_ipas.py:get_job_data]。
- 每抓下一頁前 `time.sleep(3)`；每個關鍵字結束後也 `time.sleep(3)`，每個網站共 6 次 [crawler_yourator.py:main]、[crawler_ipas.py:main]。
- 抓取進度印到 stdout（「關鍵字 … 的第 … 頁已抓取完成」），第一頁失敗時印出狀態碼。
- 用相對路徑讀 `job_salary_11x.csv`，路徑取決於啟動程式時的工作目錄，不是模組所在目錄；CSV 實際放在 `backend/` [crawler_trend.py:main]。

## Verification
- Run: `uv run pytest`（在 `backend/` 執行；目前專案裡沒有測試檔）
