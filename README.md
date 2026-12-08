# DonDon 董宸翔｜北台灣中華三菱全車系雲端展間

匯豐汽車股份有限公司 新莊營業所・董宸翔（DonDon 選車顧問）官方雲端展間，主打 **「數字講清楚，缺點也先說」**，以北台灣（新北、台北、桃園、基隆、新竹）賞車、透明補助試算與舊車拖吊代辦為核心。

## 一、已上線分頁總覽（全站 7 頁）

- **總展間首頁（30 秒六大情境配對＋官方棚拍畫廊）**：https://paulione-ver.github.io/
- **Mitsubishi XFORCE 2026.12 完整指南與配件試算**：https://paulione-ver.github.io/xforce/
- **Mitsubishi Outlander 第 4 代日本原裝進口鑑賞與試算**：https://paulione-ver.github.io/outlander/
- **2026 中華 ZINGER 1.5T 8AT（5 人客貨 vs 7 人純小客車 10 萬差額試算＋買前避坑）**：https://paulione-ver.github.io/zinger/
- **2026 中華 Delica 得利卡（重載貨床底盤／8 人廂車／19 人幼童車／冷凍尾門打造試算）**：https://paulione-ver.github.io/delica/
- **J SPACE Cossi（平日載貨・週末載全家／客貨 vs 客車試算）**：https://paulione-ver.github.io/jspace-cossi/
- **J SPACE 貨車／廂型 頭家商用試算專區**：https://paulione-ver.github.io/jspace-pro/

## 二、自然搜尋（SEO）與 AI 搜尋（GEO）零費用設定清單

本站已內建 `googledb1b1e4f73359428.html`（Google Search Console 網站驗證檔）、`robots.txt`、`sitemap.xml`、`llms.txt` 與全站 `JSON-LD`（`AutoDealer`、`Car`、`ItemList`、`FAQPage`），完成以下兩步免費提交即可加速 Google 與 ChatGPT / Gemini / Perplexity 收錄：

1. **Google Search Console（免費）**：於資源 `https://paulione-ver.github.io/` 點擊 HTML 檔案驗證，並於左側 **Sitemap** 送出 `https://paulione-ver.github.io/sitemap.xml`。
2. **Bing Webmaster Tools（免費・ChatGPT Search 關鍵索引來源）**：登入後一鍵從 Google Search Console 匯入即可同步收錄。

## 三、未來升級自有網域（無痛 301 跳轉）

日後購買自有網域（例如 `dondoncar.tw`）時，只需：
1. 在網域商 DNS 新增 `CNAME` 指向 `paulione-ver.github.io`（或 4 組 GitHub Pages A 紀錄）。
2. 於本 Repository 的 **Settings → Pages → Custom domain** 填入新網域並勾選 **Enforce HTTPS**。
3. 舊的 `paulione-ver.github.io` 網址會由 GitHub Pages 自動 301 永久跳轉至新網域，SEO 權重完全保留、主機費依然為 NT$ 0。

## 四、每月 1 號 10 秒換檔（促銷滾動與跨月防過期機制）

全站 7 個頁面皆共用單一設定檔 `assets/promo-config.js`：
1. **平時跨月更新（只需改 1 個檔案）**：開啟 `assets/promo-config.js`，更新 `campaignMonthLabel`、`validUntil`、`isYearEndPush` 與 `xforce.creditBase` / `giftLabel` 後推送，全站 7 頁頂部動態聲明條與 XFORCE 試算器估算基準同步生效。
2. **跨年／跨月防呆保險**：只要系統時間超過 `validUntil`（台灣時間 23:59:59），即使尚未手動更新，網站會自動切換為「跨月最新專案更新中・加 LINE 核對最新條件」並歸零過期月份加碼，避免顧客看到舊月份贈品或過期配件金承諾。
3. **配件價格保密**：各車系試算器前台不揭露單一原廠配件或車體打造定價，僅以分級／模糊化顯示，將精準組合報價轉化為 LINE 締結鉤子。

