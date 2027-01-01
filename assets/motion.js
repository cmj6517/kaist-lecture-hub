/* ══════════════════════════════════════════════════════════════
   KAIST 창업원 최명재 교수 · 통합 인강 허브 — 프리미엄 모션
   · 상단 스크롤 진행 바 + 스티키 글래스 헤더
   · 히어로 오로라/그리드 모션 + 마우스·스크롤 패럴랙스 3D 쇼케이스
   · KPI 카운트업 (실제 값은 DOM에 항상 그대로 — 표시만 롤러 레이어)
   · 듀얼 티커 리본(복제·호버 일시정지·클릭 시 과정 열기)
   · 과정 카드 스크롤 리빌(IntersectionObserver) + 3D 틸트·스포트라이트
   외부 라이브러리 없이 transform/opacity(GPU) + rAF/IO만 사용합니다.
   html.motion-ok 가 없으면(모션 최소화·구형 브라우저) 모든 숨김 모션을 건너뜁니다.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = document.documentElement;
  var MOTION = root.classList.contains('motion-ok');
  var REDUCED = true;
  try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var ANIMATE = MOTION && !REDUCED;

  var DATA = window.HUB_DATA;
  var bar = document.getElementById('scroll-progress-bar');
  var header = document.getElementById('site-header');
  var stage = document.getElementById('hero-stage');
  var hero = document.querySelector('.hero');
  var grid = document.getElementById('course-grid');

  /* ───────── 1. 스크롤 진행 바 · 헤더 글래스 · 히어로 스크롤 패럴랙스 ───────── */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset || root.scrollTop || 0;
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var p = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (stage && ANIMATE) {
        stage.style.setProperty('--sp', Math.min(1, y / 640).toFixed(3));
      }
      if (ANIMATE) backupReveal();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ───────── 2. 히어로 마우스 패럴랙스 (데스크톱 포인터만) ───────── */
  if (ANIMATE && stage && hero) {
    var fine = false;
    try { fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) {}
    if (fine) {
      var rafP = false, tx = 0, ty = 0;
      var applyP = function () {
        rafP = false;
        stage.style.setProperty('--px', tx.toFixed(3));
        stage.style.setProperty('--py', ty.toFixed(3));
      };
      hero.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        if (!r.width || !r.height) return;
        tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
        if (!rafP) { rafP = true; requestAnimationFrame(applyP); }
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        tx = 0; ty = 0;
        if (!rafP) { rafP = true; requestAnimationFrame(applyP); }
      });
      hero.addEventListener('pointercancel', function () {
        tx = 0; ty = 0;
        if (!rafP) { rafP = true; requestAnimationFrame(applyP); }
      });
    }
  }

  /* ───────── 3. 듀얼 티커 리본 복제(끊김 없는 루프) + 클릭 → 과정 열기 ───────── */
  if (ANIMATE) {
    Array.prototype.forEach.call(document.querySelectorAll('.ribbon-track'), function (tr) {
      var g = tr.querySelector('.ribbon-group');
      if (!g || tr.querySelectorAll('.ribbon-group').length > 1) return;
      var c = g.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      Array.prototype.forEach.call(c.querySelectorAll('button'), function (b) { b.tabIndex = -1; });
      tr.appendChild(c);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-nav-course]') : null;
    if (!b) return;
    var cid = b.getAttribute('data-nav-course');
    if (window.HubNav && typeof window.HubNav.openCourse === 'function') window.HubNav.openCourse(cid);
  });

  /* ───────── 4. KPI 카운트업 ───────── */
  function fmtTime(sec) {
    var t = Math.max(0, Math.round(sec));
    var h = Math.floor(t / 3600), r = t % 3600, m = Math.floor(r / 60), s = r % 60;
    var out = '';
    if (h) out += h + '시간 ';
    if (m || h) out += m + '분 ';
    out += s + '초';
    return out;
  }
  function dataTotals() {
    var t = { courses: 0, lectures: 0, slides: 0, sec: 0 };
    if (!DATA || !DATA.courses) return t;
    t.courses = DATA.courses.length;
    DATA.courses.forEach(function (c) {
      t.lectures += c.lectures.length;
      c.lectures.forEach(function (l) {
        t.slides += Number(l.slides) || 0;
        if (l.sec != null) t.sec += Number(l.sec) || 0;
      });
    });
    return t;
  }
  var kpiBar = document.getElementById('kpi-bar');
  var kpiRan = false;
  function playCount(wrap, roll, spec) {
    var dur = spec.time ? 2200 : 1300;
    var start = null, done = false;
    function paint(p) {
      var e = 1 - Math.pow(1 - p, 3);
      var v = spec.to * e;
      roll.textContent = spec.time ? fmtTime(v) : String(Math.round(v));
    }
    function finish() {
      if (done) return;
      done = true;
      wrap.classList.remove('is-rolling');
      roll.textContent = '';
    }
    wrap.classList.add('is-rolling');
    paint(0);
    function step(ts) {
      if (done) return;
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      paint(p);
      if (p < 1) requestAnimationFrame(step);
      else finish();
    }
    requestAnimationFrame(step);
    setTimeout(finish, dur + 500); /* 안전장치: 탭이 숨겨져 rAF가 멈춰도 롤러를 내린다 */
  }
  function runCountUps() {
    if (kpiRan) return;
    kpiRan = true;
    var T = dataTotals();
    var specs = [
      { id: 'kpi-courses', to: T.courses },
      { id: 'kpi-lectures', to: T.lectures },
      { id: 'kpi-slides', to: T.slides },
      { id: 'kpi-time', to: T.sec, time: true }
    ];
    specs.forEach(function (spec, i) {
      var el = document.getElementById(spec.id);
      if (!el || !el.parentNode) return;
      var wrap = el.parentNode;
      var roll = wrap.querySelector('.kpi-roll');
      if (!roll) return;
      setTimeout(function () { playCount(wrap, roll, spec); }, i * 110);
    });
  }
  if (ANIMATE && kpiBar) {
    if ('IntersectionObserver' in window) {
      var ioK = new IntersectionObserver(function (ents) {
        for (var i = 0; i < ents.length; i++) {
          if (ents[i].isIntersecting) { runCountUps(); ioK.disconnect(); break; }
        }
      }, { threshold: 0.25 });
      ioK.observe(kpiBar);
    } else {
      runCountUps();
    }
  }

  /* ───────── 5. 과정 카드 스크롤 리빌 + 3D 틸트·스포트라이트 ───────── */
  var revealed = {};   /* 한 번 보여준 과정은 다시 그려져도 즉시 표시 */
  var ioR = null;

  function markIn(card) {
    if (ioR) { try { ioR.unobserve(card); } catch (e) {} }
    card.classList.add('is-in');
    revealed[card.getAttribute('data-id') || ''] = 1;
  }
  function decorateCards() {
    if (!grid) return;
    var cards = grid.querySelectorAll('.course-card');
    Array.prototype.forEach.call(cards, function (card, i) {
      if (card.getAttribute('data-mx') === '1') return;
      card.setAttribute('data-mx', '1');
      card.setAttribute('data-idx', String(i % 3));
      var id = card.getAttribute('data-id') || '';
      if (ANIMATE && !revealed[id]) {
        card.classList.add('reveal');
        if (ioR) ioR.observe(card);
      } else {
        revealed[id] = 1;
      }
    });
  }
  function backupReveal() {
    if (!grid || !ANIMATE) return;
    var vh = window.innerHeight || root.clientHeight || 800;
    var els = grid.querySelectorAll('.course-card.reveal:not(.is-in)');
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.top < vh * 0.95 && r.bottom > 0) markIn(els[i]);
    }
  }

  if (ANIMATE && grid) {
    if ('IntersectionObserver' in window) {
      ioR = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          var card = en.target;
          if (card.getAttribute('data-mx') !== '1' || !card.classList.contains('reveal') || card.classList.contains('is-in')) return;
          var idx = parseInt(card.getAttribute('data-idx') || '0', 10) || 0;
          if (ioR) { try { ioR.unobserve(card); } catch (e) {} }
          setTimeout(function () { markIn(card); }, idx * 75);
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    }
    try {
      var mo = new MutationObserver(function () { decorateCards(); });
      mo.observe(grid, { childList: true });
    } catch (e) {}

    /* 데스크톱 포인터: 카드 위 마우스 위치에 따른 미세 3D 틸트 + 스포트라이트 */
    var fine2 = false;
    try { fine2 = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) {}
    if (fine2) {
      var lastCard = null;
      var clearTilt = function (card) {
        if (!card) return;
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      };
      grid.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        var card = e.target && e.target.closest ? e.target.closest('.course-card') : null;
        if (lastCard && lastCard !== card) clearTilt(lastCard);
        lastCard = card;
        if (!card || card.classList.contains('is-open')) return;
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        var y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        card.style.setProperty('--ry', ((x - 0.5) * 5).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 4).toFixed(2) + 'deg');
        card.classList.add('is-tilting');
      }, { passive: true });
      grid.addEventListener('pointerleave', function () { clearTilt(lastCard); lastCard = null; });
    }
  }

  /* ───────── 시작 ───────── */
  decorateCards();
  requestAnimationFrame(function () { backupReveal(); onScroll(); });
})();
