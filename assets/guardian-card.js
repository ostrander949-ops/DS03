/* Guardian Angel Card: free preview, then a print card (5x7 in at 300 dpi) and a phone wallpaper once a Gumroad
   license key is confirmed by /api/license. Drawn on a canvas in the browser; nothing about the person is sent anywhere. */
(function () {
  'use strict';
  var A = window.AngelCore, O = window.DS_OFFERS || {};
  var $ = function (id) { return document.getElementById(id); };
  if (!$('gc-form')) return;
  var current = null;

  function wrap(ctx, text, maxW) {
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  function prayer(r) {
    return r.name + ', angel of the ' + r.choir[0] + ', who kept the path of the Sun on the day I was born: stand beside me. ' +
      'Ask for me ' + r.choir[3] + '. Guard my going out and my coming in, this day and all my days. Amen.';
  }
  function spaced(ctx, text, x, y, spacing) {
    if ('letterSpacing' in ctx) { ctx.letterSpacing = spacing + 'px'; ctx.fillText(text, x, y); ctx.letterSpacing = '0px'; return; }
    ctx.fillText(text.split('').join(String.fromCharCode(8202)), x, y);
  }
  function background(ctx, W, H) {
    var g = ctx.createRadialGradient(W / 2, H * 0.32, 10, W / 2, H * 0.45, H * 0.8);
    g.addColorStop(0, '#1c2347'); g.addColorStop(0.55, '#0c1028'); g.addColorStop(1, '#05060f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    var seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < W * H / 9000; i++) {
      ctx.fillStyle = 'rgba(243,236,217,' + (0.15 + rnd() * 0.5) + ')';
      ctx.fillRect(rnd() * W, rnd() * H, rnd() < 0.9 ? 1.5 : 3, rnd() < 0.9 ? 1.5 : 3);
    }
  }
  function border(ctx, W, H, m) {
    ctx.strokeStyle = 'rgba(226,189,108,.85)';
    ctx.lineWidth = W / 300;
    ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
    ctx.lineWidth = W / 900;
    ctx.strokeRect(m * 1.45, m * 1.45, W - 2.9 * m, H - 2.9 * m);
  }

  /* kind: 'card' (1500x2100), 'wallpaper' (1179x2556), 'preview' (card at 600x840, sigil and prayer veiled) */
  function draw(r, who, kind) {
    var W = kind === 'wallpaper' ? 1179 : kind === 'preview' ? 600 : 1500;
    var H = kind === 'wallpaper' ? 2556 : kind === 'preview' ? 840 : 2100;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d'), u = W / 1500, gold = '#f3dc9e', ink = '#f3ecd9', mute = '#bdb5a2';
    background(ctx, W, H);
    border(ctx, W, H, 50 * u);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    var top = kind === 'wallpaper' ? 780 * u : 230 * u;
    ctx.fillStyle = gold;
    ctx.font = '500 ' + (40 * u) + 'px "Cormorant Garamond", Georgia, serif';
    spaced(ctx, 'YOUR GUARDIAN ANGEL', W / 2, top, 9 * u);
    ctx.fillStyle = ink;
    ctx.font = '500 ' + (170 * u) + 'px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(r.name, W / 2, top + 190 * u);
    ctx.fillStyle = mute;
    ctx.font = 'italic 400 ' + (44 * u) + 'px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Angel ' + r.n + ' of the 72 · of the ' + r.choir[0] + ' · ' + r.span, W / 2, top + 270 * u);

    var size = (kind === 'wallpaper' ? 900 : 760) * u, sx = (W - size) / 2, sy = top + 340 * u;
    if (kind === 'preview') ctx.filter = 'blur(' + (10 * u * 2.5) + 'px)';
    A.drawSigil(ctx, who.name, r.planet, sx, sy, size, { glow: true, lineWidth: 9 * u });
    ctx.filter = 'none';
    ctx.fillStyle = mute;
    ctx.font = 'italic 400 ' + (36 * u) + 'px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('the sigil of ' + who.name + ' on the square of ' + r.planet, W / 2, sy + size + 60 * u);

    if (kind === 'wallpaper') {
      ctx.fillStyle = ink;
      ctx.font = 'italic 400 ' + (50 * u) + 'px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(r.name + ', stand beside me.', W / 2, sy + size + 170 * u);
      ctx.fillText('Guard my going out and my coming in.', W / 2, sy + size + 240 * u);
    } else {
      ctx.fillStyle = ink;
      ctx.font = 'italic 400 ' + (46 * u) + 'px "Cormorant Garamond", Georgia, serif';
      var lines = wrap(ctx, prayer(r), W - 300 * u), y = sy + size + 150 * u;
      if (kind === 'preview') ctx.filter = 'blur(6px)';
      lines.forEach(function (l, k) { ctx.fillText(l, W / 2, y + k * 62 * u); });
      ctx.filter = 'none';
    }
    ctx.fillStyle = gold;
    ctx.font = '500 ' + (34 * u) + 'px "Cormorant Garamond", Georgia, serif';
    var foot = 'for ' + who.name + ' · born ' + who.dateText;
    ctx.fillText(foot, W / 2, H - (kind === 'wallpaper' ? 330 : 140) * u);
    ctx.fillStyle = 'rgba(226,189,108,.6)';
    ctx.font = '400 ' + (26 * u) + 'px "Cormorant Garamond", Georgia, serif';
    spaced(ctx, 'DISCOVERY-SCIENCE.COM', W / 2, H - (kind === 'wallpaper' ? 280 : 92) * u, 5 * u);
    if (kind === 'preview') {
      ctx.save();
      ctx.translate(W / 2, H * 0.62);
      ctx.rotate(-0.35);
      ctx.fillStyle = 'rgba(243,220,158,.28)';
      ctx.font = '500 ' + (120 * u * 2.5) + 'px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('PREVIEW', 0, 0);
      ctx.restore();
    }
    return c;
  }

  function read() {
    var name = $('gc-name').value.trim(), date = $('gc-date').value, time = $('gc-time').value;
    if (!name) { $('gc-name').focus(); return null; }
    if (!date) { $('gc-date').focus(); return null; }
    var r = A.birthAngel(date, time), d = r.date;
    return { r: r, who: { name: name, dateText: d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) } };
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([document.fonts.load('500 40px "Cormorant Garamond"'), document.fonts.load('italic 400 40px "Cormorant Garamond"')]).catch(function () {});
  }
  function preview() {
    current = read();
    if (!current) return;
    var r = current.r;
    fontsReady().then(function () {
      var cv = draw(r, current.who, 'preview');
      cv.className = 'gc-canvas';
      $('gc-preview').innerHTML = '';
      $('gc-preview').appendChild(cv);
      $('gc-angel').innerHTML = '<div class="k">Your guardian angel · number ' + r.n + ' of 72</div><h2>' + r.name + '</h2>' +
        '<p>Born with the Sun at ' + r.deg + '° ' + r.sign + ', you are kept by <b>' + r.name + '</b> of the <b>' + r.choir[0] +
        '</b>, the choir given ' + r.choir[3] + '. Your sigil is traced on the square of ' + r.planet + ', the planet of the ' + r.weekday + ' you were born on.</p>' +
        (r.cusp ? '<p class="gc-note">You were born near the edge between ' + r.name + ' and ' + r.cusp + '. Add your birth time for a sure answer.</p>' : '');
      $('gc-out').hidden = false;
      var saved = A.saved('card');
      $('gc-buy').hidden = !!(saved && saved.key);
      $('gc-make').hidden = !(saved && saved.key);
      $('gc-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.va) window.va('event', { name: 'Guardian Card Preview' });
    });
  }
  function download(canvas, filename) {
    canvas.toBlob(function (b) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    }, 'image/png');
  }
  function make() {
    if (!current) return;
    var slug = current.r.name.toLowerCase() + '-' + current.who.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    fontsReady().then(function () {
      var card = draw(current.r, current.who, 'card'), wall = draw(current.r, current.who, 'wallpaper');
      card.className = wall.className = 'gc-canvas';
      $('gc-preview').innerHTML = '';
      $('gc-preview').appendChild(card);
      $('gc-files').innerHTML = '';
      [['Download the card (5×7 in, print-ready)', card, 'guardian-angel-card-' + slug + '.png'],
        ['Download the phone wallpaper', wall, 'guardian-angel-wallpaper-' + slug + '.png']].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gc-btn';
        b.textContent = x[0];
        b.addEventListener('click', function () { download(x[1], x[2]); });
        $('gc-files').appendChild(b);
      });
      $('gc-files').hidden = false;
    });
  }
  function redeem() {
    var key = $('gc-key').value.trim(), msg = $('gc-msg');
    msg.textContent = 'Checking your key…';
    A.unlock('card', key).then(function (j) {
      if (!j.ok) { msg.textContent = j.message; return; }
      msg.textContent = 'Unlocked. Thank you! Your card is below.';
      $('gc-buy').hidden = true;
      $('gc-make').hidden = false;
      make();
      if (window.va) window.va('event', { name: 'Guardian Card Unlocked' });
    });
  }

  if (O.card) Array.prototype.forEach.call(document.querySelectorAll('[data-offer="card"]'), function (a) { a.href = O.card; });
  $('gc-go').addEventListener('click', preview);
  $('gc-form').addEventListener('submit', function (e) { e.preventDefault(); preview(); });
  $('gc-redeem').addEventListener('click', redeem);
  $('gc-key').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); redeem(); } });
  $('gc-make').addEventListener('click', make);
  var p = new URLSearchParams(location.search);
  if (p.get('key')) $('gc-key').value = p.get('key');
})();
