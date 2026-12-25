/* ==========================================================================
   Prayer-time engine — computed on the device, no network.
   Standard solar-position method (as used by PrayTimes / Aladhan):
   Julian day -> sun declination + equation of time -> hour angles.
   All results are real instants (JS Date, UTC), formatted later per timezone.
   ========================================================================== */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;

  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function arcsin(x) { return Math.asin(x) / DEG; }
  function arccos(x) { return Math.acos(x) / DEG; }
  function arctan2(y, x) { return Math.atan2(y, x) / DEG; }
  function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  /* Sun declination (deg) and equation of time (hours) for a Julian day. */
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15);
    var eqt = q / 15 - RA;                       /* equation of time, hours */
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    var decl = arcsin(sin(e) * sin(L));          /* declination, degrees */
    return { decl: decl, eqt: eqt };
  }

  /* Julian date of a Gregorian calendar date at 00:00 UTC. */
  function julianDate(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  /* Time (in hours, local mean solar time) when the sun reaches altitude h.
     Returns NaN when the sun never reaches it (high latitudes). */
  function sunAngleTime(jd, lat, h) {
    var sp = sunPosition(jd);
    var num = -sin(h) - sin(sp.decl) * sin(lat);
    var den = cos(sp.decl) * cos(lat);
    var r = num / den;
    if (r > 1 || r < -1) return NaN;
    return arccos(r) / 15;   /* magnitude, hours */
  }

  /* Asr: shadow length factor (1 = Shafi'i, 2 = Hanafi). */
  function asrTime(jd, lat, factor) {
    var sp = sunPosition(jd);
    var angle = -arctan2(1, factor + tan(Math.abs(lat - sp.decl)));
    var num = -sin(angle) - sin(sp.decl) * sin(lat);
    var den = cos(sp.decl) * cos(lat);
    var r = num / den;
    if (r > 1 || r < -1) return NaN;
    return arccos(r) / 15;
  }

  /* Default method parameters (angles in degrees; ishaInterval in minutes). */
  var METHODS = {
    egypt:      { name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
    mwl:        { name: 'رابطة العالم الإسلامي',          fajr: 18,   isha: 17 },
    ummalqura:  { name: 'أم القرى (مكة المكرمة)',          fajr: 18.5, ishaInterval: 90 },
    karachi:    { name: 'جامعة العلوم الإسلامية بكراتشي',   fajr: 18,   isha: 18 },
    isna:       { name: 'الجمعية الإسلامية لأمريكا الشمالية', fajr: 15,   isha: 15 },
    kuwait:     { name: 'الكويت',                           fajr: 18,   isha: 17.5 },
    qatar:      { name: 'قطر',                              fajr: 18,   ishaInterval: 90 },
    singapore:  { name: 'سنغافورة',                         fajr: 20,   isha: 18 },
  };

  /* Sunrise/sunset altitude: 0.833° below the horizon (refraction + solar disc),
     plus a small elevation correction is intentionally omitted. */
  var SUNRISE_ANGLE = 0.833;

  /**
   * @param {Date}   date      any instant during the wanted local day
   * @param {number} lat       latitude, degrees north
   * @param {number} lng       longitude, degrees east
   * @param {number} utcOffset hours east of UTC that the local day is expressed in
   * @param {object} opts      { method: 'egypt', asr: 'shafi'|'hanafi' }
   * @returns {{fajr:Date,sunrise:Date,dhuhr:Date,asr:Date,maghrib:Date,isha:Date}}
   */
  function computeTimes(date, lat, lng, utcOffset, opts) {
    opts = opts || {};
    var m = METHODS[opts.method] || METHODS.egypt;
    var asrFactor = opts.asr === 'hanafi' ? 2 : 1;

    /* Day number and Julian day for local noon-ish; use the local calendar date. */
    var shifted = new Date(date.getTime() + utcOffset * 3600000);
    var jdBase = julianDate(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate()) - lng / (15 * 24);

    /* The sun's declination changes ~0.4°/day; sample at local noon for stability. */
    var jd = jdBase + 0.5 - utcOffset / 24;
    var sp = sunPosition(jd);

    var dhuhr = 12 + utcOffset - lng / 15 - sp.eqt;
    var tRise = sunAngleTime(jd, lat, SUNRISE_ANGLE);
    var tSet  = sunAngleTime(jd, lat, SUNRISE_ANGLE);
    var tFajr = sunAngleTime(jd, lat, m.fajr);
    var tAsr  = asrTime(jd, lat, asrFactor);
    var tIsha = m.isha != null ? sunAngleTime(jd, lat, m.isha) : NaN;

    /* daylight = 2 * tRise (hours); night is the rest of the 24h day */
    var nightHours = 24 - 2 * tRise;
    var estimated = false;
    var fajr, isha;
    /* High-latitude fallback: split the night by the angle's share of 60 degrees
       (the "angle-based" night portion rule), used when the sun never reaches the
       required depth below the horizon. */
    if (!isNaN(tFajr)) { fajr = dhuhr - tFajr; }
    else { fajr = dhuhr - tRise - nightHours * (m.fajr / 60); estimated = true; }
    if (m.ishaInterval) { isha = dhuhr + tSet + m.ishaInterval / 60; }
    else if (!isNaN(tIsha)) { isha = dhuhr + tIsha; }
    else { isha = dhuhr + tSet + nightHours * (m.isha / 60); estimated = true; }

    var toDate = function (hoursLocal) {
      /* hoursLocal is hours after local midnight of the local calendar date */
      var midnightUtc = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) - utcOffset * 3600000;
      return new Date(midnightUtc + hoursLocal * 3600000);
    };

    return {
      fajr: toDate(fajr),
      sunrise: toDate(dhuhr - tRise),
      dhuhr: toDate(dhuhr),
      asr: toDate(dhuhr + tAsr),
      maghrib: toDate(dhuhr + tSet),
      isha: toDate(isha),
      estimated: estimated
    };
  }

  var api = { computeTimes: computeTimes, METHODS: METHODS, sunPosition: sunPosition };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Prayer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
