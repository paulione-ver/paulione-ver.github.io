/**
 * DonDon 董宸翔｜北台灣中華三菱雲端展間 — 全站每月促銷集中設定檔
 * ============================================================
 * 【每月 1 號只需修改這個檔案（約 10 秒），全站 7 頁自動同步！】
 *
 * 防過期保險機制：
 * 若系統日期超過 validUntil（例如跨年 1/1 尚未手動更新），
 * 全站將自動隱藏過期月份細節，切換為「最新月份專案更新中・加 LINE 即時核對」模式，
 * 避免顧客看到過期贈品或上月配件金條件造成誤會。
 */
(function () {
  'use strict';

  const PROMO = {
    // 1. 當月檔期設定（跨月時只需改這三行）
    campaignMonthLabel: '2026 年 12 月',
    validUntil: '2026-12-31', // 格式 YYYY-MM-DD（台灣時間 23:59:59 截止）
    isYearEndPush: true,      // 年底力道加碼標記（1月起改 false）

    // 2. 全站頂部動態聲明條文案
    activeNotice:
      '【2026 年 12 月年底加碼期｜條件依領牌當月滾動更新】配件金、交車禮與現車配額隨月份與原廠公告調整，網頁金額為參考區間，實際條件請加 LINE 核對。',
    expiredNotice:
      '【跨月最新專案更新中】新月份原廠促銷、配件金與交車禮力道已調整，頁面原列之方案僅供參考；請直接加 LINE 領取本月最新書面條件。',

    // 3. XFORCE 當月彈性參數（用於背景估算區間，前台不暴露單一配件定價）
    xforce: {
      creditBase: 15000,          // 當月配件金估算基準（跨月可調為 10000 / 12000 / 15000 / 0）
      hasYearEndGift: true,       // 是否有當月領牌交車禮
      giftLabel: '當月限時交車禮（掃拖機或等值專案折抵，依領牌月份公告為準）',
      giftCashBase: 8000,         // 改折現之估算基準
      specialTrimAvailable: true  // 限量特仕車是否當月供應中
    }
  };

  // 自動判斷是否已超過 validUntil（台灣 UTC+8）
  const expiryTs = Date.parse(PROMO.validUntil + 'T23:59:59+08:00');
  PROMO.isExpired = Number.isFinite(expiryTs) ? Date.now() > expiryTs : false;
  PROMO.effectiveMonthLabel = PROMO.isExpired ? '最新月份' : PROMO.campaignMonthLabel;

  // 若已過期，自動將背景估算切為保守模式，避免承諾已結束之年底加碼
  if (PROMO.isExpired) {
    PROMO.xforce.creditBase = 0;
    PROMO.xforce.hasYearEndGift = false;
    PROMO.xforce.giftLabel = '依本月最新原廠領牌專案核定（加 LINE 即時確認）';
    PROMO.xforce.giftCashBase = 0;
  }

  window.SITE_PROMO = PROMO;
  window.LINE_OFFICIAL_URL = 'https://lin.ee/pwIkmUc';

  function copyLineText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
      return;
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  function showLineCopyToast() {
    let toast = document.getElementById('dondonLineCopyToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'dondonLineCopyToast';
      toast.setAttribute('role', 'status');
      toast.style.cssText = [
        'position:fixed',
        'left:50%',
        'bottom:84px',
        'transform:translateX(-50%)',
        'z-index:9999',
        'background:#14161a',
        'color:#ffffff',
        'border:1px solid rgba(255,255,255,0.18)',
        'box-shadow:0 12px 30px rgba(0,0,0,0.35)',
        'border-radius:999px',
        'padding:10px 18px',
        'font-size:0.82rem',
        'font-weight:700',
        'max-width:calc(100vw - 24px)',
        'text-align:center',
        'transition:opacity 0.25s ease',
        'pointer-events:none'
      ].join(';');
      document.body.appendChild(toast);
    }
    toast.textContent = '已自動複製您的試算內容，進入 LINE 對話框貼上即可傳給宸翔！';
    toast.style.opacity = '1';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.style.opacity = '0';
    }, 4200);
  }

  window.setLineLink = function (el, msg) {
    if (!el) return;
    el.href = window.LINE_OFFICIAL_URL;
    if (msg) el.dataset.lineMsg = msg;
  };

  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest ? e.target.closest('a[data-line-msg]') : null;
    if (!a) return;
    const msg = a.dataset.lineMsg;
    if (msg) {
      copyLineText(msg);
      showLineCopyToast();
    }
  });

  // 全站自動在 navbar 下方注入克制低調的「當月動態效期聲明條」
  document.addEventListener('DOMContentLoaded', function () {
    const nav = document.querySelector('header.navbar');
    if (!nav || document.getElementById('promoDynamicBar')) return;

    const bar = document.createElement('div');
    bar.id = 'promoDynamicBar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = [
      'background:' + (PROMO.isExpired ? '#1f1618' : '#14171f'),
      'color:#d1d5db',
      'border-bottom:1px solid rgba(255,255,255,0.09)',
      'font-size:0.76rem',
      'line-height:1.5',
      'padding:7px 16px',
      'text-align:center'
    ].join(';');

    const lineMsg =
      '宸翔您好！我想確認本月（' +
      PROMO.effectiveMonthLabel +
      '）最新原廠購車優惠、配件金方案與可交車色配額，謝謝！';

    bar.innerHTML =
      '<span>' +
      (PROMO.isExpired ? PROMO.expiredNotice : PROMO.activeNotice) +
      '</span> ' +
      '<a href="' +
      window.LINE_OFFICIAL_URL +
      '" target="_blank" rel="noopener noreferrer" style="color:#ffffff; text-decoration:underline; text-underline-offset:3px; font-weight:700; margin-left:6px; white-space:nowrap;">LINE 核對本月最新條件 →</a>';

    const barLink = bar.querySelector('a');
    if (barLink) barLink.dataset.lineMsg = lineMsg;

    nav.insertAdjacentElement('afterend', bar);
  });
})();
