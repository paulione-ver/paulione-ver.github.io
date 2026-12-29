# DonDonCars（dondoncars.com）— AGENTS.md 專案憲法與維運手冊

## 1. 品牌與顧問核心定位
- **品牌主體**：DonDon 董宸翔（匯豐汽車 新莊營業所・中華三菱購車顧問）
- **品牌精神**：
  - 品牌主張：**「買車，不必猜。」**
  - 品牌承諾：**「數字講清楚，缺點也先說。」**
  - 核心溫度：**DonDon × 耶耶（白色薩摩耶）** — 懂車、懂生活、願意陪客戶好好選車的人。
- **正式網域**：`https://dondoncars.com`（GitHub Pages + Cloudflare DNS，HTTPS 已啟用）
- **唯一官方聯絡與生態入口**：
  - 官方 LINE：`https://lin.ee/zplIFDT`（`@777mkmoa`）— **全站所有 LINE 連結一律使用此網址，禁止使用舊連結**
  - 開車互動小遊戲：`https://game.dondoncars.com/`（網站 ↔ Game ↔ 社群 ↔ LINE 流量閉環）
  - 社群帳號：Instagram `https://www.instagram.com/dondon.cars/`、Threads、Facebook
  - 營業據點：匯豐汽車新莊營業所（新北市新莊區思源路 56 號）
  - 服務範圍：北台灣（雙北／桃園／基隆／新竹）優先親辦，外縣市與跨品牌亦盡力協助對接熟識窗口。

---

## 2. 視覺設計系統（Hero Art Direction V2 — Full-Screen Modern Lifestyle Editorial）
- **主色調**：
  - Warm Ivory 主底色：`#F4F0E8`（柔白 `#FAF8F3`）
  - Charcoal 主文字／深色對比：`#292D2A`
  - Warm Sand 質感點綴：`#C69B69`
  - Sage Green 生活輔助：`#A6AA91`
  - LINE Green 轉換專用 CTA：`#06C755`（Hover `#05B14B`）
- **品牌 IP 資產與導覽列**：
  - **方案 C 圓形耶耶導覽列**：品牌識別採圓形耶耶頭像＋品牌字標。
  - **首頁 100dvh 全屏 4 場景互動 Hero**：桌機／手機獨立構圖 WebP（`assets/hero/hero-desktop.webp`、`assets/hero/hero-mobile.webp`），不裁切、不延遲載入。
  - 6 格 DonDon × 耶耶表情方圓框：`assets/ip/dondon-yeye-{hi,think,surprise,doubt,welcome,laugh}.webp`
  - 品牌 CI LOGO（藍・橘・黃幾何 D）：`assets/brand/logo-mark.svg`、`favicon.svg`、`og-*.png`
  - 真實交車雜誌封面：`assets/deliveries/delivery-01.jpg` ~ `delivery-06.jpg`（**`photo-7.jpg` 風格設計稿絕不上站**）
- **互動、輕量遊戲化與跨裝置原則**：
  - **耶耶圓形懸浮展間地圖＋頂部解鎖 Toast**：全站由 `assets/promo-config.js` 自動掛載，提供快速跳轉與探索解鎖回饋（`window.ddUnlockMilestone`）。
  - **零負擔影音嵌入**：YouTube Shorts 一律採 Lite 點擊才載入 iframe 機制（例：首頁 `#trust` 與 `/xforce/` 的 `xtkcZYugCQ8`），不拖慢首屏。
  - **橫向 3D 立體翻頁（Horizontal 3D Flip Wheel）**：漫畫／圖解系列標準展示元件（支援滑鼠拖曳、手勢、鍵盤、點圖放大燈箱），已實作於 `/guides/car-body-insurance/`。
  - 同時兼顧**手機單手滑卡**與**桌機滑鼠／鍵盤操作**（全站由 `assets/promo-config.js` 自動掛載滑鼠拖曳、滾輪橫移與左右鍵切換）。
  - 季節彩蛋（如聖誕帽 `seasonalSantaHat`）統一由 `assets/promo-config.js` 開關控制。

---

## 3. 絕對紅線（Forbidden Actions & Compliance）
1. **嚴禁編造商業資訊**：不捏造未經證實的車價、折讓、銷量、車主評論、顧問年資或網路未查證統計（例：「一年找車位 7 天」這類未查證說法不可寫入文章）。
2. **嚴禁外流內部業代代號與機密**：絕不公開內部代號（如 `DG`、`EG042`、`EA264`、紅利金結構或經銷商內部底價）。
3. **隱私權頁（`privacy/index.html`）合規減法**：
   - **禁止**在可見文案中寫出 GA4 / GTM ID（`G-NZTD5RK50K` / `GTM-MJGSKXC3`）或個人住家地址。
   - 保持個人品牌精簡 7 條款（依台灣個資法第 8 條告知蒐集目的、資料類別、第三方分析說明與當事人權利行使管道）。
4. **資料可信度與更新制度**：
   - 易過期頁面（排行、車價、比較、商用速見表與實務攻略）一律透過 `assets/promo-config.js` 顯示**預設收合（`<details>`）**的資料更新條（含最後更新日期、資料來源、適用條件、跨月自動過期提醒），不佔用顯眼首屏空間。
   - 不允許未經人工核對的 AI 生成數據直接覆蓋已確認的商業資料。
5. **Git 安全**：絕不 `force-push` 或改寫 git 歷史；推送前確認 JS 語法無誤（`node --check assets/promo-config.js`）且關鍵頁面截圖視覺正常。

---

## 4. 全站頁面與檔案地圖
| 路徑 | 用途與重點 |
|---|---|
| `index.html` | V2 全屏 4 場景互動首頁（方案 C 導覽列、4 大情境入口、全車系、「開燈看實話」6 車系缺點、6 格 IP、交車特輯、Lite Shorts、知識專欄、Game＆社群入口） |
| `pick/index.html` | 30 秒找車測驗（桌機雙欄＋鍵盤快捷鍵＋連動 26 款休旅與商用車庫） |
| `suv-compare/index.html` | 26 款跨品牌話題休旅 5 級距比較（含 11 月掛牌排行、2 台即時 PK、減徵試算、圖卡下載） |
| `trim-ladder/index.html` | 中華三菱全車系實車加價階梯圖解（含互動車身配備熱點） |
| `commercial-fleet/index.html` | B2B 商用車・冷凍底盤・福祉車・企業／公家／基金會採購專區（6 大行業互動選型器） |
| `guides/index.html` | 購車知識專欄總覽與資料更新制度表 |
| `guides/car-body-insurance/` | 漫畫圖解攻略：《甲式、乙式、丙式車體險差在哪？》（小安的保險小劇場 EP.1–4 橫向 3D 翻頁＋3 秒對照表＋15 秒車體險選型） |
| `guides/dec-vs-jan-plate/` | SEO 攻略 01：《12 月領牌還是 1 月領牌？》（含 15 秒決策測驗） |
| `guides/hidden-car-costs/` | SEO 攻略 02：《買車除了車價，還有哪些額外費用？》（含 30 秒落地總價速算器） |
| `how-big-car-do-you-need/` | 第一方 Threads AIO 文：《車要買多大才不浪費？》（含 5 題尺寸檢測） |
| `outlander/` `xforce/` `zinger/` `delica/` `jspace-cossi/` `jspace-pro/` | 中華三菱 6 大主力車系專頁（`/xforce/` 含 Lite YouTube Shorts 實車短片） |
| `privacy/index.html` | 個人品牌精簡版隱私權與個資告知頁 |
| `assets/promo-config.js` | 全站核心引擎：每月檔期開關、過期保護、聖誕帽開關、耶耶懸浮展間地圖＋探索 Toast、進線來源追蹤、LINE 詢問單彈窗、資料更新收合條、桌機橫向拖曳滑動、GA4 事件追蹤 |
| `assets/ui-polish.css` | 全站質感升級層（閱讀進度條、微互動、聖誕帽、收合式資料更新條、拖曳游標） |
| `sitemap.xml` | 網站地圖（新增頁面時同步更新並提醒至 GSC 提交索引） |

---

## 5. 溝通、工作四條線與留存點子
- 繁體中文（台灣汽車用語）、簡潔務實、有觀點不官腔。
- **維運與擴充四條線**：
  1. **SEO / AIO 內容線**：新增攻略頁或漫畫圖解系列（標配：結論先行 HTML 表格／摘要、互動小工具、`Article` + `FAQPage` JSON-LD、WebP 語意檔名＋完整 `alt`、收合式資料更新條、GA4/GTM 與 `promo-config.js`、更新 `sitemap.xml`）。
  2. **B2B 商用／企業採購線**：針對 `/commercial-fleet/` 延伸各行業專文或採購懶人包。
  3. **每月 1 號例行維運線**：優先更新 `assets/promo-config.js` 頂部 `PROMO` 區塊與 `REGISTRY` 日期，再更新排行／活動圖卡。
  4. **介面視覺／互動彩蛋線**：各頁視覺微調、節慶裝飾與互動元件升級。
- **已留存的後續視覺點子**：**橫向立體 3D 圓柱展示** — 預留未來套用於**去背後車款**的 360° 旋轉陳列。
