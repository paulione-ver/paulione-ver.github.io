/**
 * DonDon 董宸翔｜北台灣中華三菱雲端展間 — 全站促銷、來源追蹤與 LINE 詢問單收單引擎
 * =========================================================================
 * 【每月 1 號只需修改上方 PROMO 區塊（約 10 秒），全站 7 頁自動同步！】
 *
 * 內建三大全站自動化機制：
 * 1. 跨月／跨年防過期保險：超過 validUntil 自動切換保守模式，避免承諾過期方案。
 * 2. 全站進線來源追蹤（Attribution）：自動辨識 ?src= / ?utm_source= / referrer
 *    （Threads / FB / IG / YouTube Shorts / TikTok / Google 搜尋 / 商家地圖），跨頁保留並自動寫入詢問單。
 * 3. 一鍵帶入 LINE 詢問單彈窗（Lead Sheet Modal）：點選任一 LINE 按鈕時，提供希望月付與關鍵字分流
 *    （規劃／估價／試乘／月付）快選，一鍵複製完整試算詢問單並直開 https://lin.ee/zplIFDT 貼上送出。
 */
(function () {
  'use strict';

  const PROMO = {
    // 1. 當月檔期設定（跨月時只需改這三行）
    campaignMonthLabel: '2026 年 12 月',
    validUntil: '2026-12-31', // 格式 YYYY-MM-DD（台灣時間 23:59:59 截止）
    isYearEndPush: true,      // 年底力道加碼標記（1月起改 false）
    seasonalSantaHat: true,   // 聖誕節 LOGO 聖誕帽開關（改 false 即收起）
    santaHatUntil: '2027-01-05', // 超過此日期自動收起聖誕帽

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
      specialTrimAvailable: false  // 限量特仕車已無供應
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
  window.LINE_OFFICIAL_URL = 'https://lin.ee/zplIFDT';

  // ============================================================
  // A. 進線來源自動追蹤（?src= / ?utm_source= / referrer 跨頁保留）
  // ============================================================
  const SRC_STORE_KEY = 'dondon_lead_src_v1';
  const SRC_LABELS = {
    threads: 'Threads',
    th: 'Threads',
    fb: 'FB',
    facebook: 'FB',
    fb_group: 'FB 社團',
    ig: 'IG',
    instagram: 'IG',
    yt: 'YouTube Shorts',
    youtube: 'YouTube Shorts',
    shorts: 'YouTube Shorts',
    tiktok: 'TikTok',
    tt: 'TikTok',
    google: 'Google 搜尋',
    seo: 'Google 搜尋',
    gbp: 'Google 商家地圖',
    maps: 'Google 商家地圖',
    gmaps: 'Google 商家地圖',
    line: 'LINE 官方帳號',
    share: '親友轉傳',
    family: '親友轉傳',
    card: '實體名片／QR'
  };

  function getCurrentPageLabel() {
    const p = (window.location.pathname || '/').toLowerCase();
    if (p.indexOf('/xforce') !== -1) return 'XFORCE';
    if (p.indexOf('/outlander') !== -1) return 'Outlander';
    if (p.indexOf('/zinger') !== -1) return 'ZINGER 1.5T';
    if (p.indexOf('/delica') !== -1) return 'Delica 得利卡';
    if (p.indexOf('/jspace-cossi') !== -1) return 'J SPACE Cossi';
    if (p.indexOf('/jspace-pro') !== -1) return 'J SPACE 商用';
    if (p.indexOf('/suv-compare') !== -1) return '跨品牌休旅比較';
    if (p.indexOf('/trim-ladder') !== -1) return '三菱加價階梯';
    if (p.indexOf('/pick') !== -1) return '30 秒單手找車';
    if (p.indexOf('/guides/car-body-insurance') !== -1) return '攻略：甲乙丙式車體險漫畫';
    if (p.indexOf('/guides/car-liability-insurance') !== -1) return '攻略：強制險第三責任險超額險';
    if (p.indexOf('/guides/destinator-preview') !== -1) return '前瞻：Mitsubishi Destinator 7人座解析';
    if (p.indexOf('/guides/xinzhuang-car-buying') !== -1) return '攻略：2027農曆年前後買車與新莊賞車';
    if (p.indexOf('/guides/excise-tax-rebate-100k') !== -1) return '攻略：2027貨物稅減徵5+5萬';
    if (p.indexOf('/guides/new-car-delivery-checklist') !== -1) return '攻略：新車交車18項驗車清單';
    if (p.indexOf('/guides/car-loan-vs-cash') !== -1) return '攻略：零利率vs現金折讓試算';
    if (p.indexOf('/guides/trade-van-buying-guide') !== -1) return '攻略：水電裝潢工班選車懶人包';
    if (p.indexOf('/guides/dec-vs-jan-plate') !== -1) return '攻略：12月vs1月領牌';
    if (p.indexOf('/guides/hidden-car-costs') !== -1) return '攻略：買車額外費用';
    if (p.indexOf('/how-big-car-do-you-need') !== -1) return '攻略：車要買多大';
    if (p.indexOf('/commercial-fleet') !== -1) return '商用車・企業採購專區';
    if (p.indexOf('/guides') !== -1) return '購車知識專欄';
    return '總展間首頁';
  }

  function detectLeadSource() {
    const params = new URLSearchParams(window.location.search || '');
    const rawParam =
      params.get('src') ||
      params.get('utm_source') ||
      params.get('ref') ||
      '';
    const campaign = params.get('utm_campaign') || params.get('c') || '';

    if (rawParam) {
      const key = rawParam.trim().toLowerCase();
      const label = SRC_LABELS[key] || rawParam.trim();
      const info = {
        source: label,
        campaign: campaign.trim(),
        landingPage: getCurrentPageLabel(),
        ts: Date.now()
      };
      try {
        sessionStorage.setItem(SRC_STORE_KEY, JSON.stringify(info));
        localStorage.setItem(SRC_STORE_KEY, JSON.stringify(info));
      } catch (e) {}
      return info;
    }

    try {
      const saved = JSON.parse(sessionStorage.getItem(SRC_STORE_KEY) || 'null');
      if (saved && saved.source) return saved;
    } catch (e) {}

    const ref = (document.referrer || '').toLowerCase();
    let refLabel = '';
    if (ref) {
      if (ref.indexOf('threads.net') !== -1 || ref.indexOf('threads.com') !== -1) refLabel = 'Threads';
      else if (ref.indexOf('facebook.com') !== -1 || ref.indexOf('fb.com') !== -1) refLabel = 'FB';
      else if (ref.indexOf('instagram.com') !== -1) refLabel = 'IG';
      else if (ref.indexOf('youtube.com') !== -1 || ref.indexOf('youtu.be') !== -1) refLabel = 'YouTube';
      else if (ref.indexOf('tiktok.com') !== -1) refLabel = 'TikTok';
      else if (ref.indexOf('google.') !== -1) refLabel = 'Google 搜尋';
      else if (ref.indexOf('bing.com') !== -1) refLabel = 'Bing 搜尋';
      else if (ref.indexOf('yahoo.') !== -1) refLabel = 'Yahoo 搜尋';
      else if (ref.indexOf('line.me') !== -1) refLabel = 'LINE';
      else if (ref.indexOf('dondoncars.com') === -1 && ref.indexOf('paulione-ver.github.io') === -1) {
        try {
          refLabel = new URL(document.referrer).hostname.replace(/^www\./, '');
        } catch (e) {}
      }
    }

    if (refLabel) {
      const info = { source: refLabel, campaign: '', landingPage: getCurrentPageLabel(), ts: Date.now() };
      try { sessionStorage.setItem(SRC_STORE_KEY, JSON.stringify(info)); } catch (e) {}
      return info;
    }

    try {
      const last = JSON.parse(localStorage.getItem(SRC_STORE_KEY) || 'null');
      if (last && last.source && Date.now() - (last.ts || 0) < 7 * 86400 * 1000) {
        return last;
      }
    } catch (e) {}

    return { source: '直接造訪', campaign: '', landingPage: getCurrentPageLabel(), ts: Date.now() };
  }

  const LEAD_SOURCE = detectLeadSource();
  window.getLeadSourceInfo = function () {
    return Object.assign({}, LEAD_SOURCE, { currentPage: getCurrentPageLabel() });
  };

  function formatSourceLine() {
    const cur = getCurrentPageLabel();
    const parts = [LEAD_SOURCE.source];
    if (LEAD_SOURCE.campaign) parts.push(LEAD_SOURCE.campaign);
    const pageTrail =
      LEAD_SOURCE.landingPage && LEAD_SOURCE.landingPage !== cur
        ? LEAD_SOURCE.landingPage + ' → ' + cur
        : cur;
    return '【進線來源】' + parts.join(' / ') + '（頁面：' + pageTrail + '）';
  }

  // ============================================================
  // B. 剪貼簿複製與輕量提示
  // ============================================================
  function copyLineText(text) {
    if (!text) return false;
    let copied = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      copied = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
      copied = true;
    }
    return copied;
  }

  function showLineCopyToast(customText) {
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
        'z-index:10050',
        'background:#14161a',
        'color:#ffffff',
        'border:1px solid rgba(255,255,255,0.2)',
        'box-shadow:0 12px 30px rgba(0,0,0,0.4)',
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
    toast.textContent =
      customText || '已自動複製您的詢問單！進入 LINE 對話框貼上即可送出給宸翔。';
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

  // ============================================================
  // C. 全站 7 頁「一鍵帶入 LINE 詢問單確認彈窗」（支援月付快選＋關鍵字分流）
  // ============================================================
  const MODAL_STYLE = [
    '#dondonLeadModal{position:fixed;inset:0;z-index:10020;background:rgba(11,13,17,0.78);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:14px;}',
    '#dondonLeadModal.open{display:flex;}',
    '#dondonLeadSheet{background:#ffffff;color:#14161a;width:min(540px,100%);max-height:90vh;overflow-y:auto;border-radius:18px;border:1px solid rgba(20,22,26,0.12);box-shadow:0 24px 60px rgba(0,0,0,0.42);padding:20px 20px 18px;font-family:"Noto Sans TC",-apple-system,BlinkMacSystemFont,sans-serif;}',
    '.dlm-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;}',
    '.dlm-title{font-size:1.08rem;font-weight:900;line-height:1.3;color:#14161a;}',
    '.dlm-sub{font-size:0.78rem;color:#5f6572;margin-top:3px;}',
    '.dlm-close{width:32px;height:32px;border-radius:8px;background:#f4f3ef;color:#14161a;font-size:1.1rem;font-weight:900;flex-shrink:0;display:grid;place-items:center;cursor:pointer;border:1px solid rgba(20,22,26,0.1);}',
    '.dlm-trust{background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;border-radius:9px;padding:7px 11px;font-size:0.76rem;font-weight:700;margin-bottom:12px;}',
    '.dlm-label{font-size:0.78rem;font-weight:800;color:#14161a;margin:10px 0 6px;display:block;}',
    '.dlm-pills{display:flex;flex-wrap:wrap;gap:6px;}',
    '.dlm-pill{padding:6px 11px;border-radius:999px;font-size:0.77rem;font-weight:700;background:#f4f3ef;color:#374151;border:1.5px solid transparent;cursor:pointer;transition:all 0.15s;}',
    '.dlm-pill:hover{background:#eae8e1;}',
    '.dlm-pill.active{background:#14161a;color:#ffffff;border-color:#14161a;}',
    '.dlm-preview{width:100%;min-height:132px;max-height:210px;margin-top:8px;padding:11px 12px;border-radius:10px;border:1px solid rgba(20,22,26,0.16);background:#f9f8f5;color:#14161a;font-size:0.8rem;line-height:1.55;resize:vertical;font-family:inherit;}',
    '.dlm-actions{display:grid;gap:8px;margin-top:12px;}',
    '.dlm-go-line{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 16px;border-radius:11px;background:#06b34c;color:#ffffff;font-weight:900;font-size:0.95rem;text-decoration:none;text-align:center;transition:background 0.16s;}',
    '.dlm-go-line:hover{background:#05963f;}',
    '.dlm-copy-only{width:100%;padding:9px 14px;border-radius:10px;background:#f4f3ef;color:#14161a;font-weight:700;font-size:0.82rem;border:1px solid rgba(20,22,26,0.12);cursor:pointer;}',
    '.dlm-step-hint{font-size:0.74rem;color:#5f6572;text-align:center;margin-top:6px;}',
    'body.elder-mode #dondonLeadSheet .dlm-title{font-size:1.28rem;}',
    'body.elder-mode #dondonLeadSheet .dlm-sub,body.elder-mode #dondonLeadSheet .dlm-trust,body.elder-mode #dondonLeadSheet .dlm-label,body.elder-mode #dondonLeadSheet .dlm-pill,body.elder-mode #dondonLeadSheet .dlm-preview,body.elder-mode #dondonLeadSheet .dlm-copy-only{font-size:1rem;}',
    'body.elder-mode #dondonLeadSheet .dlm-go-line{font-size:1.12rem;padding:15px 18px;}'
  ].join('');

  const modalState = {
    baseMsg: '',
    intent: '規劃',
    budget: '不限／先看書面總價'
  };

  function inferIntentFromMsg(msg, triggerEl) {
    const id = ((triggerEl && triggerEl.id) || '').toLowerCase();
    const txt = (msg || '') + ' ' + id;
    if (txt.indexOf('估價') !== -1 || txt.indexOf('拖吊') !== -1 || txt.indexOf('殘值') !== -1 || txt.indexOf('towing') !== -1) {
      return '估價';
    }
    if (txt.indexOf('月付') !== -1 || txt.indexOf('分期') !== -1 || txt.indexOf('loan') !== -1) {
      return '月付';
    }
    if (txt.indexOf('試駕') !== -1 || txt.indexOf('試乘') !== -1 || txt.indexOf('testdrive') !== -1) {
      return '試乘';
    }
    return '規劃';
  }

  function composeFinalLeadMessage() {
    const lines = [
      '【LINE 關鍵字】' + modalState.intent,
      modalState.baseMsg.trim()
    ];
    if (modalState.budget) {
      lines.push('【希望月付／付款方式】' + modalState.budget);
    }
    lines.push(formatSourceLine());
    return lines.join('\n');
  }

  function ensureLeadModal() {
    if (document.getElementById('dondonLeadModal')) return;

    const styleEl = document.createElement('style');
    styleEl.textContent = MODAL_STYLE;
    document.head.appendChild(styleEl);

    const wrap = document.createElement('div');
    wrap.id = 'dondonLeadModal';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'dlmHeading');
    wrap.innerHTML = [
      '<div id="dondonLeadSheet">',
      '  <div class="dlm-head">',
      '    <div>',
      '      <div class="dlm-title" id="dlmHeading">您的專屬詢問單已整理好！</div>',
      '      <div class="dlm-sub">不用進 LINE 重打字，點下方綠色按鈕自動複製並開啟 @777mkmoa 貼上即可。</div>',
      '    </div>',
      '    <button type="button" class="dlm-close" id="dlmCloseBtn" aria-label="關閉">×</button>',
      '  </div>',
      '  <div class="dlm-trust">✓ 免留電話　✓ 不奪命連環 call　✓ 只給透明書面數字，已讀不回也沒關係</div>',
      '  <span class="dlm-label">1. 您目前最想先處理哪一項？（對應 LINE 關鍵字快速分流）</span>',
      '  <div class="dlm-pills" id="dlmIntentPills">',
      '    <button type="button" class="dlm-pill" data-intent="規劃">規劃｜選車與菜單報價</button>',
      '    <button type="button" class="dlm-pill" data-intent="月付">月付｜頭期與分期試算</button>',
      '    <button type="button" class="dlm-pill" data-intent="估價">估價｜舊車中古 vs 報廢</button>',
      '    <button type="button" class="dlm-pill" data-intent="試乘">試乘｜約新莊所 1 對 1 看車</button>',
      '  </div>',
      '  <span class="dlm-label">2. 希望月付壓在多少？（點選會自動寫進詢問單）</span>',
      '  <div class="dlm-pills" id="dlmBudgetPills">',
      '    <button type="button" class="dlm-pill active" data-budget="不限／先看書面總價">先看書面總價</button>',
      '    <button type="button" class="dlm-pill" data-budget="現金購車">現金購車</button>',
      '    <button type="button" class="dlm-pill" data-budget="月付壓在 1 萬內">月付 1 萬內</button>',
      '    <button type="button" class="dlm-pill" data-budget="月付壓在 1.2 萬內">月付 1.2 萬內</button>',
      '    <button type="button" class="dlm-pill" data-budget="月付壓在 1.5 萬內">月付 1.5 萬內</button>',
      '    <button type="button" class="dlm-pill" data-budget="公司行號分期／車隊">企業分期</button>',
      '  </div>',
      '  <span class="dlm-label">3. 將帶入 LINE 的詢問單內容（已自動附來源標記，可直接微調）</span>',
      '  <textarea id="dlmPreview" class="dlm-preview"></textarea>',
      '  <div class="dlm-actions">',
      '    <a id="dlmGoLineBtn" class="dlm-go-line" href="' + window.LINE_OFFICIAL_URL + '" target="_blank" rel="noopener noreferrer">一鍵複製詢問單 → 前往 LINE 貼上送出</a>',
      '    <button type="button" id="dlmCopyOnlyBtn" class="dlm-copy-only">只複製詢問單文字（方便先傳給家人／老闆看）</button>',
      '  </div>',
      '  <div class="dlm-step-hint">步驟：點綠色按鈕 → 進入 LINE（@777mkmoa）對話框長按「貼上」送出即可！</div>',
      '</div>'
    ].join('');
    document.body.appendChild(wrap);

    const closeModal = function () {
      wrap.classList.remove('open');
    };

    document.getElementById('dlmCloseBtn').addEventListener('click', closeModal);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('open')) closeModal();
    });

    const refreshPreview = function () {
      document.querySelectorAll('#dlmIntentPills .dlm-pill').forEach(function (b) {
        b.classList.toggle('active', b.dataset.intent === modalState.intent);
      });
      document.querySelectorAll('#dlmBudgetPills .dlm-pill').forEach(function (b) {
        b.classList.toggle('active', b.dataset.budget === modalState.budget);
      });
      document.getElementById('dlmPreview').value = composeFinalLeadMessage();
    };

    document.querySelectorAll('#dlmIntentPills .dlm-pill').forEach(function (b) {
      b.addEventListener('click', function () {
        modalState.intent = b.dataset.intent;
        refreshPreview();
      });
    });
    document.querySelectorAll('#dlmBudgetPills .dlm-pill').forEach(function (b) {
      b.addEventListener('click', function () {
        modalState.budget = b.dataset.budget;
        refreshPreview();
      });
    });

    document.getElementById('dlmGoLineBtn').addEventListener('click', function () {
      const txt = document.getElementById('dlmPreview').value;
      copyLineText(txt);
      showLineCopyToast('詢問單已複製！進入 LINE 對話框長按「貼上」送出即可。');
      setTimeout(closeModal, 350);
    });

    document.getElementById('dlmCopyOnlyBtn').addEventListener('click', function () {
      const txt = document.getElementById('dlmPreview').value;
      copyLineText(txt);
      const btn = document.getElementById('dlmCopyOnlyBtn');
      const orig = btn.textContent;
      btn.textContent = '✓ 已複製詢問單文字！可直接貼到 LINE 或傳給家人';
      showLineCopyToast('已複製完整詢問單文字！');
      setTimeout(function () {
        btn.textContent = orig;
      }, 2500);
    });

    wrap._refresh = refreshPreview;
  }

  function openLeadModal(baseMsg, triggerEl) {
    ensureLeadModal();
    modalState.baseMsg = baseMsg || '宸翔您好！我想諮詢中華三菱購車方案與 2026 補助試算，謝謝！';
    modalState.intent = inferIntentFromMsg(modalState.baseMsg, triggerEl);
    const wrap = document.getElementById('dondonLeadModal');
    if (wrap._refresh) wrap._refresh();
    // 預先嘗試複製一次，雙重保險
    copyLineText(document.getElementById('dlmPreview').value);
    wrap.classList.add('open');
  }

  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest ? e.target.closest('a[data-line-msg]') : null;
    if (!a || a.id === 'dlmGoLineBtn') return;
    const msg = a.dataset.lineMsg;
    if (msg) {
      e.preventDefault();
      openLeadModal(msg, a);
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
      'background:' + (PROMO.isExpired ? '#3B2318' : '#292D2A'),
      'color:#E8E4DC',
      'border-bottom:1px solid rgba(198,155,105,0.28)',
      'font-size:0.74rem',
      'line-height:1.4',
      'padding:7px 14px',
      'text-align:center',
      'white-space:nowrap',
      'overflow:hidden',
      'text-overflow:ellipsis'
    ].join(';');

    const lineMsg =
      '宸翔您好！我想確認本月（' +
      PROMO.effectiveMonthLabel +
      '）最新原廠購車優惠、配件金方案與可交車色配額，謝謝！';

    const compactText = PROMO.isExpired
      ? '新月份專案更新中・依原廠公告為準'
      : PROMO.campaignMonthLabel + '年底加碼期・條件依領牌當月核定';

    bar.innerHTML =
      '<span>' +
      compactText +
      '</span> ' +
      '<a href="' +
      window.LINE_OFFICIAL_URL +
      '" target="_blank" rel="noopener noreferrer" style="color:#E3C08D; text-decoration:underline; text-underline-offset:3px; font-weight:700; margin-left:6px; white-space:nowrap;">LINE 核對條件 →</a>';

    const barLink = bar.querySelector('a');
    if (barLink) barLink.dataset.lineMsg = lineMsg;

    const fullHero = document.querySelector('section.editorial-hero');
    if (fullHero) {
      fullHero.insertAdjacentElement('afterend', bar);
    } else {
      nav.insertAdjacentElement('afterend', bar);
    }
  });

  // 全站 GA4 / Google Tag 轉換事件自動追蹤（LINE 點擊、加價階梯切車、休旅比較互動）
  document.addEventListener('click', function (e) {
    if (typeof window.gtag !== 'function' || !e.target || !e.target.closest) return;
    const params = new URLSearchParams(window.location.search);
    const fromSource = params.get('from') || params.get('utm_source') || 'direct';
    const pagePath = window.location.pathname;

    const lineEl = e.target.closest('a[href*="lin.ee"], a[href*="line.me"], a[data-line-msg], #dlmGoLineBtn');
    if (lineEl) {
      window.gtag('event', 'line_cta_click', {
        page_path: pagePath,
        cta_id: lineEl.id || lineEl.dataset.trackCta || 'line_link',
        cta_text: (lineEl.textContent || '').trim().slice(0, 60),
        from_source: fromSource
      });
      return;
    }

    const gameEl = e.target.closest('a[href*="game.dondoncars.com"], a[data-game-placement]');
    if (gameEl) {
      window.gtag('event', 'game_outbound_click', {
        page_path: pagePath,
        placement: gameEl.dataset.gamePlacement || 'site_link',
        from_source: fromSource
      });
      return;
    }

    const socialEl = e.target.closest('a[data-social-network]');
    if (socialEl) {
      window.gtag('event', 'social_outbound_click', {
        page_path: pagePath,
        network: socialEl.dataset.socialNetwork || 'social',
        from_source: fromSource
      });
      return;
    }

    const shortEl = e.target.closest('.dd-lite-short[data-yt-id]');
    if (shortEl && !shortEl.dataset.loaded) {
      e.preventDefault();
      const vid = shortEl.dataset.ytId;
      const title = shortEl.dataset.ytTitle || 'DonDonCars Shorts';
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('allowfullscreen', '');
      shortEl.dataset.loaded = '1';
      shortEl.innerHTML = '';
      shortEl.appendChild(iframe);
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'video_embed_play', {
          page_path: pagePath,
          video_id: vid,
          video_title: title.slice(0, 80)
        });
      }
      return;
    }

    const ladderTab = e.target.closest('.tab[data-id]');
    if (ladderTab && pagePath.indexOf('trim-ladder') !== -1) {
      window.gtag('event', 'trim_ladder_view_car', {
        car_series: ladderTab.dataset.id,
        from_source: fromSource
      });
      return;
    }

    const tierTab = e.target.closest('[data-tier]');
    if (tierTab && pagePath.indexOf('suv-compare') !== -1) {
      window.gtag('event', 'suv_compare_tier', {
        tier: tierTab.dataset.tier,
        from_source: fromSource
      });
      return;
    }

    const dlLink = e.target.closest('a[download]');
    if (dlLink) {
      window.gtag('event', 'card_download', {
        page_path: pagePath,
        file_name: dlLink.getAttribute('download') || dlLink.getAttribute('href') || '',
        from_source: fromSource
      });
    }
  });

  // 全站輕量互動：「你還想看什麼？」單手許願卡（點選即送 GA4 wish_topic_click，也可一鍵私訊）
  document.addEventListener('DOMContentLoaded', function () {
    const footer = document.querySelector('footer');
    if (!footer || document.getElementById('dondonWishBox')) return;

    const topics = [
      { id: 'otd_price', label: '💰 落地總價（稅險規費）' },
      { id: 'monthly_pay', label: '📅 頭期與月付試算' },
      { id: 'car_vs', label: '🚗 兩台車優缺點對決' },
      { id: 'space_real', label: '🪑 後座／行李廂實測' },
      { id: 'resale_cost', label: '🔧 養車保養與保值' },
      { id: 'short_video', label: '🎥 實車短影音帶看' }
    ];

    const wrap = document.createElement('section');
    wrap.id = 'dondonWishBox';
    wrap.style.cssText = 'max-width:1120px;margin:22px auto 12px;padding:0 16px;font-family:"Noto Sans TC",system-ui,sans-serif;';
    wrap.innerHTML =
      '<div style="background:linear-gradient(145deg,#0f2347,#111827);border:1px solid rgba(147,197,253,0.22);border-radius:18px;padding:20px 18px;color:#f8fafc;box-shadow:0 8px 24px rgba(15,23,42,0.12);">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:10px;">' +
          '<h3 style="margin:0;font-size:1.08rem;font-weight:900;color:#fde047;">🙋 你還想看什麼？（點一下告訴我）</h3>' +
          '<span style="font-size:0.75rem;color:#93c5fd;">我優先補你想看的內容・專業細節也能直接聊聊</span>' +
        '</div>' +
        '<div id="wishChips" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          topics.map(function (t) {
            return '<button type="button" data-wish="' + t.id + '" data-wish-label="' + t.label + '" style="background:rgba(255,255,255,0.08);border:1px solid rgba(147,197,253,0.26);color:#f1f5f9;border-radius:999px;padding:8px 13px;font-size:0.82rem;font-weight:700;cursor:pointer;transition:.15s;">' + t.label + '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<input id="wishInput" type="text" placeholder="或直接打車款／問題（例：想看 Sportage vs CX-5）" style="flex:1 1 220px;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid rgba(147,197,253,0.3);background:rgba(9,19,38,0.65);color:#fff;font-size:0.84rem;outline:none;" />' +
          '<a id="wishSendBtn" href="https://line.me/R/oaMessage/@777mkmoa/?' + encodeURIComponent('宸翔您好！我在 dondoncars.com 逛網站，想許願看一個主題：') + '" target="_blank" rel="noopener noreferrer" style="flex:0 0 auto;background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;text-decoration:none;font-weight:900;font-size:0.84rem;padding:10px 16px;border-radius:10px;white-space:nowrap;box-shadow:0 4px 12px rgba(249,115,22,0.28);">💬 傳給宸翔許願</a>' +
        '</div>' +
        '<div id="wishDone" style="display:none;margin-top:9px;font-size:0.78rem;color:#86efac;font-weight:700;"></div>' +
      '</div>';

    footer.parentNode.insertBefore(wrap, footer);

    const selected = [];
    const inputEl = wrap.querySelector('#wishInput');
    const sendBtn = wrap.querySelector('#wishSendBtn');
    const doneEl = wrap.querySelector('#wishDone');

    function syncMsg() {
      const pickedText = selected.length ? '【' + selected.join('、') + '】' : '';
      const extra = (inputEl.value || '').trim();
      const body = '宸翔您好！我在 dondoncars.com（' + window.location.pathname + '）看到「你還想看什麼」，我想看：' +
        (pickedText || '') + (extra ? (pickedText ? '，補充：' : '') + extra : (pickedText ? '' : '（請輸入想看的車款或問題）'));
      sendBtn.href = 'https://line.me/R/oaMessage/@777mkmoa/?' + encodeURIComponent(body);
    }

    wrap.querySelectorAll('[data-wish]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const label = btn.getAttribute('data-wish-label');
        const id = btn.getAttribute('data-wish');
        const idx = selected.indexOf(label);
        if (idx === -1) {
          selected.push(label);
          btn.style.background = '#fde047';
          btn.style.color = '#0f172a';
          btn.style.borderColor = '#fde047';
          if (typeof window.gtag === 'function') {
            const p = new URLSearchParams(window.location.search);
            window.gtag('event', 'wish_topic_click', {
              topic_id: id,
              topic_label: label,
              page_path: window.location.pathname,
              from_source: p.get('from') || p.get('utm_source') || 'direct'
            });
          }
          doneEl.style.display = 'block';
          doneEl.textContent = '✓ 已收到你的許願！想直接聊聊也可以點右邊橘色按鈕私訊我。';
        } else {
          selected.splice(idx, 1);
          btn.style.background = 'rgba(255,255,255,0.08)';
          btn.style.color = '#f1f5f9';
          btn.style.borderColor = 'rgba(147,197,253,0.26)';
        }
        syncMsg();
      });
    });

    inputEl.addEventListener('input', syncMsg);
  });

  // 全站質感升級層：自動載入 ui-polish.css ＋ 閱讀進度條 ＋ 聚光燈卡片 ＋ 捲動進場
  (function initUiPolish() {
    const selfScript = document.querySelector('script[src*="promo-config.js"]');
    const cssHref = selfScript
      ? selfScript.getAttribute('src').replace(/promo-config\.js(\?.*)?$/, 'ui-polish.css?v=20261229v1')
      : '/assets/ui-polish.css?v=20261229v1';
    if (!document.getElementById('ddUiPolishCss')) {
      const link = document.createElement('link');
      link.id = 'ddUiPolishCss';
      link.rel = 'stylesheet';
      link.media = 'print';
      link.onload = function () { this.media = 'all'; };
      link.href = cssHref;
      document.head.appendChild(link);
    }

    document.addEventListener('DOMContentLoaded', function () {
      // 1. 頂部三色進度條
      const prog = document.createElement('div');
      prog.id = 'ddScrollProgress';
      document.body.appendChild(prog);
      function updateProg() {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
        prog.style.width = pct.toFixed(1) + '%';
      }
      window.addEventListener('scroll', updateProg, { passive: true });
      updateProg();

      const footerEl = document.querySelector('footer');
      if (footerEl && window.location.pathname.indexOf('/privacy') === -1 && !footerEl.querySelector('a[href*="privacy"]')) {
        const selfS = document.querySelector('script[src*="promo-config.js"]');
        const privHref = selfS
          ? selfS.getAttribute('src').replace(/assets\/promo-config\.js(\?.*)?$/, 'privacy/')
          : '/privacy/';
        const pLink = document.createElement('a');
        pLink.id = 'pdpaFooterLink';
        pLink.href = privHref;
        pLink.textContent = '隱私權與個資告知（個資法第 8 條）';
        pLink.style.cssText = 'display:inline-block;margin-left:8px;text-decoration:underline;font-weight:700;color:inherit;';
        footerEl.appendChild(pLink);
      }

      // 2. 聚光燈卡片（桌面滑鼠追蹤，手機零負擔）
      function wireSpots(root) {
        const sel = '.car-card, .rk-card, .t-item, .pk-col, .matcher-shell, .png-card, .step';
        (root || document).querySelectorAll(sel).forEach(function (el) {
          if (el.classList.contains('dd-spot')) return;
          el.classList.add('dd-spot');
          el.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            el.style.setProperty('--my', (e.clientY - r.top) + 'px');
          }, { passive: true });
        });
      }
      wireSpots(document);

      // 3. 捲動進場微動畫（IntersectionObserver）
      const io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }) : null;

      function wireReveals(root) {
        if (!io) return;
        const sel = '.rank-panel, .trust-box, .quote-box, #dondonWishBox, .matcher-shell, .cards-section .png-card';
        (root || document).querySelectorAll(sel).forEach(function (el, i) {
          if (el.dataset.ddRev) return;
          el.dataset.ddRev = '1';
          el.classList.add('dd-reveal');
          el.style.transitionDelay = Math.min(i * 35, 140) + 'ms';
          io.observe(el);
        });
      }
      wireReveals(document);

      // 動態切換級距／車系時同步補上聚光燈
      if ('MutationObserver' in window) {
        const mo = new MutationObserver(function () {
          wireSpots(document);
        });
        const watchRoot = document.getElementById('carListRoot') || document.getElementById('main');
        if (watchRoot) mo.observe(watchRoot, { childList: true });
      }

      // 4. 聖誕限定：全站 LOGO 自動戴上向量聖誕帽（可一鍵關閉或於 santaHatUntil 後自動收起）
      (function initSeasonalSantaHat() {
        if (!PROMO.seasonalSantaHat) return;
        const hatEndTs = PROMO.santaHatUntil ? Date.parse(PROMO.santaHatUntil + 'T23:59:59+08:00') : Infinity;
        if (Number.isFinite(hatEndTs) && Date.now() > hatEndTs) return;

        const hatSvg =
          '<svg class="dd-santa-hat" viewBox="0 0 64 52" aria-hidden="true" focusable="false">' +
          '<path d="M9 38 C12 16, 27 5, 44 8 C52 9.5, 57 16, 55 24 C50 22, 44 21, 38 23 C42 27, 45 32, 46 38 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M16 33 C20 18, 30 11, 41 12" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.4" stroke-linecap="round"/>' +
          '<rect x="5" y="34" width="44" height="12" rx="6" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.6"/>' +
          '<circle cx="55" cy="24" r="6.5" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.6"/>' +
          '</svg>';

        const logoTargets = document.querySelectorAll('.brand-logo, header img[src*="logo-mark"], nav img[src*="logo-mark"]');
        logoTargets.forEach(function (el) {
          let host = el;
          if (el.tagName === 'IMG') {
            if (el.parentElement && el.parentElement.classList.contains('brand-logo')) {
              host = el.parentElement;
            } else if (!el.parentElement || !el.parentElement.classList.contains('dd-santa-host')) {
              const wrap = document.createElement('span');
              wrap.className = 'dd-santa-host';
              el.parentNode.insertBefore(wrap, el);
              wrap.appendChild(el);
              host = wrap;
            } else {
              host = el.parentElement;
            }
          }
          host.classList.add('dd-santa-host');
          if (!host.querySelector('.dd-santa-hat')) {
            host.insertAdjacentHTML('beforeend', hatSvg);
          }
        });
      })();

      // 5. 資料可信度與更新制度標示（最後更新日期／資料來源／適用條件／是否需要重新確認）
      (function initDataFreshnessBar() {
        const path = (window.location.pathname || '/').toLowerCase();
        if (document.getElementById('ddFreshnessBar')) return;

        const REGISTRY = [
          {
            match: '/suv-compare',
            updated: '2026-12-25',
            source: '台灣監理所 2026 年 11 月掛牌統計・各品牌台灣官網公告售價',
            condition: '跨品牌 20 款休旅參考價與 2026 貨物稅減徵（2.0L 以下小客車最高 5+5 萬）依領牌當月條件為準',
            cycle: '每月更新排行與車價',
            expires: PROMO.validUntil
          },
          {
            match: '/trim-ladder',
            updated: '2026-12-25',
            source: '中華三菱店內車價速見表（2026-11-17 牌組）與實車配備核對',
            condition: '各等級牌價不含貨物稅減徵與舊換新補助；標註＊者為經銷商標準選配',
            cycle: '原廠規格或牌價異動時更新',
            expires: PROMO.validUntil
          },
          {
            match: '/pick',
            updated: '2026-12-25',
            source: '中華三菱 2026 年 12 月全車系牌價與 20 款跨品牌休旅資料庫',
            condition: '依預算與用車情境快速初篩，實際優惠與現車配額依領牌月份核定',
            cycle: '每月隨專案與庫存更新',
            expires: PROMO.validUntil
          },
          {
            match: '/outlander',
            updated: '2026-12-25',
            source: '中華三菱官網公告規格・2026 年 12 月領牌專案條件',
            condition: '1.5T 48V 輕油電 116.9–138.9 萬；實際折讓、配件金與現車色依當月領牌為準',
            cycle: '每月隨領牌專案更新',
            expires: PROMO.validUntil
          },
          {
            match: '/xforce',
            updated: '2026-12-25',
            source: '中華三菱官網公告規格・2026 年 12 月領牌專案條件',
            condition: '79.9–84.2 萬（黑車頂另加 1.5 萬）；1.5L 純小客車適用貨物稅新購 5 萬＋汰舊 5 萬',
            cycle: '每月隨領牌專案更新',
            expires: PROMO.validUntil
          },
          {
            match: '/zinger',
            updated: '2026-12-25',
            source: '中華三菱官網與店內速見表（2026/7 版）',
            condition: '1.5T 5人/7人客車與客貨認證適用之貨物稅減徵額度不同，試算前請先確認認證別',
            cycle: '每月隨領牌專案更新',
            expires: PROMO.validUntil
          },
          {
            match: '/jspace-cossi',
            updated: '2026-12-25',
            source: '中華三菱官網與店內速見表（2026/6/4 版）',
            condition: '5 人／8 人與客車／廂車認證別影響稅制與減徵資格，雙色／訂作車需確認交期',
            cycle: '每月隨領牌專案更新',
            expires: PROMO.validUntil
          },
          {
            match: '/jspace-pro',
            updated: '2026-12-25',
            source: '中華三菱官網與店內速見表（2026/6/4 版）',
            condition: '商用廂車／貨車與訂作車型（四驅、底盤）之交期與補助條件依公司／個人登記核定',
            cycle: '每月隨領牌專案更新',
            expires: PROMO.validUntil
          },
          {
            match: '/delica',
            updated: '2026-12-25',
            source: '中華三菱官網與店內速見表（2026/9 版）',
            condition: '表列為末端參考售價（含防鏽／售服／經銷配件），訂作與特殊車型交期另確認',
            cycle: '每月隨領牌專案更新',
            expires: PROMO.validUntil
          },
          {
            match: '/guides/car-body-insurance',
            updated: '2026-12-29',
            source: '台灣汽車車體損失險（甲／乙／丙式）保單條款與新車投保實務整理',
            condition: '各產險公司自負額、限定駕駛人與颱風洪水附加條款細節依實際要保書為準',
            cycle: '每季覆核一次',
            expires: '2027-06-30',
            latestUrl: '/guides/',
            latestLabel: '看全部購車知識專欄'
          },
          {
            match: '/guides/car-liability-insurance',
            updated: '2026-12-30',
            source: '台灣《強制汽車責任保險給付標準》・各產險第三人責任險與超額責任險實務條款整理',
            condition: '強制險法定給付上限為醫療 20 萬／死殘 200 萬；第三人與超額責任險額度、是否含乘客及保費以各產險要保書為準',
            cycle: '每季覆核一次',
            expires: '2027-06-30',
            latestUrl: '/guides/',
            latestLabel: '看全部購車知識專欄'
          },
          {
            match: '/guides/car-loan-vs-cash',
            updated: '2026-12-31',
            source: '台灣新車分期本息均攤（PMT）標準公式與購車財務規劃實務整理',
            condition: '試算器預設數值僅供公式示範；實際空車折讓、原廠補貼息、核貸年利率、動保設定費與綁約違約金依銀行／原廠當月核定為準',
            cycle: '每季覆核一次',
            expires: '2027-06-30',
            latestUrl: '/pick/',
            latestLabel: '30 秒試算你的預算車款 →'
          },
          {
            match: '/guides/trade-van-buying-guide',
            updated: '2026-12-29',
            source: '中華三菱店內車價速見表（J SPACE 2026/6/4、ZINGER 2026/7、Delica 2026/9）',
            condition: 'Delica 為末端參考價（含防鏽／售服／經銷配件）；改裝帆布架、尾門與企業稅務扣抵依實際核定為準',
            cycle: '原廠規格或速見表異動時更新',
            expires: PROMO.validUntil,
            latestUrl: '/commercial-fleet/',
            latestLabel: '前往商用車・企業採購專區 →'
          },
          {
            match: '/guides/new-car-delivery-checklist',
            updated: '2026-12-31',
            source: '台灣新車領牌交車流程與跨品牌實務點交檢核清單整理',
            condition: '適用於各品牌新車交車現場；配備、隔熱紙乾燥天數與點交細項依各車廠及經銷商實際規範為準',
            cycle: '每季覆核一次',
            expires: '2027-06-30',
            latestUrl: '/guides/',
            latestLabel: '看全部購車知識專欄'
          },
          {
            match: '/guides/excise-tax-rebate-100k',
            updated: '2027-01-01',
            source: '財政部《貨物稅條例第 12 條之 5》（實施至 2030/12/31）與實務汰舊換新退稅規範',
            condition: '新購 5 萬限 2,000 c.c. 以下全新純小客車；汰舊 5 萬須出廠滿 10 年且持有滿 1 年，報廢與領牌前後 6 個月內辦理；實際核定以國稅局為準',
            cycle: '法規或車系認證別異動時更新',
            expires: '2027-12-31',
            latestUrl: '/xforce/',
            latestLabel: '看適用 10 萬減徵車款試算 →'
          },
          {
            match: '/guides/dec-vs-jan-plate',
            updated: '2026-12-20',
            source: '2026 年底／2027 年初台灣新車領牌實務、牌照稅燃料費與年式折舊整理',
            condition: '跨年領牌邏輯與稅費計算方式屬常青觀念；實際年底／年初促銷條件依當月公告為準',
            cycle: '每年 Q4 覆核更新',
            expires: '2026-12-31',
            archived: true,
            archiveLabel: '2026 年底歷史時節存檔（觀念常青・促銷已跨月）',
            evergreenNote: '本篇為 2026 年底跨年領牌專題存檔，保留原網址供長尾查詢與觀念參考；最新月份優惠與選車請直接前往下方常青專區。',
            latestUrl: '/pick/',
            latestLabel: '30 秒找最新適合車款 →'
          },
          {
            match: '/guides/destinator-preview',
            updated: '2027-01-01',
            source: 'Mitsubishi Motors 海外（印尼／菲律賓／東協）公開型錄規格・ASEAN NCAP 評等・中華汽車 2026/11/19 法說會公開資訊',
            condition: '本頁數據皆為海外公開規格，台灣實際導入時程、編成配備與建議售價一律以中華三菱總代理正式公告為準',
            cycle: '總代理有新公告時即時更新',
            expires: '2027-06-30',
            latestUrl: '/suv-compare/',
            latestLabel: '先看 26 款休旅現車比較 →'
          },
          {
            match: '/guides/xinzhuang-car-buying',
            updated: '2027-01-02',
            source: '民國 116 年（2027）政府行政機關辦公日曆表・匯豐汽車新莊營業所交車排程與返鄉用車實務整理',
            condition: '2027 春節連假為 2/4–2/10；實際現車色庫存、監理站領牌天數與當月原廠專案依領牌當月公告為準',
            cycle: '農曆年前後與季度覆核',
            expires: '2027-03-31',
            latestUrl: '/pick/',
            latestLabel: '30 秒篩出適合車款 →'
          },
          {
            match: '/guides/hidden-car-costs',
            updated: '2026-12-25',
            source: '台灣新車落地費用（領牌規費、牌照燃料稅、保險、選配）實務整理',
            condition: '規費與稅金依監理所與財政部現行標準；實際保險與配件金額依車主條件調整',
            cycle: '每季覆核一次',
            expires: '2027-06-30',
            latestUrl: '/pick/',
            latestLabel: '30 秒試算你的預算車款 →'
          },
          {
            match: '/how-big-car-do-you-need',
            updated: '2026-12-25',
            source: '台灣常見停車格尺碼與市售休旅／家庭用車實測空間整理',
            condition: '機械車位與老舊社區限高／限寬請以現場實測為準',
            cycle: '每半年覆核一次',
            expires: '2027-06-30',
            latestUrl: '/suv-compare/',
            latestLabel: '看 26 款休旅尺碼排行 →'
          },
          {
            match: '/commercial-fleet',
            updated: '2026-12-25',
            source: '中華三菱商用車（J SPACE / 得利卡 / ZINGER）與冷凍／福祉車改裝實務',
            condition: '企業採購折讓、冷機／福祉改裝交期與補助依登記身分與當月配額核定',
            cycle: '每月隨專案與交期更新',
            expires: PROMO.validUntil,
            latestUrl: '/commercial-fleet/',
            latestLabel: 'LINE 索取本月商用報價 →'
          }
        ];

        const meta = REGISTRY.find(function (r) { return path.indexOf(r.match) !== -1; });
        if (!meta) return;

        const expTs = Date.parse(meta.expires + 'T23:59:59+08:00');
        const expired = Boolean(meta.archived) || (Number.isFinite(expTs) ? Date.now() > expTs : PROMO.isExpired);

        const latestUrl = meta.latestUrl || '/pick/';
        const latestLabel = meta.latestLabel || '前往最新常青選車工具 →';
        const archiveLabel = meta.archiveLabel || '歷史資料存檔（已跨月／供長尾參考）';
        const evergreenNote =
          meta.evergreenNote ||
          '本頁包含過去月份的車價、掛牌或檔期紀錄，保留原網址供長尾查詢與觀念對照；最新月份條件與現車配額請前往最新常青專區或加 LINE 核對。';

        const archiveBannerHtml = expired
          ? '<div class="dd-archive-banner" role="note" aria-label="歷史資料存檔提示">' +
              '<div class="dd-ab-main">' +
                '<span class="dd-ab-badge">🗂️ ' + archiveLabel + '</span>' +
                '<p class="dd-ab-text">' + evergreenNote + '</p>' +
              '</div>' +
              '<div class="dd-ab-actions">' +
                '<a class="dd-ab-btn dd-ab-btn-primary" href="' + latestUrl + '">' + latestLabel + '</a>' +
                '<a class="dd-ab-btn dd-ab-btn-line" href="' + window.LINE_OFFICIAL_URL + '" data-line-msg="宸翔您好！我剛看了網站上的歷史存檔頁面，想確認最新月份的條件與現車！" target="_blank" rel="noopener noreferrer">LINE 核對最新條件</a>' +
              '</div>' +
            '</div>'
          : '';

        const wrap = document.createElement('section');
        wrap.className = 'dd-freshness-wrap';
        wrap.setAttribute('aria-label', '資料可信度與更新聲明');
        wrap.innerHTML =
          archiveBannerHtml +
          '<details class="dd-freshness-bar' + (expired ? ' is-expired' : '') + '" id="ddFreshnessBar">' +
            '<summary class="dd-fr-summary">' +
              '<span class="dd-fr-left">' +
                '<span>📋 資料更新：' + meta.updated + '</span>' +
                '<span class="dd-fr-status">' + (expired ? '🗂️ 歷史存檔・請核對最新' : '✓ 本月已核對') + '</span>' +
              '</span>' +
              '<span class="dd-fr-toggle">來源與適用條件</span>' +
            '</summary>' +
            '<div class="dd-fr-body">' +
              '<div class="dd-fr-grid">' +
                '<div class="dd-fr-item"><b>最後更新日期</b>' + meta.updated + '（' + meta.cycle + '）</div>' +
                '<div class="dd-fr-item"><b>資料來源</b>' + meta.source + '</div>' +
                '<div class="dd-fr-item"><b>適用條件</b>' + meta.condition + '</div>' +
                '<div class="dd-fr-item dd-fr-recheck"><b>是否需要重新確認</b>' +
                  (expired
                    ? '本頁專案為歷史紀錄，請先 <a href="' + window.LINE_OFFICIAL_URL + '" data-line-msg="宸翔您好！我看到網站上的資料已跨月，想請你幫我確認最新月份的車價與領牌條件！" target="_blank" rel="noopener noreferrer">LINE 核對本月最新條件</a>。'
                    : '牌價與規格已核對；實車現車配額與個人減徵資格可隨時 <a href="' + window.LINE_OFFICIAL_URL + '" data-line-msg="宸翔您好！我想核對本頁車款的最新領牌條件與貨物稅減徵資格！" target="_blank" rel="noopener noreferrer">LINE 確認</a>。') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</details>';

        const heroEl = document.querySelector('.hero, .cinema-hero, .sub-hero, .page-hero');
        if (heroEl && heroEl.parentNode) {
          heroEl.parentNode.insertBefore(wrap, heroEl.nextSibling);
        } else {
          const mainEl = document.querySelector('main') || document.body;
          mainEl.insertBefore(wrap, mainEl.firstChild);
        }
      })();

      // 6. 全站桌機滑鼠拖曳／滾輪／鍵盤左右鍵橫向滑動支援（長選單列與滑卡區通用）
      (function initDesktopHScroll() {
        const H_SELECTORS = [
          '.res-deck', '.car-grid', '.delivery-grid', '.ip-strip', '.tier-tabs',
          '.rank-grid', '.trust-grid', '.veh-grid', '.tabs', '.tab-bar',
          '.car-tabs', '.step-deck', '.nav-links', '.b2b-tabs', '[data-hscroll]'
        ].join(',');

        function bindHScroll(root) {
          (root || document).querySelectorAll(H_SELECTORS).forEach(function (el) {
            if (el.dataset.ddHscrollBound) return;
            el.dataset.ddHscrollBound = '1';
            el.classList.add('dd-hscroll-ready');
            if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');

            let isDown = false;
            let startX = 0;
            let startLeft = 0;
            let moved = false;

            el.addEventListener('mousedown', function (e) {
              if (e.button !== 0) return;
              if (el.scrollWidth <= el.clientWidth + 2) return;
              isDown = true;
              moved = false;
              startX = e.pageX;
              startLeft = el.scrollLeft;
              el.classList.add('dd-dragging');
            });

            window.addEventListener('mousemove', function (e) {
              if (!isDown) return;
              const dx = e.pageX - startX;
              if (Math.abs(dx) > 5) moved = true;
              if (moved) {
                e.preventDefault();
                el.scrollLeft = startLeft - dx * 1.15;
              }
            });

            window.addEventListener('mouseup', function () {
              if (!isDown) return;
              isDown = false;
              el.classList.remove('dd-dragging');
              if (moved) {
                const swallow = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
                el.addEventListener('click', swallow, { capture: true, once: true });
                setTimeout(function () { el.removeEventListener('click', swallow, { capture: true }); }, 60);
              }
            });

            // 滑鼠滾輪在橫向列上自動轉橫向捲動（不卡垂直長頁）
            el.addEventListener('wheel', function (e) {
              if (el.scrollWidth <= el.clientWidth + 2) return;
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                const atStart = el.scrollLeft <= 1 && e.deltaY < 0;
                const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 && e.deltaY > 0;
                if (!atStart && !atEnd) {
                  e.preventDefault();
                  el.scrollLeft += e.deltaY;
                }
              }
            }, { passive: false });

            // 鍵盤左右鍵
            el.addEventListener('keydown', function (e) {
              if (el.scrollWidth <= el.clientWidth + 2) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                el.scrollBy({ left: 320, behavior: 'smooth' });
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                el.scrollBy({ left: -320, behavior: 'smooth' });
              }
            });
          });
        }

        bindHScroll(document);
        if ('MutationObserver' in window) {
          const hmo = new MutationObserver(function () { bindHScroll(document); });
          hmo.observe(document.body, { childList: true, subtree: true });
        }
      })();

      // 5. DonDon 展間傳送門（迷你地圖）＋ 做功課進度 ＋ 耶耶防雷小彩蛋
      (function () {
        if (document.getElementById('ddPortalFab')) return;

        // 偵測相對根目錄路徑，讓各深度子頁都能正確連回
        let siteRoot = './';
        const scripts = document.querySelectorAll('script[src*="promo-config.js"]');
        if (scripts.length) {
          const rawSrc = scripts[scripts.length - 1].getAttribute('src') || '';
          const idx = rawSrc.indexOf('assets/promo-config.js');
          if (idx >= 0) siteRoot = rawSrc.slice(0, idx) || './';
        }

        const STORAGE_KEY = 'dd_explored_v1';
        const MILESTONES = [
          { id: 'pick', match: '/pick/', label: '30 秒找車測驗' },
          { id: 'suv', match: '/suv-compare/', label: '26 款休旅比較' },
          { id: 'ladder', match: '/trim-ladder/', label: '加價階梯圖解' },
          { id: 'costs', match: '/guides/hidden-car-costs/', label: '落地總價速算' },
          { id: 'honest_lamp', match: null, label: '開燈看實話' }
        ];
        const YEYE_TIPS = [
          '談貸款時別只看月付金，記得順口問「總費用年百分率」與開辦費！',
          '住社區大樓或老舊機械車位，試乘前先把車寬跟限高記在手機裡最保險。',
          '乙式、丙式保險內容差很多，保單自己看過明細、不用怕問清楚。',
          '舊車換新除了貨物稅減徵，舊車本身的殘值也能一起比過再決定怎麼處理。',
          '試乘時如果平常會裝汽座或載貨，直接把需求告訴顧問最準！',
          '買車不用硬上頂規，把加價階梯攤開看，確認多花的錢買到的是不是你天天用到的配備。'
        ];

        function loadExplored() {
          try {
            const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
          } catch (e) {
            return [];
          }
        }
        function saveExplored(arr) {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch (e) {}
        }

        let toastTimer = null;
        function showYeyeToast(title, text) {
          let toast = document.getElementById('ddYeyeToast');
          if (!toast) {
            toast = document.createElement('div');
            toast.id = 'ddYeyeToast';
            toast.className = 'dd-toast';
            toast.setAttribute('role', 'status');
            toast.innerHTML =
              '<img src="' + siteRoot + 'assets/ip/dondon-yeye-welcome.webp" alt="耶耶" />' +
              '<div class="dd-toast-txt"><b></b><span></span></div>' +
              '<div class="dd-toast-bar"></div>';
            document.body.appendChild(toast);
          }
          toast.querySelector('b').textContent = title;
          toast.querySelector('span').textContent = text;
          // 重新觸發倒數條動畫
          toast.classList.remove('show');
          void toast.offsetWidth;
          toast.classList.add('show');
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () {
            toast.classList.remove('show');
          }, 4000);
        }

        function updatePortalProgressUI() {
          const done = loadExplored();
          const count = MILESTONES.filter(function (m) { return done.indexOf(m.id) >= 0; }).length;
          const total = MILESTONES.length;
          const badge = document.getElementById('ddPortalBadge');
          if (badge) badge.textContent = count + '/' + total;
          const txt = document.getElementById('ddPortalProgTxt');
          if (txt) {
            txt.textContent = count >= total
              ? '🎉 功課全部解鎖（' + count + '/' + total + '）！可以帶著心得問 DonDon'
              : '已解鎖 ' + count + ' / ' + total + ' 個展間工具';
          }
          const fill = document.getElementById('ddPortalProgFill');
          if (fill) fill.style.width = Math.round((count / total) * 100) + '%';
          document.querySelectorAll('.dd-portal-tile[data-ms]').forEach(function (tile) {
            tile.classList.toggle('is-done', done.indexOf(tile.dataset.ms) >= 0);
          });
          const portalLine = document.getElementById('ddPortalLineCta');
          if (portalLine && count > 0) {
            const labels = MILESTONES.filter(function (m) { return done.indexOf(m.id) >= 0; }).map(function (m) { return m.label; });
            portalLine.dataset.lineMsg = '宸翔您好！我在官網已經先做了功課（' + labels.join('、') + '），想請您幫我進一步核對車款與落地價！';
          }
        }

        window.ddUnlockMilestone = function (id, customMsg) {
          const done = loadExplored();
          if (done.indexOf(id) < 0) {
            done.push(id);
            saveExplored(done);
            updatePortalProgressUI();
            const count = MILESTONES.filter(function (m) { return done.indexOf(m.id) >= 0; }).length;
            showYeyeToast('🎉 解鎖新區域・功課進度 ' + count + '/' + MILESTONES.length, customMsg || '又搞懂一個買車關鍵，離選對車更近一步！');
          }
        };

        // 依目前網址自動紀錄已探索工具頁（進新區域頂部滑出通知條）
        const curPath = (window.location.pathname || '').toLowerCase();
        MILESTONES.forEach(function (m) {
          if (m.match && curPath.indexOf(m.match) >= 0) {
            const done = loadExplored();
            if (done.indexOf(m.id) < 0) {
              done.push(m.id);
              saveExplored(done);
              setTimeout(function () {
                const count = MILESTONES.filter(function (x) { return done.indexOf(x.id) >= 0; }).length;
                showYeyeToast('🎉 解鎖區域「' + m.label + '」(' + count + '/' + MILESTONES.length + ')', '太棒了！越搞懂規則與車款，越不怕被話術。');
              }, 700);
            }
          }
        });

        // 建立「耶耶頭像」懸浮展間地圖按鈕
        const fab = document.createElement('button');
        fab.id = 'ddPortalFab';
        fab.type = 'button';
        fab.className = 'dd-portal-fab';
        fab.setAttribute('aria-label', '點耶耶開啟 DonDon 展間傳送門地圖');
        fab.innerHTML =
          '<span class="dd-yeye-orb">' +
            '<img src="' + siteRoot + 'assets/ip/dondon-yeye-welcome.webp" alt="耶耶帶路" />' +
            '<span class="dd-portal-badge" id="ddPortalBadge">0/5</span>' +
          '</span>' +
          '<span class="dd-yeye-cap">展間地圖</span>';
        document.body.appendChild(fab);

        // 在全屏首頁頂部先隱藏浮動鈕，滑動後平滑出現，不干擾全屏主視覺
        const hasFullHero = !!document.querySelector('section.editorial-hero');
        function syncFabVisibility() {
          if (!hasFullHero) return;
          const hide = (window.scrollY || 0) < Math.min(260, window.innerHeight * 0.35);
          fab.classList.toggle('is-hidden-top', hide);
        }
        if (hasFullHero) {
          window.addEventListener('scroll', syncFabVisibility, { passive: true });
          syncFabVisibility();
        }

        // 建立傳送門彈窗
        const backdrop = document.createElement('div');
        backdrop.id = 'ddPortalBackdrop';
        backdrop.className = 'dd-portal-backdrop';
        backdrop.innerHTML =
          '<div class="dd-portal-sheet" role="dialog" aria-modal="true" aria-label="DonDon 展間傳送門">' +
            '<div class="dd-portal-head">' +
              '<div><h3>🐾 耶耶帶路｜DonDon 雲端展間地圖</h3><p>點一下直接傳送到選車工具或 6 大車系，逛過會自動打勾記錄</p></div>' +
              '<button type="button" class="dd-portal-close" id="ddPortalClose" aria-label="關閉">✕</button>' +
            '</div>' +
            '<div class="dd-portal-prog">' +
              '<div class="dd-portal-prog-row"><span>買車功課解鎖進度</span><span id="ddPortalProgTxt">已解鎖 0 / 5 個展間工具</span></div>' +
              '<div class="dd-portal-prog-track"><div class="dd-portal-prog-fill" id="ddPortalProgFill"></div></div>' +
            '</div>' +
            '<div class="dd-portal-sec-title">選車工具・小遊戲與攻略</div>' +
            '<div class="dd-portal-grid">' +
              '<a class="dd-portal-tile" data-ms="pick" href="' + siteRoot + 'pick/"><strong>⚡ 30 秒找車</strong><span>3 題篩出候選車</span></a>' +
              '<a class="dd-portal-tile" data-ms="suv" href="' + siteRoot + 'suv-compare/"><strong>🏆 26 款休旅比較</strong><span>5 級距＋即時 PK</span></a>' +
              '<a class="dd-portal-tile" data-ms="ladder" href="' + siteRoot + 'trim-ladder/"><strong>📊 加價階梯</strong><span>實車配備圖解</span></a>' +
              '<a class="dd-portal-tile" data-ms="costs" href="' + siteRoot + 'guides/hidden-car-costs/"><strong>🧮 落地總價速算</strong><span>買車額外費用一次算</span></a>' +
              '<a class="dd-portal-tile" data-ms="honest_lamp" href="' + siteRoot + '#honest"><strong>💡 開燈看實話</strong><span>6 車系缺點先說</span></a>' +
              '<a class="dd-portal-tile" href="https://game.dondoncars.com/?from=site_portal" target="_blank" rel="noopener noreferrer" data-game-placement="portal_map"><strong>🎮 開車小遊戲</strong><span>闖關解鎖新車資訊</span></a>' +
              '<a class="dd-portal-tile" href="https://game.dondoncars.com/quest/?from=site_portal" target="_blank" rel="noopener noreferrer" data-game-placement="quest_portal_map"><strong>🐾 交車任務</strong><span>2 分鐘測買車人格</span></a>' +
              '<a class="dd-portal-tile" href="https://game.dondoncars.com/insurance/?from=site_portal" target="_blank" rel="noopener noreferrer" data-game-placement="insurance_portal_map"><strong>💥 保險實驗室</strong><span>砸車秒懂甲乙丙＋超額</span></a>' +
            '</div>' +
            '<div class="dd-portal-sec-title">中華三菱 6 大主力車系</div>' +
            '<div class="dd-portal-grid">' +
              '<a class="dd-portal-tile" href="' + siteRoot + 'outlander/"><strong>Outlander</strong><span>日本原裝進口休旅</span></a>' +
              '<a class="dd-portal-tile" href="' + siteRoot + 'xforce/"><strong>XFORCE</strong><span>都會跨界休旅</span></a>' +
              '<a class="dd-portal-tile" href="' + siteRoot + 'zinger/"><strong>ZINGER 1.5T</strong><span>商旅大空間 8AT</span></a>' +
              '<a class="dd-portal-tile" href="' + siteRoot + 'jspace-cossi/"><strong>J SPACE Cossi</strong><span>露營・生活魔術箱</span></a>' +
              '<a class="dd-portal-tile" href="' + siteRoot + 'delica/"><strong>Delica 得利卡</strong><span>耐操生財經典</span></a>' +
              '<a class="dd-portal-tile" href="' + siteRoot + 'jspace-pro/"><strong>J SPACE 商用</strong><span>8AT / 4WD 貨卡</span></a>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">' +
              '<a class="dd-portal-yeye-btn" href="https://www.threads.com/@dondon.cars" target="_blank" rel="noopener noreferrer" data-social-network="threads" style="text-decoration:none;">Threads 實話筆記</a>' +
              '<a class="dd-portal-yeye-btn" href="https://www.instagram.com/dondon.cars/" target="_blank" rel="noopener noreferrer" data-social-network="ig" style="text-decoration:none;">Instagram</a>' +
              '<a class="dd-portal-yeye-btn" href="https://www.facebook.com/dondon.cars" target="_blank" rel="noopener noreferrer" data-social-network="fb" style="text-decoration:none;">Facebook</a>' +
              '<a class="dd-portal-yeye-btn" href="' + siteRoot + 'commercial-fleet/" style="text-decoration:none;">🚚 商用／企業採購</a>' +
            '</div>' +
            '<div class="dd-portal-foot">' +
              '<button type="button" class="dd-portal-yeye-btn" id="ddYeyeTipBtn">🐾 聽耶耶講一句買車防雷</button>' +
              '<a class="dd-portal-line" id="ddPortalLineCta" href="' + window.LINE_OFFICIAL_URL + '" target="_blank" rel="noopener noreferrer" data-line-msg="宸翔您好！剛從官網展間地圖逛過來，想請您幫忙一起選車！">帶功課問 DonDon →</a>' +
            '</div>' +
          '</div>';
        document.body.appendChild(backdrop);

        function openPortal() {
          updatePortalProgressUI();
          backdrop.classList.add('open');
        }
        function closePortal() {
          backdrop.classList.remove('open');
        }
        fab.addEventListener('click', openPortal);
        backdrop.querySelector('#ddPortalClose').addEventListener('click', closePortal);
        backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closePortal(); });
        backdrop.querySelectorAll('a[href*="#honest"]').forEach(function (a) {
          a.addEventListener('click', closePortal);
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && backdrop.classList.contains('open')) closePortal();
        });

        // 耶耶防雷小彩蛋（傳送門按鈕＋首頁 6 格 IP 表情點擊）
        let tipIdx = Math.floor(Math.random() * YEYE_TIPS.length);
        function triggerYeyeTip() {
          const msg = YEYE_TIPS[tipIdx % YEYE_TIPS.length];
          tipIdx += 1;
          showYeyeToast('🐾 耶耶買車防雷小實話', msg);
        }
        backdrop.querySelector('#ddYeyeTipBtn').addEventListener('click', triggerYeyeTip);
        document.querySelectorAll('.ip-mini, .ip-badge').forEach(function (el) {
          el.setAttribute('title', '點一下聽耶耶講買車防雷小實話 🐾');
          el.addEventListener('click', triggerYeyeTip);
        });

        updatePortalProgressUI();
      })();
    });
  })();
})();
