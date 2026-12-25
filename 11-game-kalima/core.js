/* NEXORA كلمة — core.js
   قايمة الكلمات + منطق اليوم + تقييم الحروف. كل الدوال هنا نقية (pure) ومتختبرة.

   ترتيب الكلمات ثابت ومولّد مرة واحدة (خلط بمفتاح 20261225)، فمفيش أي عشوائية وقت التشغيل.
   كلمة اليوم = WORDS[((dayNumber % WORDS.length) + WORDS.length) % WORDS.length]
   dayNumber = عدد الأيام من 2026-01-01 بتوقيت القاهرة — يعني نفس الكلمة لكل الناس في نفس اليوم.
*/
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  else { root.NEXORA_CORE = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var WORD_LEN = 5;
  var MAX_ROWS = 6;
  var EPOCH_DAY = Math.floor(Date.UTC(2026, 0, 1) / 86400000); // 2026-01-01 = يوم صفر

  // 170 كلمة عربية من 5 حروف، شائعة وواضحة ومحترمة
  var WORDS = [
    'كزبرة',
    'سنونو',
    'ميدان',
    'مرجان',
    'زيتون',
    'أجندة',
    'رسالة',
    'ملفوف',
    'إيصال',
    'ملعقة',
    'خزانة',
    'ببغاء',
    'كنيسة',
    'تنبيه',
    'خنزير',
    'طاقية',
    'دكتور',
    'فلافل',
    'سردين',
    'جوافة',
    'فراشة',
    'بامية',
    'تعبان',
    'يوسفي',
    'تفاحة',
    'صحراء',
    'وسادة',
    'سماعة',
    'سحابة',
    'حلاوة',
    'فانوس',
    'نافذة',
    'قنديل',
    'بطاطا',
    'سبانخ',
    'بيتزا',
    'كنافة',
    'ملابس',
    'بنزين',
    'خميرة',
    'عمارة',
    'دلفين',
    'سفينة',
    'قبطان',
    'فرشاة',
    'ثلاجة',
    'مفتاح',
    'عروسة',
    'زعلان',
    'صابون',
    'فطيرة',
    'شاحنة',
    'كسلان',
    'طاووس',
    'باندا',
    'رمضان',
    'سوبيا',
    'زرافة',
    'شوربة',
    'حمامة',
    'مانجا',
    'ممرضة',
    'ستارة',
    'عائلة',
    'بحيرة',
    'مشروع',
    'خرفان',
    'معجون',
    'جمبري',
    'ملاءة',
    'سكينة',
    'توصيل',
    'دولاب',
    'كوالا',
    'إبريق',
    'مصباح',
    'طحينة',
    'خسارة',
    'ميناء',
    'تقويم',
    'عنوان',
    'غلاية',
    'تلاجة',
    'عجينة',
    'عيادة',
    'كمثرى',
    'شمندر',
    'عباية',
    'إسفنج',
    'ثعبان',
    'طابعة',
    'حديقة',
    'بقالة',
    'كوبري',
    'مكتبة',
    'دجاجة',
    'فيديو',
    'راديو',
    'عربية',
    'كناري',
    'بلوزة',
    'حرارة',
    'بستان',
    'طاولة',
    'ثانية',
    'بطاطس',
    'جرجير',
    'طلبية',
    'تجارة',
    'سجادة',
    'نظارة',
    'سيارة',
    'مزرعة',
    'ليمون',
    'تطبيق',
    'رواية',
    'كهربا',
    'دقيقة',
    'جاموس',
    'مروحة',
    'قصيدة',
    'جامعة',
    'حقيبة',
    'طماطم',
    'تمساح',
    'تلفاز',
    'بطريق',
    'مدينة',
    'جيران',
    'طنجرة',
    'بوابة',
    'صينية',
    'فستان',
    'أسمنت',
    'كتكوت',
    'سبورة',
    'شامبو',
    'طعمية',
    'تذكرة',
    'منشفة',
    'وطواط',
    'ثيران',
    'سنارة',
    'عصفور',
    'عطشان',
    'جزيرة',
    'فرحان',
    'غزالة',
    'سينما',
    'جاكيت',
    'تمثال',
    'منارة',
    'كريمة',
    'عاصفة',
    'طيارة',
    'وظيفة',
    'جوعان',
    'بضاعة',
    'مدرسة',
    'أسبوع',
    'زبادي',
    'سنجاب',
    'محفظة',
    'نعامة',
    'سحلية',
    'منديل',
    'قطايف',
    'تاريخ',
    'دراجة',
    'أغنية'
  ];

  // تطبيع الحروف: الهمزات والتاء المربوطة والألف المقصورة — عشان الإجابة الصح متترفضش بسبب رسم الحرف
  var NORM = {
    '\u0623': '\u0627', // أ
    '\u0625': '\u0627', // إ
    '\u0622': '\u0627', // آ
    '\u0671': '\u0627', // ٱ
    '\u0621': '\u0627', // ء
    '\u0624': '\u0648', // ؤ
    '\u0626': '\u064A', // ئ
    '\u0649': '\u064A', // ى
    '\u0629': '\u0647', // ة
    '\u06A9': '\u0643', // ک
    '\u06CC': '\u064A'  // ی
  };

  var ARABIC_LETTER = /^[\u0621\u0622\u0623\u0624\u0625\u0626\u0627\u0628\u0629\u062A\u062B\u062C\u062D\u062E\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063A\u0641\u0642\u0643\u0644\u0645\u0646\u0647\u0648\u0649\u064A]$/;

  function isArabicLetter(ch) { return ARABIC_LETTER.test(ch); }

  // بيرجّع مصفوفة الحروف بعد التطبيع، وبينزّل التشكيل والتطويل
  function normaliseLetters(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === '\u0640') { continue; }                        // تطويل
      if (ch >= '\u064B' && ch <= '\u0652') { continue; }       // فتحة، ضمة، كسرة، سكون، شدّة
      out.push(NORM[ch] || ch);
    }
    return out;
  }

  function normaliseWord(str) { return normaliseLetters(str).join(''); }

  // تقييم تخمين: أخضر = مكان صح، أصفر = موجود في مكان تاني، رمادي = مش موجود.
  // التكرار بيتحسب بالطريقة المعتادة: الأخضر محجوز الأول، وبعده الأصفر.
  function scoreGuess(guess, answer) {
    var g = normaliseLetters(guess);
    var a = normaliseLetters(answer);
    var res = [];
    var taken = [];
    var i, j;
    for (i = 0; i < WORD_LEN; i++) { res[i] = 'absent'; taken[i] = false; }
    for (i = 0; i < WORD_LEN; i++) {
      if (g[i] === a[i]) { res[i] = 'correct'; taken[i] = true; }
    }
    for (i = 0; i < WORD_LEN; i++) {
      if (res[i] === 'correct') { continue; }
      for (j = 0; j < WORD_LEN; j++) {
        if (!taken[j] && a[j] === g[i]) { res[i] = 'present'; taken[j] = true; break; }
      }
    }
    return res;
  }

  // تاريخ القاهرة (YYYY-MM-DD) — الحساب بيحصل على الجهاز، فمحتاجينش أي سيرفر
  function cairoDateKey(date) {
    var d = date || new Date();
    try {
      var fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
      });
      var s = fmt.format(d);
      var m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
      if (m) { return m[1] + '-' + m[2] + '-' + m[3]; }
    } catch (e) { /* متصفح قديم أو بدون Intl — بنكمل بالحل الاحتياطي */ }
    var y = d.getFullYear();
    var mo = ('0' + (d.getMonth() + 1)).slice(-2);
    var da = ('0' + d.getDate()).slice(-2);
    return y + '-' + mo + '-' + da;
  }

  function dayNumberFromKey(key) {
    var p = String(key || '').split('-');
    if (p.length !== 3) { return 0; }
    var t = Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    if (!isFinite(t)) { return 0; }
    var n = Math.floor(t / 86400000) - EPOCH_DAY;
    return isFinite(n) ? n : 0;
  }

  // الحل الاحتياطي: لو التاريخ باظ لأي سبب، الكلمة بتفضل ثابتة ومحددة (مش عشوائية)
  function wordForDateKey(key) {
    var i = 0;
    try {
      var n = dayNumberFromKey(key);
      i = ((n % WORDS.length) + WORDS.length) % WORDS.length;
    } catch (e) { i = 0; }
    return WORDS[i];
  }

  function wordForDate(date) { return wordForDateKey(cairoDateKey(date)); }

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function dateLabel(key) {
    var p = String(key).split('-');
    var d = parseInt(p[2], 10), m = parseInt(p[1], 10);
    if (!d || !m || m < 1 || m > 12) { return ''; }
    return d + ' ' + MONTHS[m - 1];
  }

  var EMOJI = { correct: '\uD83D\uDFE9', present: '\uD83D\uDFE8', absent: '\u2B1B' };

  // نص المشاركة: شبكة الألوان بس، من غير الكلمة
  function shareText(o) {
    var rows = o.rows || [];
    var score = o.won ? String(rows.length) : 'X';
    var lines = ['NEXORA كلمة — ' + dateLabel(o.dateKey), score + '/' + MAX_ROWS];
    for (var i = 0; i < rows.length; i++) {
      var line = '';
      for (var j = 0; j < rows[i].length; j++) { line += EMOJI[rows[i][j]] || EMOJI.absent; }
      lines.push(line);
    }
    if (o.url) { lines.push(o.url); }
    return lines.join('\n');
  }

  return {
    WORD_LEN: WORD_LEN,
    MAX_ROWS: MAX_ROWS,
    WORDS: WORDS,
    isArabicLetter: isArabicLetter,
    normaliseLetters: normaliseLetters,
    normaliseWord: normaliseWord,
    scoreGuess: scoreGuess,
    cairoDateKey: cairoDateKey,
    dayNumberFromKey: dayNumberFromKey,
    wordForDateKey: wordForDateKey,
    wordForDate: wordForDate,
    dateLabel: dateLabel,
    shareText: shareText
  };
});
