# 主恢復台灣手語對話翻譯（PWA）

網站：https://tslinterpreter.pages.dev/ （Cloudflare Pages）・備用：https://isaiahovercomer.github.io/tsl-translator/

聽人和聽損者面對面坐著，一個畫面雙向翻譯，以**台灣手語（自然手語）**為主：

- **聽人說話 → 手語人像**：瀏覽器語音辨識（zh-TW）→ AI 改成台灣手語詞序（Workers AI，離線時用規則）→ 用語料庫的詞做最長比對 → 把每個詞的骨架動作接起來，由 3D 寫實人像即時比出來（手臂、手掌方向、每根手指、臉部表情）。
- **聽損者比手語 → 台灣中文語音**：鏡頭 → MediaPipe Holistic 抓骨架 → 手舉起／放下自動切詞 → DTW 比對語料庫 → 停下來後用 zh-TW 語音唸出整句。

## 語料：只存骨架，不存影片
每個詞存成 15 fps、82 個點（身體 15＋左右手各 21＋臉 25）的 Int16 資料，約 20–30 KB。另記 `aspect`（影片寬÷高），3D 人像換算真實比例用；舊資料沒有時用手的骨長估計。

| 來源 | 在哪裡處理 |
|---|---|
| 鏡頭錄製 | 裝置上 |
| 上傳影片檔 | 裝置上（影片讀完就丟） |
| YouTube：邊播邊擷取 | 電腦版 Chrome／Edge，擷取分頁畫面即時抽骨架 |
| YouTube：送雲端 | GitHub Actions（`tools/ingest.py`），需 repo secret `YT_COOKIES`，否則會被 YouTube 擋 |
| YouTube 整個頻道 | Actions「批次匯入 YouTube 頻道」（`tools/yt_batch.py`）：影片＋字幕（沒有 CC 就 OCR 畫面字幕）→ 骨架 |

共用語料只先下載清單（`corpus/index.json`），骨架用到才下載；辨識特徵預先算好放 `corpus/feats.json`（`tools/build_feats.mjs`），開鏡頭時才載入。本機語料存在 IndexedDB；「上傳到共用語料庫」會下載語料檔並開 GitHub issue（標題 `[語料]`），把檔案拖進去送出，Actions 自動寫進 `corpus/`。

## 語料分類
- **一般生活用語**（`general`）、**召會生活用語**（`cat: church`，例如江啟禎弟兄的主恢復手語影片）。
- 每筆語料記 `cat`；共用語料庫依分類分資料夾：`corpus/signs/general/`、`corpus/signs/church/`（`raw/` 同理）。
- 對話時同一個詞兩類都有，依設定優先用其中一類（預設召會生活用語）。

## 參考資源（站在前人的基礎上）
- [台灣手語線上辭典](https://twtsl.ccu.edu.tw/)（中正大學，第五版 4600 詞、560 例句）：已溝通同意使用。`tools/ccu_dict.py` + Actions「匯入台灣手語線上辭典」把 3500 個詞條影片轉成骨架（影片不保存），同義詞放 `syn`、例句（手語語序↔中文）放 `corpus/dict/ccu-meta.json`。
  引用：蔡素娟、戴浩一、劉世凱、陳怡君。2026。《台灣手語線上辭典（中文版第五版）》。嘉義：國立中正大學手語語言學台灣研究中心。
- 台灣手語語料庫（文化部委託中正大學，132 支影片、約 2 萬詞，有 Gloss 對照）：AI 詞序的訓練資料來源，需申請。
- 工研院＋公視 AI 手語氣象手譯員、新竹市 AI 手語翻譯（2026/11）：文字 → 手語詞序（Gloss，LLM）→ 骨架 → 人像，同樣架構。

## 檔案
- `index.html`、`js/app.js`：介面與流程
- `js/core.js`：資料格式、特徵、DTW 辨識、切段、斷詞
- `js/avatar.js`：播放（詞與詞平滑接起來）與 2D 簡筆人像
- `js/avatar3d.js`：3D 人像（three.js）：骨架點 → Mixamo／Biped 骨頭旋轉、臉部表情
- `avatars/`：3D 人像檔（微軟 Rocketbox，MIT）
- `js/vision.js`：MediaPipe（鏡頭、影片檔、擷取分頁）
- `js/store.js`：本機與共用語料
- `tools/ingest.py`、`.github/workflows/ingest.yml`：雲端抽骨架
- `sw.js`、`manifest.webmanifest`：PWA

## 手語詞序（v0.4.0）
- `js/gloss.js`：從辭典 546 句例句整理的規則（時間詞前、否定／助動詞／疑問句尾、話題提前、很後置、虛詞不比）。
- `functions/api/gloss.js`：Cloudflare Workers AI，挑最像的 16 句例句當範例改寫成 Gloss；`tools/eval_gloss.mjs` 評估（規則 85.8% → AI 89.2%）。

## 下一步
1. 江啟禎影片：字幕（OCR）↔ 手勢段落對齊，切出召會生活用語
2. 語料多了以後，把 DTW 換成 Transformer 分類模型

## 雲端服務授權與用量限制

部署前須建立 Cloudflare D1 資料庫、執行 `migrations/0001_quota.sql`，並將資料庫綁定到 Pages Functions 的 `LIMITS_DB`（正式及預覽環境各自設定）。在 Pages 密鑰設定 `API_CODE`、`COLLECT_CODE`（高強度隨機字串）及 `GH_COLLECT_TOKEN`，以安全方式把使用碼分發給授權者；勿把密鑰放進程式碼。未設定使用碼或 D1 時，相關端點會拒絕請求。使用者在設定頁輸入雲端使用碼，關閉頁面後須重新輸入；收集碼也只留在當前頁面記憶體。

所有受保護請求合計每個連線來源每分鐘最多 10 次；AI 請求每日最多 10000 次（每次請求可能嘗試最多三個模型），收集每日最多 500 次（UTC 日期，失敗的嘗試也可能計入）。這些是伺服器端上限，可依實際額度調整 `functions/api/_guard.js`。D1 儲存雜湊後的連線來源及短期計數，過期紀錄會逐步清除；請監測資料庫容量與 AI 實際用量。部署環境應確保 `CF-Connecting-IP` 由 Cloudflare 設定。
