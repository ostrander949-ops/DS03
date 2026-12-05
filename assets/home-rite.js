/* Home page: a silent, looping preview of the Ritual Room. The angel of the current planetary hour, its name traced on
   its planet's square with the breathing light behind it. Uses assets/angel-core.js; nothing is sent anywhere. */
(function () {
  'use strict';
  var A = window.AngelCore, cv = document.getElementById('hr-canvas');
  if (!A || !cv) return;
  var ANGEL = { Sun: 'Michael', Moon: 'Gabriel', Mars: 'Samael', Mercury: 'Raphael', Jupiter: 'Sachiel', Venus: 'Anael', Saturn: 'Cassiel' };
  var h = A.currentHour(), angel = ANGEL[h.planet], the = h.planet === 'Sun' || h.planet === 'Moon' ? 'the ' : '';
  var cap = document.getElementById('hr-cap');
  if (cap) cap.textContent = 'Now: an hour of ' + the + h.planet + ', kept by ' + angel + '. Its rite is free.';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(), visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) requestAnimationFrame(frame); }).observe(cv);
  function frame() {
    var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight, ctx = cv.getContext('2d');
    if (!w) return;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hh);
    var t = reduce ? 9 : (performance.now() - t0) / 1000, cyc = t % 10, br = cyc < 4 ? cyc / 4 : 1 - (cyc - 4) / 6, e = 0.5 - Math.cos(br * Math.PI) / 2;
    var cx = w / 2, cy = hh / 2, R = Math.min(w, hh) * (0.34 + 0.14 * e);
    var g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    g.addColorStop(0, 'rgba(243,220,158,' + (0.10 + 0.14 * e) + ')');
    g.addColorStop(1, 'rgba(243,220,158,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    var loop = t % 12, prog = reduce ? 1 : Math.min(1, loop / 8), size = Math.min(w, hh) * 0.66;
    ctx.globalAlpha = loop > 11 && !reduce ? 1 - (loop - 11) : 1;
    A.drawSigil(ctx, angel, h.planet, cx - size / 2, cy - size / 2, size, { progress: prog, glow: true, lineWidth: size / 70 });
    ctx.globalAlpha = 1;
    if (!reduce && visible) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
