/* ==========================================================================
   명도 — main.js
   스크롤 연동(rAF) · 캐러셀 · 아카이브 필터 · 로고 스위치
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };

  var root = document.documentElement;

  /* ------------------------------------------------------- start at the top
     iOS Safari(그리고 데스크톱 새로고침)는 이전에 보던 스크롤 위치를 되살려서
     명예의 전당 하단부터 열리는 일이 있다. 그래서
       · 해시 없이 들어오면 → 페이지가 안정될 때까지(폰트·이미지 로드 이후까지) scrollY = 0
       · #honor 같은 해시로 들어오면 → 그 섹션 자리(원래 앵커 동작)
     를 보장한다. history.scrollRestoration = 'manual' 때문에 브라우저가 해시 위치도
     복원하지 않으므로 해시 이동은 직접 처리한다. 사용자가 먼저 화면을 만지면 멈춘다. */
  (function startAtTop() {
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}

    var hashTarget = null;
    if (window.location.hash) {
      try { hashTarget = document.querySelector(window.location.hash); } catch (err) { hashTarget = null; }
      if (!hashTarget) { root.classList.remove('start-at-top'); return; }   // 없는 해시 → 맨 위
    }

    var stopped = false;
    var cancelled = false;
    var timers = [];
    var delays = [0, 60, 180, 400, 800, 1400, 2200, 3000];

    function jumpTo(y) {
      y = Math.max(0, Math.round(y));
      if (Math.abs((window.pageYOffset || 0) - y) < 8) return;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      if (document.scrollingElement) document.scrollingElement.scrollTop = y;
      requestAnimationFrame(function () { root.style.removeProperty('scroll-behavior'); });
    }

    function place() {
      if (stopped) return;
      if (!hashTarget) { jumpTo(0); return; }
      var gap = parseFloat(window.getComputedStyle(hashTarget).scrollMarginTop) || 0;
      jumpTo(hashTarget.getBoundingClientRect().top + (window.pageYOffset || 0) - gap);
    }

    function release() {
      root.classList.remove('start-at-top');
    }

    function run(force) {
      if (cancelled && !force) return;
      stopped = false;
      timers.forEach(clearTimeout);
      timers = [];
      place();
      delays.forEach(function (d) { timers.push(window.setTimeout(place, d)); });
      timers.push(window.setTimeout(release, delays[delays.length - 1] + 120));
    }

    function stop() {
      cancelled = true;
      stopped = true;
      timers.forEach(clearTimeout);
      timers = [];
      release();
    }

    ['touchstart', 'pointerdown', 'mousedown', 'wheel', 'keydown'].forEach(function (t) {
      window.addEventListener(t, stop, { passive: true });
    });
    window.addEventListener('hashchange', stop);

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { run(false); });
    else run(false);
    window.addEventListener('load', function () { run(false); });
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      cancelled = false;
      run(true);
    });
    // 어떤 이유로 예약이 지워져도 부팅 클래스가 남지 않게 하는 마지막 방어선
    window.setTimeout(release, 5000);
  })();

  /* ---------------------------------------------------------------- reveal */
  var revealIO = null;
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  }

  var revealTargets = $$('.head, .spec, .statement__quote, .statement__meta, .faq__item, .brand__stage, .band__overlay, .closing__mark, .closing h2, .closing__line, .closing__cta, .honor__head, .honor__frame');
  revealTargets.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (Math.min(i, 6) * 40) + 'ms';
    if (revealIO) revealIO.observe(el); else el.classList.add('is-in');
  });

  /* ------------------------------------------- 10주년 로고 섹션 시네마틱 리빌 */
  var annivSection = $('.anniv');
  if (annivSection) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      annivSection.classList.add('is-in');
    } else {
      var annivIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { annivSection.classList.add('is-in'); annivIO.disconnect(); }
        });
      }, { threshold: 0.22 });
      annivIO.observe(annivSection);
      var ar = annivSection.getBoundingClientRect();
      if (ar.top < window.innerHeight * 0.85 && ar.bottom > 0) annivSection.classList.add('is-in');
    }
  }

  /* ------------------------------------------------------- hall of honor */
  var plaques = $$('.plaque');
  if (plaques.length) {
    var applyPlaqueTiming = function () {
      var firstTop = plaques[0].offsetTop, cols = 0;
      for (var k = 0; k < plaques.length; k++) {
        if (Math.abs(plaques[k].offsetTop - firstTop) < 4) cols++; else break;
      }
      if (!cols) cols = 5;
      plaques.forEach(function (p, i) {
        p.style.setProperty('--d', ((i % cols) * 80 + Math.floor(i / cols) * 45) + 'ms');
        p.style.setProperty('--sheen-d', ((i * 430) % 5200) + 'ms');
      });
    };
    applyPlaqueTiming();
    window.addEventListener('resize', applyPlaqueTiming, { passive: true });
    if (revealIO) {
      var plaqueIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); plaqueIO.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.15 });
      plaques.forEach(function (p) { plaqueIO.observe(p); });
    } else {
      plaques.forEach(function (p) { p.classList.add('is-in'); });
    }
  }

  /* ------------------------------------------------------------------ nav */
  var nav = $('#nav');
  var navProgress = $('#navProgress');
  var navLinks = $$('.nav__links a[data-nav]');
  var navSections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);

  var lightSections = $$('[data-theme="light"]');
  var menuOpenFlag = false;

  function updateNav(y, docMax) {
    nav.classList.toggle('is-scrolled', y > 24);
    if (lightSections.length) {
      var probe = 30;
      var onLight = lightSections.some(function (sec) {
        var r = sec.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      });
      nav.classList.toggle('nav--light', onLight && !menuOpenFlag);
    }
    if (navProgress) navProgress.style.width = (docMax > 0 ? (y / docMax) * 100 : 0).toFixed(2) + '%';

    var band = window.innerHeight * 0.35;
    var active = null;
    navSections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= band && r.bottom > band) active = s.id;
    });
    navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-nav') === active); });
  }

  /* --------------------------------------------------------- mobile menu */
  var menuToggle = $('#menuToggle');
  var menu = $('#menu');

  function setMenu(open) {
    if (!menuToggle || !menu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    nav.classList.toggle('is-menu-open', open);
    menuOpenFlag = open;
    if (open) nav.classList.remove('nav--light');
    document.body.classList.toggle('is-locked', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      var first = $('a', menu);
      if (first) first.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      window.setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 340);
    }
  }

  if (menuToggle && menu) {
    menuToggle.addEventListener('click', function () { setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false); menuToggle.focus({ preventScroll: true });
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && menuToggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    }, { passive: true });
  }

  /* ----------------------------------------------------------------- hero */
  var hero = $('.hero');

  function updateHero(p) {
    if (!hero) return;
    hero.style.setProperty('--i-o', (1 - seg(p, 0.18, 0.40)).toFixed(4));
    hero.style.setProperty('--i-y', (-7 * seg(p, 0, 0.40)).toFixed(3));
    hero.style.setProperty('--i-s', (1 + 0.09 * seg(p, 0, 0.40)).toFixed(4));

    var tin = seg(p, 0.26, 0.52);
    hero.style.setProperty('--t-o', tin.toFixed(4));
    hero.style.setProperty('--t-y', ((1 - tin) * 9).toFixed(3));
    hero.style.setProperty('--t-s', (0.94 + tin * 0.06).toFixed(4));

    hero.style.setProperty('--glow-o', (0.95 - 0.45 * p).toFixed(3));
    hero.style.setProperty('--glow-s', (1 + 0.4 * p).toFixed(3));
    hero.style.setProperty('--glow-y', (p * 60).toFixed(1));
    hero.style.setProperty('--spot-o', (1 - 0.35 * p).toFixed(3));
  }

  /* ----------------------------------------------------------- scroll hint */
  var scrollHint = $('#scrollHint');
  var footer = $('.footer');

  function updateHint(y, docMax) {
    if (!scrollHint) return;
    var vh = window.innerHeight;
    var hide = false;
    if (footer) {
      var fr = footer.getBoundingClientRect();
      if (fr.top < vh - 16) hide = true;
    }
    if (docMax - y < 120) hide = true;
    scrollHint.classList.toggle('is-hidden', hide);

    var probe = vh - 30;
    var onLight = lightSections.some(function (sec) {
      var r = sec.getBoundingClientRect();
      return r.top <= probe && r.bottom > probe;
    });
    scrollHint.classList.toggle('is-light', onLight);
  }

  /* ------------------------------------------------------------ ten years */
  var ten = $('.ten');
  var tenYear = $('#tenYear');
  var tenYearGhost = $('#tenYearGhost');
  var tenEvents = $$('.ev');
  var tenRails = [$('#tenRail'), $('#tenRailDesktop')].filter(Boolean);
  var tenIdx = -1;

  if (tenRails.length) {
    tenRails.forEach(function (rail) {
      var html = '';
      for (var y = 2017; y <= 2027; y++) html += '<li data-y="' + y + '"><span>' + String(y).slice(2) + '</span></li>';
      rail.innerHTML = html;
    });
  }

  function updateTen(p) {
    if (!ten || !tenYear) return;
    var year = 2017 + p * 10;
    var shown = Math.min(2027, Math.floor(year + 0.0001));
    tenYear.textContent = shown;
    if (tenYearGhost) tenYearGhost.textContent = Math.min(2027, shown + 1);

    var idx = 0;
    var cursor = Math.min(2027, year) + 0.0001;
    tenEvents.forEach(function (ev, i) {
      if (parseFloat(ev.getAttribute('data-year')) <= cursor) idx = i;
    });
    if (idx !== tenIdx) {
      tenIdx = idx;
      tenEvents.forEach(function (ev, i) { ev.classList.toggle('is-on', i === idx); });
    }
    var near = shown;
    tenRails.forEach(function (rail) {
      $$('li', rail).forEach(function (li) {
        li.classList.toggle('is-on', parseInt(li.getAttribute('data-y'), 10) === near);
      });
    });
  }

  if (tenEvents.length) tenEvents[0].classList.add('is-on');

  /* --------------------------------------------------------------- numbers */
  var numValue = $('#numValue');
  var numUnit = $('#numUnit');
  var numName = $('#numName');
  var numMeter = $('#numMeter');
  var numNow = $('#numNow');
  var numSteps = $$('.step');
  var numPanel = $('.numbers__panel');
  var numIdx = -1;
  var numberSection = $('.numbers');

  function fmt(n, format) {
    var abs = Math.abs(Math.round(n));
    var s = format === 'comma' ? abs.toLocaleString('ko-KR') : String(abs);
    return (n < 0 ? '\u2212' : '') + s;
  }

  function fitNumber() {
    if (!numValue || !numPanel) return;
    numValue.style.fontSize = '';
    var avail = numPanel.clientWidth;
    var w = numValue.scrollWidth;
    if (avail && w > avail) {
      var fs = parseFloat(window.getComputedStyle(numValue).fontSize);
      numValue.style.fontSize = Math.max(24, Math.floor(fs * avail / w * 0.98)) + 'px';
    }
  }

  var numAnimId = 0;
  function animateNumber(target, format) {
    if (!numValue) return;
    var id = ++numAnimId;
    numValue.textContent = fmt(target, format);
    fitNumber();
    if (reduceMotion || !numberSection) return;
    var nr = numberSection.getBoundingClientRect();
    if (nr.bottom < 0 || nr.top > window.innerHeight) return; // 화면 밖이면 최종값만
    var t0 = null, dur = 720;
    function tick(ts) {
      if (id !== numAnimId) return;
      if (t0 === null) t0 = ts;
      var p = clamp((ts - t0) / dur, 0, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      numValue.textContent = fmt(target * ease, format);
      if (p < 1) requestAnimationFrame(tick);
      else numValue.textContent = fmt(target, format);
    }
    requestAnimationFrame(tick);
  }

  function setNumber(i) {
    var step = numSteps[i];
    if (!step) return;
    numIdx = i;
    if (numValue) animateNumber(parseFloat(step.getAttribute('data-value')), step.getAttribute('data-format'));
    if (numUnit) numUnit.textContent = step.getAttribute('data-unit') || '';
    if (numName) numName.textContent = step.getAttribute('data-name') || '';
    if (numMeter) numMeter.style.width = (((i + 1) / numSteps.length) * 100) + '%';
    if (numNow) numNow.textContent = ('0' + (i + 1)).slice(-2);
    numSteps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    fitNumber();
  }

  function updateNumbers() {
    if (!numSteps.length) return;
    var mid = window.innerHeight * 0.5;
    var best = 0, bestD = Infinity;
    numSteps.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      var d = Math.abs((r.top + r.height / 2) - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== numIdx) setNumber(best);
  }

  // narrow screens: the panel is pinned, so follow the step whose text has reached the reading line
  function updateNumbersMobile() {
    if (!numberSection || !numSteps.length) return;
    var line = window.innerHeight * 0.55;
    var i = 0;
    numSteps.forEach(function (s, k) {
      if (s.getBoundingClientRect().top <= line) i = k;
    });
    if (i !== numIdx) setNumber(i);
  }

  if (!reduceMotion && numSteps.length) setNumber(0);

  /* ------------------------------------------------------- spec count-up
     요약 숫자(2017 · 139 · 8 · 2027)가 뷰포트에 들어오면 ease-out 카운트업. */
  var specNums = $$('.spec b');
  if (specNums.length && !reduceMotion && 'IntersectionObserver' in window) {
    var specItems = specNums.map(function (b) {
      return {
        el: b,
        spec: b.closest('.spec'),
        text: (b.textContent || '').trim(),
        end: parseInt((b.textContent || '').replace(/[^\d]/g, ''), 10)
      };
    });
    var specStart = function () {
      specItems.forEach(function (t, i) {
        if (isNaN(t.end)) return;
        var delay = i * 90, dur = 1500, t0 = null;
        function tick(ts) {
          if (t0 === null) t0 = ts + delay;
          var p = clamp((ts - t0) / dur, 0, 1);
          var ease = 1 - Math.pow(1 - p, 3);
          t.el.textContent = String(Math.round(t.end * ease));
          if (p < 1) requestAnimationFrame(tick);
          else {
            t.el.textContent = t.text;
            if (t.spec) t.spec.classList.add('is-counted');
          }
        }
        requestAnimationFrame(tick);
      });
    };
    var specSection = $('.specs');
    if (specSection) {
      var specIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { specStart(); specIO.disconnect(); }
        });
      }, { threshold: 0.3 });
      specIO.observe(specSection);
    }
  }

  /* --------------------------------------- staggered reveal: cards · tiles · members */
  function observeStagger(items, delayFn) {
    if (!items.length) return;
    items.forEach(function (el, i) {
      el.classList.add('reveal-card');
      el.style.setProperty('--d', (delayFn(i, el) || 0) + 'ms');
    });
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }
  function columnCount(items) {
    if (!items.length) return 1;
    var top = items[0].offsetTop, cols = 0;
    for (var k = 0; k < Math.min(items.length, 8); k++) {
      if (Math.abs(items[k].offsetTop - top) < 4) cols++; else break;
    }
    return cols || 1;
  }

  var hlCards = $$('.carousel__track .card');
  observeStagger(hlCards, function (i) { return (i % 4) * 70 + Math.min(Math.floor(i / 4), 2) * 40; });

  var gridTiles = $$('#grid .tile');
  if (gridTiles.length) {
    var visibleTiles = function () {
      return gridTiles.filter(function (t) { return !t.classList.contains('is-hidden'); });
    };
    var tileCols = columnCount(visibleTiles());
    observeStagger(gridTiles, function (i) { return (i % tileCols) * 85; });
    window.addEventListener('resize', function () {
      tileCols = columnCount(visibleTiles());
      gridTiles.forEach(function (el, i) { el.style.setProperty('--d', ((i % tileCols) * 85) + 'ms'); });
    }, { passive: true });
  }

  var rosterMembers = $$('.roster .member:not(.member--open)');
  if (rosterMembers.length) {
    var memCols = columnCount(rosterMembers);
    observeStagger(rosterMembers, function (i) {
      return (i % memCols) * 75 + (Math.floor(i / memCols) > 0 ? 35 : 0);
    });
  }

  /* ------------------------------------------------------------- carousel */
  var vp = $('#hlViewport');
  if (vp) {
    var cards = $$('.card', vp);
    var prevBtn = $('#hlPrev');
    var nextBtn = $('#hlNext');
    var bar = $('#hlBar');
    var nowEl = $('#hlNow');
    var totalEl = $('#hlTotal');
    cards.forEach(function (card, i) { card.setAttribute('aria-label', (i + 1) + ' / ' + cards.length); });
    if (totalEl) totalEl.textContent = String(cards.length).padStart(2, '0');

    function stepSize() {
      if (cards.length < 2) return cards[0] ? cards[0].offsetWidth : 1;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }

    function paint() {
      var max = vp.scrollWidth - vp.clientWidth;
      var i = clamp(Math.round(vp.scrollLeft / stepSize()), 0, cards.length - 1);
      if (max > 4 && vp.scrollLeft >= max - 2) i = cards.length - 1;
      if (vp.scrollLeft <= 2) i = 0;
      if (nowEl) nowEl.textContent = ('0' + (i + 1)).slice(-2);
      if (bar) bar.style.width = (20 + (max > 4 ? vp.scrollLeft / max : 0) * 80) + '%';
      if (prevBtn) prevBtn.disabled = vp.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = vp.scrollLeft >= max - 2;
    }

    var scrollTick = false;
    vp.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(function () { scrollTick = false; paint(); });
    }, { passive: true });

    function go(dir) {
      var step = stepSize();
      var max = vp.scrollWidth - vp.clientWidth;
      vp.scrollTo({ left: clamp(vp.scrollLeft + dir * step, 0, max), behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(1); });

    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'Home') { e.preventDefault(); vp.scrollTo({ left: 0, behavior: 'smooth' }); }
      if (e.key === 'End') { e.preventDefault(); vp.scrollTo({ left: vp.scrollWidth, behavior: 'smooth' }); }
    });

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var dragging = false, startX = 0, startLeft = 0, moved = false;
      vp.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        dragging = true; moved = false;
        startX = e.clientX; startLeft = vp.scrollLeft;
        vp.style.scrollSnapType = 'none';
      });
      vp.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 6) { moved = true; e.preventDefault(); }
        vp.scrollLeft = startLeft - dx;
      });
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        vp.style.scrollSnapType = '';
        var step = stepSize();
        vp.scrollTo({ left: Math.round(vp.scrollLeft / step) * step, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      vp.addEventListener('pointerup', endDrag);
      vp.addEventListener('pointercancel', endDrag);
      vp.addEventListener('pointerleave', endDrag);
      vp.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    }

    window.addEventListener('resize', function () { paint(); }, { passive: true });
    window.setTimeout(paint, 80);
  }

  /* -------------------------------------------------------- archive filter */
  var chips = $$('.chip[data-filter]');
  var tiles = $$('.tile');

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      tiles.forEach(function (t) {
        var cat = t.getAttribute('data-cat') || '';
        t.classList.toggle('is-hidden', f !== 'all' && cat !== f);
      });
    });
  });

  /* ---------------------------------------------------------- brand switch */
  var brandImg = $('#brandImg');
  var brandLabel = $('#brandLabel');
  var brandFrame = $('#brandFrame');
  var swatches = $$('.swatch');

  swatches.forEach(function (sw) {
    sw.addEventListener('click', function () {
      if (!brandImg || sw.classList.contains('is-on')) return;
      swatches.forEach(function (s) { s.classList.remove('is-on'); s.setAttribute('aria-pressed', 'false'); });
      sw.classList.add('is-on');
      sw.setAttribute('aria-pressed', 'true');
      var src = sw.getAttribute('data-img');
      if (brandFrame) brandFrame.classList.add('is-swapping');
      window.setTimeout(function () {
        brandImg.src = src;
        brandImg.alt = sw.getAttribute('data-alt') || '명도 공식 로고';
        if (brandLabel) brandLabel.textContent = sw.getAttribute('data-label') || '';
        var ratio = sw.getAttribute('data-ratio');
        if (brandFrame && ratio) brandFrame.style.aspectRatio = ratio;
        if (brandFrame) brandFrame.classList.remove('is-swapping');
      }, reduceMotion ? 0 : 220);
    });
  });

  /* ------------------------------------------------------------------- faq */
  $$('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
    });
  });

  /* --------------------------------------------------------------- scroll */
  var lastY = -1;
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (y === lastY) return;
    lastY = y;

    var docMax = root.scrollHeight - window.innerHeight;
    updateNav(y, docMax);
    updateHint(y, docMax);

    if (!reduceMotion && hero) {
      var hr = hero.getBoundingClientRect();
      var total = hero.offsetHeight - window.innerHeight;
      var p = total > 0 ? clamp((-hr.top) / total, 0, 1) : 0;
      updateHero(p);
    }

    if (!reduceMotion && ten) {
      var tr = ten.getBoundingClientRect();
      var ttotal = ten.offsetHeight - window.innerHeight;
      if (tr.bottom > -100 && tr.top < window.innerHeight + 100) {
        updateTen(ttotal > 0 ? clamp((-tr.top) / ttotal, 0, 1) : 0);
      }
    }

    if (!reduceMotion && numSteps.length) {
      if (window.innerWidth > 900) updateNumbers(); else updateNumbersMobile();
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    lastY = -1;
    if (!reduceMotion) fitNumber();
    onScroll();
  }, { passive: true });

  window.addEventListener('load', function () { lastY = -1; onScroll(); });

  /* ------------------------------------------------- reduced motion setup */
  if (reduceMotion) {
    if (hero) {
      hero.style.setProperty('--i-o', '1');
      hero.style.setProperty('--t-o', '0');
    }
    if (tenEvents.length) tenEvents.forEach(function (ev) { ev.classList.add('is-on'); });
  }

  setNumber(0);
  lastY = -1;
  onScroll();
})();

/* ==========================================================================
   명도 — 구성원 상세 모달 · 카드 앞/뒷면 플립 (2026-12-22)
   .member HTML은 그대로 두고, 클릭·키보드 접근성만 JS에서 바인딩한다.
   ========================================================================== */
(function () {
  'use strict';

  var modal = document.getElementById('memberModal');
  if (!modal) return;

  var members = Array.prototype.slice.call(document.querySelectorAll('.roster .member:not(.member--open)'));
  if (!members.length) return;

  var flip = document.getElementById('mmFlip');
  var toggle = document.getElementById('mmToggle');
  var front = document.getElementById('mmFront');
  var roleEl = document.getElementById('mmRole');
  var nameEl = document.getElementById('mmName');
  var metaEl = document.getElementById('mmMeta');
  var lineEl = document.getElementById('mmLine');
  var closeBtn = modal.querySelector('.mm__close');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastFocus = null;
  var closeTimer = 0;

  function read(el) {
    return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }

  function setFlipped(back) {
    flip.classList.toggle('is-back', back);
    flip.setAttribute('aria-pressed', String(back));
    flip.setAttribute('aria-label', back ? '카드 앞면 보기' : '카드 뒷면 보기');
    toggle.setAttribute('aria-pressed', String(back));
    toggle.textContent = back ? '앞면 보기' : '뒷면 보기';
  }

  function open(member) {
    var img = member.querySelector('.member__card');
    var src = img ? img.getAttribute('src') : '';
    roleEl.textContent = read(member.querySelector('.member__role'));
    nameEl.textContent = read(member.querySelector('.member__name'));
    metaEl.textContent = read(member.querySelector('.member__meta'));
    lineEl.textContent = read(member.querySelector('.member__line'));
    metaEl.hidden = !metaEl.textContent;
    lineEl.hidden = !lineEl.textContent;
    if (front) {
      if (src) front.src = src; else front.removeAttribute('src');
      front.alt = (img && img.getAttribute('alt')) || (nameEl.textContent + ' 명도 공식 멤버십 카드 앞면');
    }
    setFlipped(false);

    window.clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    modal.hidden = false;
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sbw > 0 ? sbw + 'px' : '';
    document.body.classList.add('is-locked');
    window.requestAnimationFrame(function () { modal.classList.add('is-open'); });
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    document.body.style.paddingRight = '';
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      if (modal.classList.contains('is-open')) return;
      modal.hidden = true;
      setFlipped(false);
    }, reduce ? 0 : 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function toggleFlip() {
    setFlipped(!flip.classList.contains('is-back'));
  }

  members.forEach(function (m) {
    m.setAttribute('role', 'button');
    m.setAttribute('tabindex', '0');
    m.setAttribute('aria-haspopup', 'dialog');
    var nm = m.querySelector('.member__name');
    m.setAttribute('aria-label', (nm ? read(nm) : '') + ' 상세 보기');
    m.addEventListener('click', function () { open(m); });
    m.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        open(m);
      }
    });
  });

  flip.addEventListener('click', toggleFlip);
  toggle.addEventListener('click', toggleFlip);

  modal.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== modal) {
      if (t.getAttribute && t.getAttribute('data-mm-close') !== null) { close(); return; }
      t = t.parentNode;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return !el.hidden && el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
