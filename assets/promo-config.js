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

    const lineHref =
      'https://line.me/R/oaMessage/@777mkmoa/?' +
      encodeURIComponent(
        '宸翔您好！我想確認本月（' +
          PROMO.effectiveMonthLabel +
          '）最新原廠購車優惠、配件金方案與可交車色配額，謝謝！'
      );

    bar.innerHTML =
      '<span>' +
      (PROMO.isExpired ? PROMO.expiredNotice : PROMO.activeNotice) +
      '</span> ' +
      '<a href="' +
      lineHref +
      '" target="_blank" rel="noopener noreferrer" style="color:#ffffff; text-decoration:underline; text-underline-offset:3px; font-weight:700; margin-left:6px; white-space:nowrap;">LINE 核對本月最新條件 →</a>';

    nav.insertAdjacentElement('afterend', bar);
  });
})();
