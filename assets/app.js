/* ══════════════════════════════════════════════════════════════
   KAIST 창업원 최명재 교수 · 통합 인강 허브 — 애플리케이션
   데이터: assets/courses.js (window.HUB_DATA) 하나만 고치면 확장됩니다.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var DATA = window.HUB_DATA;
  if (!DATA || !DATA.courses) return;

  var LS_KEY = 'kaist-lecture-hub.v1';
  var CAT_LABEL = {};
  (DATA.categories || []).forEach(function (c) { CAT_LABEL[c.id] = c.label; });

  var COURSES = DATA.courses.slice();
  var BY_ID = {};
  COURSES.forEach(function (c) { BY_ID[c.id] = c; });
  /* 과정이 하나도 없는 카테고리(예: 제외된 특강)는 칩에서 자동으로 숨긴다 */
  var CAT_HAS = {};
  (DATA.categories || []).forEach(function (cat) {
    if (cat.id === 'all') return;
    CAT_HAS[cat.id] = COURSES.some(function (c) { return (c.cat || []).indexOf(cat.id) >= 0; });
  });

  /* ───────────── 상태 ───────────── */
  var state = { q: '', cat: 'all', expanded: {}, done: {}, recent: [], last: null };
  var view = null; // 현재 열린 뷰어 {cid, idx}
  var searchTimer = null;

  function loadLS() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        state.done = (o.done && typeof o.done === 'object') ? o.done : {};
        state.recent = Array.isArray(o.recent) ? o.recent : [];
        state.last = o.last && o.last.cid ? o.last : null;
      }
    } catch (e) { /* 저장소를 못 쓰는 환경 — 메모리 상태로 계속 동작 */ }
  }
  function saveLS() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ done: state.done, recent: state.recent, last: state.last }));
    } catch (e) {}
  }

  /* ───────────── 유틸 ───────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDur(sec) {
    if (sec == null) return '';
    var t = Math.round(Number(sec)); if (!isFinite(t)) return '';
    var m = Math.floor(t / 60), s = t % 60;
    if (m >= 60) { var h = Math.floor(m / 60); m = m % 60; return h + '시간 ' + (m ? m + '분' : ''); }
    if (m === 0) return s + '초';
    return m + '분' + (s ? ' ' + pad2(s) + '초' : '');
  }
  function fmtTotal(sec) {
    var t = Math.round(Number(sec) || 0);
    var h = Math.floor(t / 3600), r = t % 3600, m = Math.floor(r / 60), s = r % 60;
    var out = '';
    if (h) out += h + '시간 ';
    if (m || h) out += m + '분 ';
    out += s + '초';
    return out.replace(/\s+/g, ' ').trim();
  }
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function tokensOf(q) { return String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean); }
  function hl(text, tokens) {
    var s = String(text == null ? '' : text);
    if (!tokens || !tokens.length) return esc(s);
    var low = s.toLowerCase(), ranges = [];
    tokens.forEach(function (t) {
      var i = 0;
      while (t && (i = low.indexOf(t, i)) >= 0) { ranges.push([i, i + t.length]); i += t.length; }
    });
    if (!ranges.length) return esc(s);
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    ranges.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push([r[0], r[1]]);
    });
    var out = '', p = 0;
    merged.forEach(function (r) {
      out += esc(s.slice(p, r[0])) + '<mark>' + esc(s.slice(r[0], r[1])) + '</mark>';
      p = r[1];
    });
    out += esc(s.slice(p));
    return out;
  }
  function urlOf(c, kind) {
    var u = c.urls || [];
    var pick = null;
    if (kind === 'frame') pick = u.filter(function (x) { return x.frame; })[0];
    if (!pick) pick = u.filter(function (x) { return x.primary; })[0] || u[0];
    return pick ? pick.url : '';
  }
  function primaryUrl(c) {
    var u = c.urls || [];
    var p = u.filter(function (x) { return x.primary; })[0] || u[0];
    return p ? p.url : '';
  }
  function frameEntry(c) {
    var u = c.urls || [];
    return u.filter(function (x) { return x.frame; })[0] || null;
  }
  function deepUrl(base, link) {
    base = String(base || '').replace(/\/+$/, '');
    if (!link) return base + '/';
    return base + '/' + String(link).replace(/^\/+/, '');
  }
  function assetUrl(c, path) {
    return String(primaryUrl(c)).replace(/\/+$/, '') + '/' + String(path).replace(/^\/+/, '');
  }
  function catLabel(c) { return CAT_LABEL[(c.cat || [])[0]] || ''; }
  function lecKey(cid, no) { return cid + ':' + no; }

  /* ───────────── 집계 ───────────── */
  function courseStats(c) {
    var slides = 0, sec = 0, pdfs = 0, timed = 0;
    c.lectures.forEach(function (l) {
      slides += Number(l.slides) || 0;
      if (l.sec != null) { sec += Number(l.sec) || 0; timed++; }
      if (l.pdf) pdfs++;
    });
    (c.extras || []).forEach(function (x) { if (x && x.href) pdfs++; });
    return { lectures: c.lectures.length, slides: slides, sec: sec, timed: timed, pdfs: pdfs };
  }
  function totals() {
    var t = { courses: COURSES.length, lectures: 0, slides: 0, sec: 0, timed: 0, deckOnly: 0, ko: 0, en: 0 };
    COURSES.forEach(function (c) {
      var s = courseStats(c);
      t.lectures += s.lectures; t.slides += s.slides; t.sec += s.sec; t.timed += s.timed;
      t.deckOnly += (s.lectures - s.timed);
      if ((c.lang || 'ko') === 'en') t.en++; else t.ko++;
    });
    return t;
  }

  /* ───────────── 엘리먼트 ───────────── */
  var $ = function (id) { return document.getElementById(id); };
  var elGrid = $('course-grid'), elEmpty = $('empty'), elChips = $('cat-chips'), elSearch = $('search'),
    elSearchClear = $('search-clear'), elResult = $('result-line'), elEmptyReset = $('empty-reset'),
    elRecent = $('recent'), elRecentNow = $('recent-now'), elRecentChips = $('recent-chips'), elRecentPlay = $('recent-play'),
    elDoneCount = $('done-count'), elDoneTotal = $('done-total'), elDoneClear = $('done-clear'), elNavRecent = $('nav-recent'),
    elViewer = $('viewer'), elFrame = $('viewer-frame'), elLoading = $('viewer-loading'), elFallback = $('viewer-fallback'),
    elFallbackDesc = $('viewer-fallback-desc'), elFallbackOpen = $('viewer-fallback-open'),
    elVCourse = $('viewer-course'), elVTitle = $('viewer-title'), elVOpen = $('viewer-open'),
    elVPdfWrap = $('viewer-pdf-wrap'), elVPdf = $('viewer-pdf'), elVPdfDl = $('viewer-pdf-dl'),
    elVNote = $('viewer-note'), elVClose = $('viewer-close'), elVPrev = $('viewer-prev'), elVNext = $('viewer-next'),
    elVPos = $('viewer-pos'), elVDone = $('viewer-done');

  var PLAY_SVG = '<svg class="ico-play" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';

  /* ═════════════ KPI ═════════════ */
  function renderKPI() {
    var t = totals();
    $('kpi-courses').textContent = t.courses;
    $('kpi-courses-sub').textContent = '국문 ' + t.ko + ' · 영문 ' + t.en;
    $('kpi-lectures').textContent = t.lectures;
    $('kpi-lectures-sub').textContent = '음성 강의 ' + t.timed + (t.deckOnly ? ' · 슬라이드 덱 ' + t.deckOnly : '');
    $('kpi-slides').textContent = fmtNum(t.slides);
    $('kpi-slides-sub').textContent = '강의당 평균 ' + (t.lectures ? (t.slides / t.lectures).toFixed(1) : '0') + '장';
    $('kpi-time').textContent = fmtTotal(t.sec);
    $('kpi-time-sub').textContent = '오디오 ' + t.timed + '편 · 실제 트랙 길이 합';
    $('kpi-note').innerHTML = '<b>기준</b> · ' + esc(DATA.meta.basis || '') + ' ' + esc(DATA.meta.note || '');
    $('done-total').textContent = t.lectures;
  }

  /* ═════════════ 검색 매칭 ═════════════ */
  function courseHay(c) {
    return [c.title, c.short || '', c.summary || '', c.desc || '', (c.tags || []).join(' ')].join(' \n ').toLowerCase();
  }
  function lecHay(l) {
    return [l.title, l.label || '', l.desc || '', l.kw || '', (l.slideTitles || []).join(' ')].join(' \n ').toLowerCase();
  }
  function allIn(hay, tokens) {
    for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) < 0) return false;
    return true;
  }
  function slideHit(l, tokens) {
    if (!tokens || !tokens.length || !l.slideTitles) return '';
    for (var i = 0; i < l.slideTitles.length; i++) {
      var s = l.slideTitles[i], low = s.toLowerCase();
      for (var j = 0; j < tokens.length; j++) if (low.indexOf(tokens[j]) >= 0) return s;
    }
    return '';
  }
  /* 카탈로그 모델: 검색어·카테고리에 맞는 과정과 강의 목록을 계산 */
  function buildModel() {
    var tokens = tokensOf(state.q);
    var model = [];
    COURSES.forEach(function (c) {
      var courseOk = !tokens.length || allIn(courseHay(c), tokens);
      var lecRows = c.lectures.map(function (l) {
        var ok = !tokens.length || courseOk && false; // placeholder(아래에서 계산)
        ok = !tokens.length || allIn(lecHay(l), tokens);
        return { l: l, ok: ok };
      });
      var anyLec = lecRows.some(function (r) { return r.ok; });
      var visible = !tokens.length || courseOk || anyLec;
      var catOk = state.cat === 'all' || (c.cat || []).indexOf(state.cat) >= 0;
      model.push({ c: c, courseOk: courseOk, lecRows: lecRows, anyLec: anyLec, visible: visible && catOk, catOk: catOk, tokens: tokens });
    });
    return model;
  }
  function visibleModel() {
    var m = buildModel();
    return { all: m, shown: m.filter(function (x) { return x.visible; }), tokens: tokensOf(state.q) };
  }

  /* ═════════════ 카테고리 칩 ═════════════ */
  function renderChips() {
    var tokens = tokensOf(state.q);
    var pool = COURSES.filter(function (c) {
      if (state.cat !== 'all' && (c.cat || []).indexOf(state.cat) < 0) { /* 칩 개수는 검색어만 반영 */ }
      if (!tokens.length) return true;
      if (allIn(courseHay(c), tokens)) return true;
      return c.lectures.some(function (l) { return allIn(lecHay(l), tokens); });
    });
    var html = (DATA.categories || []).filter(function (cat) {
      return cat.id === 'all' || CAT_HAS[cat.id];
    }).map(function (cat) {
      var n = cat.id === 'all' ? pool.length : pool.filter(function (c) { return (c.cat || []).indexOf(cat.id) >= 0; }).length;
      var sel = state.cat === cat.id;
      return '<button class="chip" type="button" role="tab" data-cat="' + esc(cat.id) + '" aria-selected="' + (sel ? 'true' : 'false') + '">' +
        esc(cat.label) + '<span class="cnt">' + n + '</span></button>';
    }).join('');
    elChips.innerHTML = html;
  }

  /* ═════════════ 카드 렌더 ═════════════ */
  function isOpen(m, tokens) {
    return !!state.expanded[m.c.id] || (tokens.length > 0 && m.catOk);
  }
  function progressText(c) {
    var total = c.lectures.length, done = 0;
    c.lectures.forEach(function (l) { if (state.done[lecKey(c.id, l.no)]) done++; });
    return '완료 ' + done + ' / ' + total;
  }
  function cardHTML(m, tokens) {
    var c = m.c, st = courseStats(c);
    var open = isOpen(m, tokens);
    var cats = c.cat || [];
    var badge = catLabel(c);
    var timeTxt = st.sec > 0 ? fmtTotal(st.sec) : '';
    var lecLabel = (c.lectures.length === 1 && c.lectures[0].label === '특강 덱') ? '특강 덱 1편' : st.lectures + '강';
    var meta = '';
    if (timeTxt) meta += '<li class="m-time">총 ' + esc(timeTxt) + '</li>';
    meta += '<li>' + esc(lecLabel) + '</li>';
    meta += '<li>슬라이드 ' + fmtNum(st.slides) + '장</li>';
    if (st.pdfs) meta += '<li>PDF ' + st.pdfs + '종</li>';
    if (!timeTxt) meta += '<li>음성 없음</li>';

    var tags = (c.tags || []).slice(0, 5).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var cover = c.cover ? '<img src="' + esc(c.cover) + '" alt="" width="640" height="360" loading="lazy" decoding="async">' : '';

    var rows = m.lecRows.filter(function (r) { return tokens.length ? r.ok : true; });
    if (!rows.length) rows = m.lecRows;

    var listHTML = rows.map(function (r) {
      var l = r.l, key = lecKey(c.id, l.no);
      var done = !!state.done[key];
      var href = deepUrl(primaryUrl(c), l.link || '');
      var hit = tokens.length ? slideHit(l, tokens) : '';
      var descHTML = hl(l.desc || '', tokens);
      var kwHTML = '';
      if (tokens.length && !hit && l.kw) {
        // 키워드에서만 일치한 경우 안내
        kwHTML = '';
      }
      return '<li class="lec-row' + (done ? ' is-done' : '') + (tokens.length ? ' is-match' : '') + '" data-key="' + esc(key) + '" data-course="' + esc(c.id) + '" data-no="' + esc(l.no) + '">' +
        '<button class="lec-play" type="button" data-open="1" aria-label="' + esc((l.label || '') + ' ' + l.title + ' 재생') + '">' + PLAY_SVG + '</button>' +
        '<div class="lec-main">' +
          '<div class="lec-topline"><span class="lec-no">' + esc(l.label || ('강의 ' + l.no)) + '</span>' +
          '<button class="lec-title lec-open" type="button" data-open="1">' + hl(l.title, tokens) + '</button></div>' +
          (l.desc ? '<p class="lec-desc">' + descHTML + '</p>' : '') +
          (hit ? '<p class="lec-hit">슬라이드 일치 · <b>' + hl(hit, tokens) + '</b></p>' : '') +
        '</div>' +
        '<div class="lec-side">' +
          (l.sec != null ? '<span class="lec-dur" title="실제 재생 길이">' + esc(fmtDur(l.sec)) + '</span>' : '<span class="lec-dur lec-dur-none" title="음성 강의 없음">음성 없음</span>') +
          '<span class="lec-slides">' + fmtNum(l.slides) + '장</span>' +
          '<span class="lec-links">' +
            (l.pdf ? '<a class="mini-link" href="' + esc(assetUrl(c, l.pdf)) + '" target="_blank" rel="noopener">PDF ↗</a>' : '') +
            '<a class="mini-link" href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' + esc((l.label || '') + ' 새 창에서 열기') + '">새 창 ↗</a>' +
          '</span>' +
        '</div>' +
        '<label class="lec-done"><input type="checkbox" data-done-check="1"' + (done ? ' checked' : '') + '><span>완료</span></label>' +
      '</li>';
    }).join('');

    var extrasHTML = '';
    if ((c.extras || []).length) {
      extrasHTML = '<div class="extras"><span class="ex-label">함께 보는 자료</span>' + c.extras.map(function (x) {
        return '<a class="ex-link" href="' + esc(assetUrl(c, x.href)) + '" target="_blank" rel="noopener">' + esc(x.label) + (x.meta ? ' <small>' + esc(x.meta) + '</small>' : '') + ' ↗</a>';
      }).join('') + '</div>';
    }

    var note = c.frameNote ? '<p class="cc-note">ⓘ ' + esc(c.frameNote) + '</p>' : '';

    return '<article class="course-card' + (open ? ' is-open' : '') + '" data-id="' + esc(c.id) + '" data-cats="' + esc(cats.join(' ')) + '" aria-labelledby="cc-title-' + esc(c.id) + '">' +
      '<div class="cc-top">' +
        '<div class="cc-cover">' + cover +
          (badge ? '<span class="cc-badge badge-' + esc(cats[0] || 'ai') + '">' + esc(badge) + '</span>' : '') +
          ((c.lang || 'ko') === 'en' ? '<span class="cc-flag en">ENGLISH</span>' : '') +
          '<span class="cc-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>' +
        '</div>' +
        '<div class="cc-body">' +
          '<h3 class="cc-title" id="cc-title-' + esc(c.id) + '">' + esc(c.title) + '</h3>' +
          '<p class="cc-summary">' + esc(c.summary || '') + '</p>' +
          '<ul class="cc-meta">' + meta + '</ul>' +
          '<ul class="cc-tags" aria-label="키워드">' + tags + '</ul>' +
          '<div class="cc-actions">' +
            '<button class="btn btn-primary cc-toggle" type="button" data-toggle="' + esc(c.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="lec-panel-' + esc(c.id) + '">' +
              (open ? '강의 목록 접기' : '강의 목록 · ' + esc(lecLabel) + ' 펼치기') + ' <span class="chev" aria-hidden="true">▾</span></button>' +
            '<a class="btn btn-outline" href="' + esc(deepUrl(primaryUrl(c), '')) + '" target="_blank" rel="noopener">사이트 열기 ↗</a>' +
            '<span class="cc-progress" data-progress="' + esc(c.id) + '">' + esc(progressText(c)) + '</span>' +
          '</div>' +
          note +
        '</div>' +
      '</div>' +
      '<div class="lec-panel" id="lec-panel-' + esc(c.id) + '"' + (open ? '' : ' hidden') + '>' +
        '<div class="lec-panel-head"><h4>' + (tokens.length ? '검색 일치 강의 ' + rows.length + '개' : '강의 목록 · ' + esc(lecLabel)) + '</h4>' +
        '<span class="lph-hint">강의를 클릭하면 바로 재생 · 길이는 실제 오디오 트랙 기준</span></div>' +
        '<ol class="lec-list">' + listHTML + '</ol>' +
        extrasHTML +
      '</div>' +
    '</article>';
  }

  function renderGrid() {
    var vm = visibleModel();
    var tokens = vm.tokens;
    if (!vm.shown.length) {
      elGrid.innerHTML = '';
      elEmpty.hidden = false;
    } else {
      elEmpty.hidden = true;
      elGrid.innerHTML = vm.shown.map(function (m) { return cardHTML(m, tokens); }).join('');
    }
    // 결과 요약
    var lecCount = 0;
    vm.shown.forEach(function (m) {
      lecCount += tokens.length ? Math.max(1, m.lecRows.filter(function (r) { return r.ok; }).length) : m.c.lectures.length;
    });
    var label = [];
    if (tokens.length) label.push('“' + esc(state.q.trim()) + '” 검색 결과');
    if (state.cat !== 'all') label.push(esc(CAT_LABEL[state.cat] || state.cat) + ' 분야');
    var prefix = label.length ? label.join(' · ') + ' — ' : '전체 — ';
    elResult.innerHTML = '<b>' + prefix + '</b>' + vm.shown.length + '개 과정 · ' + lecCount + '개 강의' +
      (tokens.length ? ' <span class="rl-hint">(검색어가 강의·슬라이드 제목·키워드에 일치)</span>' : '');
  }

  function render() { renderChips(); renderGrid(); }

  /* ═════════════ 최근 시청 · 완료 ═════════════ */
  function findLec(cid, no) {
    var c = BY_ID[cid]; if (!c) return null;
    for (var i = 0; i < c.lectures.length; i++) if (String(c.lectures[i].no) === String(no)) return { c: c, l: c.lectures[i], idx: i };
    return null;
  }
  function recordRecent(cid, no) {
    state.last = { cid: cid, no: no };
    state.recent = state.recent.filter(function (r) { return !(r.cid === cid && String(r.no) === String(no)); });
    state.recent.unshift({ cid: cid, no: no, ts: Date.now() });
    state.recent = state.recent.slice(0, 6);
    saveLS();
    renderRecent();
  }
  function renderRecent() {
    var f = state.last ? findLec(state.last.cid, state.last.no) : null;
    var anyDone = Object.keys(state.done).filter(function (k) { return state.done[k]; }).length;
    if (!f && !anyDone) { elRecent.hidden = true; elNavRecent.hidden = true; elDoneCount.textContent = '0'; return; }
    elRecent.hidden = false; elNavRecent.hidden = false;
    if (f) {
      elRecentNow.innerHTML = esc(f.c.short || f.c.title) + ' — ' + esc(f.l.label || '') + ' ' + esc(f.l.title) + ' <small>' + (f.l.sec != null ? esc(fmtDur(f.l.sec)) + ' · ' + esc(fmtNum(f.l.slides)) + '장' : esc(fmtNum(f.l.slides)) + '장') + '</small>';
      elRecentPlay.hidden = false;
    } else {
      elRecentNow.textContent = '최근에 연 강의는 없지만 완료 표시한 강의가 있습니다.';
      elRecentPlay.hidden = true;
    }
    var chips = state.recent.slice(0, 5).map(function (r) {
      var g = findLec(r.cid, r.no); if (!g) return '';
      return '<button class="rchip" type="button" data-recent="' + esc(r.cid) + ':' + esc(r.no) + '" title="' + esc(g.c.title + ' · ' + g.l.title) + '">' + esc((g.l.label || '') + ' ' + g.l.title) + '</button>';
    }).join('');
    elRecentChips.innerHTML = chips;
    elDoneCount.textContent = String(anyDone);
    elDoneClear.hidden = !(state.recent.length || anyDone);
  }
  function setDone(cid, no, val) {
    var key = lecKey(cid, no);
    if (val) state.done[key] = true; else delete state.done[key];
    saveLS();
    var row = elGrid.querySelector('.lec-row[data-key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]');
    if (row) {
      row.classList.toggle('is-done', !!val);
      var cb = row.querySelector('input[data-done-check]'); if (cb) cb.checked = !!val;
    }
    var c = BY_ID[cid];
    var pg = elGrid.querySelector('[data-progress="' + cid + '"]');
    if (c && pg) pg.textContent = progressText(c);
    if (view && view.cid === cid && String(view.no) === String(no)) elVDone.checked = !!val;
    renderRecent();
  }

  /* ═════════════ 내장 뷰어 모달 ═════════════ */
  var loadTimer = null, safetyTimer = null;
  elFrame.addEventListener('load', function () {
    // about:blank(닫은 뒤)에는 로딩 표시를 건드리지 않는다
    if (!elFrame.src || elFrame.src === 'about:blank') return;
    elLoading.classList.add('is-hidden');
    if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = null; }
  });

  function openViewer(cid, no, opts) {
    var f = findLec(cid, no); if (!f) return;
    var c = f.c, l = f.l, idx = f.idx;
    view = { cid: cid, no: l.no, idx: idx };
    var prim = primaryUrl(c);
    var fr = frameEntry(c);
    var link = l.link || '';
    var target = deepUrl(prim, link);

    elVCourse.textContent = c.title;
    elVTitle.textContent = (l.label ? l.label + ' · ' : '') + l.title;
    elVOpen.href = target;
    if (l.pdf) {
      elVPdf.href = assetUrl(c, l.pdf);
      elVPdfDl.href = assetUrl(c, l.pdf);
      elVPdfWrap.hidden = false;
    } else {
      elVPdfWrap.hidden = true;
      elVPdf.removeAttribute('href'); elVPdfDl.removeAttribute('href');
    }
    if (c.frameNote) { elVNote.textContent = 'ⓘ ' + c.frameNote; elVNote.hidden = false; }
    else { elVNote.hidden = true; elVNote.textContent = ''; }

    elVPos.textContent = (idx + 1) + ' / ' + c.lectures.length;
    elVPrev.classList.toggle('is-disabled', idx <= 0);
    elVNext.classList.toggle('is-disabled', idx >= c.lectures.length - 1);

    elVDone.checked = !!state.done[lecKey(cid, l.no)];

    if (fr) {
      // 내장 임베드를 허용한 주소(실제 브라우저에서 확인된 주소)로 띄운다
      elFallback.hidden = true;
      elLoading.classList.remove('is-hidden');
      var src = deepUrl(fr.url, link);
      if (elFrame.getAttribute('src') === src) {
        elLoading.classList.add('is-hidden');
      } else {
        elFrame.setAttribute('src', src);
      }
      if (safetyTimer) clearTimeout(safetyTimer);
      safetyTimer = setTimeout(function () { elLoading.classList.add('is-hidden'); }, 15000);
    } else {
      // 임베드를 허용하는 주소가 없는 사이트 → 안내와 함께 즉시 새 창으로 연다
      elFrame.setAttribute('src', 'about:blank');
      elLoading.classList.add('is-hidden');
      elFallback.hidden = false;
      elFallbackDesc.textContent = '이 과정의 사이트는 iframe 내장 표시를 허용하지 않습니다. 새 창에서 바로 이어서 재생합니다.';
      elFallbackOpen.href = target;
      try { window.open(target, '_blank', 'noopener'); } catch (e) {}
    }

    elViewer.hidden = false;
    document.body.classList.add('modal-open');
    try { elVClose.focus({ preventScroll: true }); } catch (e) {}
    recordRecent(cid, l.no);
    if (!opts || opts.noHash !== true) {
      try { history.replaceState(null, '', '#/view/' + encodeURIComponent(cid) + '/' + encodeURIComponent(l.no)); } catch (e) {}
    }
    if (opts && opts.focusRow) { /* noop */ }
  }

  function closeViewer() {
    if (elViewer.hidden) return;
    elViewer.hidden = true;
    document.body.classList.remove('modal-open');
    elFrame.setAttribute('src', 'about:blank');
    elLoading.classList.remove('is-hidden');
    if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = null; }
    var was = view;
    view = null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    if (was) {
      var row = elGrid.querySelector('.lec-row[data-course="' + was.cid + '"][data-no="' + was.no + '"]');
      var btn = row ? row.querySelector('.lec-open') : null;
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) {} }
    }
  }

  function stepViewer(d) {
    if (!view) return;
    var c = BY_ID[view.cid]; if (!c) return;
    var n = view.idx + d;
    if (n < 0 || n >= c.lectures.length) return;
    openViewer(view.cid, c.lectures[n].no);
  }

  /* ═════════════ 이벤트 ═════════════ */
  function toggleCourse(cid) {
    state.expanded[cid] = !state.expanded[cid];
    renderGrid();
    var tbtn = elGrid.querySelector('[data-toggle="' + cid + '"]');
    if (tbtn) { try { tbtn.focus({ preventScroll: true }); } catch (e) {} }
  }

  elGrid.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('a')) return;
    if (t.closest('label')) return;
    var tg = t.closest('[data-toggle]');
    if (tg) { toggleCourse(tg.getAttribute('data-toggle')); return; }
    var row = t.closest('.lec-row');
    if (row) { openViewer(row.getAttribute('data-course'), Number(row.getAttribute('data-no'))); return; }
  });
  elGrid.addEventListener('change', function (e) {
    var cb = e.target.closest('input[data-done-check]');
    if (!cb) return;
    var row = cb.closest('.lec-row');
    setDone(row.getAttribute('data-course'), Number(row.getAttribute('data-no')), cb.checked);
  });

  elChips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.getAttribute('data-cat');
    render();
  });

  elSearch.addEventListener('input', function () {
    elSearchClear.hidden = !elSearch.value;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.q = elSearch.value;
      renderChips();
      renderGrid();
    }, 70);
  });
  elSearch.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && elSearch.value) { e.preventDefault(); clearSearch(); }
  });
  function clearSearch() {
    elSearch.value = ''; state.q = ''; elSearchClear.hidden = true; render(); elSearch.focus();
  }
  elSearchClear.addEventListener('click', clearSearch);

  elEmptyReset.addEventListener('click', function () {
    state.q = ''; state.cat = 'all'; elSearch.value = ''; elSearchClear.hidden = true; render(); elSearch.focus();
  });

  elRecentPlay.addEventListener('click', function () {
    if (state.last) openViewer(state.last.cid, state.last.no);
  });
  elRecentChips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-recent]');
    if (!b) return;
    var p = b.getAttribute('data-recent').split(':');
    openViewer(p[0], Number(p[1]));
  });
  elDoneClear.addEventListener('click', function () {
    state.done = {}; state.recent = []; state.last = null; saveLS();
    renderGrid(); renderRecent();
  });

  elVClose.addEventListener('click', closeViewer);
  elViewer.addEventListener('click', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-close')) closeViewer(); });
  elVPrev.addEventListener('click', function () { stepViewer(-1); });
  elVNext.addEventListener('click', function () { stepViewer(1); });
  elVDone.addEventListener('change', function () {
    if (view) setDone(view.cid, view.no, elVDone.checked);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !elViewer.hidden) { e.preventDefault(); closeViewer(); return; }
    if (e.key === 'ArrowLeft' && !elViewer.hidden && !e.target.closest('input')) { stepViewer(-1); }
    if (e.key === 'ArrowRight' && !elViewer.hidden && !e.target.closest('input')) { stepViewer(1); }
    if (e.key === '/' && elViewer.hidden && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) {
      e.preventDefault(); elSearch.focus();
    }
  });

  /* ═════════════ 바깥 내비게이션(히어로 쇼케이스·리본) → 해당 과정 펼쳐 이동 ═════════════ */
  function prefersReduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function openCourseFromNav(cid) {
    var c = BY_ID[cid]; if (!c) return;
    var shown = visibleModel().shown.some(function (m) { return m.c.id === cid; });
    if (!shown) {
      // 필터·검색어 때문에 카드가 가려져 있으면 전체로 되돌린다
      state.cat = 'all';
      if (state.q) { state.q = ''; elSearch.value = ''; elSearchClear.hidden = true; }
    }
    state.expanded[cid] = true;
    render();
    var card = elGrid.querySelector('.course-card[data-id="' + cid + '"]');
    if (!card) return;
    try { card.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' }); }
    catch (e) { card.scrollIntoView(); }
    var tbtn = card.querySelector('[data-toggle]');
    if (tbtn) { try { tbtn.focus({ preventScroll: true }); } catch (e) {} }
  }
  window.HubNav = { openCourse: openCourseFromNav };

  /* ═════════════ 딥링크 (#/view/<과정>/<강의번호>) ═════════════ */
  function applyHashOnLoad() {
    var m = String(location.hash || '').match(/^#\/view\/([A-Za-z0-9_-]+)\/(\d+)$/);
    if (!m) return;
    var f = findLec(m[1], Number(m[2]));
    if (!f) return;
    state.cat = 'all'; state.expanded[m[1]] = true;
    render();
    openViewer(m[1], Number(m[2]), { noHash: true });
  }

  /* ═════════════ 시작 ═════════════ */
  loadLS();
  renderKPI();
  render();
  renderRecent();
  if (location.hash) applyHashOnLoad();
  window.addEventListener('hashchange', function () {
    if (elViewer.hidden && /^#\/view\//.test(location.hash)) applyHashOnLoad();
  });
  document.documentElement.setAttribute('data-hub-ready', '1');
})();
