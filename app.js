/* Kod Günü — Aşama 1 web prototipi. Tek sayfa, çerçevesiz JS. Tüm metinler Türkçe. */
(function () {
  'use strict';
  var C = self.KodCore, P = self.KOD_PUZZLES, CFG = self.KOD_CONFIG;
  var APP = CFG.appName || 'Kod Günü';              // uygulama adı tek yerden (config.js → appName)
  var APP_UP = APP.toLocaleUpperCase('tr');
  var STORE_KEY = 'kodgunu.v1';
  var APP_VERSION = CFG.version;
  var START = C.parseISO(CFG.startDate);
  var DAYS = Math.min(P.klasik.codes.length, P.tersine.puzzles.length, P.days || 1e9); // yayınlanmış gün sayısı (arşiv)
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
  /* Saat güvenliği: cihaz saati (a) çevrimiçiyken sunucu saatiyle doğrulanır, (b) hiçbir zaman en son görülen günden geriye gitmez.
   * Böylece saati ileri almak (sunucu doğrular) ya da geri almak (en son gün korunur) oyunu/seriyi bozmaz. Gece yarısı yerel saate göre döner. */
  var clockOffset = 0;            // ms: yalnızca cihaz saati sunucudan 2 dakikadan fazla saparsa uygulanır
  function rawNow() { return new Date(Date.now() + clockOffset); }
  function now() { return rawNow(); }
  function deviceDay() { return C.localDayNumber(rawNow()); }
  function todayNum() { var n = deviceDay(); return S && S.maxDay && n < S.maxDay ? S.maxDay : n; }
  function clockSuspect() { return clockOffset !== 0 || (S.maxDay && deviceDay() < S.maxDay); }
  function todayISO() { return C.isoFromDayNumber(todayNum()); }
  function dayIndex(num) { return num - START; } // 0 = 1. gün
  function fmtDate(num) { var d = new Date(num * 86400000); return d.getUTCDate() + ' ' + AY[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function fmtShort(num) { var d = new Date(num * 86400000); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
  function weekday(num) { return GUN[new Date(num * 86400000).getUTCDay()]; }
  function msToMidnight() { var d = new Date(todayNum() * 86400000), m = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); return Math.max(0, m - rawNow()); }
  function fmtCountdown(ms) { var s = Math.max(0, Math.floor(ms / 1000)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return [h, m, x].map(function (v) { return String(v).padStart(2, '0'); }).join(':'); }

  /* ---------- Kayıt ---------- */
  var memoryStore = null, storageOK = true;
  function freshState() {
    return { v: 1, created: todayISO(), addedAck: false, standalone: false, tutorial: null, tutorialScore: null,
      mini: null, days: {}, opened: {}, shares: 0, sharedGames: {}, hc: false, sound: true, haptics: true, maxDay: 0, seenNoteHint: false };
  }
  function parseState(raw) {
    try { var s = raw ? JSON.parse(raw) : null; return s && s.v === 1 ? s : null; } catch (e) { return null; }
  }
  function load() {
    try {
      var s = parseState(localStorage.getItem(STORE_KEY));
      if (s) return Object.assign(freshState(), s);
    } catch (e) { storageOK = false; }
    return freshState();
  }
  /* Aynı anda birden fazla açık örnek olabilir (ör. Brave sekmesi + ana ekran uygulaması; ikisi aynı kaydı paylaşır).
   * Her örnek kaydı açılışta bir kez okuduğu için, arkada kalan eski bir örnek yazınca diğerinin oyunlarını silerdi.
   * Bu yüzden yazmadan önce kayıttakini birleştiririz: hiçbir oyun, ilerleme ya da gün kaybolmaz. */
  function progress(rec) {
    if (!rec) return -1;
    return (rec.status && rec.status !== 'playing' ? 1000 : 0) + ((rec.guesses && rec.guesses.length) || (rec.tries && rec.tries.length) || 0);
  }
  function mergeFrom(o) {
    if (!o || o.v !== 1) return false;
    var changed = false;
    Object.keys(o.days || {}).forEach(function (iso) {
      var od = o.days[iso] || {};
      Object.keys(od).forEach(function (mode) {
        var mine = S.days[iso] && S.days[iso][mode];
        if (progress(od[mode]) > progress(mine)) { if (!S.days[iso]) S.days[iso] = {}; S.days[iso][mode] = od[mode]; changed = true; }
      });
    });
    if (progress(o.mini) > progress(S.mini)) { S.mini = o.mini; changed = true; }
    if (!S.tutorial && o.tutorial) { S.tutorial = o.tutorial; S.tutorialScore = o.tutorialScore; changed = true; }
    Object.keys(o.opened || {}).forEach(function (iso) { if (!S.opened[iso]) { S.opened[iso] = true; changed = true; } });
    S.sharedGames = S.sharedGames || {};
    Object.keys(o.sharedGames || {}).forEach(function (k) { if (!S.sharedGames[k]) { S.sharedGames[k] = o.sharedGames[k]; changed = true; } });
    if ((o.shares || 0) > (S.shares || 0)) { S.shares = o.shares; changed = true; }
    ['addedAck', 'standalone', 'seenNoteHint'].forEach(function (k) { if (o[k] && !S[k]) { S[k] = true; changed = true; } });
    if (o.created && (!S.created || o.created < S.created)) S.created = o.created;
    return changed;
  }
  function save() {
    try {
      mergeFrom(parseState(localStorage.getItem(STORE_KEY)));
      localStorage.setItem(STORE_KEY, JSON.stringify(S));
    }
    catch (e) { storageOK = false; memoryStore = JSON.stringify(S); }
  }
  var S = load();
  if (typeof S.sound !== 'boolean') S.sound = true;
  if (typeof S.haptics !== 'boolean') S.haptics = true;

  /* ---------- Ses ve titreşim ---------- */
  /* Kod Günü'nün imza sesi: "kilit açılıyor" fikri. Doğru = kısa bir tık + yukarı çıkan iki yumuşak nota (Mi5 → Si5, tam beşli);
   * yanlış = yumuşak, alçak, aşağı kayan "dum" (tiz değil, kulağı yormaz); zafer = tık-tık-tık + dört notalı yükselen arpej + parıltı.
   * Hepsi WebAudio ile üretilir (dosya yok), en fazla ~1 sn, ana ses kısık. */
  var Sfx = (function () {
    var ctx = null, unlocked = false, last = 0;
    var N = { E4: 329.63, G4: 392, B4: 493.88, D5: 587.33, E5: 659.25, Gs5: 830.61, B5: 987.77, E6: 1318.5, D3: 146.83, Fs3: 185, A3: 220, G3: 196 };
    function env(g, t0, a, d, peak) { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); }
    /** Yumuşak "çan-pluck": sinüs + hafif üçgen üst ton, kısa atak, üstel sönüm */
    function pluck(c, out, t0, f, dur, vol, slideTo) {
      var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), lp = c.createBiquadFilter();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f, t0); o2.frequency.setValueAtTime(f * 2, t0);
      if (slideTo) { o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur); o2.frequency.exponentialRampToValueAtTime(slideTo * 2, t0 + dur); }
      lp.type = 'lowpass'; lp.frequency.value = 3200;
      env(g, t0, 0.008, dur, vol); g2.gain.value = 0.22; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(out);
      o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.05); o2.stop(t0 + dur + 0.05);
    }
    /** Kilit "tık"ı: çok kısa bant geçiren gürültü */
    function tick(c, out, t0, vol, f) {
      var len = Math.floor(c.sampleRate * 0.03), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0), seed = 7;
      for (var i = 0; i < len; i++) { seed = (seed * 16807) % 2147483647; d[i] = ((seed / 2147483647) * 2 - 1) * Math.pow(1 - i / len, 3); }
      var s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f || 2400; bp.Q.value = 2.5; g.gain.value = vol;
      s.connect(bp); bp.connect(g); g.connect(out); s.start(t0);
    }
    var SOUNDS = {
      // doğru (tek doğru hamle / doğru yer): tık + Mi5 → Si5
      ok: function (c, o, t) { tick(c, o, t, 0.32); pluck(c, o, t + 0.02, N.E5, 0.22, 0.34); pluck(c, o, t + 0.115, N.B5, 0.34, 0.30); },
      // yanlış: alçak, yumuşak, aşağı kayan iki "dum"
      bad: function (c, o, t) { pluck(c, o, t, N.A3, 0.2, 0.42, N.G3 * 0.96); pluck(c, o, t + 0.14, N.Fs3, 0.3, 0.4, N.D3); },
      // geçersiz giriş: çok kısa, alçak tık
      nope: function (c, o, t) { pluck(c, o, t, N.G3, 0.1, 0.3, N.D3 * 1.1); },
      // ara tahmin: yumuşak tek nota; ne kadar çok doğru yer, o kadar tiz (0..3)
      step: function (c, o, t, k) { tick(c, o, t, 0.18, 1800); pluck(c, o, t + 0.01, [N.G4, N.B4, N.D5, N.E5][Math.min(3, k || 0)], 0.18, 0.26); },
      // zafer: üç tık, Mi-Sol#-Si-Mi yükselen arpej, parıltı
      win: function (c, o, t) {
        tick(c, o, t, 0.25, 2000); tick(c, o, t + 0.07, 0.25, 2400); tick(c, o, t + 0.14, 0.3, 2900);
        [N.E5, N.Gs5, N.B5, N.E6].forEach(function (f, i) { pluck(c, o, t + 0.24 + i * 0.1, f, i === 3 ? 0.55 : 0.28, 0.3); });
        pluck(c, o, t + 0.24 + 3 * 0.1, N.E6 * 2, 0.35, 0.07);
      },
      // kayıp: "bad"den biraz uzun, sakin
      lose: function (c, o, t) { pluck(c, o, t, N.A3, 0.24, 0.4, N.G3 * 0.95); pluck(c, o, t + 0.17, N.Fs3, 0.3, 0.38, N.D3 * 1.02); pluck(c, o, t + 0.36, N.D3, 0.45, 0.34, N.D3 * 0.9); }
    };
    function mk(c) { var g = c.createGain(); g.gain.value = 0.8; g.connect(c.destination); return g; }
    function ensure() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch (e) { ctx = null; }
      return ctx;
    }
    /** İlk kullanıcı dokunuşunda sesi aç (iOS/Android otomatik çalma kuralı) */
    function unlock() {
      var c = ensure(); if (!c) return;
      if (c.state === 'suspended' && c.resume) c.resume();
      if (!unlocked) { // sessiz bir tampon çal: iOS'u uyandırır
        try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); unlocked = true; } catch (e) { /* yoksay */ }
      }
    }
    function play(name, arg) {
      if (!S.sound) return;
      (self.__sfxLog = self.__sfxLog || []).push(name);
      var c = ensure(); if (!c || !SOUNDS[name]) return;
      if (c.state === 'suspended' && c.resume) c.resume();
      var nowMs = Date.now(); if (nowMs - last < 40 && name === 'nope') return; last = nowMs;
      try { SOUNDS[name](c, mk(c), c.currentTime + 0.01, arg); } catch (e) { /* ses hatası oyunu bozmasın */ }
    }
    /** Test/önizleme: sesi çevrimdışı işle, örnekleri döndür */
    function render(name, arg) {
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return Promise.resolve(null);
      var c = new OAC(1, 44100 * 1.4, 44100);
      SOUNDS[name](c, mk(c), 0.01, arg);
      return c.startRendering().then(function (buf) { return { rate: buf.sampleRate, data: Array.prototype.slice.call(buf.getChannelData(0)) }; });
    }
    return { unlock: unlock, play: play, render: render, names: Object.keys(SOUNDS) };
  })();
  var HAPTIC = { ok: [18, 40, 28], bad: [70, 50, 70], nope: [40], step: [12], win: [20, 40, 20, 40, 20, 40, 70], lose: [80, 60, 80, 60, 120] };
  function buzz(name) {
    if (!S.haptics) return;
    (self.__hapticLog = self.__hapticLog || []).push(name);
    if (!navigator.vibrate) return;
    try { navigator.vibrate(HAPTIC[name] || 20); } catch (e) { /* yoksay */ }
  }
  /** Ses + titreşim birlikte */
  function fx(name, arg) { Sfx.play(name, arg); buzz(name); }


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

  function syncDay() { var n = deviceDay(); if (n > (S.maxDay || 0)) { S.maxDay = n; save(); } }
  /** Sunucu saatiyle karşılaştır (aynı sitenin HEAD yanıtındaki Date başlığı). Çevrimdışıysa sessizce vazgeçer. */
  function probeClock() {
    if (!/^https?:$/.test(location.protocol) || !window.fetch) return Promise.resolve();
    var ac = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ac) ac.abort(); }, 5000), t0 = Date.now();
    return fetch(location.pathname + '?probe=' + t0, { method: 'HEAD', cache: 'no-store', signal: ac ? ac.signal : undefined }).then(function (res) {
      clearTimeout(to);
      var h = res.headers.get('date'), srv = h ? Date.parse(h) : NaN; if (isNaN(srv)) return;
      var t1 = Date.now(), diff = (srv + 500) - (t0 + t1) / 2;   // Date başlığı saniye çözünürlüklü
      clockOffset = Math.abs(diff) > 120000 ? diff : 0;
      S.maxDay = deviceDay();   // sunucu doğrulaması en son görülen günü de düzeltir (geri de gidebilir)
      save();
    }).catch(function () { clearTimeout(to); });
  }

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
      APP_UP + ' rapor',
      'Oynanan günler: ' + (playedDays.length ? playedDays.join(', ') : '-'),
      'Açılan günler: ' + (openedDays.length ? openedDays.join(', ') : '-'),
      'Paylaşım: ' + S.shares + (S.shares ? ' (' + shareGames + ' farklı oyun)' : ''),
      'Mini: ' + miniLine,
      'Klasik: ' + k.n + ' oyun (' + k.w + ' çözüldü' + (k.half ? ', ' + k.half + ' yarım' : '') + ')',
      'Tersine: ' + t.n + ' oyun (' + t.w + ' çözüldü' + (t.half ? ', ' + t.half + ' yarım' : '') + ')',
      'Seri: ' + streak() + ' gün',
      'Öğretici: ' + (S.tutorial === 'done' ? 'tamamlandı' + (S.tutorialScore ? ' (' + S.tutorialScore + ' doğru)' : '') : S.tutorial === 'skipped' ? 'atlandı' : 'yok'),
      'Ana ekrandan açıldı: ' + (S.standalone ? 'evet' : 'hayır'),
      'Ses/titreşim: ' + (S.sound ? 'açık' : 'kapalı') + ' / ' + (S.haptics ? 'açık' : 'kapalı'),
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
    if (ctx.mode === 'mini') head = APP_UP + ' • Mini (ilk oyun)';
    else head = APP_UP + ' #' + n + ' • ' + (ctx.mode === 'klasik' ? 'Klasik' : 'Tersine');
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
  function canShareFiles(file) { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { return false; } }
  /** Paylaş: kart görseli + metin (navigator.share files) → yalnız metin → panoya kopyala */
  function doShare(ctx, viaCopyOnly) {
    var text = buildShare(ctx), key = ctx.mode + ':' + (ctx.iso || 'mini');
    var mobileShare = !!(navigator.share && (IS_IOS || IS_ANDROID));
    if (viaCopyOnly || !(mobileShare || (navigator.share && navigator.canShare))) { fallbackCopy(text, key); return; }
    function done() { countShare(key); toast('Paylaşıldı'); render(); }
    function textOnly() {
      if (!mobileShare) { fallbackCopy(text, key); return; }
      navigator.share({ text: text }).then(done, function (e) { if (e && e.name === 'AbortError') return; fallbackCopy(text, key); });
    }
    cardBlob(ctx).then(function (blob) {
      var file = null; try { file = blob ? fileFor(blob, ctx) : null; } catch (e) { file = null; }
      if (file && canShareFiles(file)) {
        navigator.share({ files: [file], text: text }).then(done, function (e) { if (e && e.name === 'AbortError') return; textOnly(); });
      } else textOnly();
    }, textOnly);
  }
  /** Görsel olarak kaydet: PNG indir (iPhone'da paylaşım menüsünden "Görüntüyü Kaydet") */
  function saveCard(ctx) {
    cardBlob(ctx).then(function (blob) {
      if (!blob) { toast('Görsel oluşturulamadı'); return; }
      var file = fileFor(blob, ctx);
      if (IS_IOS && canShareFiles(file)) { navigator.share({ files: [file] }).catch(function () { /* vazgeçti */ }); return; }
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = file.name; a.style.display = 'none'; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast(IS_ANDROID ? 'Görsel kaydedildi (İndirilenler klasörü)' : 'Görsel kaydedildi');
    });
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

  /* ---------- Sonuç kartı (görsel) ---------- */
  var SITE_URL = 'https://ebubekirciftel.github.io/Kod-Gunu/';
  var CARD_SHOW_SYMBOLS = false; // true: karoların içinde semboller de görünür (oyunu bilmeyene ipucu verir, bu yüzden kapalı)
  var CARD_W = 1080, CARD_H = 1350;
  var SYM_COLORS = ['#FF6B7A', '#4BA3FF', '#FFC44D', '#B794F6', '#3DDC97', '#FF8B3D', '#FF7AC8', '#5ED3F3'];
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  var SYM_CANVAS = [
    'M12 3.4a8.6 8.6 0 1 1 0 17.2a8.6 8.6 0 1 1 0-17.2Z', 'M7 4.6h10a2.4 2.4 0 0 1 2.4 2.4v10a2.4 2.4 0 0 1-2.4 2.4H7a2.4 2.4 0 0 1-2.4-2.4V7A2.4 2.4 0 0 1 7 4.6Z'
  ].concat(SYM_PATHS.slice(2).map(function (p) { return p.replace(/^<path d="/, '').replace(/"\/>$/, ''); }));
  function drawSym(g, i, cx, cy, size, color) {
    var p = new Path2D(SYM_CANVAS[i]); g.save(); g.translate(cx - size / 2, cy - size / 2); g.scale(size / 24, size / 24); g.fillStyle = color; g.fill(p); g.restore();
  }
  /** Karo: 2 = doğru yer (dolu renk + ✓), 1 = yanlış yer (kesik çerçeve + ↔), 0 = yok (soluk + ✕). Renk körü dostu: işaret şekille de ayrılır. */
  function drawMarkTile(g, x, y, s, mark, sy) {
    var ok = S.hc ? '#FF9F1C' : '#2EE9C2', mid = S.hc ? '#3FA7FF' : '#FFC44D', ink = '#04221B', cx = x + s / 2, cy = y + s / 2;
    g.save();
    if (mark === 2) {
      rr(g, x, y, s, s, s * .24); var gr = g.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, ok); gr.addColorStop(1, S.hc ? '#E08500' : '#17C8A5'); g.fillStyle = gr; g.fill();
    } else if (mark === 1) {
      rr(g, x, y, s, s, s * .24); g.fillStyle = S.hc ? 'rgba(63,167,255,.22)' : 'rgba(255,196,77,.2)'; g.fill();
      g.lineWidth = s * .055; g.strokeStyle = mid; g.setLineDash([s * .17, s * .1]); g.lineCap = 'round'; rr(g, x + s * .03, y + s * .03, s * .94, s * .94, s * .22); g.stroke(); g.setLineDash([]);
    } else if (mark === 0) {
      rr(g, x, y, s, s, s * .24); g.fillStyle = 'rgba(243,247,246,.05)'; g.fill();
      g.lineWidth = s * .03; g.strokeStyle = 'rgba(243,247,246,.22)'; rr(g, x + 2, y + 2, s - 4, s - 4, s * .22); g.stroke();
    } else if (mark === 'bad') { // Tersine: yanlış deneme
      rr(g, x, y, s, s, s * .24); g.fillStyle = 'rgba(255,107,122,.2)'; g.fill(); g.lineWidth = s * .05; g.strokeStyle = '#FF6B7A'; rr(g, x + 3, y + 3, s - 6, s - 6, s * .22); g.stroke();
    } else { // boş
      g.lineWidth = s * .03; g.strokeStyle = 'rgba(243,247,246,.14)'; g.setLineDash([s * .1, s * .09]); rr(g, x + 2, y + 2, s - 4, s - 4, s * .22); g.stroke();
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (CARD_SHOW_SYMBOLS && sy != null) drawSym(g, sy, cx, cy, s * .52, mark === 0 ? 'rgba(255,255,255,.35)' : SYM_COLORS[sy]);
    else {
      g.lineWidth = s * .09;
      if (mark === 2) { g.strokeStyle = ink; g.beginPath(); g.moveTo(cx - s * .2, cy + s * .01); g.lineTo(cx - s * .05, cy + s * .16); g.lineTo(cx + s * .22, cy - s * .15); g.stroke(); }
      else if (mark === 1) { g.strokeStyle = mid; g.lineWidth = s * .075; g.beginPath(); g.moveTo(cx - s * .2, cy - s * .08); g.lineTo(cx + s * .2, cy - s * .08); g.moveTo(cx + s * .1, cy - s * .18); g.lineTo(cx + s * .2, cy - s * .08); g.lineTo(cx + s * .1, cy + s * .02);
        g.moveTo(cx + s * .2, cy + s * .14); g.lineTo(cx - s * .2, cy + s * .14); g.moveTo(cx - s * .1, cy + s * .04); g.lineTo(cx - s * .2, cy + s * .14); g.lineTo(cx - s * .1, cy + s * .24); g.stroke(); }
      else if (mark === 0) { g.strokeStyle = 'rgba(243,247,246,.3)'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(cx - s * .13, cy - s * .13); g.lineTo(cx + s * .13, cy + s * .13); g.moveTo(cx + s * .13, cy - s * .13); g.lineTo(cx - s * .13, cy + s * .13); g.stroke(); }
      else if (mark === 'bad') { g.strokeStyle = '#FF6B7A'; g.lineWidth = s * .08; g.beginPath(); g.moveTo(cx - s * .15, cy - s * .15); g.lineTo(cx + s * .15, cy + s * .15); g.moveTo(cx + s * .15, cy - s * .15); g.lineTo(cx - s * .15, cy + s * .15); g.stroke(); }
    }
    g.restore();
  }
  function cardData(ctx) {
    var rec = gameRec(ctx), spec = specFor(ctx), won = rec.status === 'won', n = ctx.idx + 1;
    var d = { won: won, mode: ctx.mode };
    d.modeLabel = ctx.mode === 'mini' ? 'MİNİ · ISINMA' : (ctx.mode === 'klasik' ? 'KLASİK' : 'TERSİNE') + ' · #' + n;
    d.date = ctx.iso ? fmtDate(C.parseISO(ctx.iso)) : '';
    if (ctx.mode === 'tersine') {
      d.title = won ? 'Buldum!' : 'Bu sefer olmadı';
      d.sub = won ? rec.tries.length + '. denemede' : 'Üç deneme bitti';
      d.rows = rec.tries.map(function (tr) { return new Array(spec.slots).fill(sameCode(tr.code, spec.solution) ? 2 : 'bad'); });
      d.totalRows = spec.maxTries;
    } else {
      d.title = won ? 'Çözdüm!' : 'Bu sefer olmadı';
      d.sub = won ? rec.guesses.length + ' tahminde' : 'Son hamlede ' + rec.remaining + ' olasılık kalmıştı';
      d.rows = rec.guesses.map(function (g) { return C.feedback(spec.secret, g); });
      d.symRows = rec.guesses;
      d.totalRows = spec.maxGuesses;
    }
    d.slots = spec.slots;
    return d;
  }
  /** Kartı canvas'a çizer (1080×1350). */
  function drawCard(ctx) {
    var d = cardData(ctx), cv = document.createElement('canvas'); cv.width = CARD_W; cv.height = CARD_H; var g = cv.getContext('2d');
    var accent = '#2EE9C2', H = 'Outfit, -apple-system, "Segoe UI", Roboto, sans-serif';
    g.fillStyle = '#070B0C'; g.fillRect(0, 0, CARD_W, CARD_H);
    var gl = g.createRadialGradient(CARD_W / 2, -80, 40, CARD_W / 2, -80, 900); gl.addColorStop(0, 'rgba(46,233,194,.30)'); gl.addColorStop(1, 'rgba(46,233,194,0)'); g.fillStyle = gl; g.fillRect(0, 0, CARD_W, CARD_H);
    var gl2 = g.createRadialGradient(CARD_W / 2, CARD_H + 100, 40, CARD_W / 2, CARD_H + 100, 800); gl2.addColorStop(0, d.won ? 'rgba(46,233,194,.14)' : 'rgba(255,107,122,.10)'); gl2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl2; g.fillRect(0, 0, CARD_W, CARD_H);
    // çerçeve
    g.lineWidth = 3; g.strokeStyle = 'rgba(243,247,246,.1)'; rr(g, 30, 30, CARD_W - 60, CARD_H - 60, 56); g.stroke();
    // logo + ad
    g.save(); g.translate(86, 84); g.scale(2.1, 2.1);
    g.fillStyle = '#121A1C'; rr(g, 0, 0, 48, 48, 12); g.fill();
    g.fillStyle = '#FF6B7A'; g.beginPath(); g.arc(16, 16, 6, 0, 7); g.fill();
    g.fillStyle = '#4BA3FF'; rr(g, 26.5, 10.5, 11, 11, 2); g.fill();
    g.fillStyle = '#FFC44D'; g.beginPath(); g.moveTo(16, 26); g.lineTo(22.6, 37.4); g.lineTo(9.4, 37.4); g.fill();
    g.fillStyle = '#B794F6'; g.beginPath(); g.moveTo(32, 25.4); g.lineTo(38.6, 32); g.lineTo(32, 38.6); g.lineTo(25.4, 32); g.fill();
    g.restore();
    g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#F3F7F6'; g.font = '700 74px ' + H; g.fillText(APP, 210, 150);
    g.fillStyle = 'rgba(243,247,246,.55)'; g.font = '500 32px ' + H; g.fillText('Günlük kod kırma', 212, 192);
    // mod etiketi + tarih
    g.textAlign = 'center'; g.font = '700 38px ' + H; var tw = g.measureText(d.modeLabel).width + 70;
    rr(g, CARD_W / 2 - tw / 2, 240, tw, 72, 36); g.fillStyle = 'rgba(46,233,194,.14)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(46,233,194,.4)'; g.stroke();
    g.fillStyle = accent; g.fillText(d.modeLabel, CARD_W / 2, 290);
    if (d.date) { g.fillStyle = 'rgba(243,247,246,.5)'; g.font = '500 32px ' + H; g.fillText(d.date, CARD_W / 2, 350); }
    // başlık + skor
    g.fillStyle = d.won ? accent : '#F3F7F6'; g.font = '700 100px ' + H; g.fillText(d.title, CARD_W / 2, 462);
    g.fillStyle = d.won ? '#F3F7F6' : 'rgba(243,247,246,.6)'; g.font = '600 52px ' + H; g.fillText(d.sub, CARD_W / 2, 528);
    // tahmin ızgarası (ortalı; dolu satırlar)
    var rows = d.rows.length, shown = d.mode === 'tersine' ? d.totalRows : rows, AV = 610;
    var ts = Math.min(136, Math.floor(AV / (shown + (shown - 1) * .14))), gap = Math.round(ts * .14), gw = d.slots * ts + (d.slots - 1) * gap;
    var gh = shown * ts + (shown - 1) * gap, top = 590 + Math.max(0, (AV - gh) / 2);
    for (var r = 0; r < shown; r++) for (var c = 0; c < d.slots; c++) {
      var x = (CARD_W - gw) / 2 + c * (ts + gap), y = top + r * (ts + gap);
      drawMarkTile(g, x, y, ts, r < rows ? d.rows[r][c] : 'empty', d.symRows && r < rows ? d.symRows[r][c] : null);
    }
    // alt bilgi
    g.textAlign = 'center'; g.fillStyle = 'rgba(243,247,246,.6)'; g.font = '500 36px ' + H; g.fillText('Sen de çöz', CARD_W / 2, 1245);
    g.fillStyle = accent; g.font = '700 38px ' + H; g.fillText(SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''), CARD_W / 2, 1292);
    return cv;
  }
  var cardCache = { key: '', blob: null, promise: null };
  function cardKey(ctx) { var rec = gameRec(ctx); return [ctx.mode, ctx.iso || 'mini', rec && rec.status, rec && ((rec.guesses || rec.tries || []).length), S.hc ? 1 : 0].join('|'); }
  function cardReady() { // yazı tipi yüklenmeden çizme
    try { return document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 40px Outfit'), new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve(); } catch (e) { return Promise.resolve(); }
  }
  function cardBlob(ctx) {
    var key = cardKey(ctx);
    if (cardCache.key === key && cardCache.promise) return cardCache.promise;
    cardCache.key = key; cardCache.blob = null;
    cardCache.promise = cardReady().then(function () {
      var cv = drawCard(ctx);
      return new Promise(function (res) { cv.toBlob(function (b) { cardCache.blob = b; res(b); }, 'image/png'); });
    });
    return cardCache.promise;
  }
  function fileFor(blob, ctx) { return new File([blob], 'kod-gunu-' + (ctx.mode === 'mini' ? 'mini' : ctx.mode + '-' + (ctx.idx + 1)) + '.png', { type: 'image/png' }); }
  /** Önizlemeyi sonuç ekranına koy ve paylaşımı hazırla (blob önceden hazır olsun: paylaş düğmesi anında çalışsın) */
  function mountCardPreview(ctx) {
    var box = $('#cardPreview'); if (!box) return;
    cardReady().then(function () {
      var b2 = $('#cardPreview'); if (!b2 || route.name !== 'result') return;
      var cv = drawCard(ctx); cv.className = 'card-cv'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Sonuç kartı'); b2.innerHTML = ''; b2.appendChild(cv);
    });
    cardBlob(ctx);
  }

  /* ---------- Bildirim ---------- */
  var toastTimer;
  function toast(msg, ms) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.style.display = 'none'; }, ms || 2200);
  }

  /* ---------- Yönlendirme ---------- */
  var FIRST_RUN_GATE = true; // true: yeni kullanıcı önce "ana ekrana ekle" yönergesini görür (kaydın kaybolmaması için); false: doğrudan öğretici
  var route = { name: 'home' };
  var ui = { current: [], noteMode: false, reveal: -1, msg: '', msgType: '', tut: 0, tutPick: [], tutChecked: false, tutScore: 0, tutSeen: {}, tutFocus: -1, tutPhase: 0, tutGreenTries: 0, tutMsg: '', platform: IS_ANDROID ? 'android' : 'ios', badClues: [] };
  function go(name, extra) { route = Object.assign({ name: name }, extra || {}); ui.current = []; ui.noteMode = false; ui.reveal = -1; ui.msg = ''; ui.badClues = []; render(); var sc = $('.scroll'); if (sc) sc.scrollTop = 0; }
  function startRoute() {
    if (isStandalone()) { S.standalone = true; S.addedAck = true; }
    syncDay(); S.opened[todayISO()] = true; save();
    if (FIRST_RUN_GATE && !S.addedAck) return go('gate');
    if (!S.tutorial) { resetTut(); return go('tutorial'); }
    if (S.mini && S.mini.status === 'playing') return go('game', { ctx: { mode: 'mini' } }); // eski sürümde yarım kalan ısınma
    go('home');
  }
  /** Öğretici bitince (ya da atlanınca): doğrudan bugünün Klasik bulmacası; bugün bulmaca yoksa ana sayfa. */
  function afterTutorial() {
    var ctx = todayCtx('klasik');
    if (inTable(ctx.idx)) go('game', { ctx: ctx }); else go('home');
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
        '<li><span>Ana ekrandaki <b>' + APP + '</b> simgesinden aç ve hep oradan oyna.</span></li></ol>' +
        '<div class="warnbox"><b>Neden şart?</b> Safari, ana ekrana eklenmemiş sitelerin kaydını birkaç gün kullanılmazsa silebilir. Seri ve raporun kaybolmasın diye oyunu ana ekrandan açmalısın. Safari’de oynadıkların ana ekrandaki uygulamaya taşınmaz.</div>';
    } else {
      html += (deferredInstall ? '<button class="btn mt8" data-a="installNow">Oyunu yükle</button><p class="small muted center mt8" style="margin-bottom:12px">Düğme çalışmazsa aşağıdaki adımları izle.</p>' : '') +
        '<ol class="steps">' +
        '<li><span>Bu bağlantıyı <b>Chrome</b>’da aç. (WhatsApp içinden açıldıysa sağ üstteki <span class="ico-inline">' + ICON.dots + '</span> menüden “Chrome’da aç”.)</span></li>' +
        '<li><span>Sağ üstteki <b>⋮</b> menüye dokun.</span></li>' +
        '<li><span><b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seç.</span></li>' +
        '<li><span>Açılan pencerede <b>Yükle</b> / <b>Ekle</b>’ye dokun.</span></li>' +
        '<li><span>Ana ekrandaki <b>' + APP + '</b> simgesinden aç ve hep oradan oyna.</span></li></ol>' +
        '<div class="warnbox"><b>Neden şart?</b> Seri ve raporun telefonda saklanır. Ana ekrandan açınca kayıt güvende kalır ve oyun internetsiz de çalışır.</div>';
    }
    return html;
  }

  function screenGate() {
    return '<div class="screen">' + topbar('Hoş geldin') + '<div class="scroll tut">' +
      '<div class="center" style="margin:6px 0 14px">' + LOGO.replace('class="logo"', 'class="logo" style="width:64px;height:64px"') + '</div>' +
      '<h2 class="center">Önce ana ekrana ekle</h2>' +
      '<p class="center">' + APP + ' her gün yeni bir kod verir. Kaydın kaybolmasın diye testte oyunu <b style="color:var(--text)">ana ekrandan</b> açman gerekiyor. Bir dakikanı alır.</p>' +
      installSteps() +
      '<button class="btn mt20" data-a="ackAdded">Ekledim, devam et</button>' +
      '<p class="small dim center mt12">Bilgisayardaysan da bu düğmeyle devam edebilirsin.</p>' +
      '</div></div>';
  }

  function screenInstall() {
    return '<div class="screen">' + topbar('Ana ekrana ekle', { back: 'back' }) + '<div class="scroll tut">' +
      (isStandalone() ? '<div class="explain" style="margin-top:0"><b>Tamam:</b> ' + APP + ' şu an ana ekrandan açık. Bir şey yapmana gerek yok.</div>' : '') +
      installSteps() + '</div></div>';
  }

  /* Öğretici: 3 kısa adım. 1) dokunarak öğren  2) sen işaretle  3) tekrarlı semboller (rehberli) */
  var TUT = [
    { secret: [4, 0, 2], guess: [4, 1, 0] },   // 1. adım: yıldız yeşil, kare soluk, daire sarı
    { secret: [3, 1, 5], guess: [1, 0, 5] },   // 2. adım: sarı, soluk, yeşil
    { secret: [4, 2, 0], guess: [2, 2, 4] }    // 3. adım: soluk, yeşil, sarı (iki üçgen, kodda tek)
  ];
  function tutMarks(i) { return C.feedback(TUT[i].secret, TUT[i].guess); }
  function cap(s) { return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1); }
  /** Bir tahmin sembolünün neden o renk olduğu (kısa, bozuk ek yok: "Yıldız · ..."). */
  function tutWhy(st, k) {
    var t = TUT[st], m = tutMarks(st)[k], nm = '<b>' + cap(SYM_NAMES[t.guess[k]]) + '</b> · ';
    if (m === 2) return nm + 'tam yerinde → <b>yeşil</b>';
    if (m === 1) return nm + 'kodda var ama başka sırada → <b>sarı</b>';
    if (st === 2 && k === 0) return nm + 'kodda tek üçgen vardı, o da doğru yerdeki üçgene gitti → <b>soluk</b>';
    return nm + 'kodda yok → <b>soluk</b>';
  }
  function stockChips(st, spent) {
    // Gizli koddaki semboller "stok" olarak: harcananlar üstü çizili
    var t = TUT[st];
    return '<div class="stock"><span class="stock-l">Kodda:</span>' + t.secret.map(function (s, i) {
      var gone = spent.indexOf(s) >= 0;
      return '<span class="chip' + (gone ? ' gone' : '') + '">' + sym(s) + '<i>' + (gone ? 'harcandı' : '×1') + '</i></span>';
    }).join('') + '</div>';
  }
  function resetTut() { ui.tut = 0; ui.tutPick = []; ui.tutChecked = false; ui.tutScore = 0; ui.tutSeen = {}; ui.tutFocus = -1; ui.tutPhase = 0; ui.tutGreenTries = 0; ui.tutMsg = ''; }
  function tutLegend() {
    return '<div class="legend" style="padding-top:12px"><span><i class="l2"></i>yeşil: doğru yer</span><span><i class="l1"></i>sarı: yanlış yer</span><span><i class="l0"></i>soluk: yok</span></div>';
  }
  function screenTutorial() {
    var st = ui.tut, body = '', t = TUT[st], marks = tutMarks(st), checked = ui.tutChecked, phase = ui.tutPhase;
    var dots = '<div class="steps-dots">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var kick = '<div class="kicker">Nasıl oynanır · ' + (st + 1) + '/3</div>';
    var secretRow = function (hl) {
      return '<div class="demo-label">Gizli kod (örnek)</div><div class="mark-pick">' + t.secret.map(function (s, i) { return tile(s, null, hl === i ? 'hl' : (hl === 'gone' + i ? 'spent' : '')); }).join('') + '</div>';
    };
    if (st === 0) {
      var f = ui.tutFocus, seen = Object.keys(ui.tutSeen).length, hl = -1;
      if (f >= 0) { if (marks[f] === 2) hl = f; else if (marks[f] === 1) hl = t.secret.indexOf(t.guess[f]); }
      body = kick + '<h2 class="mt8">Gizli kodu bul</h2>' +
        '<p>Her gün gizli bir sembol dizisi var. Sen tahmin yazarsın, oyun <b style="color:var(--text)">her sembolü</b> renkle işaretler. Aşağıdaki tahminin her sembolüne dokun:</p>' +
        '<div class="demo" style="--tile:54px">' + secretRow(hl) +
        '<div class="demo-label mt8">Tahmin · dokun</div><div class="mark-pick">' + t.guess.map(function (s, i) {
          return '<div><button data-a="tutLearn" data-i="' + i + '" aria-label="' + (i + 1) + '. sembol, nedenini göster">' + tile(s, marks[i], f === i ? 'foc' : '') + '</button><div class="pickcap" style="color:' + (ui.tutSeen[i] ? 'var(--accent)' : '') + '">' + (ui.tutSeen[i] ? '✓ gördün' : 'dokun') + '</div></div>';
        }).join('') + '</div></div>' + tutLegend() +
        '<div class="explain tut-why" aria-live="polite"><div>' + (f >= 0 ? tutWhy(0, f) : 'Bir sembole dokun, neden o renk olduğunu gör.') + '</div></div>';
    } else if (st === 1) {
      body = kick + '<h2 class="mt8">Şimdi sen işaretle</h2>' +
        '<p>Gizli kodu bu sefer görüyorsun. Tahmindeki her sembole dokun, rengini seç: yeşil → sarı → soluk (dokundukça döner).</p>' +
        '<div class="demo" style="--tile:54px">' + secretRow(-1) + '<div class="demo-label mt8">Tahmin · dokunarak seç</div>' + pickRow(st, checked) + '</div>' + tutLegend();
      if (checked) body += tutLines(st);
    } else {
      var spent = phase >= 1 ? [2] : [];
      body = kick + '<h2 class="mt8">Aynı sembol iki kez</h2>';
      if (phase === 0) {
        body += '<p>Kodda <b style="color:var(--text)">tek</b> üçgen var ama tahminde <b style="color:var(--text)">iki</b>. Kural: <b style="color:var(--text)">önce doğru yerdekiler sayılır.</b> Hangi sembol tam yerinde? Ona dokun.</p>' +
          '<div class="demo" style="--tile:54px">' + secretRow(-1) + stockChips(2, []) + '<div class="demo-label mt8">Tahmin · yeşil olanı bul</div><div class="mark-pick">' +
          t.guess.map(function (s, i) { return '<div><button data-a="tutGreen" data-i="' + i + '" aria-label="' + (i + 1) + '. sembol">' + tile(s, null) + '</button><div class="pickcap">dokun</div></div>'; }).join('') + '</div></div>' +
          (ui.tutMsg ? '<div class="explain" style="border-color:var(--danger);color:var(--text)">' + ui.tutMsg + '</div>' : '');
      } else {
        body += '<p>Doğru! Üçgen yerinde → <b style="color:var(--text)">yeşil</b> oldu ve kodun tek üçgenini <b style="color:var(--text)">harcadı</b>. Şimdi kalan ikisini soldan sağa işaretle: kodda o sembolden <b style="color:var(--text)">kopya kaldıysa sarı</b>, kalmadıysa <b style="color:var(--text)">soluk</b>.</p>' +
          '<div class="demo" style="--tile:54px">' + secretRow(checked ? -1 : 'gone1') + stockChips(2, spent) + '<div class="demo-label mt8">Tahmin · kalanları işaretle</div>' + pickRow(st, checked) + '</div>';
        if (checked) body += tutLines(st) +
          '<div class="explain"><b>Not aracı:</b> Oyunda <b>✎ Not</b>’a dokunup sembole bastıkça durumu döner: <b>olabilir → yok ✕ → kesin ✓</b>. Elediklerini işaretlemek işini kolaylaştırır.</div>';
      }
    }
    var btn, nPick = ui.tutPick.filter(function (x, i) { return x != null && !(st === 2 && i === 1); }).length, need = st === 1 ? 3 : 2;
    if (st === 0) btn = seen >= 3 ? '<button class="btn" data-a="tutNext">İleri</button>' : '<button class="btn" data-a="tutNext" disabled>Dokun ve öğren (' + seen + '/3)</button>';
    else if (st === 2 && phase === 0) btn = '<button class="btn" data-a="tutNext" disabled>Önce yeşil olanı bul</button>';
    else if (!checked) btn = '<button class="btn" data-a="tutCheck" ' + (nPick === need ? '' : 'disabled') + '>Kontrol et</button>';
    else btn = '<button class="btn" data-a="tutNext">' + (st === 2 ? (route.replay ? 'Bitir' : 'Mini oyuna başla') : 'İleri') + '</button>';
    var skip = route.replay ? '' : (st < 2 ? '<button class="linkbtn" data-a="tutSkip">Öğreticiyi atla</button>' : '');
    return '<div class="screen">' + topbar('Nasıl oynanır', route.replay ? { back: 'home' } : {}) + '<div class="scroll tut">' + dots + body + '</div>' +
      '<div class="dock">' + btn + '<div class="center">' + skip + '</div></div></div>';
  }
  function pickRow(st, checked) {
    var t = TUT[st], marks = tutMarks(st);
    return '<div class="mark-pick">' + t.guess.map(function (s, i) {
      var pick = ui.tutPick[i], locked = checked || (st === 2 && i === 1);
      var shown = checked ? marks[i] : pick;
      var cap2 = checked ? (pick === marks[i] ? '✓ doğru' : '✗ ' + MARK_NAMES[marks[i]]) : (pick == null ? 'seç' : MARK_NAMES[pick]);
      var good = checked && pick === marks[i];
      return '<div><button data-a="tutPick" data-i="' + i + '" ' + (locked ? 'disabled' : '') + ' aria-label="' + (i + 1) + '. sembolün işaretini değiştir">' + tile(s, shown == null ? null : shown) + '</button><div class="pickcap" style="color:' + (checked ? (good ? 'var(--accent)' : 'var(--danger)') : '') + '">' + cap2 + '</div></div>';
    }).join('') + '</div>';
  }
  function tutLines(st) {
    return '<div class="explain tut-why">' + [0, 1, 2].map(function (k) { return '<div>' + tutWhy(st, k) + '</div>'; }).join('') + '</div>';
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
    var back = 'home';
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
      html += '<div class="explain"><b>Isınma bitti.</b> Günün iki oyunu seni bekliyor: <b>Klasik</b> (8 sembol, 6 hak) ve <b>Tersine</b> (hazır ipuçlarından tek kodu bul). İkisi de her gün yenilenir.</div>' +
        '<button class="btn mt16" data-a="home">Günün oyunlarına geç</button>' +
        '<div id="cardPreview" class="card-prev mt16"></div>' +
        '<button class="btn mt12" data-a="share">' + ICON.share.replace(/#F3F7F6/g, '#04221B') + ' Paylaş</button>' +
        '<div class="row2 mt12"><button class="btn secondary sm" data-a="saveCard">Görsel olarak kaydet</button><button class="btn secondary sm" data-a="viewBoard">Tahtayı gör</button></div>';
    } else {
      var other = ctx.mode === 'klasik' ? 'tersine' : 'klasik';
      var orec = gameRec(todayCtx(other));
      var otherOpen = ctx.iso === todayISO() && (!orec || orec.status === 'playing') && inTable(ctx.idx);
      html += '<div id="cardPreview" class="card-prev mt16"></div>' +
        '<button class="btn mt12" data-a="share">' + ICON.share.replace(/#F3F7F6/g, '#04221B') + ' Paylaş</button>' +
        '<div class="row2 mt12"><button class="btn secondary sm" data-a="saveCard">Görsel olarak kaydet</button><button class="btn secondary sm" data-a="copyShare">Metni kopyala</button></div>' +
        '<button class="btn secondary sm mt12" data-a="viewBoard">Tahtayı gör</button>' +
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
    var head = '<div class="home-head">' + LOGO + '<div class="t"><b>' + APP + '</b><span>' + sub + '</span></div>' +
      '<button class="icon-btn" data-a="help" aria-label="Nasıl oynanır">' + ICON.help + '</button>' +
      '<button class="icon-btn" data-a="settings" aria-label="Ayarlar">' + ICON.gear + '</button></div>';
    var day;
    if (idx < 0) {
      day = '<div class="card daycard"><div class="kicker">Test yakında</div><div class="date">' + fmtDate(START) + '</div><p class="muted small">Günlük oyunlar bu tarihte başlıyor. O gün buradan Klasik ve Tersine’yi oynayabilirsin.</p></div>';
    } else if (idx >= DAYS) {
      day = '<div class="card daycard ended"><div class="kicker">Test haftası bitti</div><div class="date">Hepsini oynadın!</div><p class="muted small">Yayınlanmış ' + DAYS + ' günlük kodun hepsi bitti. Yeni kodlar için uygulamayı güncelle: kapatıp ana ekran simgesinden yeniden aç. Test sürecindeysen raporunu <b>Ayarlar</b>’dan kopyalayabilirsin.</p></div>';
    } else {
      day = '<div class="card daycard"><div class="kicker">Günün oyunları</div><div class="date">' + fmtDate(n) + '</div><div class="small muted" style="margin-bottom:14px">' + weekday(n) + ' · ' + (idx + 1) + '. gün / ' + DAYS + '</div>' +
        modeRow('klasik', idx) + '<div class="divider" style="margin:14px 0"></div>' + modeRow('tersine', idx) + '</div>';
    }
    var stats = '<div class="stats"><div class="stat"><span class="si">' + ICON.flame + '</span><div><b id="streak">' + streak() + '</b><span>gün seri</span></div></div>' +
      '<div class="stat"><span class="si" style="background:var(--accent-soft)">' + ICON.clock + '</span><div><b class="countdown" style="font-size:18px">' + fmtCountdown(msToMidnight()) + '</b><span>yeni kodlara</span></div></div></div>';
    var warn = (!S.standalone && !isStandalone()) ? '<button class="explain" style="width:100%;text-align:left;margin-top:12px" data-a="install"><b>Ana ekrandan açmıyorsun.</b> Kaydın kaybolmasın diye oyunu ana ekrandaki simgeden aç. Nasıl? →</button>' : '';
    var warmup = (!S.mini || S.mini.status === 'playing') ? '<button class="linkbtn" style="display:block;margin:10px auto 0" data-a="playMini">Isınma oyunu: Mini (3 sembol) →</button>' : '';
    var clk = clockSuspect() ? '<div class="warnbox"><b>Telefonunun saati yanlış görünüyor.</b> Oyun doğru güne göre çalışıyor; bugünün kodları ve serin bundan etkilenmez.</div>' : '';
    var store = storageOK ? '' : '<div class="warnbox">Bu tarayıcı kayıt tutmaya izin vermiyor (gizli sekme olabilir). Oyunlar kapatınca silinir.</div>';
    return '<div class="screen">' + head + '<div class="scroll">' + store + clk + day + stats + warn +
      warmup +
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
      '<button class="set-row" style="width:100%;text-align:left" data-a="toggleSound" role="switch" aria-checked="' + S.sound + '"><span>Ses<small>Doğru ve yanlış tahmin sesleri</small></span><span class="switch' + (S.sound ? ' on' : '') + '"></span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="toggleHaptics" role="switch" aria-checked="' + S.haptics + '"><span>Titreşim<small>' + (navigator.vibrate ? 'Sonuçlarda hafif titreşim' : 'Bu cihaz titreşimi desteklemiyor') + '</small></span><span class="switch' + (S.haptics ? ' on' : '') + '"></span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="toggleHC" role="switch" aria-checked="' + S.hc + '"><span>Yüksek kontrast<small>Yeşil yerine turuncu, sarı yerine mavi</small></span><span class="switch' + (S.hc ? ' on' : '') + '"></span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="install"><span>Ana ekrana ekleme yönergesi<small>iPhone ve Android adımları</small></span><span>›</span></button>' +
      '<button class="set-row" style="width:100%;text-align:left" data-a="replayTut"><span>Öğreticiyi tekrar izle</span><span>›</span></button>' +
      '</div>' +
      '<div class="kicker" style="margin:18px 4px 8px">Test</div>' +
      '<div class="card" style="padding:4px 16px"><button class="set-row" style="width:100%;text-align:left" data-a="report"><span>Rapor kopyala<small>Test anketi için: oynadığın günleri ve paylaşımlarını tek metinde toplar</small></span><span>›</span></button></div>' +
      '<p class="small dim center mt16">' + APP + ' · web sürümü · sürüm ' + APP_VERSION + '<br>Reklam, satın alma, hesap ve takip yoktur. Kayıt yalnızca bu telefonda tutulur.</p>' +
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
    if (route.name === 'result') mountCardPreview(route.ctx);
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
    if (ui.current.length !== spec.slots || ui.current.some(function (x) { return x == null; })) { setMsg('Önce tüm yuvaları doldur.', 'err'); render(); shakeBoard(); fx('nope'); return; }
    var guess = ui.current.slice();
    if (ctx.mode === 'tersine') {
      if (rec.tries.some(function (t) { return sameCode(t.code, guess); })) { setMsg('Bu kodu zaten denedin.', 'err'); render(); shakeBoard(); fx('nope'); return; }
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
      fx(ok ? 'win' : rec.status === 'lost' ? 'lose' : 'bad');
      finishCommon(ctx, rec);
      return;
    }
    if (rec.guesses.some(function (g) { return sameCode(g, guess); })) { setMsg('Bu tahmini zaten yaptın.', 'err'); render(); shakeBoard(); fx('nope'); return; }
    rec.guesses.push(guess);
    ui.current = []; ui.reveal = rec.guesses.length - 1; setMsg('');
    var m = C.feedback(spec.secret, guess);
    if (C.isWin(m)) rec.status = 'won';
    else if (rec.guesses.length >= spec.maxGuesses) { rec.status = 'lost'; rec.remaining = remainingAfter(spec, rec.guesses); }
    fx(rec.status === 'won' ? 'win' : rec.status === 'lost' ? 'lose' : 'step', m.filter(function (x) { return x === C.OK; }).length);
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
        if (!S.tutorial) { resetTut(); go('tutorial'); } else startRoute();
        break;
      case 'tutLearn': ui.tutFocus = +el.dataset.i; ui.tutSeen[ui.tutFocus] = true; render(); break;
      case 'tutGreen': {
        var gi = +el.dataset.i;
        if (tutMarks(2)[gi] === 2) { ui.tutPhase = 1; ui.tutPick = []; ui.tutPick[1] = 2; if (ui.tutGreenTries === 0) ui.tutScore += 1; ui.tutMsg = ''; fx('ok'); }
        else { ui.tutGreenTries++; ui.tutMsg = 'Bu sembol gizli koddaki aynı sırada değil. Gizli kodla aynı sırada duran sembolü ara.'; fx('nope'); }
        render(); break;
      }
      case 'tutPick': {
        var i = +el.dataset.i, cur = ui.tutPick[i];
        ui.tutPick[i] = cur == null ? 2 : cur === 2 ? 1 : cur === 1 ? 0 : 2; render(); break;
      }
      case 'tutCheck': {
        var mk = tutMarks(ui.tut), good = 0;
        mk.forEach(function (m, k) { if (ui.tut === 2 && k === 1) return; if (ui.tutPick[k] === m) good++; });
        ui.tutScore += good; ui.tutChecked = true; fx(good === (ui.tut === 1 ? 3 : 2) ? 'ok' : 'nope'); render(); break;
      }
      case 'tutNext':
        if (ui.tut < 2) { ui.tut++; ui.tutPick = []; ui.tutChecked = false; ui.tutPhase = 0; ui.tutMsg = ''; render(); var sc = $('.scroll'); if (sc) sc.scrollTop = 0; }
        else if (route.replay) go('home');
        else { S.tutorial = 'done'; S.tutorialScore = ui.tutScore + '/6'; save(); afterTutorial(); }
        break;
      case 'tutSkip': S.tutorial = 'skipped'; save(); afterTutorial(); break;
      case 'replayTut': resetTut(); go('tutorial', { replay: true }); break;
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
      case 'toggleSound': S.sound = !S.sound; save(); render(); if (S.sound) Sfx.play('ok'); break;
      case 'toggleHaptics': S.haptics = !S.haptics; save(); render(); if (S.haptics) buzz('ok'); break;
      case 'saveCard': saveCard(route.ctx); break;
      case 'playMini': go('game', { ctx: { mode: 'mini' } }); break;
      case 'closeModal': closeModal(); break;
    }
  }

  /* ---------- Başlat ---------- */
  function init() {
    app = document.getElementById('app'); document.title = APP;
    var unlockOnce = function () { Sfx.unlock(); ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.removeEventListener(ev, unlockOnce, true); }); };
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlockOnce, true); });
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
    function checkDay() {
      syncDay();
      var d = todayNum();
      if (d !== lastDay) {
        lastDay = d; S.opened[todayISO()] = true; save();
        if (route.name === 'home' || route.name === 'result') { go('home'); toast('Yeni gün, yeni kodlar!'); }
      }
    }
    setInterval(function () {
      var cds = document.querySelectorAll('.countdown'), txt = fmtCountdown(msToMidnight());
      for (var i = 0; i < cds.length; i++) cds[i].textContent = txt;
      checkDay();
    }, 1000);
    setInterval(function () { if (document.visibilityState === 'visible') probeClock().then(checkDay); }, 300000);
    window.addEventListener('pageshow', function () { probeClock().then(checkDay); });
    probeClock().then(function () { checkDay(); if (route.name === 'home') render(); });
    window.addEventListener('storage', function (e) {
      // Başka bir örnek (sekme / uygulama) kaydı değiştirdi: onun oyunlarını buraya al, ekranı tazele.
      if (e.key !== STORE_KEY || !e.newValue) return;
      var o = parseState(e.newValue); if (!o) return;
      var hcChanged = o.hc !== S.hc; S.hc = !!o.hc; S.sound = o.sound !== false; S.haptics = o.haptics !== false;
      if (mergeFrom(o) || hcChanged) render();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { syncDay(); S.opened[todayISO()] = true; save(); checkDay(); if (route.name === 'home') render(); probeClock().then(function () { checkDay(); if (route.name === 'home') render(); }); }
    });
    startRoute();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* çevrimdışı çalışmaz ama oyun çalışır */ });
    }
  }
  // Testler için salt-okunur iç bakış
  self.__kod = { state: function () { return S; }, report: buildReport, sfx: Sfx, days: DAYS, cardPNG: function (m) { var ctx = m === 'mini' ? { mode: 'mini' } : todayCtx(m); return cardReady().then(function () { return drawCard(ctx).toDataURL('image/png'); }); }, share: function (m) { return buildShare(m === 'mini' ? { mode: 'mini' } : todayCtx(m)); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
