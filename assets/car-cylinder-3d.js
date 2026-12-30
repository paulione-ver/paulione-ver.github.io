/* ==========================================================================
   DonDonCars — Shared 3D Showroom Engine
   支援兩種 3D 結構：
   - layout: 'fan-core'（預設核心型／垂直風扇：實心中心軸＋扇葉星狀放射）
   - layout: 'cylinder'（傳統圓柱外壁型）
   ========================================================================== */

(function () {
  'use strict';

  function normalizeIndex(idx, total) {
    return ((idx % total) + total) % total;
  }

  function shortestAngleDiff(fromDeg, toDeg) {
    return ((toDeg - fromDeg + 180) % 360 + 360) % 360 - 180;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  // 共用單例 Lightbox
  let sharedLb = null;
  let activeLbState = null;

  function ensureLightbox() {
    if (sharedLb) return sharedLb;

    const lb = document.createElement('div');
    lb.className = 'dd-cyl-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '車款實拍放大檢視');
    lb.innerHTML = `
      <div class="dd-cyl-lb-box">
        <button type="button" class="dd-cyl-lb-close" aria-label="關閉放大檢視">×</button>
        <div class="dd-cyl-lb-media">
          <button type="button" class="dd-cyl-lb-nav dd-cyl-lb-prev" aria-label="上一張">‹</button>
          <img class="dd-cyl-lb-img" src="" alt="" />
          <button type="button" class="dd-cyl-lb-nav dd-cyl-lb-next" aria-label="下一張">›</button>
        </div>
        <div class="dd-cyl-lb-bar">
          <div>
            <div class="dd-cyl-lb-title"></div>
            <div class="dd-cyl-lb-sub"></div>
          </div>
          <div class="dd-cyl-lb-idx"></div>
        </div>
      </div>
    `;

    document.body.appendChild(lb);

    const imgEl = lb.querySelector('.dd-cyl-lb-img');
    const titleEl = lb.querySelector('.dd-cyl-lb-title');
    const subEl = lb.querySelector('.dd-cyl-lb-sub');
    const idxEl = lb.querySelector('.dd-cyl-lb-idx');
    const closeBtn = lb.querySelector('.dd-cyl-lb-close');
    const prevBtn = lb.querySelector('.dd-cyl-lb-prev');
    const nextBtn = lb.querySelector('.dd-cyl-lb-next');

    function renderLb() {
      if (!activeLbState) return;
      const { slides, index } = activeLbState;
      const s = slides[index];
      imgEl.src = s.fullSrc || s.src;
      imgEl.alt = s.alt || s.title;
      titleEl.textContent = s.title;
      subEl.textContent = s.sub || '';
      idxEl.textContent = `${pad2(index + 1)} / ${pad2(slides.length)}`;
    }

    function stepLb(delta) {
      if (!activeLbState) return;
      activeLbState.index = normalizeIndex(activeLbState.index + delta, activeLbState.slides.length);
      renderLb();
      if (typeof activeLbState.onSync === 'function') {
        activeLbState.onSync(activeLbState.index);
      }
    }

    function closeLb() {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
      activeLbState = null;
    }

    closeBtn.addEventListener('click', closeLb);
    prevBtn.addEventListener('click', () => stepLb(-1));
    nextBtn.addEventListener('click', () => stepLb(1));
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') stepLb(-1);
      else if (e.key === 'ArrowRight') stepLb(1);
    });

    sharedLb = {
      open(slides, index, onSync) {
        activeLbState = { slides, index: normalizeIndex(index, slides.length), onSync };
        renderLb();
        lb.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      },
      close: closeLb
    };
    return sharedLb;
  }

  function initCarCylinder3D(target, config) {
    const root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root || !config || !Array.isArray(config.slides) || config.slides.length < 3) {
      return null;
    }

    const slides = config.slides;
    const count = slides.length;
    const stepDeg = 360 / count;
    const layout = config.layout || 'fan-core'; // 'fan-core' | 'cylinder'
    const isFanCore = layout === 'fan-core';
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const theme = config.theme || 'dark';
    const eyebrow = config.eyebrow || (isFanCore ? '360° 3D VERTICAL FAN CORE' : '360° 3D CYLINDER SHOWROOM');
    const title = config.title || '3D 核心立體扇葉展台';
    const hintText = config.hintText || '左右拖曳旋轉核心扇葉 · 點擊側邊扇葉轉正 · 點擊正前方圖片可放大檢視 · 支援鍵盤左右鍵';
    const trackId = config.id || 'car_showroom_3d';
    const turntableLabel = config.turntableLabel || (isFanCore ? '360° VERTICAL FAN CORE' : '360° CYLINDER TURNTABLE');

    // 建置 DOM
    root.innerHTML = `
      <div class="dd-cyl-shell" data-theme="${theme}" data-layout="${layout}">
        <div class="dd-cyl-head">
          <div class="dd-cyl-heading">
            <span class="dd-cyl-eyebrow">${eyebrow}</span>
            <h2 class="dd-cyl-title">${title}</h2>
          </div>
          <div class="dd-cyl-controls">
            <button type="button" class="dd-cyl-auto-btn" aria-pressed="${!prefersReduced && config.autoRotate !== false ? 'true' : 'false'}">
              <span class="dd-cyl-auto-dot" aria-hidden="true"></span>
              <span class="dd-cyl-auto-label">${!prefersReduced && config.autoRotate !== false ? '自動旋轉中' : '自動旋轉'}</span>
            </button>
            <div class="dd-cyl-nav-group" role="group" aria-label="展台切換控制">
              <button type="button" class="dd-cyl-nav-btn dd-cyl-prev" aria-label="旋轉至上一葉">‹</button>
              <span class="dd-cyl-counter" aria-live="polite">01 / ${pad2(count)}</span>
              <button type="button" class="dd-cyl-nav-btn dd-cyl-next" aria-label="旋轉至下一葉">›</button>
            </div>
          </div>
        </div>

        <div class="dd-cyl-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${title}">
          <div class="dd-cyl-turntable-wrap" aria-hidden="true">
            <div class="dd-cyl-turntable-glow"></div>
            <div class="dd-cyl-turntable-ring"></div>
            <div class="dd-cyl-turntable-badge">${turntableLabel}</div>
          </div>
          ${isFanCore ? `
            <div class="dd-core-scene">
              <div class="dd-core-pillar" aria-hidden="true"></div>
              <div class="dd-cyl-rotor"></div>
            </div>
          ` : `
            <div class="dd-cyl-rotor"></div>
          `}
        </div>

        <div class="dd-cyl-pills" role="tablist" aria-label="選擇車色或視角"></div>

        <div class="dd-cyl-foot">
          <div class="dd-cyl-caption">
            <div class="dd-cyl-caption-title"></div>
            <div class="dd-cyl-caption-sub"></div>
          </div>
          <div class="dd-cyl-foot-actions">
            <button type="button" class="dd-cyl-zoom-btn" aria-label="放大檢視目前車款照片">🔍 放大檢視原圖</button>
          </div>
        </div>
        <div class="dd-cyl-hint-line">${hintText}</div>
      </div>
    `;

    const shell = root.querySelector('.dd-cyl-shell');
    const stage = root.querySelector('.dd-cyl-stage');
    const rotor = root.querySelector('.dd-cyl-rotor');
    const ring = root.querySelector('.dd-cyl-turntable-ring');
    const pillsWrap = root.querySelector('.dd-cyl-pills');
    const counterEl = root.querySelector('.dd-cyl-counter');
    const captionTitleEl = root.querySelector('.dd-cyl-caption-title');
    const captionSubEl = root.querySelector('.dd-cyl-caption-sub');
    const prevBtn = root.querySelector('.dd-cyl-prev');
    const nextBtn = root.querySelector('.dd-cyl-next');
    const autoBtn = root.querySelector('.dd-cyl-auto-btn');
    const autoLabel = root.querySelector('.dd-cyl-auto-label');
    const zoomBtn = root.querySelector('.dd-cyl-zoom-btn');

    // 建立卡片／扇葉與車色膠囊
    const slideEls = [];
    const pillEls = [];

    slides.forEach((s, i) => {
      const slideEl = document.createElement('div');
      slideEl.className = 'dd-cyl-slide' + (s.cutout ? ' is-cutout' : '');
      slideEl.dataset.index = String(i);
      slideEl.innerHTML = `
        <div class="dd-cyl-card">
          <img src="${s.src}" alt="${s.alt || s.title}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" draggable="false" />
          <div class="dd-cyl-card-overlay"></div>
          <div class="dd-cyl-card-top">
            ${s.badge ? `<span class="dd-cyl-badge">${s.badge}</span>` : '<span></span>'}
            <span class="dd-cyl-zoom-hint">點圖放大</span>
          </div>
          <div class="dd-cyl-card-label">
            <span class="dd-cyl-card-name">${s.title}</span>
            ${s.priceTag ? `<span class="dd-cyl-card-tag">${s.priceTag}</span>` : ''}
          </div>
        </div>
      `;
      rotor.appendChild(slideEl);
      slideEls.push(slideEl);

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'dd-cyl-pill';
      pill.setAttribute('role', 'tab');
      pill.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      pill.innerHTML = `
        ${s.swatch ? `<span class="dd-cyl-swatch" style="background:${s.swatch}" aria-hidden="true"></span>` : ''}
        <span>${s.shortLabel || s.title}</span>
      `;
      pill.addEventListener('click', () => {
        markUserInteracted('pill_click');
        goToIndex(i);
      });
      pillsWrap.appendChild(pill);
      pillEls.push(pill);
    });

    // 幾何尺寸自適應
    let radius = 320;
    let cardW = 380;
    let cardH = 240;
    let hubOffsetX = 22;
    let hubZ = -90;

    function updateGeometry() {
      const stageW = stage.clientWidth || window.innerWidth || 960;

      if (isFanCore) {
        if (stageW < 520) {
          // 手機版：核心柱靠左 13%，主角去背車扇葉佔舞台寬度約 78%（視覺佔屏 75–80%）
          cardW = Math.max(248, Math.min(340, Math.round(stageW * 0.78)));
          cardH = Math.round(cardW * 0.66);
          hubOffsetX = 11;
          hubZ = -18;
          shell.style.setProperty('--fan-axis-x', '13%');
          shell.style.setProperty('--fan-pillar-h', Math.round(cardH + 44) + 'px');
        } else if (stageW < 860) {
          cardW = Math.round(Math.min(540, stageW * 0.68));
          cardH = Math.round(cardW * 0.6);
          hubOffsetX = 16;
          hubZ = -28;
          shell.style.setProperty('--fan-axis-x', '20%');
          shell.style.setProperty('--fan-pillar-h', Math.round(cardH + 50) + 'px');
        } else {
          // 桌機版：核心柱在 22%，主角去背車扇葉寬度達 68%（視覺佔屏 70–75%）
          cardW = Math.min(760, Math.round(stageW * 0.68));
          cardH = Math.min(340, Math.round(cardW * 0.5));
          hubOffsetX = 20;
          hubZ = -32;
          shell.style.setProperty('--fan-axis-x', '22%');
          shell.style.setProperty('--fan-pillar-h', Math.round(cardH + 52) + 'px');
        }

        shell.style.setProperty('--fan-hub-z', hubZ + 'px');
        rotor.style.setProperty('--cyl-card-w', cardW + 'px');
        rotor.style.setProperty('--cyl-card-h', cardH + 'px');

        // 每個扇葉從核心柱往外星狀放射（0° 平展向右面向觀眾）
        slideEls.forEach((el, i) => {
          const theta = i * stepDeg;
          el.dataset.baseAngle = String(theta);
          el.style.transform = `rotateY(${theta}deg) translateX(${hubOffsetX}px)`;
        });
      } else {
        if (stageW < 520) {
          cardW = Math.max(210, Math.min(262, Math.round(stageW * 0.68)));
          cardH = Math.round(cardW * 0.64);
        } else if (stageW < 860) {
          cardW = Math.round(Math.min(330, stageW * 0.44));
          cardH = Math.round(cardW * 0.64);
        } else {
          cardW = 390;
          cardH = 248;
        }

        const halfAngleRad = Math.PI / count;
        const minRadius = (cardW * 0.54) / Math.tan(halfAngleRad);
        radius = Math.round(Math.max(minRadius, cardW * 0.84));

        rotor.style.setProperty('--cyl-card-w', cardW + 'px');
        rotor.style.setProperty('--cyl-card-h', cardH + 'px');

        slideEls.forEach((el, i) => {
          const theta = i * stepDeg;
          el.dataset.baseAngle = String(theta);
          el.style.transform = `rotateY(${theta}deg) translateZ(${radius}px)`;
        });
      }

      renderFrame(true);
    }

    // 旋轉狀態
    let currentAngle = 0;
    let targetAngle = 0;
    let activeIndex = 0;
    let autoRotate = !prefersReduced && config.autoRotate !== false;
    const autoSpeed = typeof config.autoSpeed === 'number' ? config.autoSpeed : 0.14;
    let isHovering = false;
    let isDragging = false;
    let isInView = true;
    let pointerId = null;
    let dragStartX = 0;
    let dragStartAngle = 0;
    let dragMoved = 0;
    let dragVelocity = 0;
    let lastDragX = 0;
    let lastDragTime = 0;
    let pauseUntil = 0;
    let hasTrackedInteract = false;

    function markUserInteracted(action) {
      pauseUntil = performance.now() + 4500;
      if (!hasTrackedInteract) {
        hasTrackedInteract = true;
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'showroom_3d_interact', {
            model: trackId,
            layout: layout,
            action: action || 'rotate'
          });
        }
        if (typeof window.ddUnlockMilestone === 'function') {
          try {
            window.ddUnlockMilestone('showroom_3d_' + trackId, '解鎖 360° 3D 核心展台互動！');
          } catch (_) {}
        }
      }
    }

    function syncActiveUI(idx) {
      activeIndex = idx;
      const s = slides[idx];
      counterEl.textContent = `${pad2(idx + 1)} / ${pad2(count)}`;
      captionTitleEl.textContent = s.title;
      captionSubEl.textContent = s.sub || '';
      pillEls.forEach((p, i) => {
        const on = i === idx;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    function goToIndex(idx) {
      const targetIdx = normalizeIndex(idx, count);
      const desiredMod = -targetIdx * stepDeg;
      const diff = shortestAngleDiff(currentAngle, desiredMod);
      targetAngle = currentAngle + diff;
      syncActiveUI(targetIdx);
    }

    function stepBy(delta) {
      markUserInteracted(delta > 0 ? 'next' : 'prev');
      goToIndex(activeIndex + delta);
    }

    function snapToNearest() {
      const nearestSteps = Math.round(-targetAngle / stepDeg);
      targetAngle = -nearestSteps * stepDeg;
      syncActiveUI(normalizeIndex(nearestSteps, count));
    }

    function renderFrame(force) {
      if (isFanCore) {
        rotor.style.transform = `translateZ(${hubZ}px) rotateY(${currentAngle}deg)`;
      } else {
        rotor.style.transform = `translateZ(${-radius}px) rotateY(${currentAngle}deg)`;
      }

      if (ring) {
        ring.style.transform = `rotate(${(currentAngle * 0.5).toFixed(2)}deg)`;
      }

      let frontIdx = activeIndex;
      let bestScore = -2;

      for (let i = 0; i < count; i++) {
        const worldDeg = i * stepDeg + currentAngle;
        const rad = (worldDeg * Math.PI) / 180;
        const cosVal = Math.cos(rad); // 1 = 正面平展面對觀眾, -1 = 180° 反向
        const sinVal = Math.sin(rad); // < 0 表示往鏡頭前方伸出

        if (cosVal > bestScore) {
          bestScore = cosVal;
          frontIdx = i;
        }

        const el = slideEls[i];
        if (isFanCore) {
          const isFront = cosVal > 0.86;
          // 位於鏡頭前側的非焦點扇葉淡化為輕量殘影且不阻擋主角點擊，避免遮住主角車頭
          const isFrontOccluding = !isFront && sinVal < -0.18 && cosVal > -0.2;
          const focusWeight = (cosVal + 1) / 2; // 0 ~ 1
          const opacity = isFront
            ? 1
            : isFrontOccluding
              ? 0.14
              : 0.28 + focusWeight * 0.42;
          const brightness = 0.66 + focusWeight * 0.34;
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = isFront ? 'none' : `brightness(${brightness.toFixed(2)})`;
          el.style.zIndex = String(isFront ? 120 : Math.round(focusWeight * 80));
          el.style.pointerEvents = isFrontOccluding ? 'none' : 'auto';
          el.classList.toggle('is-front', isFront);
        } else {
          const opacity = 0.24 + ((cosVal + 1) / 2) * 0.76;
          const brightness = 0.62 + ((cosVal + 1) / 2) * 0.38;
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = cosVal > 0.94 ? 'none' : `brightness(${brightness.toFixed(2)})`;
          el.style.zIndex = String(Math.round((cosVal + 1) * 100));
          el.style.pointerEvents = 'auto';
          el.classList.toggle('is-front', cosVal > 0.86);
        }
      }

      if (frontIdx !== activeIndex || force) {
        syncActiveUI(frontIdx);
      }
    }

    // 動畫主迴圈
    let rafId = null;
    function tick(now) {
      if (!isDragging) {
        if (autoRotate && isInView && !isHovering && now > pauseUntil) {
          targetAngle -= autoSpeed;
        }
        const delta = targetAngle - currentAngle;
        if (Math.abs(delta) > 0.015) {
          currentAngle += delta * 0.11;
          renderFrame(false);
        } else if (Math.abs(delta) > 0) {
          currentAngle = targetAngle;
          renderFrame(false);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    }

    // 點擊扇葉：側邊轉正、正前方開燈箱
    slideEls.forEach((el, i) => {
      el.addEventListener('click', () => {
        if (dragMoved > 8) return;
        if (i === activeIndex) {
          markUserInteracted('lightbox');
          ensureLightbox().open(slides, i, (newIdx) => goToIndex(newIdx));
        } else {
          markUserInteracted('side_blade_click');
          goToIndex(i);
        }
      });
    });

    // Pointer 拖曳支援（滑鼠＋觸控）
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      pointerId = e.pointerId;
      dragStartX = e.clientX;
      lastDragX = e.clientX;
      lastDragTime = performance.now();
      dragStartAngle = currentAngle;
      dragMoved = 0;
      dragVelocity = 0;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(pointerId); } catch (_) {}
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== pointerId) return;
      const now = performance.now();
      const dx = e.clientX - dragStartX;
      dragMoved = Math.max(dragMoved, Math.abs(dx));

      const dt = Math.max(8, now - lastDragTime);
      const stepDx = e.clientX - lastDragX;
      dragVelocity = (stepDx / dt) * 16;
      lastDragX = e.clientX;
      lastDragTime = now;

      const degPerPx = 0.34;
      currentAngle = dragStartAngle + dx * degPerPx;
      targetAngle = currentAngle;
      renderFrame(false);
    });

    function endDrag(e) {
      if (!isDragging || (e && pointerId !== null && e.pointerId !== pointerId)) return;
      isDragging = false;
      stage.classList.remove('is-dragging');
      try {
        if (pointerId !== null) stage.releasePointerCapture(pointerId);
      } catch (_) {}
      pointerId = null;

      if (dragMoved > 6) {
        markUserInteracted('drag');
        targetAngle = currentAngle + Math.max(-45, Math.min(45, dragVelocity * 2.2));
        snapToNearest();
      }
    }

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // 滑鼠停駐暫停自動旋轉
    shell.addEventListener('mouseenter', () => { isHovering = true; });
    shell.addEventListener('mouseleave', () => { isHovering = false; });

    // 觸控板／橫向滾輪支援
    let wheelCooldown = 0;
    stage.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        const now = performance.now();
        if (now - wheelCooldown > 280) {
          wheelCooldown = now;
          stepBy(e.deltaX > 0 ? 1 : -1);
        }
      }
    }, { passive: false });

    // 鍵盤左右鍵
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ensureLightbox().open(slides, activeIndex, (newIdx) => goToIndex(newIdx));
      }
    });

    // 按鈕事件
    prevBtn.addEventListener('click', () => stepBy(-1));
    nextBtn.addEventListener('click', () => stepBy(1));
    zoomBtn.addEventListener('click', () => {
      markUserInteracted('zoom_btn');
      ensureLightbox().open(slides, activeIndex, (newIdx) => goToIndex(newIdx));
    });

    autoBtn.addEventListener('click', () => {
      autoRotate = !autoRotate;
      autoBtn.setAttribute('aria-pressed', autoRotate ? 'true' : 'false');
      autoLabel.textContent = autoRotate ? '自動旋轉中' : '自動旋轉';
      if (autoRotate) {
        pauseUntil = 0;
      }
    });

    // IntersectionObserver 節能控制
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isInView = entry.isIntersecting;
        });
      }, { threshold: 0.15 });
      io.observe(shell);
    }

    // 初始化與 Resize 監聽
    updateGeometry();
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateGeometry, 120);
    });

    rafId = window.requestAnimationFrame(tick);

    return {
      goToIndex,
      next: () => stepBy(1),
      prev: () => stepBy(-1),
      setAutoRotate: (on) => {
        autoRotate = !!on;
        autoBtn.setAttribute('aria-pressed', autoRotate ? 'true' : 'false');
        autoLabel.textContent = autoRotate ? '自動旋轉中' : '自動旋轉';
      },
      destroy: () => {
        if (rafId) window.cancelAnimationFrame(rafId);
      }
    };
  }

  window.initCarCylinder3D = initCarCylinder3D;
})();
