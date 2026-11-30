/* Kod Günü — oyun çekirdeği (tarayıcı + Node). Saf fonksiyonlar, DOM yok. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KodCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // İşaretler: 2 = doğru yer (yeşil), 1 = yanlış yer (sarı), 0 = yok (soluk)
  var OK = 2, MID = 1, NO = 0;

  /**
   * Renk modu geri bildirimi (Wordle kuralı, tekrarlı semboller dahil).
   * 1) Önce doğru yerler işaretlenir ve gizli koddan düşülür.
   * 2) Sonra soldan sağa: tahmindeki sembol, gizli kodda henüz harcanmamış bir kopyası varsa sarı, yoksa soluk.
   */
  function feedback(secret, guess) {
    var n = secret.length;
    if (guess.length !== n) throw new Error('uzunluk uyuşmuyor');
    var marks = new Array(n), left = {}, i;
    for (i = 0; i < n; i++) {
      if (guess[i] === secret[i]) marks[i] = OK;
      else { marks[i] = NO; left[secret[i]] = (left[secret[i]] || 0) + 1; }
    }
    for (i = 0; i < n; i++) {
      if (marks[i] === OK) continue;
      var s = guess[i];
      if (left[s] > 0) { marks[i] = MID; left[s]--; }
    }
    return marks;
  }
  function fbKey(m) { return m.join(''); }
  function isWin(m) { for (var i = 0; i < m.length; i++) if (m[i] !== OK) return false; return true; }

  /** Tüm kodlar (slots uzunluğunda, 0..symbols-1, tekrar serbest), sözlük sırasıyla. */
  function allCodes(slots, symbols) {
    var out = [], total = Math.pow(symbols, slots);
    for (var k = 0; k < total; k++) {
      var c = new Array(slots), x = k;
      for (var j = slots - 1; j >= 0; j--) { c[j] = x % symbols; x = Math.floor(x / symbols); }
      out.push(c);
    }
    return out;
  }
  /** Verilen ipuçlarının (guess+marks) hepsiyle tutarlı kodlar. */
  function consistent(codes, clues) {
    return codes.filter(function (c) {
      for (var i = 0; i < clues.length; i++)
        if (fbKey(feedback(c, clues[i].guess)) !== fbKey(clues[i].marks)) return false;
      return true;
    });
  }
  /** Bir kod, hangi ipuçlarıyla çelişiyor? (0 tabanlı indeksler) */
  function contradictions(code, clues) {
    var bad = [];
    for (var i = 0; i < clues.length; i++)
      if (fbKey(feedback(code, clues[i].guess)) !== fbKey(clues[i].marks)) bad.push(i);
    return bad;
  }

  /** Tarih yardımcıları (yerel takvim günü; saat dilimi kayması olmasın diye gün numarası). */
  function dayNumber(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }
  function parseISO(s) { var p = s.split('-').map(Number); return dayNumber(p[0], p[1], p[2]); }
  function localDayNumber(date) { return dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate()); }
  function isoFromDayNumber(n) {
    var d = new Date(n * 86400000);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  return { OK: OK, MID: MID, NO: NO, feedback: feedback, fbKey: fbKey, isWin: isWin, allCodes: allCodes,
    consistent: consistent, contradictions: contradictions, dayNumber: dayNumber, parseISO: parseISO,
    localDayNumber: localDayNumber, isoFromDayNumber: isoFromDayNumber };
});
