/* ==========================================================================
   مواقيت — منطق التطبيق
   كل شيء يعمل على الجهاز: المواقيت تُحسب حسابيًا، ولا يُرسَل أي بيانات.
   ========================================================================== */
(function () {
  'use strict';

  var KEY_SETTINGS = 'mawaqit.settings.v1';
  var KEY_TASBIH = 'mawaqit.tasbih.v1';
  var KEY_ADHKAR = 'mawaqit.adhkar.v1';
  var VERSION = '1.0.0';

  var CITIES = [
    { id: 'alex', name: 'الإسكندرية', lat: 31.2001, lng: 29.9187, tz: 'Africa/Cairo' },
    { id: 'kafr', name: 'كفر الدوار', lat: 31.1316, lng: 30.1300, tz: 'Africa/Cairo' },
    { id: 'damanhour', name: 'دمنهور', lat: 31.0341, lng: 30.4682, tz: 'Africa/Cairo' },
    { id: 'tanta', name: 'طنطا', lat: 30.7865, lng: 31.0004, tz: 'Africa/Cairo' },
    { id: 'mansoura', name: 'المنصورة', lat: 31.0409, lng: 31.3785, tz: 'Africa/Cairo' },
    { id: 'cairo', name: 'القاهرة', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' },
    { id: 'giza', name: 'الجيزة', lat: 30.0131, lng: 31.2089, tz: 'Africa/Cairo' },
    { id: 'portsaid', name: 'بورسعيد', lat: 31.2653, lng: 32.3019, tz: 'Africa/Cairo' },
    { id: 'ismailia', name: 'الإسماعيلية', lat: 30.5965, lng: 32.2715, tz: 'Africa/Cairo' },
    { id: 'suez', name: 'السويس', lat: 29.9668, lng: 32.5498, tz: 'Africa/Cairo' },
    { id: 'assiut', name: 'أسيوط', lat: 27.1809, lng: 31.1837, tz: 'Africa/Cairo' },
    { id: 'luxor', name: 'الأقصر', lat: 25.6872, lng: 32.6396, tz: 'Africa/Cairo' },
    { id: 'aswan', name: 'أسوان', lat: 24.0889, lng: 32.8998, tz: 'Africa/Cairo' },
    { id: 'sharm', name: 'شرم الشيخ', lat: 27.9158, lng: 34.3300, tz: 'Africa/Cairo' },
    { id: 'hurghada', name: 'الغردقة', lat: 27.2579, lng: 33.8116, tz: 'Africa/Cairo' },
    { id: 'matrouh', name: 'مرسى مطروح', lat: 31.3543, lng: 27.2373, tz: 'Africa/Cairo' },
    { id: 'makkah', name: 'مكة المكرمة', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' },
    { id: 'madinah', name: 'المدينة المنورة', lat: 24.4686, lng: 39.6142, tz: 'Asia/Riyadh' },
    { id: 'riyadh', name: 'الرياض', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh' },
    { id: 'jeddah', name: 'جدة', lat: 21.4858, lng: 39.1925, tz: 'Asia/Riyadh' },
    { id: 'doha', name: 'الدوحة', lat: 25.2854, lng: 51.5310, tz: 'Asia/Qatar' },
    { id: 'dubai', name: 'دبي', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai' },
    { id: 'abudhabi', name: 'أبوظبي', lat: 24.4539, lng: 54.3773, tz: 'Asia/Dubai' },
    { id: 'kuwait', name: 'الكويت', lat: 29.3759, lng: 47.9774, tz: 'Asia/Kuwait' },
    { id: 'manama', name: 'المنامة', lat: 26.2285, lng: 50.5860, tz: 'Asia/Bahrain' },
    { id: 'muscat', name: 'مسقط', lat: 23.5880, lng: 58.3829, tz: 'Asia/Muscat' },
    { id: 'amman', name: 'عمّان', lat: 31.9454, lng: 35.9284, tz: 'Asia/Amman' },
    { id: 'beirut', name: 'بيروت', lat: 33.8938, lng: 35.5018, tz: 'Asia/Beirut' },
    { id: 'damascus', name: 'دمشق', lat: 33.5138, lng: 36.2765, tz: 'Asia/Damascus' },
    { id: 'baghdad', name: 'بغداد', lat: 33.3152, lng: 44.3661, tz: 'Asia/Baghdad' },
    { id: 'khartoum', name: 'الخرطوم', lat: 15.5007, lng: 32.5599, tz: 'Africa/Khartoum' },
    { id: 'tripoli', name: 'طرابلس', lat: 32.8872, lng: 13.1913, tz: 'Africa/Tripoli' },
    { id: 'tunis', name: 'تونس', lat: 36.8065, lng: 10.1815, tz: 'Africa/Tunis' },
    { id: 'algiers', name: 'الجزائر', lat: 36.7538, lng: 3.0588, tz: 'Africa/Algiers' },
    { id: 'rabat', name: 'الرباط', lat: 34.0209, lng: -6.8416, tz: 'Africa/Casablanca' },
    { id: 'istanbul', name: 'إسطنبول', lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul' },
    { id: 'london', name: 'لندن', lat: 51.5072, lng: -0.1276, tz: 'Europe/London' },
    { id: 'paris', name: 'باريس', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
    { id: 'berlin', name: 'برلين', lat: 52.5200, lng: 13.4050, tz: 'Europe/Berlin' },
    { id: 'newyork', name: 'نيويورك', lat: 40.7128, lng: -74.0060, tz: 'America/New_York' },
    { id: 'toronto', name: 'تورونتو', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' }
  ];

  var PRAYERS = [
    { key: 'fajr', name: 'الفجر', icon: 'i-moon' },
    { key: 'sunrise', name: 'الشروق', icon: 'i-sunrise' },
    { key: 'dhuhr', name: 'الظهر', icon: 'i-sun' },
    { key: 'asr', name: 'العصر', icon: 'i-sun' },
    { key: 'maghrib', name: 'المغرب', icon: 'i-sunset' },
    { key: 'isha', name: 'العشاء', icon: 'i-moon' }
  ];

  var TASBIH_PRESETS = [
    { name: 'سُبْحَانَ اللَّهِ', target: 33 },
    { name: 'الْحَمْدُ لِلَّهِ', target: 33 },
    { name: 'اللَّهُ أَكْبَرُ', target: 34 },
    { name: 'لاَ إِلَهَ إِلاَّ اللَّهُ', target: 100 },
    { name: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
    { name: 'لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ', target: 100 }
  ];

  var DEFAULT_SETTINGS = {
    lat: 31.2001, lng: 29.9187,
    label: 'الإسكندرية', cityId: 'alex', tz: 'Africa/Cairo',
    method: 'egypt', asr: 'shafi', clock: '12', hijriAdjust: 0,
    source: 'city', askedLocation: false
  };

  /* ---------------- helpers ---------------- */

  function $(id) { return document.getElementById(id); }
  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function tzOffsetHours(tz, date) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, timeZoneName: 'longOffset'
      }).formatToParts(date);
      var name = parts.filter(function (p) { return p.type === 'timeZoneName'; })[0].value;
      var m = name.match(/GMT([+-])(\d{2}):?(\d{2})?/);
      if (!m) return 0;
      var sign = m[1] === '-' ? -1 : 1;
      return sign * (Number(m[2]) + Number(m[3] || 0) / 60);
    } catch (e) { return -date.getTimezoneOffset() / 60; }
  }

  function clockParts(date) {
    /* rounded to the nearest minute, in the chosen city's timezone */
    var d = new Date(date.getTime() + 30000);
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: settings.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(d);
    var h = 0, mi = 0;
    parts.forEach(function (p) {
      if (p.type === 'hour') h = Number(p.value);
      if (p.type === 'minute') mi = Number(p.value);
    });
    return { h: h % 24, m: mi };
  }

  function fmtTime(date) {
    var p = clockParts(date);
    if (settings.clock === '24') return pad(p.h) + ':' + pad(p.m);
    var suffix = p.h < 12 ? 'ص' : 'م';
    var h12 = p.h % 12; if (h12 === 0) h12 = 12;
    return pad(h12) + ':' + pad(p.m) + ' ' + suffix;
  }

  function dayKey(date) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: settings.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
    } catch (e) { return date.toISOString().slice(0, 10); }
  }

  /* ---------------- settings ---------------- */

  var settings = Object.assign({}, DEFAULT_SETTINGS, read(KEY_SETTINGS, {}));

  function saveSettings() { write(KEY_SETTINGS, settings); }

  /* ---------------- prayer times ---------------- */

  var cache = {};

  function timesFor(date) {
    var key = dayKey(date) + '|' + settings.lat.toFixed(4) + ',' + settings.lng.toFixed(4) + '|' + settings.method + '|' + settings.asr;
    if (cache[key]) return cache[key];
    var off = tzOffsetHours(settings.tz, date);
    var t = Prayer.computeTimes(date, settings.lat, settings.lng, off, { method: settings.method, asr: settings.asr });
    cache[key] = t;
    return t;
  }

  function nextPrayer(now) {
    var today = timesFor(now);
    for (var i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i];
      if (p.key === 'sunrise') continue;
      if (today[p.key].getTime() > now.getTime()) return { key: p.key, at: today[p.key], today: today };
    }
    var tomorrow = timesFor(new Date(now.getTime() + 86400000));
    return { key: 'fajr', at: tomorrow.fajr, today: today, tomorrow: tomorrow };
  }

  function previousPrayer(now, today) {
    var prev = null;
    for (var i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i];
      if (p.key === 'sunrise') continue;
      if (today[p.key].getTime() <= now.getTime()) prev = { key: p.key, at: today[p.key] };
    }
    if (!prev) {
      var yesterday = timesFor(new Date(now.getTime() - 86400000));
      prev = { key: 'isha', at: yesterday.isha };
    }
    return prev;
  }

  function renderHome() {
    var now = new Date();
    var np = nextPrayer(now);
    var today = np.today;
    var info = PRAYERS.filter(function (p) { return p.key === np.key; })[0];

    $('nextName').textContent = info.name;
    var parts = fmtTime(np.at).split(' ');
    $('nextTime').textContent = parts[0];
    $('nextAmPm').textContent = settings.clock === '24' ? '' : (parts[1] || '');

    /* countdown */
    var diff = Math.max(0, np.at.getTime() - now.getTime());
    var h = Math.floor(diff / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);
    $('countdown').textContent = pad(h) + ':' + pad(m) + ':' + pad(s);

    /* progress between prayers */
    var prev = previousPrayer(now, today);
    var span = np.at.getTime() - prev.at.getTime();
    var done = now.getTime() - prev.at.getTime();
    var pct = span > 0 ? Math.min(100, Math.max(0, (done / span) * 100)) : 0;
    $('progressFill').style.width = pct.toFixed(1) + '%';

    /* prayer list */
    var list = $('prayerList');
    list.innerHTML = '';
    PRAYERS.forEach(function (p) {
      var row = document.createElement('div');
      var passed = today[p.key].getTime() < now.getTime();
      row.className = 'prayer-row' + (p.key === np.key ? ' next' : '') + (passed ? ' passed' : '');
      row.innerHTML =
        '<div class="prayer-icon"><svg><use href="#' + p.icon + '"/></svg></div>' +
        '<div><div class="prayer-name">' + p.name + '</div>' +
        (p.key === 'sunrise' ? '<div class="prayer-note">ينتهي وقت الفجر</div>' : '') +
        '</div>' +
        '<div class="prayer-time num">' + fmtTime(today[p.key]) + '</div>';
      list.appendChild(row);
    });

    /* place + hijri */
    $('placeLabel').textContent = settings.label;
    renderHijri(now);

    var method = Prayer.METHODS[settings.method] || Prayer.METHODS.egypt;
    var noteBits = [method.name, settings.asr === 'hanafi' ? 'العصر: الحنفي' : 'العصر: الجمهور'];
    if (today.estimated) noteBits.push('أوقات الفجر والعشاء مقدّرة (خطوط عرض عالية)');
    $('calcNote').textContent = 'الحساب: ' + noteBits.join(' · ') + ' · كل الأوقات بتوقيت ' + settings.tz.replace('_', ' ') + '.';

    $('sideQibla').textContent = qiblaBearing(settings.lat, settings.lng).toFixed(0) + '°';
    $('sideTasbih').textContent = tasbih.count;
    $('sideTasbihName').textContent = tasbih.name;
    var sec = currentSection();
    var doneCount = adhkarDone(sec);
    $('sideAdhkar').textContent = ADHKAR[sec].title;
    $('sideAdhkarProgress').textContent = doneCount.done + ' من ' + doneCount.total + ' مكتمل';
  }

  function renderHijri(now) {
    var adjusted = new Date(now.getTime() + settings.hijriAdjust * 86400000);
    var hijri = '—', greg = '—';
    try {
      hijri = new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-latn', {
        timeZone: settings.tz, day: 'numeric', month: 'long', year: 'numeric'
      }).format(adjusted).replace(/\s*هـ$/, '') + ' هـ';
    } catch (e) {}
    try {
      greg = new Intl.DateTimeFormat('ar-u-nu-latn', {
        timeZone: settings.tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      }).format(now);
    } catch (e) {}
    $('hijriDate').textContent = hijri;
    $('gregDate').textContent = greg;
  }

  /* ---------------- qibla ---------------- */

  function qiblaBearing(lat, lng) {
    var kLat = 21.4225 * Math.PI / 180;
    var p1 = lat * Math.PI / 180;
    var dl = (39.8262 - lng) * Math.PI / 180;
    var y = Math.sin(dl);
    var x = Math.cos(p1) * Math.tan(kLat) - Math.sin(p1) * Math.cos(dl);
    var b = Math.atan2(y, x) * 180 / Math.PI;
    return (b + 360) % 360;
  }

  var heading = null;
  var compassOn = false;
  var orientationHandler = null;

  function buildTicks() {
    var dial = $('dial');
    if (dial.querySelector('.tick-wrap')) return;
    for (var i = 0; i < 60; i++) {
      var wrap = document.createElement('div');
      wrap.className = 'tick-wrap';
      wrap.style.transform = 'rotate(' + (i * 6) + 'deg)';
      var tick = document.createElement('i');
      tick.className = 'tick' + (i % 5 === 0 ? ' major' : '');
      wrap.appendChild(tick);
      dial.appendChild(wrap);
    }
  }

  function renderQibla() {
    buildTicks();
    var bearing = qiblaBearing(settings.lat, settings.lng);
    $('qiblaDeg').textContent = bearing.toFixed(0);
    $('needle').style.transform = 'rotate(' + bearing + 'deg)';
    $('dial').style.transform = 'rotate(' + (heading === null ? 0 : -heading) + 'deg)';
  }

  function setCompassStatus(text, warn) {
    var el = $('compassStatus');
    el.textContent = text;
    el.className = 'status-pill' + (warn ? ' warn' : '');
  }

  function handleOrientation(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      h = e.webkitCompassHeading;            /* iOS: already degrees from north */
    } else if (e.alpha !== null && e.alpha !== undefined) {
      h = 360 - e.alpha;                     /* absolute alpha */
    }
    if (h === null || isNaN(h)) return;
    heading = h;
    $('dial').style.transform = 'rotate(' + (-h) + 'deg)';
    setCompassStatus('البوصلة تعمل — وجّه السهم البرتقالي', false);
    $('qiblaHint').textContent = 'لفّ الجهاز حتى يقف السهم البرتقالي على علامة الكعبة.';
  }

  function startCompass() {
    var DOE = window.DeviceOrientationEvent;
    if (!DOE) {
      setCompassStatus('جهازك لا يدعم البوصلة', true);
      $('qiblaHint').textContent = 'وجّه أعلى الشاشة ناحية الشمال، والسهم يبيّن القبلة.';
      return;
    }
    var begin = function () {
      orientationHandler = handleOrientation;
      if ('ondeviceorientationabsolute' in window) {
        window.addEventListener('deviceorientationabsolute', orientationHandler, true);
      }
      window.addEventListener('deviceorientation', orientationHandler, true);
      compassOn = true;
      setCompassStatus('في انتظار حساس الجهاز…', false);
      setTimeout(function () {
        if (heading === null) {
          setCompassStatus('لم يصل اتجاه الجهاز — استخدم الدرجة الرقمية', true);
          $('qiblaHint').textContent = 'وجّه أعلى الشاشة ناحية الشمال، والسهم البرتقالي يبيّن اتجاه القبلة.';
        }
      }, 2500);
    };
    if (typeof DOE.requestPermission === 'function') {
      DOE.requestPermission().then(function (res) {
        if (res === 'granted') begin();
        else {
          setCompassStatus('لم يُسمح باستخدام البوصلة', true);
          $('qiblaHint').textContent = 'يمكنك الاعتماد على الدرجة: ' + qiblaBearing(settings.lat, settings.lng).toFixed(0) + '° من الشمال.';
        }
      }).catch(function () {
        setCompassStatus('تعذّر تشغيل البوصلة', true);
      });
    } else begin();
  }

  /* ---------------- adhkar ---------------- */

  var adhkarState = read(KEY_ADHKAR, { day: '', sections: {} });
  var activeSection = adhkarState.lastSection || 'morning';

  function currentSection() { return activeSection; }

  function ensureDay() {
    var today = dayKey(new Date());
    if (adhkarState.day !== today) {
      adhkarState = { day: today, sections: {}, lastSection: activeSection };
      write(KEY_ADHKAR, adhkarState);
    }
  }

  function sectionCounts(sec) {
    ensureDay();
    if (!adhkarState.sections[sec]) adhkarState.sections[sec] = {};
    return adhkarState.sections[sec];
  }

  function adhkarDone(sec) {
    var items = ADHKAR[sec].items;
    var counts = sectionCounts(sec);
    var done = 0;
    items.forEach(function (it, i) { if ((counts[i] || 0) >= it.repeat) done++; });
    return { done: done, total: items.length };
  }

  function renderAdhkar() {
    var sec = activeSection;
    var data = ADHKAR[sec];
    var counts = sectionCounts(sec);

    Array.prototype.forEach.call($('adhkarTabs').children, function (btn) {
      btn.setAttribute('aria-selected', btn.dataset.section === sec ? 'true' : 'false');
    });

    var d = adhkarDone(sec);
    $('adhkarIntro').innerHTML = data.when + ' — <span style="color:var(--ink-2)">' +
      d.done + ' من ' + d.total + '</span> مكتمل. ' +
      '<button class="link-btn" id="resetSection" style="margin-inline-start:6px">تصفير</button>';

    var list = $('adhkarList');
    list.innerHTML = '';
    data.items.forEach(function (item, i) {
      var count = counts[i] || 0;
      var card = document.createElement('article');
      card.className = 'dhikr' + (count >= item.repeat ? ' done' : '');
      card.dataset.index = i;
      card.innerHTML =
        '<p class="dhikr-text">' + item.text + '</p>' +
        '<div class="dhikr-foot">' +
        '<span class="dhikr-source">' + item.ref + (item.note ? ' · ' + item.note : '') + '</span>' +
        '<span class="dhikr-count num">' + count + ' / ' + item.repeat + '</span>' +
        '</div>';
      card.addEventListener('click', function () { bumpDhikr(sec, i); });
      list.appendChild(card);
    });

    var reset = $('resetSection');
    if (reset) reset.addEventListener('click', function (ev) {
      ev.stopPropagation();
      adhkarState.sections[sec] = {};
      write(KEY_ADHKAR, adhkarState);
      renderAdhkar();
    });

    var s = adhkarDone(sec);
    $('sideAdhkar').textContent = data.title;
    $('sideAdhkarProgress').textContent = s.done + ' من ' + s.total + ' مكتمل';
  }

  function bumpDhikr(sec, index) {
    var counts = sectionCounts(sec);
    var item = ADHKAR[sec].items[index];
    counts[index] = Math.min(item.repeat, (counts[index] || 0) + 1);
    write(KEY_ADHKAR, adhkarState);
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
    renderAdhkar();
  }

  /* ---------------- tasbih ---------------- */

  var tasbih = read(KEY_TASBIH, { name: TASBIH_PRESETS[0].name, target: 33, count: 0, rounds: 0, total: 0, day: '' });

  function ensureTasbihDay() {
    var today = dayKey(new Date());
    if (tasbih.day !== today) { tasbih.day = today; tasbih.total = 0; }
  }

  function renderTasbih() {
    ensureTasbihDay();
    $('tasbihName').textContent = tasbih.name;
    $('tasbihCount').textContent = tasbih.count;
    $('tasbihTarget').textContent = 'من ' + tasbih.target;
    $('tasbihRounds').textContent = tasbih.rounds;
    $('tasbihTotal').textContent = tasbih.total;
    $('sideTasbih').textContent = tasbih.count;
    $('sideTasbihName').textContent = tasbih.name;

    var chips = $('tasbihChips');
    chips.innerHTML = '';
    TASBIH_PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.className = 'chip';
      b.textContent = p.name;
      b.setAttribute('aria-pressed', p.name === tasbih.name ? 'true' : 'false');
      b.addEventListener('click', function () {
        tasbih.name = p.name; tasbih.target = p.target; tasbih.count = 0;
        write(KEY_TASBIH, tasbih);
        renderTasbih();
      });
      chips.appendChild(b);
    });
  }

  function tapTasbih() {
    ensureTasbihDay();
    tasbih.count += 1;
    tasbih.total += 1;
    if (tasbih.count >= tasbih.target) {
      tasbih.count = 0;
      tasbih.rounds += 1;
      if (navigator.vibrate) { try { navigator.vibrate([20, 40, 20]); } catch (e) {} }
    } else if (navigator.vibrate) {
      try { navigator.vibrate(10); } catch (e) {}
    }
    write(KEY_TASBIH, tasbih);
    renderTasbih();
  }

  /* ---------------- navigation & settings UI ---------------- */

  function showView(name) {
    ['home', 'qibla', 'adhkar', 'tasbih'].forEach(function (v) {
      $('view-' + v).classList.toggle('active', v === name);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.nav button'), function (b) {
      if (b.dataset.go === name) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    if (name === 'qibla') renderQibla();
    if (name === 'adhkar') renderAdhkar();
    if (name === 'tasbih') renderTasbih();
    if (name === 'home') renderHome();
    window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  }

  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function openSheet(open) {
    $('settingsSheet').classList.toggle('open', open);
    $('sheetBackdrop').classList.toggle('open', open);
  }

  function buildSettingsUI() {
    var city = $('citySelect');
    city.innerHTML = '';
    CITIES.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.id; o.textContent = c.name;
      city.appendChild(o);
    });
    city.value = settings.cityId && CITIES.some(function (c) { return c.id === settings.cityId; }) ? settings.cityId : 'alex';

    var method = $('methodSelect');
    method.innerHTML = '';
    Object.keys(Prayer.METHODS).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      var m = Prayer.METHODS[k];
      o.textContent = m.name + ' — ' + (m.ishaInterval ? 'العشاء بعد المغرب ' + m.ishaInterval + ' دقيقة' : 'الفجر ' + m.fajr + ' درجة / العشاء ' + m.isha + ' درجة');
      method.appendChild(o);
    });
    method.value = settings.method;

    Array.prototype.forEach.call($('asrSeg').children, function (b) {
      b.setAttribute('aria-pressed', b.dataset.asr === settings.asr ? 'true' : 'false');
    });
    Array.prototype.forEach.call($('clockSeg').children, function (b) {
      b.setAttribute('aria-pressed', b.dataset.clock === settings.clock ? 'true' : 'false');
    });
    $('hijriAdjust').value = String(settings.hijriAdjust);
    var latTxt = Math.abs(settings.lat).toFixed(4) + '° ' + (settings.lat >= 0 ? 'N' : 'S');
    var lngTxt = Math.abs(settings.lng).toFixed(4) + '° ' + (settings.lng >= 0 ? 'E' : 'W');
    $('coordsHint').innerHTML = settings.label + ' · <span dir="ltr" style="unicode-bidi:isolate">' + latTxt + ', ' + lngTxt + '</span> · ' + settings.tz;
    $('versionLine').textContent = 'الإصدار ' + VERSION + ' — يعمل بدون إنترنت بعد أول فتحة.';
  }

  function useCity(id) {
    var c = CITIES.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    settings.lat = c.lat; settings.lng = c.lng; settings.label = c.name;
    settings.cityId = c.id; settings.tz = c.tz; settings.source = 'city';
    saveSettings(); cache = {};
    buildSettingsUI(); renderHome(); renderQibla();
  }

  function useGeolocation() {
    if (!navigator.geolocation) { toast('الجهاز لا يدعم تحديد الموقع'); return; }
    $('locHint').textContent = 'جارٍ تحديد موقعك…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      settings.lat = Number(pos.coords.latitude.toFixed(4));
      settings.lng = Number(pos.coords.longitude.toFixed(4));
      settings.label = 'موقعك الحالي';
      settings.source = 'gps';
      settings.cityId = '';
      try { settings.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || settings.tz; } catch (e) {}
      saveSettings(); cache = {};
      buildSettingsUI(); renderHome(); renderQibla();
      $('locHint').textContent = 'تم تحديد موقعك وحُسبت المواقيت عليه.';
      toast('تم تحديد موقعك');
    }, function () {
      $('locHint').textContent = 'لم نتمكن من الوصول لموقعك. اختار مدينتك من القائمة فوق، والمواقيت هتتحسب عليها.';
      toast('استخدمنا المدينة المختارة');
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 });
  }

  /* ---------------- boot ---------------- */

  function bind() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) {
      b.addEventListener('click', function () { showView(b.dataset.go); });
    });
    Array.prototype.forEach.call($('adhkarTabs').children, function (b) {
      b.addEventListener('click', function () {
        activeSection = b.dataset.section;
        adhkarState.lastSection = activeSection;
        write(KEY_ADHKAR, adhkarState);
        renderAdhkar();
      });
    });

    $('openSettings').addEventListener('click', function () { buildSettingsUI(); openSheet(true); });
    $('sheetBackdrop').addEventListener('click', function () { openSheet(false); });
    $('changePlace').addEventListener('click', function () { buildSettingsUI(); openSheet(true); });
    $('citySelect').addEventListener('change', function (e) { useCity(e.target.value); });
    $('methodSelect').addEventListener('change', function (e) {
      settings.method = e.target.value; saveSettings(); cache = {}; renderHome();
    });
    Array.prototype.forEach.call($('asrSeg').children, function (b) {
      b.addEventListener('click', function () {
        settings.asr = b.dataset.asr; saveSettings(); cache = {};
        buildSettingsUI(); renderHome();
      });
    });
    Array.prototype.forEach.call($('clockSeg').children, function (b) {
      b.addEventListener('click', function () {
        settings.clock = b.dataset.clock; saveSettings();
        buildSettingsUI(); renderHome();
      });
    });
    $('hijriAdjust').addEventListener('change', function (e) {
      settings.hijriAdjust = Number(e.target.value); saveSettings(); renderHome();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') openSheet(false);
    });
    $('useLocation').addEventListener('click', useGeolocation);
    $('startCompass').addEventListener('click', startCompass);
    $('tasbihBtn').addEventListener('click', tapTasbih);
    $('tasbihReset').addEventListener('click', function () {
      tasbih.count = 0; tasbih.rounds = 0;
      write(KEY_TASBIH, tasbih); renderTasbih(); toast('تم تصفير العدّاد');
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) renderHome();
    });

    /* install prompt */
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      $('installField').hidden = false;
    });
    $('installBtn').addEventListener('click', function () {
      if (!deferred) { toast('التثبيت متاح من قائمة المتصفح: إضافة إلى الشاشة الرئيسية'); return; }
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; $('installField').hidden = true; });
    });
    if (window.matchMedia('(display-mode: standalone)').matches) $('installField').hidden = true;
  }

  function tick() {
    if ($('view-home').classList.contains('active')) renderHome();
  }

  function boot() {
    buildSettingsUI();
    renderHome();
    renderTasbih();
    renderQibla();
    renderAdhkar();
    bind();

    setInterval(tick, 1000);

    if (!settings.askedLocation && settings.source !== 'gps') {
      settings.askedLocation = true;
      saveSettings();
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (pos) {
          settings.lat = Number(pos.coords.latitude.toFixed(4));
          settings.lng = Number(pos.coords.longitude.toFixed(4));
          settings.label = 'موقعك الحالي';
          settings.source = 'gps'; settings.cityId = '';
          try { settings.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || settings.tz; } catch (e) {}
          saveSettings(); cache = {}; renderHome(); renderQibla();
        }, function () {
          toast('لم يُسمح بالموقع — المواقيت على ' + settings.label + '، وتقدر تغيّرها من الإعدادات');
        }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 });
      }
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').then(function (reg) {
          reg.addEventListener('updatefound', function () {
            var sw = reg.installing;
            if (!sw) return;
            sw.addEventListener('statechange', function () {
              if (sw.state === 'installed' && navigator.serviceWorker.controller) {
                toast('نسخة جديدة جاهزة — اقفل التطبيق وافتحه لتحديثها');
              }
            });
          });
        }).catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
