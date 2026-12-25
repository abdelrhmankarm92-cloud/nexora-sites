/* NEXORA كلمة — app.js
   واجهة اللعبة: اللوحة، الكيبورد، الستريك، المشاركة، التثبيت، والشغل أوفلاين.
   كل الحساب بيحصل على الجهاز: مفيش سيرفر، مفيش حساب، مفيش تتبع. */
(function () {
  'use strict';

  var C = window.NEXORA_CORE;
  var SHARE_URL = (location.protocol === 'http:' || location.protocol === 'https:') ? location.origin + '/' : '';
  var STATE_KEY = 'nexora.kalima.state.v1';
  var STATS_KEY = 'nexora.kalima.stats.v1';
  var SEEN_KEY = 'nexora.kalima.seen.v1';

  var boardEl = document.getElementById('board');
  var kbEl = document.getElementById('kb');
  var msgEl = document.getElementById('msg');
  var dateEl = document.getElementById('dateLabel');
  var streakEl = document.getElementById('streakNum');
  var helpBtn = document.getElementById('helpBtn');
  var modalEl = document.getElementById('modal');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');
  var panelEl = document.getElementById('panel');
  var bannerEl = document.getElementById('installBanner');
  var bannerText = document.getElementById('bannerText');
  var bannerBtn = document.getElementById('bannerBtn');
  var bannerNo = document.getElementById('bannerNo');
  var netEl = document.getElementById('netBadge');

  var answer = '';
  var state = null;   // { dateKey, rows:[[letters]], scores:[[status]], done, won }
  var current = [];   // الحروف المكتوبة دلوقتي (بشكلها اللي المستخدم كتبه)
  var deferredPrompt = null;
  var msgTimer = null;

  /* ---------- تخزين آمن ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* التخزين مقفول: اللعبة بتكمل في الذاكرة */ }
  }

  var stats = read(STATS_KEY, { streak: 0, max: 0, played: 0, wins: 0, lastDate: null });

  /* ---------- بناء اللوحة والكيبورد ---------- */
  var ROWS = [
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
    ['أ', 'إ', 'آ', 'ئ', 'ء', 'ؤ', 'ر', 'ى', 'ة', 'و', 'ز', 'ظ'],
    ['ENTER', 'BACK']
  ];

  function buildBoard() {
    boardEl.innerHTML = '';
    for (var r = 0; r < C.MAX_ROWS; r++) {
      var row = document.createElement('div');
      row.className = 'row';
      for (var c = 0; c < C.WORD_LEN; c++) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.r = r;
        cell.dataset.c = c;
        row.appendChild(cell);
      }
      boardEl.appendChild(row);
    }
  }

  function buildKeyboard() {
    kbEl.innerHTML = '';
    ROWS.forEach(function (keys, i) {
      var row = document.createElement('div');
      row.className = 'krow' + (i === 3 ? ' krow-action' : '');
      keys.forEach(function (k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'key' + (k === 'ENTER' ? ' key-enter' : '') + (k === 'BACK' ? ' key-back' : '');
        if (k === 'ENTER') { b.textContent = 'تحقّق'; b.setAttribute('aria-label', 'تحقّق من الكلمة'); }
        else if (k === 'BACK') { b.innerHTML = '&#9003;'; b.setAttribute('aria-label', 'امسح حرف'); }
        else { b.textContent = k; b.setAttribute('data-k', k); }
        b.addEventListener('click', function () { onKey(k); });
        row.appendChild(b);
      });
      kbEl.appendChild(row);
    });
  }

  /* ---------- الرسم ---------- */
  function cellAt(r, c) {
    return boardEl.children[r] && boardEl.children[r].children[c];
  }

  function paintCurrentRow() {
    var r = state.rows.length;
    for (var c = 0; c < C.WORD_LEN; c++) {
      var cell = cellAt(r, c);
      if (!cell) { continue; }
      var ch = current[c] || '';
      cell.textContent = ch;
      cell.className = 'cell' + (ch ? ' filled' : '');
      cell.removeAttribute('data-state');
    }
  }

  function paintRow(r) {
    var letters = state.rows[r];
    var scores = state.scores[r];
    for (var c = 0; c < C.WORD_LEN; c++) {
      var cell = cellAt(r, c);
      if (!cell) { continue; }
      cell.textContent = letters[c] || '';
      cell.className = 'cell filled ' + scores[c];
      cell.dataset.state = scores[c];
      cell.style.animationDelay = (c * 90) + 'ms';
    }
  }

  function paintKeyboard() {
    var rank = { absent: 1, present: 2, correct: 3 };
    var best = {};
    state.rows.forEach(function (row, r) {
      row.forEach(function (ch, i) {
        var key = C.normaliseWord(ch);
        var st = state.scores[r][i];
        if (!best[key] || rank[st] > rank[best[key]]) { best[key] = st; }
      });
    });
    var keys = kbEl.querySelectorAll('.key[data-k]');
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i].getAttribute('data-k');
      var st = best[C.normaliseWord(k)];
      keys[i].className = 'key' + (st ? ' ' + st : '');
    }
  }

  function paintStreak() {
    streakEl.textContent = stats.streak || 0;
  }

  function render() {
    paintStreak();
    dateEl.textContent = C.dateLabel(state.dateKey);
    for (var r = 0; r < state.rows.length; r++) { paintRow(r); }
    paintCurrentRow();
    paintKeyboard();
  }

  /* ---------- رسائل ---------- */
  function say(text, kind) {
    msgEl.textContent = text;
    msgEl.className = 'msg show' + (kind ? ' ' + kind : '');
    if (msgTimer) { clearTimeout(msgTimer); }
    msgTimer = setTimeout(function () { msgEl.className = 'msg'; }, 1900);
  }

  function shake() {
    var r = boardEl.children[state.rows.length];
    if (!r) { return; }
    r.classList.remove('shake');
    void r.offsetWidth;
    r.classList.add('shake');
  }

  /* ---------- اللعب ---------- */
  function onKey(k) {
    if (state.done) { return; }
    if (k === 'ENTER') { submit(); return; }
    if (k === 'BACK') { removeLetter(); return; }
    addLetter(k);
  }

  function addLetter(ch) {
    if (current.length >= C.WORD_LEN) { return; }
    current.push(ch);
    paintCurrentRow();
  }

  function removeLetter() {
    if (!current.length) { return; }
    current.pop();
    paintCurrentRow();
  }

  function submit() {
    if (current.length < C.WORD_LEN) { shake(); say('الكلمة ناقصة حرف'); return; }
    var guess = current.join('');
    var scores = C.scoreGuess(guess, answer);
    state.rows.push(current.slice());
    state.scores.push(scores);
    current = [];
    save();
    var r = state.rows.length - 1;
    paintRow(r);
    paintKeyboard();
    paintCurrentRow();
    var won = scores.every(function (s) { return s === 'correct'; });
    if (won) { finish(true); return; }
    if (state.rows.length >= C.MAX_ROWS) { finish(false); return; }
    var greens = scores.filter(function (s) { return s === 'correct'; }).length;
    if (greens === C.WORD_LEN - 1) { say('قربت جدًا'); }
  }

  function finish(won) {
    if (msgTimer) { clearTimeout(msgTimer); }
    msgEl.className = 'msg';
    msgEl.textContent = '';
    state.done = true;
    state.won = won;
    save();
    recordResult(won);
    showPanel();
  }

  function recordResult(won) {
    var diff = null;
    if (stats.lastDate) {
      diff = C.dayNumberFromKey(state.dateKey) - C.dayNumberFromKey(stats.lastDate);
    }
    if (won) {
      stats.wins = (stats.wins || 0) + 1;
      if (diff === 1) { stats.streak = (stats.streak || 0) + 1; } else { stats.streak = 1; }
      stats.max = Math.max(stats.max || 0, stats.streak);
    } else {
      stats.streak = 0;
    }
    stats.played = (stats.played || 0) + 1;
    stats.lastDate = state.dateKey;
    write(STATS_KEY, stats);
    paintStreak();
  }

  /* ---------- لوحة النتيجة ---------- */
  function showPanel() {
    var wins = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
    var html = '';
    if (state.won) {
      html += '<svg class="panel-ico" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#1D9A5B"/><path d="M14 25l7 7 13-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      html += '<h2>برافو!</h2>';
      html += '<p class="panel-sub">خمّنتها في ' + state.rows.length + ' من ' + C.MAX_ROWS + '</p>';
    } else {
      html += '<svg class="panel-ico" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#6C6C77"/><path d="M17 17l14 14M31 17L17 31" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
      html += '<h2>خلاص لليوم</h2>';
      html += '<p class="panel-sub">الكلمة كانت</p>';
      html += '<div class="answer">' + answer + '</div>';
    }
    html += '<button type="button" class="btn primary" id="shareBtn">شير النتيجة</button>';
    html += '<div class="stats">' +
      '<div><b>' + (stats.streak || 0) + '</b><span>ستريك</span></div>' +
      '<div><b>' + (stats.max || 0) + '</b><span>أعلى ستريك</span></div>' +
      '<div><b>' + (stats.played || 0) + '</b><span>لعبت</span></div>' +
      '<div><b>' + wins + '%</b><span>كسبت</span></div>' +
      '</div>';
    html += '<p class="next">كلمة جديدة بعد <b id="countdown">--:--:--</b></p>';
    panelEl.innerHTML = html;
    panelEl.hidden = false;
    kbEl.hidden = true;
    document.body.classList.add('game-done');
    document.getElementById('shareBtn').addEventListener('click', share);
    startCountdown();
    maybeShowInstall();
    if (panelEl.scrollIntoView) {
      setTimeout(function () { panelEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 220);
    }
  }

  function share() {
    var text = C.shareText({ dateKey: state.dateKey, rows: state.scores, won: state.won, url: SHARE_URL });
    if (navigator.share) {
      navigator.share({ text: text }).catch(function () { copy(text); });
    } else {
      copy(text);
    }
  }

  function copy(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      say('اتنسخت — ابعتها لأصحابك', 'ok');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { say('اتنسخت — ابعتها لأصحابك', 'ok'); }, fallback);
    } else { fallback(); }
  }

  /* ---------- العدّاد لكلمة بكرة ---------- */
  var countdownTimer = null;
  function cairoOffsetMs(now) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).formatToParts(now);
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var asUtc = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
      return asUtc - Math.floor(now.getTime() / 1000) * 1000;
    } catch (e) { return -now.getTimezoneOffset() * 60000; }
  }

  function msToNextWord() {
    var now = new Date();
    var key = C.cairoDateKey(now);
    var p = key.split('-');
    var midnight = Date.UTC(+p[0], +p[1] - 1, +p[2]) + 86400000 - cairoOffsetMs(now);
    var left = midnight - now.getTime();
    return left > 0 ? left : 0;
  }

  function startCountdown() {
    if (countdownTimer) { clearInterval(countdownTimer); }
    function tick() {
      var el = document.getElementById('countdown');
      if (!el) { clearInterval(countdownTimer); countdownTimer = null; return; }
      var left = Math.floor(msToNextWord() / 1000);
      var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
      el.textContent = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  /* ---------- يوم جديد ---------- */
  function freshState(key) {
    return { dateKey: key, rows: [], scores: [], done: false, won: false };
  }

  function loadDay() {
    var key = C.cairoDateKey(new Date());
    var saved = read(STATE_KEY, null);
    if (saved && saved.dateKey === key && saved.rows) {
      state = saved;
    } else {
      state = freshState(key);
    }
    answer = C.wordForDateKey(key);
    current = [];
    panelEl.hidden = true;
    panelEl.innerHTML = '';
    kbEl.hidden = false;
    document.body.classList.remove('game-done');
    render();
    if (state.done) { showPanel(); }
  }

  function save() { write(STATE_KEY, state); }

  function checkNewDay() {
    var key = C.cairoDateKey(new Date());
    if (key !== state.dateKey) { loadDay(); }
  }

  /* ---------- شرح اللعب ---------- */
  function howToPlay() {
    modalBody.innerHTML =
      '<h2>إزاي تلعب؟</h2>' +
      '<p>خمّن <b>كلمة من 5 حروف</b> في <b>6 محاولات</b>. كلمة واحدة كل يوم، ونفس الكلمة لكل الناس.</p>' +
      '<p>بعد كل محاولة اللون بيقولك إيه:</p>' +
      '<div class="legend">' +
      '<div><span class="mini correct">م</span><p>الحرف في مكانه الصح</p></div>' +
      '<div><span class="mini present">د</span><p>الحرف في الكلمة بس في مكان تاني</p></div>' +
      '<div><span class="mini absent">ص</span><p>الحرف مش في الكلمة خالص</p></div>' +
      '</div>' +
      '<p class="note">اكتب براحتك: أ و إ و آ بتتحسب ا، و ة بتتحسب ه، و ى بتتحسب ي. يعني الإجابة الصح مش هتترفض بسبب رسم الحرف.</p>' +
      '<p class="note">اللعبة بتشتغل من غير نت بعد أول فتح، وفيه سطر تثبيت صغير تحت اللوحة يخليك تحطها على شاشتك.</p>' +
      '<button type="button" class="btn primary" id="modalPlay">يلا نلعب</button>';
    modalEl.hidden = false;
    var play = document.getElementById('modalPlay');
    if (play) { play.addEventListener('click', closeModal); }
  }

  function closeModal() {
    modalEl.hidden = true;
    write(SEEN_KEY, true);
  }

  /* ---------- التثبيت والأوفلاين ---------- */
  var isStandalone = false;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  function showBanner(text, withButton) {
    bannerText.textContent = text;
    bannerBtn.hidden = !withButton;
    bannerEl.hidden = false;
  }

  function hideBanner() { bannerEl.hidden = true; }

  // سطر التثبيت بيظهر بعد أول جولة بتخلص، مش أول ما الصفحة تفتح
  function maybeShowInstall() {
    if (isStandalone) { return; }
    if (!stats.played) { return; }
    if (deferredPrompt) { showBanner('عايز تلعب من غير نت؟ ثبّتها على شاشتك', true); return; }
    if (isIOS) { showBanner('على الآيفون: زرار المشاركة ← إضافة إلى الشاشة الرئيسية', false); }
  }

  function setupInstall() {
    isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) { return; }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      maybeShowInstall();
    });
    bannerBtn.addEventListener('click', function () {
      if (!deferredPrompt) { hideBanner(); return; }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; hideBanner(); });
    });
    bannerNo.addEventListener('click', hideBanner);
    window.addEventListener('appinstalled', function () { isStandalone = true; hideBanner(); });
  }

  function setupNetwork() {
    function update() {
      netEl.hidden = navigator.onLine;
    }
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) { return; }
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  /* ---------- الإدخال ---------- */
  document.addEventListener('keydown', function (e) {
    if (!modalEl.hidden) {
      if (e.key === 'Escape') { closeModal(); }
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); onKey('ENTER'); return; }
    if (e.key === 'Backspace') { e.preventDefault(); onKey('BACK'); return; }
    if (e.key && e.key.length === 1 && C.isArabicLetter(e.key)) { addLetter(e.key); }
  });

  helpBtn.addEventListener('click', howToPlay);
  modalClose.addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) { closeModal(); } });

  /* ---------- تشغيل ---------- */
  buildBoard();
  buildKeyboard();
  loadDay();
  setupInstall();
  setupNetwork();
  if (stats.played) { maybeShowInstall(); }
  registerSW();
  setInterval(checkNewDay, 30000);
  if (!read(SEEN_KEY, false)) { howToPlay(); }
})();
