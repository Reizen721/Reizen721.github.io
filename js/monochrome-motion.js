/* ==========================================================================
   REIZEN // 721 — Monochrome Motion Engine
   - Cinematic split-curtain reveal (initial load only)
   - Dual-layer monochrome constellation + flowing silk-wave canvas
   - Cursor-tracked radial spotlight & 3D perspective card tilt
   - Staggered scroll-reveal observer
   - Magnetic cursor ring & geometric click ripple / starburst
   - Rightside Pause/Play Motion control (WCAG 2.2.2) + PJAX lifecycle safe
   ========================================================================== */

(function () {
  'use strict';

  const MOTION_KEY = 'reizen_mono_motion_paused';
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let motionPaused = prefersReduced || localStorage.getItem(MOTION_KEY) === '1';
  if (motionPaused) {
    document.documentElement.classList.add('mono-motion-paused');
  }

  const pointer = { x: -9999, y: -9999, active: false };
  let ambientRaf = null;
  let heroRaf = null;
  let revealObserver = null;

  function isDarkMode() {
    return document.documentElement.getAttribute('data-theme') !== 'light';
  }

  /* ------------------------------------------------------------------------
     1. Cinematic Split-Curtain Intro (first load only, never on PJAX)
     ------------------------------------------------------------------------ */
  function runOpeningCurtain() {
    if (motionPaused || sessionStorage.getItem('reizen_curtain_seen')) return;
    sessionStorage.setItem('reizen_curtain_seen', '1');

    const curtain = document.createElement('div');
    curtain.id = 'mono-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML =
      '<div class="mono-curtain-half mono-curtain-top"></div>' +
      '<div class="mono-curtain-half mono-curtain-bottom"></div>' +
      '<div class="mono-curtain-emblem">' +
      '  <div class="mono-curtain-wordmark"><span>时钟弦振</span><span class="mono-curtain-sub">CLocK PARAlĐoX</span></div>' +
      '  <div class="mono-curtain-line"></div>' +
      '</div>';
    document.body.appendChild(curtain);

    setTimeout(function () {
      curtain.classList.add('is-opening');
      setTimeout(function () {
        if (curtain.parentNode) curtain.parentNode.removeChild(curtain);
      }, 820);
    }, 520);
  }

  /* ------------------------------------------------------------------------
     2. Scroll-Driven Progress Beam (CSS scroll-timeline + JS fallback)
     ------------------------------------------------------------------------ */
  function ensureScrollBeam() {
    if (!document.getElementById('mono-scroll-beam')) {
      const beam = document.createElement('div');
      beam.id = 'mono-scroll-beam';
      beam.setAttribute('aria-hidden', 'true');
      document.body.appendChild(beam);
    }

    const supportsScrollTimeline =
      window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');

    if (!supportsScrollTimeline) {
      const updateBeam = function () {
        const beam = document.getElementById('mono-scroll-beam');
        if (!beam) return;
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / max));
        beam.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      };
      window.addEventListener('scroll', updateBeam, { passive: true });
      updateBeam();
    }
  }

  /* ------------------------------------------------------------------------
     3. Hero Quick Actions Injection (Home Full-Page Hero)
     ------------------------------------------------------------------------ */
  function injectHeroActions() {
    const hero = document.querySelector('#page-header.full_page');
    const siteInfo = hero && hero.querySelector('#site-info');
    if (!siteInfo || siteInfo.querySelector('.mono-hero-actions')) return;

    const wrap = document.createElement('div');
    wrap.className = 'mono-hero-actions';
    wrap.innerHTML =
      '<a class="mono-hero-btn mono-hero-btn--primary" href="#content-inner">' +
      '  <i class="fas fa-arrow-down" aria-hidden="true"></i><span>探索篇章</span>' +
      '</a>' +
      '<a class="mono-hero-btn" href="/archives/">' +
      '  <i class="fas fa-layer-group" aria-hidden="true"></i><span>时间归档</span>' +
      '</a>' +
      '<a class="mono-hero-btn" href="/about/">' +
      '  <i class="fas fa-user-astronaut" aria-hidden="true"></i><span>关于此间</span>' +
      '</a>';
    siteInfo.appendChild(wrap);
  }

  /* ------------------------------------------------------------------------
     4. Full-Viewport Ambient Monochrome Constellation Canvas
     ------------------------------------------------------------------------ */
  function initAmbientCanvas() {
    if (document.getElementById('mono-ambient-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'mono-ambient-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 26 : 54;
      nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: Math.random() * 1.6 + 0.6,
          alpha: Math.random() * 0.45 + 0.2
        });
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    function drawFrame(singleStatic) {
      ctx.clearRect(0, 0, width, height);
      const dark = isDarkMode();
      const rgb = dark ? '255, 255, 255' : '15, 15, 20';
      const linkDist = width < 768 ? 110 : 148;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!singleStatic) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 18 && dist < 170) {
              n.x += (dx / dist) * 0.22;
              n.y += (dy / dist) * 0.22;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',' + (dark ? n.alpha : n.alpha * 0.65) + ')';
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < linkDist) {
            const lineAlpha = (1 - d / linkDist) * (dark ? 0.16 : 0.12);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = 'rgba(' + rgb + ',' + lineAlpha.toFixed(3) + ')';
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        if (pointer.active && !singleStatic) {
          const dp = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (dp < 165) {
            const pAlpha = (1 - dp / 165) * (dark ? 0.28 : 0.2);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = 'rgba(' + rgb + ',' + pAlpha.toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (!singleStatic && !motionPaused) {
        ambientRaf = requestAnimationFrame(function () {
          drawFrame(false);
        });
      }
    }

    canvas._monoStart = function () {
      if (ambientRaf) cancelAnimationFrame(ambientRaf);
      drawFrame(motionPaused);
    };
    canvas._monoStart();
  }

  /* ------------------------------------------------------------------------
     5. Hero Flowing Liquid-Silver Silk Waves Canvas
     ------------------------------------------------------------------------ */
  function initHeroWaves() {
    if (heroRaf) {
      cancelAnimationFrame(heroRaf);
      heroRaf = null;
    }

    const hero = document.querySelector('#page-header.full_page');
    if (!hero) return;

    let canvas = hero.querySelector('#mono-hero-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'mono-hero-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      hero.insertBefore(canvas, hero.firstChild);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let t = 0;

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const ribbons = [
      { amp: 26, freq: 0.0026, speed: 0.009, yRatio: 0.74, opacity: 0.24, width: 1.3 },
      { amp: 36, freq: 0.0019, speed: 0.0065, yRatio: 0.79, opacity: 0.16, width: 1.0 },
      { amp: 20, freq: 0.0033, speed: 0.012, yRatio: 0.84, opacity: 0.3, width: 1.1 },
      { amp: 44, freq: 0.0014, speed: 0.005, yRatio: 0.88, opacity: 0.12, width: 0.8 }
    ];

    function renderHero(singleStatic) {
      ctx.clearRect(0, 0, w, h);

      for (let r = 0; r < ribbons.length; r++) {
        const rb = ribbons[r];
        ctx.beginPath();
        const baseY = h * rb.yRatio;
        const mouseShift = pointer.active ? ((pointer.x / Math.max(1, w)) - 0.5) * 32 : 0;

        for (let x = 0; x <= w; x += 12) {
          const wave =
            Math.sin(x * rb.freq + t * rb.speed * 10 + r * 1.4) * rb.amp +
            Math.cos(x * rb.freq * 0.55 - t * rb.speed * 6) * (rb.amp * 0.45);
          const y = baseY + wave + Math.sin(x * 0.004 + mouseShift * 0.02) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.25, 'rgba(255,255,255,' + rb.opacity + ')');
        grad.addColorStop(0.5, 'rgba(255,255,255,' + (rb.opacity * 1.35).toFixed(2) + ')');
        grad.addColorStop(0.75, 'rgba(255,255,255,' + rb.opacity + ')');
        grad.addColorStop(1, 'rgba(255,255,255,0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = rb.width;
        ctx.stroke();
      }

      if (!singleStatic && !motionPaused) {
        t += 0.16;
        heroRaf = requestAnimationFrame(function () {
          renderHero(false);
        });
      }
    }

    canvas._monoStart = function () {
      if (heroRaf) cancelAnimationFrame(heroRaf);
      renderHero(motionPaused);
    };
    canvas._monoStart();
  }

  /* ------------------------------------------------------------------------
     6. Cursor-Tracked Radial Spotlight & 3D Tilt Cards
     ------------------------------------------------------------------------ */
  function bindInteractiveCards() {
    if (!isFinePointer) return;

    const cards = document.querySelectorAll(
      '#recent-posts .recent-post-item, #aside-content .card-widget'
    );

    cards.forEach(function (card) {
      if (card.dataset.monoBound === '1') return;
      card.dataset.monoBound = '1';

      const isPostCard = card.classList.contains('recent-post-item');

      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', x.toFixed(1) + 'px');
        card.style.setProperty('--my', y.toFixed(1) + 'px');

        if (isPostCard && !motionPaused) {
          const rx = ((y / rect.height) - 0.5) * -4.2;
          const ry = ((x / rect.width) - 0.5) * 4.8;
          card.style.transform =
            'perspective(1100px) rotateX(' +
            rx.toFixed(2) +
            'deg) rotateY(' +
            ry.toFixed(2) +
            'deg) translateY(-4px)';
        }
      });

      card.addEventListener('mouseleave', function () {
        if (isPostCard) {
          card.style.transform = '';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Staggered Scroll-Reveal Observer
     ------------------------------------------------------------------------ */
  function bindScrollReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    const targets = document.querySelectorAll(
      '#recent-posts .recent-post-item, #aside-content .card-widget, .article-sort-item, #article-container .table-wrap'
    );

    if (motionPaused || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.remove('mono-reveal');
        el.classList.add('is-visible');
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach(function (el, idx) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        el.classList.add('is-visible');
        return;
      }
      el.classList.add('mono-reveal');
      el.style.transitionDelay = Math.min(idx * 55, 240) + 'ms';
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     8. Magnetic Cursor Ring & Geometric Click Ripple / Starburst
     ------------------------------------------------------------------------ */
  function initCursorAndRipples() {
    if (document.body.dataset.monoGlobalBound === '1') return;
    document.body.dataset.monoGlobalBound = '1';

    window.addEventListener(
      'mousemove',
      function (e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', function () {
      pointer.active = false;
    });

    // Geometric Click Ripples & 8-point Monochrome Sparks
    document.addEventListener('click', function (e) {
      if (motionPaused) return;
      const x = e.clientX;
      const y = e.clientY;

      const ripple = document.createElement('span');
      ripple.className = 'mono-click-ripple';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      document.body.appendChild(ripple);
      setTimeout(function () {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      }, 720);

      for (let i = 0; i < 7; i++) {
        const spark = document.createElement('span');
        spark.className = 'mono-click-spark';
        const angle = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.35;
        const dist = 24 + Math.random() * 26;
        spark.style.left = x + 'px';
        spark.style.top = y + 'px';
        spark.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
        spark.style.setProperty('--ty', (Math.sin(angle) * dist).toFixed(1) + 'px');
        document.body.appendChild(spark);
        setTimeout(function () {
          if (spark.parentNode) spark.parentNode.removeChild(spark);
        }, 660);
      }
    });

    // Sleek Magnetic Trailing Ring (Desktop only)
    if (!isFinePointer) return;

    const ring = document.createElement('div');
    ring.id = 'mono-cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    let rx = -100;
    let ry = -100;
    let hoverInteractive = false;

    document.addEventListener(
      'mouseover',
      function (e) {
        hoverInteractive = Boolean(
          e.target && e.target.closest('a, button, .recent-post-item, input, .site-page')
        );
        ring.classList.toggle('is-hover', hoverInteractive);
      },
      { passive: true }
    );

    document.addEventListener('mousedown', function () {
      ring.classList.add('is-down');
    });

    document.addEventListener('mouseup', function () {
      ring.classList.remove('is-down');
    });

    function animateCursor() {
      if (!motionPaused && pointer.active) {
        rx += (pointer.x - rx) * 0.18;
        ry += (pointer.y - ry) * 0.18;
        const half = hoverInteractive ? 23 : 14;
        ring.style.transform =
          'translate3d(' + (rx - half).toFixed(1) + 'px, ' + (ry - half).toFixed(1) + 'px, 0)';
        ring.classList.add('is-visible');
      } else {
        ring.classList.remove('is-visible');
      }
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);
  }

  /* ------------------------------------------------------------------------
     9. Accessible Pause/Play Motion Toggle Button in Butterfly Rightside
     ------------------------------------------------------------------------ */
  function injectMotionToggle() {
    const container = document.getElementById('rightside-config-show');
    if (!container || document.getElementById('mono-motion-toggle')) return;

    const btn = document.createElement('button');
    btn.id = 'mono-motion-toggle';
    btn.type = 'button';

    function syncButton() {
      btn.title = motionPaused ? '开启动态视觉效果' : '暂停动态视觉效果';
      btn.setAttribute('aria-label', btn.title);
      btn.classList.toggle('is-paused', motionPaused);
      btn.innerHTML = motionPaused
        ? '<i class="fas fa-play" aria-hidden="true"></i>'
        : '<i class="fas fa-pause" aria-hidden="true"></i>';
    }

    syncButton();

    btn.addEventListener('click', function () {
      motionPaused = !motionPaused;
      localStorage.setItem(MOTION_KEY, motionPaused ? '1' : '0');
      document.documentElement.classList.toggle('mono-motion-paused', motionPaused);
      syncButton();

      const amb = document.getElementById('mono-ambient-canvas');
      if (amb && amb._monoStart) amb._monoStart();
      const heroC = document.getElementById('mono-hero-canvas');
      if (heroC && heroC._monoStart) heroC._monoStart();

      if (motionPaused) {
        document.querySelectorAll('.mono-reveal').forEach(function (el) {
          el.classList.add('is-visible');
        });
      }
    });

    container.insertBefore(btn, container.firstChild);
  }

  /* ------------------------------------------------------------------------
     10. Theme Mutation Sync & PJAX Lifecycle Bootstrap
     ------------------------------------------------------------------------ */
  function observeThemeChanges() {
    if (document.documentElement.dataset.monoThemeObserved === '1') return;
    document.documentElement.dataset.monoThemeObserved = '1';

    const observer = new MutationObserver(function () {
      const amb = document.getElementById('mono-ambient-canvas');
      if (amb && amb._monoStart) amb._monoStart();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  function bootstrapPage() {
    ensureScrollBeam();
    injectHeroActions();
    initAmbientCanvas();
    initHeroWaves();
    bindInteractiveCards();
    bindScrollReveals();
    initCursorAndRipples();
    injectMotionToggle();
    observeThemeChanges();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      runOpeningCurtain();
      bootstrapPage();
    });
  } else {
    runOpeningCurtain();
    bootstrapPage();
  }

  document.addEventListener('pjax:complete', function () {
    bootstrapPage();
  });
})();
