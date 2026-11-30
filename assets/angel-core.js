/* Shared by the Guardian Angel Card and the Ritual Room: the 72 angels by the Sun's degree, the Heptameron angel of
   the weekday, name sigils on the planetary squares (Agrippa II.22), the planetary hours, and the license check.
   Data in window.BA (written into the page by tools/build_members_pages.py). Everything runs in the browser. */
(function () {
  'use strict';
  var B = window.BA;
  var rad = Math.PI / 180;
  var CHALDEAN = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
  var DAY_RULER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']; // getDay(): Sunday = 0
  var WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function sunLon(ms) {
    var T = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * rad;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    var om = (125.04 - 1934.136 * T) * rad;
    var l = (L0 + C - 0.00569 - 0.00478 * Math.sin(om)) % 360;
    return l < 0 ? l + 360 : l;
  }

  /* dateStr "YYYY-MM-DD", timeStr "HH:MM" or "" (noon); read in this browser's time zone */
  function birthAngel(dateStr, timeStr) {
    var p = dateStr.split('-').map(Number), hm = timeStr ? timeStr.split(':').map(Number) : [12, 0];
    var local = new Date(p[0], p[1] - 1, p[2], hm[0], hm[1]);
    var lon = sunLon(local.getTime()), i = Math.floor(lon / 5), into = lon - 5 * i;
    var planet = DAY_RULER[local.getDay()];
    return {
      i: i, n: i + 1, name: B.angels[i], lon: lon, sign: B.signs[Math.floor(lon / 30)], deg: Math.floor(lon % 30),
      span: B.signs[Math.floor(i / 6)] + ' ' + 5 * (i % 6) + '°–' + (5 * (i % 6) + 5) + '°',
      choir: B.choirs[Math.floor(i / 8)], planet: planet, dayAngel: B.dayAngel[planet], weekday: WEEK[local.getDay()],
      cusp: !timeStr && (into < 1 || into > 4) ? B.angels[into < 2.5 ? (i + 71) % 72 : (i + 1) % 72] : null,
      date: local
    };
  }

  function values(name) {
    var s = String(name).toUpperCase().replace(/[^A-Z]/g, ''), out = [], i = 0;
    while (i < s.length) {
      var d = s.substr(i, 2);
      if (B.digraphs[d]) { out.push(B.digraphs[d]); i += 2; } else { if (B.letters[s[i]]) out.push(B.letters[s[i]]); i += 1; }
    }
    return out;
  }
  function sigilCells(name, planet) {
    var sq = B.kamea[planet], n = sq.length, top = n * n, where = {}, cells = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) where[sq[r][c]] = [r, c];
    values(name).forEach(function (v) {
      while (v > top) v = Math.floor(v / 10);
      var cell = where[v], last = cells[cells.length - 1];
      if (cell && (!last || last[0] !== cell[0] || last[1] !== cell[1])) cells.push(cell);
    });
    return cells;
  }
  /* Draws the square and the sigil on a canvas. progress 0..1 draws part of the line (for the ritual). */
  function drawSigil(ctx, name, planet, x, y, size, o) {
    o = o || {};
    var sq = B.kamea[planet], n = sq.length, cs = size / n, cells = sigilCells(name, planet);
    var gold = o.color || '#f3dc9e', faint = o.faint || 'rgba(226,189,108,.22)', lw = o.lineWidth || Math.max(2, size / 90);
    ctx.save();
    ctx.lineWidth = Math.max(1, size / 360);
    ctx.strokeStyle = faint;
    ctx.fillStyle = o.numColor || 'rgba(226,189,108,.32)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = (cs * 0.3) + 'px "Cormorant Garamond", Georgia, serif';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      ctx.strokeRect(x + c * cs, y + r * cs, cs, cs);
      if (o.numbers !== false) ctx.fillText(sq[r][c], x + c * cs + cs / 2, y + r * cs + cs / 2);
    }
    if (cells.length) {
      var pts = cells.map(function (p) { return [x + p[1] * cs + cs / 2, y + p[0] * cs + cs / 2]; });
      var prog = o.progress == null ? 1 : Math.max(0, Math.min(1, o.progress));
      var segs = pts.length - 1, upto = prog * Math.max(segs, 1);
      ctx.strokeStyle = gold;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (o.glow) { ctx.shadowColor = gold; ctx.shadowBlur = lw * 3; }
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], lw * 2.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var k = 1; k <= segs; k++) {
        if (k <= upto) ctx.lineTo(pts[k][0], pts[k][1]);
        else { var f = upto - (k - 1); if (f > 0) ctx.lineTo(pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f); break; }
      }
      ctx.stroke();
      if (prog >= 1) {
        var a = pts[pts.length - 1], b = pts.length > 1 ? pts[pts.length - 2] : [a[0] - 1, a[1]];
        var dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * lw * 3, ny = dx / L * lw * 3;
        ctx.beginPath();
        ctx.moveTo(a[0] + nx, a[1] + ny);
        ctx.lineTo(a[0] - nx, a[1] - ny);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ---------------------------------------------------------------- planetary hours (same method as Planetary Hour Now) */
  function sunTimes(y, m, d, lat, lon) {
    var n = Math.round((Date.UTC(y, m - 1, d, 12) - Date.UTC(2000, 0, 1, 12)) / 864e5);
    var J = n - lon / 360;
    var M = (357.5291 + 0.98560028 * J) % 360;
    var C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    var L = (M + C + 180 + 102.9372) % 360;
    var Jt = 2451545 + J + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
    var sd = Math.sin(L * rad) * Math.sin(23.4397 * rad), cd = Math.cos(Math.asin(sd));
    var cw = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sd) / (Math.cos(lat * rad) * cd);
    if (cw < -1 || cw > 1) return null;
    var w = Math.acos(cw) / rad / 360;
    var toDate = function (j) { return new Date((j - 2440587.5) * 864e5); };
    return { rise: toDate(Jt - w), set: toDate(Jt + w) };
  }
  function ymdIn(t, tz) {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t), o = {};
    p.forEach(function (x) { o[x.type] = +x.value; });
    return [o.year, o.month, o.day];
  }
  function addDays(ymd, k) { var d = new Date(Date.UTC(ymd[0], ymd[1] - 1, ymd[2] + k)); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; }
  /* Location: the one chosen on Planetary Hour Now if any, else a city guessed from the time zone. */
  var CITY_BY_TZ = {
    'America/New_York': [40.71, -74.01], 'America/Chicago': [41.88, -87.63], 'America/Denver': [39.74, -104.99],
    'America/Phoenix': [33.45, -112.07], 'America/Los_Angeles': [34.05, -118.24], 'America/Anchorage': [61.22, -149.9],
    'Pacific/Honolulu': [21.31, -157.86], 'America/Toronto': [43.65, -79.38], 'America/Vancouver': [49.28, -123.12],
    'America/Mexico_City': [19.43, -99.13], 'America/Sao_Paulo': [-23.55, -46.63], 'Europe/London': [51.51, -0.13],
    'Europe/Paris': [48.86, 2.35], 'Europe/Berlin': [52.52, 13.4], 'Europe/Madrid': [40.42, -3.7], 'Europe/Rome': [41.9, 12.5],
    'Asia/Tokyo': [35.68, 139.69], 'Asia/Kolkata': [28.61, 77.21], 'Australia/Sydney': [-33.87, 151.21], 'Africa/Cairo': [30.04, 31.24]
  };
  function location() {
    try {
      var saved = JSON.parse(localStorage.getItem('ds-hn-loc'));
      if (saved && typeof saved.lat === 'number') return saved;
    } catch (e) { /* storage unavailable */ }
    var tz = 'UTC';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { /* old browser */ }
    var c = CITY_BY_TZ[tz];
    if (!c) { var off = -new Date().getTimezoneOffset() / 60; c = [40, off * 15]; }
    return { lat: c[0], lon: c[1], tz: tz };
  }
  function currentHour(now) {
    now = now || new Date();
    var loc = location(), today = ymdIn(now, loc.tz);
    for (var i = -1; i <= 1; i++) {
      var a = addDays(today, i), b = addDays(today, i + 1);
      var s1 = sunTimes(a[0], a[1], a[2], loc.lat, loc.lon), s2 = sunTimes(b[0], b[1], b[2], loc.lat, loc.lon);
      if (!s1 || !s2 || now < s1.rise || now >= s2.rise) continue;
      var ruler = DAY_RULER[new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay()], first = CHALDEAN.indexOf(ruler);
      var dl = (s1.set - s1.rise) / 12, nl = (s2.rise - s1.set) / 12;
      for (var h = 0; h < 24; h++) {
        var st = h < 12 ? +s1.rise + h * dl : +s1.set + (h - 12) * nl, en = st + (h < 12 ? dl : nl);
        if (now >= st && now < en) return { planet: CHALDEAN[(first + h) % 7], dayRuler: ruler, start: new Date(st), end: new Date(en), n: h + 1, night: h >= 12 };
      }
    }
    var r = DAY_RULER[now.getDay()];
    return { planet: r, dayRuler: r, start: null, end: null, n: 0, night: false };
  }

  /* ---------------------------------------------------------------- license keys (Gumroad), checked by /api/license */
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem('ds-unlock-' + k)); localStorage.setItem('ds-unlock-' + k, JSON.stringify(v)); } catch (e) { return null; }
    return v;
  }
  var REASONS = {
    format: 'That doesn’t look like a license key. It has four groups of eight letters and numbers, and it’s on your Gumroad receipt.',
    invalid: 'That key wasn’t found for this product. Check it against your Gumroad receipt.',
    refunded: 'That purchase was refunded, so the key no longer works.',
    ended: 'That membership has ended. You can rejoin any time.',
    payment_failed: 'Gumroad couldn’t take the last payment. Update your card in your Gumroad library and try again.',
    used_up: 'This key has been used the maximum number of times. Write to us and we’ll help.',
    not_configured: 'This is opening soon. Please check back shortly.',
    gumroad_unreachable: 'We couldn’t reach Gumroad just now. Please try again in a minute.',
    network: 'We couldn’t check your key just now. Please try again in a minute.'
  };
  function unlock(kind, key) {
    return fetch('/api/license', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: kind, key: key }) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, reason: 'network' }; })
      .then(function (j) {
        if (j && j.ok) store(kind, { key: String(key).trim().toUpperCase(), at: Date.now() });
        j = j || { ok: false, reason: 'network' };
        j.message = j.ok ? '' : (REASONS[j.reason] || REASONS.network);
        return j;
      });
  }
  /* Members are re-checked once a day; offline or a Gumroad hiccup keeps the last good answer for up to 3 days. */
  function membership() {
    var s = store('member');
    if (!s || !s.key) return Promise.resolve(false);
    if (Date.now() - s.at < 864e5) return Promise.resolve(true);
    return unlock('member', s.key).then(function (j) {
      if (j.ok) return true;
      if ((j.reason === 'network' || j.reason === 'gumroad_unreachable') && Date.now() - s.at < 3 * 864e5) return true;
      store('member', null);
      return false;
    });
  }

  window.AngelCore = {
    B: B, WEEK: WEEK, CHALDEAN: CHALDEAN, DAY_RULER: DAY_RULER, sunLon: sunLon, birthAngel: birthAngel, values: values,
    sigilCells: sigilCells, drawSigil: drawSigil, currentHour: currentHour, location: location,
    unlock: unlock, membership: membership, saved: store
  };
})();
