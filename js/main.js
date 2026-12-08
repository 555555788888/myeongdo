/* ==========================================================================
   명도 — main.js
   Vanilla JS. No dependencies. Progressive enhancement.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------------- Reveal on scroll ---------------- */
  var revealIO = null;
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  }

  function observeReveals(scope) {
    $$('.reveal', scope || document).forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      if (revealIO) revealIO.observe(el);
      else el.classList.add('is-in');
    });
  }

  // Stagger siblings inside lists / grids.
  $$('.timeline, .archive__tiles, .closing__inner, .faq__list').forEach(function (group) {
    $$('.reveal', group).forEach(function (el, i) {
      el.style.setProperty('--d', (i * 70) + 'ms');
    });
  });

  /* ---------------- Global nav ---------------- */
  var gnav = $('#gnav');
  var gnavProgress = $('#gnavProgress');
  var pill = $('#pill');
  var hero = $('.hero');
  var footer = $('.footer');

  var navLinks = $$('.gnav__links a[data-nav]');
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);

  function updateNavActive() {
    if (!sections.length) return;
    var band = window.innerHeight * 0.4;
    var active = null;
    sections.forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= band && r.bottom > band) active = sec.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-nav') === active);
    });
  }

  /* ---------------- Scroll loop ---------------- */
  var lastY = -1;
  var ticking = false;
  var pillQuietTimer = null;

  function onScrollFrame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (y === lastY) return;
    lastY = y;

    // nav state + reading progress
    if (gnav) gnav.classList.toggle('is-scrolled', y > 12);
    if (gnavProgress) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var p = docH > 0 ? clamp(y / docH, 0, 1) : 0;
      gnavProgress.style.width = (p * 100).toFixed(2) + '%';
    }

    // hero scroll-linked fade / parallax
    if (hero) {
      var heroH = hero.offsetHeight || 1;
      var hp = clamp(y / (heroH * 0.8), 0, 1);
      hero.style.setProperty('--hp', hp.toFixed(4));
      hero.classList.toggle('is-leaving', hp > 0.015);
      var mono = $('.mono', hero);
      if (mono) mono.style.setProperty('--sp', hp.toFixed(4));
    }

    // story monogram breathing + active step
    if (storyEl) {
      var r = storyEl.getBoundingClientRect();
      var sp = clamp((window.innerHeight - r.top) / (r.height + window.innerHeight), 0, 1);
      storyEl.style.setProperty('--sp', sp.toFixed(4));
      updateStory();
    }

    updateNavActive();

    // floating pill
    if (pill) {
      var heroH2 = hero ? hero.offsetHeight : 0;
      var show = y > heroH2 * 0.62;
      var pastFooter = false;
      if (footer) {
        var fr = footer.getBoundingClientRect();
        pastFooter = fr.top < window.innerHeight - 40;
      }
      pill.classList.toggle('is-show', show && !pastFooter);
      pill.classList.toggle('is-hide', !show || pastFooter);
      // narrow screens: tuck the pill away while scrolling, bring it back when you stop
      if (show && !pastFooter) {
        if (window.innerWidth <= 734) {
          pill.classList.add('is-tucked');
          window.clearTimeout(pillQuietTimer);
          pillQuietTimer = window.setTimeout(function () {
            pill.classList.remove('is-tucked');
          }, 550);
        } else {
          pill.classList.remove('is-tucked');
        }
      }
      var link = $('.pill__cta', pill);
      if (link) link.tabIndex = (show && !pastFooter) ? 0 : -1;
      pill.setAttribute('aria-hidden', (show && !pastFooter) ? 'false' : 'true');
    }
  }

  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', function () { lastY = -1; requestScroll(); }, { passive: true });

  /* ---------------- Mobile menu ---------------- */
  var menuToggle = $('#menuToggle');
  var mobileMenu = $('#mobileMenu');

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    if (gnav) gnav.classList.toggle('is-menu-open', open);
    if (open) {
      mobileMenu.hidden = false;
      requestAnimationFrame(function () { mobileMenu.classList.add('is-open'); });
      document.body.style.overflow = 'hidden';
      var first = $('a', mobileMenu);
      if (first) first.focus({ preventScroll: true });
    } else {
      mobileMenu.classList.remove('is-open');
      document.body.style.overflow = '';
      window.setTimeout(function () {
        if (!mobileMenu.classList.contains('is-open')) mobileMenu.hidden = true;
      }, 360);
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', mobileMenu).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus({ preventScroll: true });
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 734 && menuToggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    }, { passive: true });
  }

  /* ---------------- Hero tilt ---------------- */
  var mono = $('.mono');
  if (mono && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var stage = mono.parentElement;
    var raf = null;
    stage.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = null;
        var r = mono.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        mono.style.setProperty('--tilt-y', (clamp(dx, -1, 1) * 6).toFixed(2) + 'deg');
        mono.style.setProperty('--tilt-x', (clamp(dy, -1, 1) * -6).toFixed(2) + 'deg');
      });
    });
    stage.addEventListener('pointerleave', function () {
      mono.style.setProperty('--tilt-y', '0deg');
      mono.style.setProperty('--tilt-x', '0deg');
    });
  }

  /* ---------------- Sticky story ---------------- */
  var storyNum = $('#storyNum');
  var storyDigits = $('#storyDigits');
  var storySuffix = $('#storySuffix');
  var storyUnit = $('#storyUnit');
  var storyMeter = $('#storyMeter');
  var storyIndex = $('#storyIndex');
  var steps = $$('.story__step');
  var currentStep = -1;

  function formatNum(n, format) {
    var abs = Math.abs(Math.round(n));
    var s = format === 'comma' ? abs.toLocaleString('ko-KR') : String(abs);
    return (n < 0 ? '\u2212' : '') + s;
  }

  function countTo(el, from, to, format) {
    if (!el) return;
    if (reduceMotion) {
      el.textContent = formatNum(to, format);
      return;
    }
    var start = null;
    var dur = 900;
    function frame(t) {
      if (start === null) start = t;
      var k = clamp((t - start) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = formatNum(from + (to - from) * eased, format);
      if (k < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  // Shrink the big number so long values (-2,000,000) never clip the panel.
  function fitStoryNum() {
    if (!storyNum) return;
    var panel = storyNum.closest('.story__panel');
    if (!panel) return;
    storyNum.style.fontSize = '';
    var avail = panel.clientWidth - 2;
    var w = storyNum.scrollWidth;
    if (!avail || !w) return;
    if (w > avail) {
      var fs = parseFloat(window.getComputedStyle(storyNum).fontSize);
      storyNum.style.fontSize = Math.max(26, Math.floor(fs * avail / w * 0.99)) + 'px';
    }
  }

  function setStep(i) {
    if (i === currentStep || !steps[i]) return;
    var step = steps[i];
    currentStep = i;

    steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });

    var to = parseFloat(step.getAttribute('data-num-to'));
    var from = parseFloat(step.getAttribute('data-num-from'));
    var suffix = step.getAttribute('data-num-suffix') || '';
    var format = step.getAttribute('data-num-format') || 'plain';
    var unit = step.getAttribute('data-unit') || '';

    countTo(storyDigits, from, to, format);
    if (storySuffix) storySuffix.textContent = suffix;
    if (storyUnit) storyUnit.textContent = unit;
    if (storyMeter) storyMeter.style.width = (((i + 1) / steps.length) * 100) + '%';
    if (storyIndex) storyIndex.textContent = ('0' + (i + 1)).slice(-2);
    fitStoryNum();
  }

  var storyEl = $('.story');

  function updateStory() {
    if (!steps.length || !storyEl) return;
    var sr = storyEl.getBoundingClientRect();
    if (sr.bottom < 0 || sr.top > window.innerHeight) return;
    var mid = window.innerHeight * 0.52;
    var best = -1;
    var bestD = Infinity;
    steps.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      var d = Math.abs((r.top + r.height / 2) - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best >= 0) setStep(best);
  }

  if (steps.length) {
    setStep(0);
    window.setTimeout(function () { lastY = -1; requestScroll(); }, 200);
  }

  /* ---------------- Highlights carousel ---------------- */
  var vp = $('#hlViewport');
  if (vp) {
    var cards = $$('.card', vp);
    var prevBtn = $('#hlPrev');
    var nextBtn = $('#hlNext');
    var bar = $('#hlBar');
    var now = $('#hlNow');
    var total = String(cards.length).padStart(2, '0');

    function stepSize() {
      if (cards.length < 2) return cards[0] ? cards[0].offsetWidth : 1;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }

    var index = 0;

    function paint() {
      var max = vp.scrollWidth - vp.clientWidth;
      var i = Math.round(vp.scrollLeft / stepSize());
      i = clamp(i, 0, cards.length - 1);
      if (max > 4 && vp.scrollLeft >= max - 2) i = cards.length - 1;
      if (vp.scrollLeft <= 2) i = 0;
      index = i;
      if (now) now.textContent = ('0' + (i + 1)).slice(-2);
      if (bar) {
        var ratio = max > 4 ? vp.scrollLeft / max : 0;
        bar.style.width = (20 + ratio * 80) + '%';
      }
      if (prevBtn) prevBtn.disabled = vp.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = vp.scrollLeft >= max - 2;
    }

    var scrollTick = false;
    vp.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(function () { scrollTick = false; paint(); });
    }, { passive: true });

    function go(dir) {
      var step = stepSize();
      var max = vp.scrollWidth - vp.clientWidth;
      var target = clamp(vp.scrollLeft + dir * step, 0, max);
      vp.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(1); });

    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'Home') { e.preventDefault(); vp.scrollTo({ left: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
      if (e.key === 'End') { e.preventDefault(); vp.scrollTo({ left: vp.scrollWidth, behavior: reduceMotion ? 'auto' : 'smooth' }); }
    });

    // drag to scroll (desktop pointers), touch is native
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var dragging = false, startX = 0, startLeft = 0, moved = 0;
      vp.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        dragging = true; moved = 0;
        startX = e.clientX; startLeft = vp.scrollLeft;
        vp.style.scrollSnapType = 'none';
        vp.style.cursor = 'grabbing';
      });
      vp.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        moved = Math.abs(dx) > 6;
        if (moved) e.preventDefault();
        vp.scrollLeft = startLeft - dx;
      });
      function endDrag() {
        if (!dragging) return;
        dragging = false;
        vp.style.scrollSnapType = '';
        vp.style.cursor = '';
        var step = stepSize();
        var target = Math.round(vp.scrollLeft / step) * step;
        vp.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      vp.addEventListener('pointerup', endDrag);
      vp.addEventListener('pointercancel', endDrag);
      vp.addEventListener('pointerleave', endDrag);
      vp.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); }
        moved = 0;
      }, true);
    }

    // expose total for the counter
    var countEl = $('.carousel__count');
    if (countEl) countEl.innerHTML = '<span id="hlNow">01</span> / ' + total;
    now = $('#hlNow');

    window.addEventListener('resize', function () { paint(); }, { passive: true });
    window.setTimeout(paint, 60);
  }

  /* ---------------- Members (data-driven) ---------------- */
  var roster = $('#roster');

  var FALLBACK = {
    members: [
      { id: 'giryun', name: '김기륜', initial: '기', role: '기록', accent: '#0f2e1f',
        spec: [{ k: '포지션', v: '기록 · 사진 · 영상' }, { k: '시그니처', v: '도반떼 100,000km' }],
        line: '일단 찍고 보는 편이에요.' },
      { id: 'dobin', name: '박도빈', initial: '도', role: '투자 실험', accent: '#143d29',
        spec: [{ k: '포지션', v: '지수 · ETF 전담' }, { k: '시그니처', v: 'ISA −2,000,000원' }],
        line: '지수는 배신하지 않는다고 믿어요.' },
      { id: 'yungeun', name: '윤근', initial: '윤', role: '여정', accent: '#1b4d34',
        spec: [{ k: '포지션', v: '이동 · 일정 · 드라이브' }, { k: '시그니처', v: '윤근차 다 부수기' }],
        line: '이번엔 안 부수고 갈게요.' },
      { id: 'woojin', name: '김우진', initial: '우', role: '분위기', accent: '#16452f',
        spec: [{ k: '포지션', v: '분위기 · 리액션' }, { k: '시그니처', v: '제일 먼저 웃는 사람' }],
        line: '웃음은 제가 먼저 갑니다.' },
      { id: 'seungbin', name: '백승빈', initial: '승', role: '아이디어', accent: '#1d5238',
        spec: [{ k: '포지션', v: '아이디어 · 기획' }, { k: '시그니처', v: '갑자기 시작하는 챌린지' }],
        line: '이거 재밌을 것 같은데요?' },
      { id: 'junmin', name: '송준민', initial: '준', role: '사진', accent: '#245c3f',
        spec: [{ k: '포지션', v: '사진 · 편집' }, { k: '시그니처', v: '안 찍힌 게 없어요' }],
        line: '이거 찍어도 돼요?' },
      { id: 'seokhyeon', name: '김석현', initial: '석', role: '정보', accent: '#0c2a1c',
        spec: [{ k: '포지션', v: '정보 · 검색' }, { k: '시그니처', v: '모르면 바로 찾아요' }],
        line: '그거 제가 찾아볼게요.' },
      { id: 'hanbyeol', name: '서한별(서하준)', initial: '한', role: '텐션', accent: '#2a6a49',
        spec: [{ k: '포지션', v: '텐션 · 마무리' }, { k: '시그니처', v: '끝까지 안 가라앉아요' }],
        line: '끝까지 같이 있어요.' }
    ],
    openSeat: { title: '다음 자리', desc: '명도는 아직 자리가 남아 있어요. 인스타그램 DM으로 인사해 주세요.', ctaLabel: 'DM 보내기' }
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function renderRoster(data) {
    if (!roster) return;
    var members = (data && data.members) || [];
    var open = (data && data.openSeat) || FALLBACK.openSeat;
    var ig = (data && data.instagram) || 'https://www.instagram.com/myeongdo_official';

    var html = members.map(function (m, i) {
      var spec = (m.spec || []).map(function (row) {
        return '<div><dt>' + esc(row.k) + '</dt><dd>' + esc(row.v) + '</dd></div>';
      }).join('');
      return '' +
        '<li class="member reveal" style="--accent:' + esc(m.accent || '#0f2e1f') + ';--d:' + (i * 80) + 'ms">' +
          '<span class="member__avatar" aria-hidden="true">' + esc(m.initial || m.name.slice(0, 1)) + '</span>' +
          '<p class="member__role">' + esc(m.role || '') + '</p>' +
          '<h3 class="member__name">' + esc(m.name) + '</h3>' +
          '<dl class="member__spec">' + spec + '</dl>' +
          '<p class="member__line">' + esc(m.line || '') + '</p>' +
        '</li>';
    }).join('');

    html += '' +
      '<li class="member member--open reveal" style="--d:' + (members.length * 80) + 'ms">' +
        '<p class="member__role">Open seat</p>' +
        '<h3 class="member__name">' + esc(open.title) + '</h3>' +
        '<p class="member__line">' + esc(open.desc) + '</p>' +
        '<a class="btn btn--ghost btn--sm" href="' + esc(ig) + '" target="_blank" rel="noopener">' +
          esc(open.ctaLabel) + ' <span aria-hidden="true">↗</span></a>' +
      '</li>';

    roster.innerHTML = html;
    observeReveals(roster);
  }

  function loadMembers() {
    if (!roster) return;
    if (!window.fetch || location.protocol === 'file:') {
      renderRoster(FALLBACK);
      return;
    }
    fetch('./data/myeongdo.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.members || !data.members.length) throw new Error('empty data');
        renderRoster(data);
      })
      .catch(function () { renderRoster(FALLBACK); });
  }

  /* ---------------- FAQ accordion ---------------- */
  var faqButtons = $$('.faq__q');

  function setFaq(btn, open) {
    var item = btn.closest('.faq__item');
    if (!item) return;
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  }

  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFaq(btn, btn.getAttribute('aria-expanded') !== 'true');
    });
  });

  var expandAll = $('#expandAll');
  var collapseAll = $('#collapseAll');
  if (expandAll) expandAll.addEventListener('click', function () {
    faqButtons.forEach(function (b) { setFaq(b, true); });
  });
  if (collapseAll) collapseAll.addEventListener('click', function () {
    faqButtons.forEach(function (b) { setFaq(b, false); });
  });

  /* ---------------- Boot ---------------- */
  observeReveals(document);
  lastY = -1;
  requestScroll();
  loadMembers();

  // fonts/images settle: re-measure once
  window.addEventListener('load', function () { lastY = -1; requestScroll(); });
})();
