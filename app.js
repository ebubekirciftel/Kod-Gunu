/* Kod Günü — Aşama 1 web prototipi. Tek sayfa, çerçevesiz JS. Tüm metinler Türkçe. */
(function () {
  'use strict';
  var C = self.KodCore, P = self.KOD_PUZZLES, CFG = self.KOD_CONFIG;
  var STORE_KEY = 'kodgunu.v1';
  var APP_VERSION = CFG.version;
  var START = C.parseISO(CFG.startDate);
  var DAYS = Math.min(P.klasik.codes.length, P.tersine.puzzles.length);
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var SYM_NAMES = ['daire', 'kare', 'üçgen', 'baklava', 'yıldız', 'altıgen', 'kalp', 'artı'];
  var SYM_PATHS = [
    '<circle cx="12" cy="12" r="8.6"/>',
    '<rect x="4.6" y="4.6" width="14.8" height="14.8" rx="2.4"/>',
    '<path d="M12 3.6 21.6 20H2.4Z"/>',
    '<path d="M12 2.8 21.2 12 12 21.2 2.8 12Z"/>',
    '<path d="M12 2.2 14.9 8.3l6.6.8-4.9 4.5 1.3 6.5L12 16.9l-5.9 3.2 1.3-6.5-4.9-4.5 6.6-.8Z"/>',
    '<path d="M12 2.2 20.8 7.3v9.4L12 21.8 3.2 16.7V7.3Z"/>',
    '<path d="M12 20.6s-7.9-4.7-9.1-9.6C2 7.6 4.2 4.4 7.5 4.4c1.9 0 3.5 1 4.5 2.6 1-1.6 2.6-2.6 4.5-2.6 3.3 0 5.5 3.2 4.6 6.6-1.2 4.9-9.1 9.6-9.1 9.6Z"/>',
    '<path d="M9.2 3.2h5.6v6h6v5.6h-6v6H9.2v-6h-6V9.2h6Z"/>'
  ];
  var MARK_NAMES = ['yok', 'yanlış yer', 'doğru yer'];
  var NOTE_CYCLE = { olabilir: 'yok', yok: 'kesin', kesin: 'olabilir' };

  /* ---------- Yardımcılar ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function sym(i) { return '<svg class="sym s' + i + '" viewBox="0 0 24 24" aria-hidden="true">' + SYM_PATHS[i] + '</svg>'; }
  function tile(symIdx, mark, extra) {
    var cls = 'tile';
    if (symIdx != null) cls += ' filled';
    if (mark != null) cls += ' m' + mark;
    if (extra) cls += ' ' + extra;
    var label = symIdx != null ? SYM_NAMES[symIdx] + (mark != null ? ', ' + MARK_NAMES[mark] : '') : 'boş';
    return '<div class="' + cls + '" role="img" aria-label="' + label + '">' + (symIdx != null ? sym(symIdx) : '') + '</div>';
  }
  var ICON = {
    back: '<svg viewBox="0 0 18 18" fill="none"><path d="M11.2 3.5 5.7 9l5.5 5.5" stroke="#F3F7F6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    help: '<svg viewBox="0 0 18 18" fill="none"><path d="M6.6 6.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.5" stroke="#F3F7F6" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="13.8" r="1.05" fill="#F3F7F6"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.2" stroke="#F3F7F6" stroke-width="1.8"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5" stroke="#F3F7F6" stroke-width="1.8" stroke-linecap="round"/></svg>',
    flame: '<svg width="20" height="22" viewBox="0 0 20 22" fill="none"><path d="M10.2 1.4c.3 3.2-1.5 4.9-1.5 4.9 2.6-.2 4.6-1.9 5.4-3.3 2.8 2.6 4.4 5.4 4.4 8.6 0 4.8-3.6 8.4-8.4 8.4S1.7 16.4 1.7 11.6c0-3.4 1.7-6.2 3.6-8 0 0 1.7 2.6 2.5 3.4C8.2 4.6 9.2 2.8 10.2 1.4Z" fill="#FF8B3D"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.6" stroke="#2EE9C2" stroke-width="1.8"/><path d="M10 5.8V10l2.8 1.8" stroke="#2EE9C2" stroke-width="1.8" stroke-linecap="round"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="#2EE9C2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="#FFC44D"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="rgba(243,247,246,.3)"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="#2EE9C2"/></svg>',
    rev: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" stroke="#2EE9C2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg width="34" height="34" viewBox="0 0 30 30" fill="none"><path d="M7 15.2 12.4 20.6 23 9.4" stroke="#04221B" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#FFC44D" stroke-width="1.8"/><path d="M12 7.2v6" stroke="#FFC44D" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="#FFC44D"/></svg>',
    pencil: '<svg width="17" height="17" viewBox="0 0 20 20" fill="none"><path d="M3.5 16.5 4.3 13 13.6 3.7a1.7 1.7 0 0 1 2.4 0l.3.3a1.7 1.7 0 0 1 0 2.4L7 15.7l-3.5.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    share: '<svg width="16" height="18" viewBox="0 0 16 18" fill="none"><path d="M8 11V1.8M4.5 5 8 1.5 11.5 5" stroke="#F3F7F6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 7.5H3.2a1.4 1.4 0 0 0-1.4 1.4v6.4a1.4 1.4 0 0 0 1.4 1.4h9.6a1.4 1.4 0 0 0 1.4-1.4V8.9a1.4 1.4 0 0 0-1.4-1.4H11" stroke="#F3F7F6" stroke-width="1.7" stroke-linecap="round"/></svg>',
    dots: '<svg width="6" height="18" viewBox="0 0 6 18"><circle cx="3" cy="3" r="1.8" fill="#F3F7F6"/><circle cx="3" cy="9" r="1.8" fill="#F3F7F6"/><circle cx="3" cy="15" r="1.8" fill="#F3F7F6"/></svg>',
    plusbox: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1.5" y="1.5" width="15" height="15" rx="3.5" stroke="#F3F7F6" stroke-width="1.6"/><path d="M9 5.5v7M5.5 9h7" stroke="#F3F7F6" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };
  var LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#121A1C"/><rect x=".5" y=".5" width="47" height="47" rx="11.5" fill="none" stroke="rgba(243,247,246,.12)"/><circle cx="16" cy="16" r="6" fill="#FF6B7A"/><rect x="26.5" y="10.5" width="11" height="11" rx="2" fill="#4BA3FF"/><path d="M16 26 22.6 37.4H9.4Z" fill="#FFC44D"/><path d="M32 25.4 38.6 32 32 38.6 25.4 32Z" fill="#B794F6"/></svg>';

  /* ---------- Tarih ---------- */
  function now() { return new Date(); }
  function todayNum() { return C.localDayNumber(now()); }
  function todayISO() { return C.isoFromDayNumber(todayNum()); }
  function dayIndex(num) { return num - START; } // 0 = 1. gün
  function fmtDate(num) { var d = new Date(num * 86400000); return d.getUTCDate() + ' ' + AY[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function fmtShort(num) { var d = new Date(num * 86400000); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
  function weekday(num) { return GUN[new Date(num * 86400000).getUTCDay()]; }
  function msToMidnight() { var n = now(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return m - n; }
  function fmtCountdown(ms) { var s = Math.max(0, Math.floor(ms / 1000)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return [h, m, x].map(function (v) { return String(v).padStart(2, '0'); }).join(':'); }

  /* ---------- Kayıt ---------- */
  var memoryStore = null, storageOK = true;
  function freshState() {
    return { v: 1, created: todayISO(), addedAck: false, standalone: false, tutorial: null, tutorialScore: null,
      mini: null, days: {}, opened: {}, shares: 0, sharedGames: {}, hc: false, seenNoteHint: false };
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.v === 1) return Object.assign(freshState(), s); }
    } catch (e) { storageOK = false; }
    return freshState();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
    catch (e) { storageOK = false; memoryStore = JSON.stringify(S); }
  }
  var S = load();

  /* ---------- Ortam ---------- */
  var ua = navigator.userAgent || '';
  var IS_IOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var IS_ANDROID = /Android/i.test(ua);
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  var deferredInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; if (route.name === 'gate' || route.name === 'install') render(); });
  window.addEventListener('appinstalled', function () { S.addedAck = true; save(); });

  /* ---------- Oyun verisi ---------- */
  function dayRec(iso) { if (!S.days[iso]) S.days[iso] = {}; return S.days[iso]; }
  function klasikSpec(idx) { return { slots: P.klasik.slots, symbols: P.klasik.symbols, maxGuesses: P.klasik.maxGuesses, secret: P.klasik.codes[idx] }; }
  function miniSpec() { return { slots: P.mini.slots, symbols: P.mini.symbols, maxGuesses: P.mini.maxGuesses, secret: P.mini.secret }; }
  function tersineSpec(idx) { var t = P.tersine.puzzles[idx]; return { slots: P.tersine.slots, symbols: P.tersine.symbols, maxTries: P.tersine.maxTries, clues: t.clues, solution: t.solution }; }
  var allCodesCache = {};
  function allCodes(slots, symbols) { var k = slots + 'x' + symbols; return allCodesCache[k] || (allCodesCache[k] = C.allCodes(slots, symbols)); }
  function remainingAfter(spec, guesses) {
    var clues = guesses.map(function (g) { return { guess: g, marks: C.feedback(spec.secret, g) }; });
    return C.consistent(allCodes(spec.slots, spec.symbols), clues).length;
  }
  /** Bir oyunun kaydı (yoksa oluşturur). ctx: {mode, iso, idx} */
  function gameRec(ctx, create) {
    if (ctx.mode === 'mini') { if (!S.mini && create) S.mini = { guesses: [], status: 'playing', notes: {} }; return S.mini; }
    var d = S.days[ctx.iso];
    if ((!d || !d[ctx.mode]) && !create) return null;
    d = dayRec(ctx.iso);
    if (!d[ctx.mode]) d[ctx.mode] = ctx.mode === 'tersine' ? { tries: [], status: 'playing', notes: {} } : { guesses: [], status: 'playing', notes: {} };
    return d[ctx.mode];
  }
  function specFor(ctx) { return ctx.mode === 'mini' ? miniSpec() : ctx.mode === 'klasik' ? klasikSpec(ctx.idx) : tersineSpec(ctx.idx); }
  function todayCtx(mode) { var n = todayNum(); return { mode: mode, iso: C.isoFromDayNumber(n), idx: dayIndex(n) }; }

  /* ---------- Seri ve rapor ---------- */
  function dayFinished(iso) {
    var d = S.days[iso]; if (!d) return false;
    return (d.klasik && d.klasik.status !== 'playing') || (d.tersine && d.tersine.status !== 'playing');
  }
  function streak() {
    var n = todayNum(), c = 0;
    if (!dayFinished(C.isoFromDayNumber(n))) n--;
    while (dayFinished(C.isoFromDayNumber(n))) { c++; n--; }
    return c;
  }
  function played(rec) { return rec && ((rec.guesses && rec.guesses.length) || (rec.tries && rec.tries.length)); }
  function buildReport() {
    var isos = Object.keys(S.days).sort();
    var playedDays = [], details = [], k = { n: 0, w: 0, half: 0 }, t = { n: 0, w: 0, half: 0 };
    isos.forEach(function (iso) {
      var d = S.days[iso], num = C.parseISO(iso), parts = [];
      if (played(d.klasik)) {
        k.n++; if (d.klasik.status === 'won') k.w++; if (d.klasik.status === 'playing') k.half++;
        parts.push('Klasik ' + (d.klasik.status === 'won' ? '✓' + d.klasik.guesses.length : d.klasik.status === 'lost' ? '✗' + (d.klasik.remaining != null ? ' (' + d.klasik.remaining + ' olasılık)' : '') : 'yarım'));
      }
      if (played(d.tersine)) {
        t.n++; if (d.tersine.status === 'won') t.w++; if (d.tersine.status === 'playing') t.half++;
        parts.push('Tersine ' + (d.tersine.status === 'won' ? '✓' + d.tersine.tries.length : d.tersine.status === 'lost' ? '✗' : 'yarım'));
      }
      if (parts.length) { playedDays.push(dayIndex(num) + 1); details.push('G' + (dayIndex(num) + 1) + ' ' + fmtShort(num) + ': ' + parts.join(' · ')); }
    });
    var openedDays = Object.keys(S.opened).sort().map(function (iso) { return dayIndex(C.parseISO(iso)) + 1; });
    var mini = S.mini;
    var miniLine = !played(mini) ? '0' : '1 (' + (mini.status === 'won' ? 'tamamlandı, ' + mini.guesses.length + ' tahminde çözüldü' : mini.status === 'lost' ? 'tamamlandı, çözülemedi' : 'yarım') + ')';
    var shareGames = Object.keys(S.sharedGames || {}).length;
    var lines = [
      'KOD GÜNÜ rapor',
      'Oynanan günler: ' + (playedDays.length ? playedDays.join(', ') : '-'),
      'Açılan günler: ' + (openedDays.length ? openedDays.join(', ') : '-'),
      'Paylaşım: ' + S.shares + (S.shares ? ' (' + shareGames + ' farklı oyun)' : ''),
      'Mini: ' + miniLine,
      'Klasik: ' + k.n + ' oyun (' + k.w + ' çözüldü' + (k.half ? ', ' + k.half + ' yarım' : '') + ')',
      'Tersine: ' + t.n + ' oyun (' + t.w + ' çözüldü' + (t.half ? ', ' + t.half + ' yarım' : '') + ')',
      'Seri: ' + streak() + ' gün',
      'Öğretici: ' + (S.tutorial === 'done' ? 'tamamlandı' + (S.tutorialScore ? ' (' + S.tutorialScore + ' doğru)' : '') : S.tutorial === 'skipped' ? 'atlandı' : 'yok'),
      'Ana ekrandan açıldı: ' + (S.standalone ? 'evet' : 'hayır'),
      'Cihaz: ' + (IS_IOS ? 'iOS' : IS_ANDROID ? 'Android' : 'diğer'),
      'Ayrıntı:'
    ].concat(details.length ? details : ['-']).concat(['Başlangıç: ' + CFG.startDate + ' · sürüm ' + APP_VERSION]);
    return lines.join('\n');
  }

  /* ---------- Paylaşım ---------- */
  function shareURL() {
    var u = location.origin + location.pathname.replace(/index\.html$/, '');
    return /^https?:/.test(u) ? u : '';
  }
  function sq(mark) {
    if (S.hc) return mark === 2 ? '🟧' : mark === 1 ? '🟦' : '⬛';
    return mark === 2 ? '🟩' : mark === 1 ? '🟨' : '⬛';
  }
  function buildShare(ctx) {
    var rec = gameRec(ctx), spec = specFor(ctx), head, lines = [];
    var n = ctx.idx + 1;
    if (ctx.mode === 'mini') head = 'KOD GÜNÜ • Mini (ilk oyun)';
    else head = 'KOD GÜNÜ #' + n + ' • ' + (ctx.mode === 'klasik' ? 'Klasik' : 'Tersine');
    lines.push(head);
    if (ctx.mode === 'tersine') {
      lines.push(rec.status === 'won' ? 'Çözüldü ' + rec.tries.length + '. denemede' : 'Çözülemedi');
      lines.push(rec.tries.map(function (tr) { return sameCode(tr.code, spec.solution) ? (S.hc ? '🟧' : '🟩') : '🟥'; }).join(''));
    } else {
      lines.push(rec.status === 'won' ? 'Çözüldü ' + rec.guesses.length + ' tahminde' : 'Çözülemedi • son hamlede ' + rec.remaining + ' olasılık kalmıştı');
      rec.guesses.forEach(function (g) { lines.push(C.feedback(spec.secret, g).map(sq).join('')); });
    }
    var url = shareURL();
    lines.push('Sen de çöz:' + (url ? ' ' + url : ''));
    return lines.join('\n');
  }
  function copyText(text) {
    function legacy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }
  function countShare(key) { S.shares++; S.sharedGames[key] = (S.sharedGames[key] || 0) + 1; save(); }
  function doShare(ctx, viaCopyOnly) {
    var text = buildShare(ctx), key = ctx.mode + ':' + (ctx.iso || 'mini');
    if (!viaCopyOnly && navigator.share && (IS_IOS || IS_ANDROID)) {
      navigator.share({ text: text }).then(function () { countShare(key); toast('Paylaşıldı'); render(); }, function (e) {
        if (e && e.name === 'AbortError') return;
        fallbackCopy(text, key);
      });
      return;
    }
    fallbackCopy(text, key);
  }
  function fallbackCopy(text, key) {
    copyText(text).then(function (ok) {
      if (ok) { if (key) countShare(key); toast(key ? 'Kopyalandı — WhatsApp’a yapıştırabilirsin' : 'Kopyalandı'); render(); }
      else showTextModal(key ? 'Paylaşım metni' : 'Rapor', text, key);
    });
  }
  function showTextModal(title, text, key) {
    closeModal();
    var bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'modal';
    bg.innerHTML = '<div class="modal" role="dialog" aria-label="' + title + '"><h3 class="h">' + title + '</h3><p class="small muted" style="margin-bottom:10px">Otomatik kopyalanamadı. Metni basılı tutup “Tümünü seç” ve “Kopyala” de.</p><textarea readonly></textarea><button class="btn secondary mt12" data-a="closeModal">Kapat</button></div>';
    bg.querySelector('textarea').value = text;
    document.body.appendChild(bg);
    if (key) countShare(key);
  }
  function closeModal() { var m = $('#modal'); if (m) m.remove(); }

  /* ---------- Bildirim ---------- */
  var toastTimer;
  function toast(msg, ms) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.style.display = 'none'; }, ms || 2200);
  }

  /* ---------- Yönlendirme ---------- */
  var route = { name: 'home' };
  var ui = { current: [], noteMode: false, reveal: -1, msg: '', msgType: '', tut: 0, tutPick: [], tutChecked: false, tutScore: 0, platform: IS_ANDROID ? 'android' : 'ios', badClues: [] };
  function go(name, extra) { route = Object.assign({ name: name }, extra || {}); ui.current = []; ui.noteMode = false; ui.reveal = -1; ui.msg = ''; ui.badClues = []; render(); var sc = $('.scroll'); if (sc) sc.scrollTop = 0; }
  function startRoute() {
    if (isStandalone()) { S.standalone = true; S.addedAck = true; }
    S.opened[todayISO()] = true; save();
    if (!S.addedAck) return go('gate');
    if (!S.tutorial) return go('tutorial');
    if (!S.mini || S.mini.status === 'playing') return go('game', { ctx: { mode: 'mini' } });
    go('home');
  }

  /* ---------- Ekranlar ---------- */
  function topbar(title, opts) {
    opts = opts || {};
    var left = opts.back ? '<button class="icon-btn" data-a="' + opts.back + '" aria-label="Geri">' + ICON.back + '</button>' : '<span class="spacer40"></span>';
    var right = opts.right || '<span class="spacer40"></span>';
    return '<div class="topbar">' + left + '<h1>' + title + '</h1>' + right + '</div>';
  }

  function installSteps() {
    var ios = ui.platform === 'ios';
    var html = '<div class="tabs" role="tablist"><button class="' + (ios ? 'on' : '') + '" data-a="plat" data-v="ios" role="tab" aria-selected="' + ios + '">iPhone (iOS)</button><button class="' + (!ios ? 'on' : '') + '" data-a="plat" data-v="android" role="tab" aria-selected="' + !ios + '">Android</button></div>';
    if (ios) {
      html += '<ol class="steps">' +
        '<li><span>Bu bağlantıyı <b>Safari</b>’de aç. (WhatsApp içinden açıldıysa sağ alttaki pusulaya ya da “Safari’de aç”a dokun.)</span></li>' +
        '<li><span>Alttaki <b>Paylaş</b> düğmesine dokun <span class="ico-inline">' + ICON.share + '</span></span></li>' +
        '<li><span>Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b>’yi seç <span class="ico-inline">' + ICON.plusbox + '</span></span></li>' +
        '<li><span>Sağ üstte <b>Ekle</b>’ye dokun.</span></li>' +
        '<li><span>Ana ekrandaki <b>Kod Günü</b> simgesinden aç ve hep oradan oyna.</span></li></ol>' +
        '<div class="warnbox"><b>Neden şart?</b> Safari, ana ekrana eklenmemiş sitelerin kaydını birkaç gün kullanılmazsa silebilir. Seri ve raporun kaybolmasın diye oyunu ana ekrandan açmalısın. Safari’de oynadıkların ana ekrandaki uygulamaya taşınmaz.</div>';
    } else {
      html += (deferredInstall ? '<button class="btn mt8" data-a="installNow">Kod Günü’nü yükle</button><p class="small muted center mt8" style="margin-bottom:12px">Düğme çalışmazsa aşağıdaki adımları izle.</p>' : '') +
        '<ol class="steps">' +
        '<li><span>Bu bağlantıyı <b>Chrome</b>’da aç. (WhatsApp içinden açıldıysa sağ üstteki <span class="ico-inline">' + ICON.dots + '</span> menüden “Chrome’da aç”.)</span></li>' +
        '<li><span>Sağ üstteki <b>⋮</b> menüye dokun.</span></li>' +
        '<li><span><b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seç.</span></li>' +
        '<li><span>Açılan pencerede <b>Yükle</b> / <b>Ekle</b>’ye dokun.</span></li>' +
        '<li><span>Ana ekrandaki <b>Kod Günü</b> simgesinden aç ve hep oradan oyna.</span></li></ol>' +
        '<div class="warnbox"><b>Neden şart?</b> Seri ve raporun telefonda saklanır. Ana ekrandan açınca kayıt güvende kalır ve oyun internetsiz de çalışır.</div>';
    }
    return html;
  }

  function screenGate() {
    return '<div class="screen">' + topbar('Hoş geldin') + '<div class="scroll tut">' +
      '<div class="center" style="margin:6px 0 14px">' + LOGO.replace('class="logo"', 'class="logo" style="width:64px;height:64px"') + '</div>' +
      '<h2 class="center">Önce ana ekrana ekle</h2>' +
      '<p class="center">Kod Günü her gün yeni bir kod verir. Kaydın kaybolmasın diye testte oyunu <b style="color:var(--text)">ana ekrandan</b> açman gerekiyor. Bir dakikanı alır.</p>' +
      installSteps() +
      '<button class="btn mt20" data-a="ackAdded">Ekledim, devam et</button>' +
      '<p class="small dim center mt12">Bilgisayardaysan da bu düğmeyle devam edebilirsin.</p>' +
      '</div></div>';
  }

  function screenInstall() {
    return '<div class="screen">' + topbar('Ana ekrana ekle', { back: 'back' }) + '<div class="scroll tut">' +
      (isStandalone() ? '<div class="explain" style="margin-top:0"><b>Tamam:</b> Kod Günü şu an ana ekrandan açık. Bir şey yapmana gerek yok.</div>' : '') +
      installSteps() + '</div></div>';
  }

  /* Öğretici: 3 adım */
  var TUT = [
    null,
    { secret: [4, 0, 2], guess: [4, 1, 0] },
    { secret: [0, 1, 2], guess: [2, 2, 0] }
  ];
  function tutMarks(i) { return C.feedback(TUT[i].secret, TUT[i].guess); }
  function screenTutorial() {
    var st = ui.tut, body = '';
    var dots = '<div class="steps-dots">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    if (st === 0) {
      body = '<div class="kicker">Nasıl oynanır · 1/3</div><h2 class="mt8">Gizli kodu bul</h2>' +
        '<p>Her gün yeni bir gizli kod var. Sembollerden bir tahmin yaz, oyun <b style="color:var(--text)">her sembolü kendi yerinde</b> işaretlesin:</p>' +
        '<div class="leg-list">' +
        '<div class="li">' + tile(4, 2) + '<div><b>Yeşil çerçeve:</b> sembol doğru yerde.</div></div>' +
        '<div class="li">' + tile(0, 1) + '<div><b>Sarı çerçeve:</b> sembol kodda var ama başka yerde.</div></div>' +
        '<div class="li">' + tile(1, 0) + '<div><b>Soluk:</b> sembol kodda yok (ya da o kadar tane yok).</div></div>' +
        '</div><div class="explain">Aynı sembol kodda birden fazla olabilir. Hakların bitmeden kodu bulmaya çalış.</div>';
    } else {
      var t = TUT[st], marks = tutMarks(st), checked = ui.tutChecked;
      var title = st === 1 ? 'Sıra sende: işaretle' : 'Tekrarlı sembol';
      var intro = st === 1
        ? 'Gizli kodu bu sefer görüyorsun. Alttaki tahminin her sembolüne dokun ve oyunun ne göstereceğini seç.'
        : 'Bu kez tahminde iki tane üçgen var ama kodda bir tane. Oyun ne gösterir? Yine her sembole dokunup seç.';
      body = '<div class="kicker">Nasıl oynanır · ' + (st + 1) + '/3</div><h2 class="mt8">' + title + '</h2><p>' + intro + '</p>' +
        '<div class="demo" style="--tile:54px"><div class="demo-label">Gizli kod (örnek)</div><div class="mark-pick">' + t.secret.map(function (s) { return tile(s, 2); }).join('') + '</div>' +
        '<div class="demo-label mt8">Tahmin · dokunarak seç</div><div class="mark-pick">' +
        t.guess.map(function (s, i) {
          var pick = ui.tutPick[i];
          var shown = checked ? marks[i] : pick;
          var cap = checked ? (pick === marks[i] ? '✓ doğru' : '✗ ' + MARK_NAMES[marks[i]]) : (pick == null ? 'seç' : MARK_NAMES[pick]);
          return '<div><button data-a="tutPick" data-i="' + i + '" ' + (checked ? 'disabled' : '') + ' aria-label="' + (i + 1) + '. sembolün işaretini değiştir">' + tile(s, shown == null ? null : shown) + '</button><div class="pickcap" style="color:' + (checked ? (pick === marks[i] ? 'var(--accent)' : 'var(--danger)') : '') + '">' + cap + '</div></div>';
        }).join('') + '</div></div>';
      if (checked) {
        body += '<div class="explain">' + (st === 1
          ? '<b>Yıldız</b> doğru yerde → yeşil. <b>Kare</b> kodda yok → soluk. <b>Daire</b> kodda var ama 2. sırada → sarı.'
          : 'Kodda tek bir <b>üçgen</b> var. Soldaki üçgen onu “harcar” ve sarı olur; ikinci üçgen için kodda üçgen kalmadı → soluk. <b>Daire</b> kodda var ama başka yerde → sarı. (Doğru yerdekiler her zaman önce sayılır.)') + '</div>';
        if (st === 2) body += '<div class="explain"><b>Not aracı:</b> Oyunda <b>✎ Not</b>’a dokunup bir sembole bastıkça durumu değişir: <b>olabilir → yok ✕ → kesin ✓</b>. Elendiğini düşündüğün sembolleri işaretlemek işini kolaylaştırır.</div>';
      }
    }
    var btn;
    if (st === 0) btn = '<button class="btn" data-a="tutNext">İleri</button>';
    else if (!ui.tutChecked) btn = '<button class="btn" data-a="tutCheck" ' + (ui.tutPick.filter(function (x) { return x != null; }).length === 3 ? '' : 'disabled') + '>Kontrol et</button>';
    else btn = '<button class="btn" data-a="tutNext">' + (st === 2 ? (route.replay ? 'Bitir' : 'Mini oyuna başla') : 'İleri') + '</button>';
    var skip = route.replay ? '' : (st < 2 ? '<button class="linkbtn" data-a="tutSkip">Öğreticiyi atla</button>' : '');
    return '<div class="screen">' + topbar('Nasıl oynanır', route.replay ? { back: 'home' } : {}) + '<div class="scroll tut">' + dots + body + '</div>' +
      '<div class="dock">' + btn + '<div class="center">' + skip + '</div></div></div>';
  }

  function keysHTML(spec, rec, disabled) {
    var cols = spec.symbols === 8 ? 4 : spec.symbols;
    var html = '<div class="keys' + (ui.noteMode ? ' notemode' : '') + '" style="grid-template-columns:repeat(' + cols + ',1fr)">';
    for (var i = 0; i < spec.symbols; i++) {
      var n = (rec.notes && rec.notes[i]) || 'olabilir';
      var badge = n === 'kesin' ? '<span class="badge kesin">✓</span>' : n === 'yok' ? '<span class="badge yok">✕</span>' : '';
      html += '<button class="key k' + i + ' n-' + n + '" data-a="key" data-i="' + i + '" ' + (disabled ? 'disabled' : '') + ' aria-label="' + SYM_NAMES[i] + (n !== 'olabilir' ? ' (not: ' + n + ')' : '') + '">' + sym(i) + badge + '</button>';
    }
    return html + '</div>';
  }
  function dockHTML(spec, rec, finished, submitLabel) {
    if (finished) return '<div class="dock"><button class="btn" data-a="toResult">Sonucu gör</button></div>';
    var full = ui.current.filter(function (x) { return x != null; }).length === spec.slots;
    var nb = ui.noteMode ? '<div class="notebar"><span><b>Not modu:</b> sembole dokun → yok ✕ → kesin ✓ → olabilir</span></div>' : '';
    return '<div class="dock">' + nb + keysHTML(spec, rec, false) +
      '<div class="actions"><button class="btn secondary note-btn' + (ui.noteMode ? ' on' : '') + '" data-a="noteMode" aria-pressed="' + ui.noteMode + '">' + ICON.pencil + ' Not</button>' +
      '<button class="btn secondary" data-a="del" ' + (ui.current.some(function (x) { return x != null; }) ? '' : 'disabled') + '>Sil</button>' +
      '<button class="btn" data-a="submit" ' + (full ? '' : 'disabled') + '>' + submitLabel + '</button></div></div>';
  }
  function inputRow(spec) {
    var firstEmpty = ui.current.indexOf(null); if (firstEmpty < 0 && ui.current.length < spec.slots) firstEmpty = ui.current.length;
    var out = '';
    for (var i = 0; i < spec.slots; i++) {
      var v = ui.current[i];
      out += '<button data-a="slot" data-i="' + i + '" aria-label="' + (i + 1) + '. yuva">' + tile(v == null ? null : v, null, v == null ? (i === firstEmpty ? 'next' : '') : 'pop') + '</button>';
    }
    return out;
  }

  function screenGame() {
    var ctx = route.ctx, spec = specFor(ctx), rec = gameRec(ctx, true);
    while (ui.current.length < spec.slots) ui.current.push(null);
    var finished = rec.status !== 'playing';
    if (ctx.mode === 'tersine') return screenTersine(ctx, spec, rec, finished);
    var title = ctx.mode === 'mini' ? 'Mini · ilk oyun' : 'Klasik #' + (ctx.idx + 1);
    var left = spec.maxGuesses - rec.guesses.length;
    var right = '<div class="pill" aria-live="polite">Kalan: ' + left + '</div>';
    var back = ctx.mode === 'mini' && (!S.mini || S.mini.status === 'playing') ? null : 'home';
    var rows = '';
    for (var r = 0; r < spec.maxGuesses; r++) {
      rows += '<div class="brow">';
      if (r < rec.guesses.length) {
        var g = rec.guesses[r], m = C.feedback(spec.secret, g);
        for (var i = 0; i < spec.slots; i++) rows += tile(g[i], m[i], r === ui.reveal ? 'reveal" style="animation-delay:' + (i * 0.11) + 's' : '');
      } else if (r === rec.guesses.length && !finished) rows += inputRow(spec);
      else for (var j = 0; j < spec.slots; j++) rows += tile(null);
      rows += '</div>';
    }
    var hint = '';
    if (ctx.mode === 'mini' && !S.seenNoteHint && !finished && rec.guesses.length >= 1) {
      hint = '<div class="hint"><span><b>İpucu:</b> ✎ Not’a dokun, sonra elediğin sembole bas: ✕ olarak işaretlenir. Bir daha basınca ✓ (kesin) olur.</span><button data-a="hideHint">Tamam</button></div>';
    }
    return '<div class="screen">' + topbar(title, { back: back, right: right }) +
      '<div class="game-body"><div class="legend"><span><i class="l2"></i>doğru yer</span><span><i class="l1"></i>yanlış yer</span><span><i class="l0"></i>yok</span></div>' +
      '<div class="board-wrap" id="bw" data-rows="' + spec.maxGuesses + '" data-slots="' + spec.slots + '"><div class="board" id="board">' + rows + '</div>' +
      '<div class="msg ' + ui.msgType + '" aria-live="polite">' + ui.msg + '</div></div>' + hint +
      dockHTML(spec, rec, finished, 'Tahmin et') + '</div></div>';
  }

  function screenTersine(ctx, spec, rec, finished) {
    var left = spec.maxTries - rec.tries.length;
    var right = '<div class="pill" aria-live="polite">Kalan: ' + left + '</div>';
    var clues = '';
    spec.clues.forEach(function (c, ci) {
      clues += '<div class="brow' + (ui.badClues.indexOf(ci) >= 0 ? ' bad' : '') + '"><span class="rn">' + (ci + 1) + '</span>';
      for (var i = 0; i < spec.slots; i++) clues += tile(c.guess[i], c.marks[i]);
      clues += '<span class="rn r"></span></div>';
    });
    var tries = '';
    if (rec.tries.length) {
      tries = '<div class="tries">' + rec.tries.map(function (tr, ti) {
        var ok = sameCode(tr.code, spec.solution);
        return '<div class="try"><span>' + (ti + 1) + '.</span>' + tr.code.map(function (s) { return tile(s, null); }).join('') + '<span class="' + (ok ? 'status-ok' : 'status-bad') + '">' + (ok ? '✓ doğru' : '✗ ipucu ' + tr.bad.map(function (b) { return b + 1; }).join(', ')) + '</span></div>';
      }).join('') + '</div>';
    }
    var input = finished ? '' : '<div class="divider"></div><div class="clue-head">Kodu yaz</div><div class="brow input-row"><span class="rn"></span>' + inputRow(spec) + '<span class="rn r"></span></div>';
    return '<div class="screen">' + topbar('Tersine #' + (ctx.idx + 1), { back: 'home', right: right }) +
      '<div class="game-body"><div class="legend"><span><i class="l2"></i>doğru yer</span><span><i class="l1"></i>yanlış yer</span><span><i class="l0"></i>yok</span></div>' +
      '<div class="board-wrap" id="bw" data-rows="' + (finished ? 4 : 5) + '" data-extra="' + (finished ? 40 : 76) + '" data-slots="' + spec.slots + '"><div class="clue-head">Bu 4 tahminin işaretlerine uyan <b>tek</b> kodu bul.</div><div class="board" id="board">' + clues + input + '</div>' + tries +
      '<div class="msg ' + ui.msgType + '" aria-live="polite">' + ui.msg + '</div></div>' +
      dockHTML(spec, rec, finished, 'Dene') + '</div></div>';
  }
  function clueList(bad) {
    var nums = bad.map(function (b) { return b + 1 + '.'; });
    if (nums.length <= 1) return nums.join('');
    return nums.slice(0, -1).join(', ') + ' ve ' + nums[nums.length - 1];
  }
  function sameCode(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  function screenResult() {
    var ctx = route.ctx, spec = specFor(ctx), rec = gameRec(ctx);
    var won = rec.status === 'won';
    var secret = ctx.mode === 'tersine' ? spec.solution : spec.secret;
    var title, sub;
    if (ctx.mode === 'tersine') {
      title = won ? 'Buldun!' : 'Bu sefer olmadı';
      sub = won ? rec.tries.length + '. denemede doğru kodu buldun.' : '3 deneme bitti. Doğru kod:';
    } else {
      title = won ? 'Çözdün!' : 'Bu sefer olmadı';
      sub = won ? rec.guesses.length + ' tahminde çözdün.' : 'Hakların bitti. Gizli kod:';
    }
    var html = '<div class="result-icon' + (won ? '' : ' bad') + '">' + (won ? ICON.check : ICON.alert) + '</div>' +
      '<div class="result-title h">' + title + '</div><div class="result-sub">' + sub + '</div>' +
      '<div class="code-reveal">' + secret.map(function (s) { return tile(s, null); }).join('') + '</div>' +
      '<div class="code-label">' + (ctx.mode === 'mini' ? 'Mini kodu' : 'Günün kodu') + '</div>';
    if (!won && ctx.mode !== 'tersine') {
      html += '<div class="explain center" id="remaining"><b>Son hamlede ' + rec.remaining + ' olasılık kalmıştı.</b>' + (rec.remaining === 1 ? ' Kod artık tek seçenekti; bir hak daha olsa bulurdun.' : '') + '</div>';
    }
    if (ctx.mode === 'mini') {
      html += '<div class="explain"><b>Isınma bitti.</b> Günün iki oyunu açıldı: <b>Klasik</b> (4 sembol, 6 hak) ve <b>Tersine</b> (hazır ipuçlarından tek kodu bul). Her gün ikisi de yenilenir.</div>' +
        '<button class="btn mt16" data-a="home">Günün oyunlarına geç</button>' +
        '<div class="row2 mt12"><button class="btn secondary sm" data-a="share">Paylaş</button><button class="btn secondary sm" data-a="viewBoard">Tahtayı gör</button></div>';
    } else {
      var other = ctx.mode === 'klasik' ? 'tersine' : 'klasik';
      var orec = gameRec(todayCtx(other));
      var otherOpen = ctx.iso === todayISO() && (!orec || orec.status === 'playing') && inTable(ctx.idx);
      html += '<div class="card mt16"><div class="kicker" style="margin-bottom:10px">Paylaşım metni</div><div class="share-pre" id="sharePreview"></div></div>' +
        '<button class="btn mt12" data-a="share">Paylaş</button>' +
        '<div class="row2 mt12"><button class="btn secondary sm" data-a="copyShare">Kopyala</button><button class="btn secondary sm" data-a="viewBoard">Tahtayı gör</button></div>' +
        (otherOpen ? '<button class="btn secondary mt12" data-a="play" data-v="' + other + '">Sırada: ' + (other === 'klasik' ? 'Klasik' : 'Tersine') + ' →</button>' : '') +
        '<button class="btn ghost mt12" data-a="home">Ana sayfa</button>' +
        '<p class="center small dim mt12">Yeni kodlara kalan: <span class="countdown">' + fmtCountdown(msToMidnight()) + '</span></p>';
    }
    var t = ctx.mode === 'mini' ? 'Mini sonucu' : (ctx.mode === 'klasik' ? 'Klasik' : 'Tersine') + ' #' + (ctx.idx + 1);
    return '<div class="screen">' + topbar(t, { back: 'home' }) + '<div class="scroll">' + html + '</div></div>';
  }
  function inTable(idx) { return idx >= 0 && idx < DAYS; }

  function modeRow(mode, idx) {
    var ctx = todayCtx(mode), rec = gameRec(ctx), st, btn;
    var name = mode === 'klasik' ? 'Klasik' : 'Tersine';
    var desc = mode === 'klasik' ? '4 sembollü kodu 6 hakta bul' : '4 ipucuna uyan tek kodu bul · 3 deneme';
    if (!rec || !played(rec)) { st = desc; btn = '<span class="go">Oyna</span>'; }
    else if (rec.status === 'playing') {
      st = mode === 'klasik' ? 'Devam ediyor · ' + rec.guesses.length + '/' + P.klasik.maxGuesses + ' tahmin' : 'Devam ediyor · ' + rec.tries.length + '/3 deneme';
      btn = '<span class="go">Devam</span>';
    } else if (rec.status === 'won') {
      st = '<span class="status-ok">Çözüldü · ' + (mode === 'klasik' ? rec.guesses.length + ' tahminde' : rec.tries.length + '. denemede') + '</span>';
      btn = '<span class="go done">Sonuç</span>';
    } else { st = '<span class="status-bad">Çözülemedi</span>'; btn = '<span class="go done">Sonuç</span>'; }
    return '<button class="mode" style="width:100%;text-align:left" data-a="play" data-v="' + mode + '"><span class="mi">' + (mode === 'klasik' ? ICON.grid : ICON.rev) + '</span><span class="mt"><b>' + name + '</b><span>' + st + '</span></span>' + btn + '</button>';
  }

  function screenHome() {
    var n = todayNum(), idx = dayIndex(n);
    var sub = inTable(idx) ? '#' + (idx + 1) + ' · Günlük kod kırma' : 'Günlük kod kırma';
    var head = '<div class="home-head">' + LOGO + '<div class="t"><b>Kod Günü</b><span>' + sub + '</span></div>' +
      '<button class="icon-btn" data-a="help" aria-label="Nasıl oynanır">' + ICON.help + '</button>' +
      '<button class="icon-btn" data-a="settings" aria-label="Ayarlar">' + ICON.gear + '</button></div>';
    var day;
    if (idx < 0) {
      day = '<div class="card daycard"><div class="kicker">Test yakında</div><div class="date">' + fmtDate(START) + '</div><p class="muted small">Günlük oyunlar bu tarihte başlıyor. O gün buradan Klasik ve Tersine’yi oynayabilirsin.</p></div>';
    } else if (idx >= DAYS) {
      day = '<div class="card daycard ended"><div class="kicker">Test haftası bitti</div><div class="date">Teşekkürler!</div><p class="muted small">' + DAYS + ' günlük kodların hepsi yayınlandı. Lütfen aşağıdaki <b>Rapor kopyala</b> düğmesiyle raporunu kopyalayıp ankete yapıştır.</p></div>';
    } else {
      day = '<div class="card daycard"><div class="kicker">Günün oyunları</div><div class="date">' + fmtDate(n) + '</div><div class="small muted" style="margin-bottom:14px">' + weekday(n) + ' · ' + (idx + 1) + '. gün / ' + DAYS + '</div>' +
        modeRow('klasik', idx) + '<div class="divider" style="margin:14px 0"></div>' + modeRow('tersine', idx) + '</div>';
    }
    var stats = '<div class="stats"><div class="stat"><span class="si">' + ICON.flame + '</span><div><b id="streak">' + streak() + '</b><span>gün seri</span></div></div>' +
      '<div class="stat"><span class="si" style="background:var(--accent-soft)">' + ICON.clock + '</span><div><b class="countdown" style="font-size:18px">' + fmtCountdown(msToMidnight()) + '</b><span>yeni kodlara</span></div></div></div>';
    var warn = (!S.standalone && !isStandalone()) ? '<button class="explain" style="width:100%;text-align:left;margin-top:12px" data-a="install"><b>Ana ekrandan açmıyorsun.</b> Kaydın kaybolmasın diye oyunu ana ekrandaki simgeden aç. Nasıl? →</button>' : '';
    var store = storageOK ? '' : '<div class="warnbox">Bu tarayıcı kayıt tutmaya izin vermiyor (gizli sekme olabilir). Oyunlar kapatınca silinir.</div>';
    return '<div class="screen">' + head + '<div class="scroll">' + store + day + stats + warn +
      '<button class="btn secondary mt12" data-a="report">Rapor kopyala</button>' +
      '<p class="small dim center mt8">Rapor; oynadığın günleri, paylaşım sayını ve mod başına oyunlarını tek metinde toplar. Test sonunda ankete yapıştır.</p>' +
      '</div></div>';
  }

  function screenHelp() {
    return '<div class="screen">' + topbar('Nasıl oynanır', { back: 'home' }) + '<div class="scroll tut">' +
      '<h2>Günde iki oyun</h2>' +
      '<p><b style="color:var(--text)">Klasik:</b> 8 sembolden oluşan 4’lü gizli kodu 6 tahminde bul. Semboller tekrar edebilir.</p>' +
      '<div class="leg-list">' +
      '<div class="li">' + tile(4, 2) + '<div><b>Yeşil:</b> doğru yerde.</div></div>' +
      '<div class="li">' + tile(0, 1) + '<div><b>Sarı:</b> kodda var, başka yerde.</div></div>' +
      '<div class="li">' + tile(1, 0) + '<div><b>Soluk:</b> kodda yok ya da o kadar tane yok.</div></div></div>' +
      '<div class="explain"><b>Tekrarlı semboller:</b> Önce doğru yerdekiler sayılır. Sonra soldan sağa, kodda kalan kopya sayısı kadar sembol sarı olur; fazlası soluk kalır.</div>' +
      '<p class="mt16"><b style="color:var(--text)">Tersine:</b> Oyun sana 4 hazır tahmin ve işaretlerini verir. Hepsine uyan <b style="color:var(--text)">tek</b> kodu bul. 3 deneme hakkın var; yanlışta oyun, kodunun hangi ipucuyla çeliştiğini söyler.</p>' +
      '<p class="mt16"><b style="color:var(--text)">✎ Not aracı:</b> Not’a dokun, sonra sembollere bas: olabilir → yok ✕ → kesin ✓. Sadece senin için bir hatırlatmadır.</p>' +
      '<p class="mt16"><b style="color:var(--text)">Kaybedersen:</b> Kod hemen gösterilir ve son hamlede kaç olasılık kaldığı yazılır.</p>' +
      '<p class="mt16"><b style="color:var(--text)">Seri:</b> Klasik ya da Tersine’den en az birini bitirdiğin her gün serini bir artırır.</p>' +
      '<button class="btn secondary mt20" data-a="replayTut">Öğreticiyi tekrar izle</button>' +
      '</div></div>';
  }

  function screenSettings() {
    return '<div class="screen">' + topbar('Ayarlar', { back: 'home' }) + '<div class="scroll">' +
      '<div class="card" style="padding:4px 16px">' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="toggleHC" role="switch" aria-checked="' + S.hc + '"><span>Yüksek kontrast<small>Yeşil yerine turuncu, sarı yerine mavi</small></span><span class="switch' + (S.hc ? ' on' : '') + '"></span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="install"><span>Ana ekrana ekleme yönergesi<small>iPhone ve Android adımları</small></span><span>›</span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="report"><span>Rapor kopyala<small>Anket için</small></span><span>›</span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="replayTut"><span>Öğreticiyi tekrar izle</span><span>›</span></button>' +
      '</div>' +
      '<p class="small dim center mt16">Kod Günü · Aşama 1 prototipi · sürüm ' + APP_VERSION + '<br>Reklam, satın alma, hesap ve takip yoktur. Kayıt yalnızca bu telefonda tutulur.</p>' +
      '</div></div>';
  }

  /* ---------- Çizim ---------- */
  var app;
  function render() {
    if (!app) return;
    document.body.classList.toggle('hc', !!S.hc);
    var html;
    switch (route.name) {
      case 'gate': html = screenGate(); break;
      case 'install': html = screenInstall(); break;
      case 'tutorial': html = screenTutorial(); break;
      case 'game': html = screenGame(); break;
      case 'result': html = screenResult(); break;
      case 'help': html = screenHelp(); break;
      case 'settings': html = screenSettings(); break;
      default: html = screenHome();
    }
    app.innerHTML = html;
    ui.reveal = -1; // açılış animasyonu yalnızca bir kez oynar
    var pv = $('#sharePreview'); if (pv) pv.textContent = buildShare(route.ctx);
    fitBoard();
  }
  function fitBoard() {
    var bw = $('#bw'), board = $('#board'); if (!bw || !board) return;
    var rows = +bw.dataset.rows, slots = +bw.dataset.slots, extra = +(bw.dataset.extra || 0);
    var other = 0; Array.prototype.forEach.call(bw.children, function (ch) { if (ch !== board) other += ch.offsetHeight; });
    var H = bw.clientHeight - other - extra - 10, W = bw.clientWidth - 28 - (route.ctx && route.ctx.mode === 'tersine' ? 52 : 0);
    var t = Math.floor(Math.min(64, (W - (slots - 1) * 8) / slots, (H - (rows - 1) * 8) / rows));
    t = Math.max(30, t);
    board.style.setProperty('--tile', t + 'px');
    // Ölçüm yaklaşık; taşma kalırsa karoları sığana dek küçült.
    while (t > 30 && bw.scrollHeight > bw.clientHeight + 1) { t -= 2; board.style.setProperty('--tile', t + 'px'); }
  }

  /* ---------- Eylemler ---------- */
  function setMsg(m, type) { ui.msg = m; ui.msgType = type || ''; }
  function addSymbol(i) {
    var ctx = route.ctx, spec = specFor(ctx), rec = gameRec(ctx, true);
    if (rec.status !== 'playing') return;
    if (ui.noteMode) {
      rec.notes = rec.notes || {};
      var cur = rec.notes[i] || 'olabilir';
      rec.notes[i] = NOTE_CYCLE[cur];
      if (rec.notes[i] === 'olabilir') delete rec.notes[i];
      save(); render(); return;
    }
    var pos = ui.current.indexOf(null);
    if (pos < 0) return;
    ui.current[pos] = i; setMsg(''); ui.badClues = []; render();
  }
  function delSymbol() {
    for (var i = ui.current.length - 1; i >= 0; i--) if (ui.current[i] != null) { ui.current[i] = null; break; }
    setMsg(''); render();
  }
  function shakeBoard() { var b = $('#board'); if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } }
  function submit() {
    var ctx = route.ctx, spec = specFor(ctx), rec = gameRec(ctx, true);
    if (rec.status !== 'playing') return;
    if (ui.current.length !== spec.slots || ui.current.some(function (x) { return x == null; })) { setMsg('Önce tüm yuvaları doldur.', 'err'); render(); shakeBoard(); return; }
    var guess = ui.current.slice();
    if (ctx.mode === 'tersine') {
      if (rec.tries.some(function (t) { return sameCode(t.code, guess); })) { setMsg('Bu kodu zaten denedin.', 'err'); render(); shakeBoard(); return; }
      var bad = C.contradictions(guess, spec.clues);
      var ok = sameCode(guess, spec.solution);
      rec.tries.push({ code: guess, bad: bad });
      ui.current = [];
      if (ok) { rec.status = 'won'; setMsg('Doğru kod!', 'ok'); }
      else {
        ui.badClues = bad;
        var msg = bad.length ? 'Bu kod ' + clueList(bad) + ' ipucuyla çelişiyor.' : 'Bu kod doğru değil.';
        if (rec.tries.length >= spec.maxTries) { rec.status = 'lost'; setMsg(msg, 'err'); }
        else setMsg(msg + ' Kalan deneme: ' + (spec.maxTries - rec.tries.length) + '.', 'err');
      }
      finishCommon(ctx, rec);
      return;
    }
    if (rec.guesses.some(function (g) { return sameCode(g, guess); })) { setMsg('Bu tahmini zaten yaptın.', 'err'); render(); shakeBoard(); return; }
    rec.guesses.push(guess);
    ui.current = []; ui.reveal = rec.guesses.length - 1; setMsg('');
    var m = C.feedback(spec.secret, guess);
    if (C.isWin(m)) rec.status = 'won';
    else if (rec.guesses.length >= spec.maxGuesses) { rec.status = 'lost'; rec.remaining = remainingAfter(spec, rec.guesses); }
    finishCommon(ctx, rec);
  }
  function finishCommon(ctx, rec) {
    if (ctx.iso) S.opened[ctx.iso] = true;
    if (rec.status !== 'playing') rec.finishedAt = new Date().toISOString();
    save(); render();
    if (rec.status !== 'playing') {
      var token = ++finishToken;
      setTimeout(function () { if (token === finishToken && route.name === 'game' && route.ctx === ctx) go('result', { ctx: ctx }); }, 1300);
    }
  }
  var finishToken = 0;

  function play(mode) {
    var ctx = todayCtx(mode);
    if (!inTable(ctx.idx)) { go('home'); return; }
    var rec = gameRec(ctx);
    if (rec && rec.status !== 'playing') go('result', { ctx: ctx });
    else go('game', { ctx: ctx });
  }

  function onAction(a, el) {
    switch (a) {
      case 'home': case 'back': go('home'); break;
      case 'help': go('help'); break;
      case 'settings': go('settings'); break;
      case 'install': go('install'); break;
      case 'plat': ui.platform = el.dataset.v; render(); break;
      case 'installNow':
        if (deferredInstall) { deferredInstall.prompt(); deferredInstall.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { S.addedAck = true; save(); toast('Yüklendi. Ana ekrandaki simgeden aç.'); } deferredInstall = null; render(); }); }
        break;
      case 'ackAdded':
        S.addedAck = true; save();
        if (!isStandalone()) toast('Harika! Bundan sonra oyunu ana ekrandaki simgeden aç.', 3200);
        if (!S.tutorial) { ui.tut = 0; ui.tutPick = []; ui.tutChecked = false; go('tutorial'); } else startRoute();
        break;
      case 'tutPick': {
        var i = +el.dataset.i, cur = ui.tutPick[i];
        ui.tutPick[i] = cur == null ? 2 : cur === 2 ? 1 : cur === 1 ? 0 : 2; render(); break;
      }
      case 'tutCheck': {
        var mk = tutMarks(ui.tut), good = 0;
        mk.forEach(function (m, k) { if (ui.tutPick[k] === m) good++; });
        ui.tutScore += good; ui.tutChecked = true; render(); break;
      }
      case 'tutNext':
        if (ui.tut < 2) { ui.tut++; ui.tutPick = []; ui.tutChecked = false; render(); var sc = $('.scroll'); if (sc) sc.scrollTop = 0; }
        else if (route.replay) go('home');
        else { S.tutorial = 'done'; S.tutorialScore = ui.tutScore + '/6'; save(); go('game', { ctx: { mode: 'mini' } }); }
        break;
      case 'tutSkip': S.tutorial = 'skipped'; save(); go('game', { ctx: { mode: 'mini' } }); break;
      case 'replayTut': ui.tut = 0; ui.tutPick = []; ui.tutChecked = false; ui.tutScore = 0; go('tutorial', { replay: true }); break;
      case 'key': addSymbol(+el.dataset.i); break;
      case 'slot': { var k = +el.dataset.i; if (ui.current[k] != null) { ui.current[k] = null; render(); } break; }
      case 'del': delSymbol(); break;
      case 'submit': submit(); break;
      case 'noteMode': ui.noteMode = !ui.noteMode; render(); break;
      case 'hideHint': S.seenNoteHint = true; save(); render(); break;
      case 'toResult': go('result', { ctx: route.ctx }); break;
      case 'viewBoard': go('game', { ctx: route.ctx }); break;
      case 'play': play(el.dataset.v); break;
      case 'share': doShare(route.ctx, false); break;
      case 'copyShare': doShare(route.ctx, true); break;
      case 'report': copyText(buildReport()).then(function (ok) { if (ok) toast('Rapor kopyalandı'); else showTextModal('Rapor', buildReport(), null); }); break;
      case 'toggleHC': S.hc = !S.hc; save(); render(); break;
      case 'closeModal': closeModal(); break;
    }
  }

  /* ---------- Başlat ---------- */
  function init() {
    app = document.getElementById('app');
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-a]');
      if (!el || el.disabled) return;
      onAction(el.dataset.a, el);
    });
    document.addEventListener('keydown', function (e) {
      if (route.name !== 'game' || e.metaKey || e.ctrlKey || e.altKey) return;
      var spec = specFor(route.ctx);
      if (/^[1-8]$/.test(e.key) && +e.key <= spec.symbols) { addSymbol(+e.key - 1); e.preventDefault(); }
      else if (e.key === 'Backspace') { delSymbol(); e.preventDefault(); }
      else if (e.key === 'Enter') { submit(); e.preventDefault(); }
    });
    window.addEventListener('resize', fitBoard);
    var lastDay = todayNum();
    setInterval(function () {
      var cds = document.querySelectorAll('.countdown'), txt = fmtCountdown(msToMidnight());
      for (var i = 0; i < cds.length; i++) cds[i].textContent = txt;
      var d = todayNum();
      if (d !== lastDay) {
        lastDay = d; S.opened[todayISO()] = true; save();
        if (route.name === 'home' || route.name === 'result') { go('home'); toast('Yeni gün, yeni kodlar!'); }
      }
    }, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { S.opened[todayISO()] = true; save(); if (route.name === 'home') render(); }
    });
    startRoute();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* çevrimdışı çalışmaz ama oyun çalışır */ });
    }
  }
  // Testler için salt-okunur iç bakış
  self.__kod = { state: function () { return S; }, report: buildReport, share: function (m) { return buildShare(m === 'mini' ? { mode: 'mini' } : todayCtx(m)); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
