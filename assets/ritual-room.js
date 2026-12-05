/* The Ritual Room: guided rites that run in any modern browser (Mac, Windows, iPhone, Android, Chromebook).
   Sound is synthesised on the device with the Web Audio API (binaural drone, bells), the sigil is drawn on a canvas,
   and nothing is downloaded or sent anywhere during a rite. "The angel of this hour" is free; the rest are for members,
   checked with a Gumroad license key through /api/license (see assets/angel-core.js). */
(function () {
  'use strict';
  var A = window.AngelCore, O = window.DS_OFFERS || {};
  var $ = function (id) { return document.getElementById(id); };
  var root = $('rr');
  if (!root) return;

  // Planet tones: the "Cosmic Octave" of Hans Cousto (1978), a modern convention, octaves of each planet's orbital period.
  var PL = {
    Sun:     { angel: 'Michael', day: 'Sunday',    hz: 126.22, color: '#f0d79a', g: '☉',
      gifts: ['Bring light where I am in shadow, and give me courage, health and an honest heart.', 'Let me shine without pride, and give without counting.'] },
    Moon:    { angel: 'Gabriel', day: 'Monday',    hz: 210.42, color: '#dfe3ee', g: '☽',
      gifts: ['Watch over my sleep and my dreams, and over all my journeys.', 'Make clear to me what is hidden, and keep me on the right road.'] },
    Mars:    { angel: 'Samael',  day: 'Tuesday',   hz: 144.72, color: '#e0805a', g: '♂',
      gifts: ['Give me courage to do what is right, and strength to set my limits.', 'Turn my anger into resolve, and keep me and mine from harm.'] },
    Mercury: { angel: 'Raphael', day: 'Wednesday', hz: 141.27, color: '#9fd0f0', g: '☿',
      gifts: ['Heal what is hurt in me, and clear my mind to learn and to speak truly.', 'Guide my words, my work and my travels.'] },
    Jupiter: { angel: 'Sachiel', day: 'Thursday',  hz: 183.58, color: '#b9a3ff', g: '♃', also: 'whom others name Zadkiel, angel of mercy',
      gifts: ['Teach me mercy, and to forgive as I hope to be forgiven.', 'Where there is strife, bring peace; where there is lack, let me see what I have been given.'] },
    Venus:   { angel: 'Anael',   day: 'Friday',    hz: 221.23, color: '#8fd6b0', g: '♀',
      gifts: ['Teach me to love well, and to be loved.', 'Bring harmony to my friendships, beauty to my days and gentleness to my heart.'] },
    Saturn:  { angel: 'Cassiel', day: 'Saturday',  hz: 147.85, color: '#9aa4b8', g: '♄',
      gifts: ['Give me patience, and the endurance to see things through.', 'Help me to end what must end, and to keep what is true.'] }
  };
  var ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

  function planetRite(planet, hourLine) {
    var p = PL[planet];
    return {
      planet: planet, sigilName: p.angel, color: p.color,
      lines: [hourLine || ('This rite belongs to ' + p.day + ', the day of ' + (planet === 'Sun' || planet === 'Moon' ? 'the ' : '') + planet + '.'),
        'In the name of the One who made the heavens, I open this hour.',
        'I call upon you, ' + p.angel + ', angel of ' + planet + (p.also ? ', ' + p.also : '') + ', whom the old books set over ' + p.day + '.',
        p.gifts[0], p.gifts[1],
        'Be near me in this hour, and let all that is asked be asked in peace.', 'Amen.'],
      close: 'I thank you, ' + p.angel + '. Go in peace, and let peace remain with me.'
    };
  }
  var RITES = [{ id: 'hour', free: true, title: 'The angel of this hour', sub: 'Free · the planetary hour where you are, worked out on your device',
    build: function () {
      var h = A.currentHour(), p = PL[h.planet], when = h.end ? ', until ' + h.end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
      return planetRite(h.planet, 'This is an hour of ' + (h.planet === 'Sun' || h.planet === 'Moon' ? 'the ' : '') + h.planet + ', kept by ' + p.angel + when + '.');
    } }];
  ORDER.forEach(function (pl) {
    var p = PL[pl];
    RITES.push({ id: p.angel.toLowerCase(), title: p.angel + ', angel of ' + (pl === 'Sun' || pl === 'Moon' ? 'the ' : '') + pl, sub: p.g + ' ' + p.day + ' · ' + p.gifts[0].split(',')[0].replace(/\.$/, ''), build: function () { return planetRite(pl); } });
  });
  RITES.push({ id: 'birth', title: 'Your birth angel', sub: 'One of the 72, from your birth date', needsBirth: true,
    build: function (o) {
      var r = A.birthAngel(o.date, o.time || '');
      return { planet: r.planet, sigilName: r.name, color: '#f3dc9e',
        lines: ['Your birth angel is ' + r.name + ', of the choir of the ' + r.choir[0] + '.',
          'In the name of the One who made the heavens, I open this hour.',
          'I call upon you, ' + r.name + ', who kept the path of the Sun on the day I was born.',
          'Ask for me ' + r.choir[3] + '.',
          'Guard my going out and my coming in, this day and all my days.',
          'Be near me in this hour, and let all that is asked be asked in peace.', 'Amen.'],
        close: 'I thank you, ' + r.name + '. Go in peace, and let peace remain with me.' };
    } });
  RITES.push({ id: 'enochian', title: 'The First Enochian Key', sub: 'John Dee, Cracow, 1584 · the angels’ tongue and Dee’s English',
    build: function () {
      return { planet: 'Sun', sigilName: null, heptagram: true, color: '#f3dc9e',
        lines: ['Ol sonf vorsg, goho Iad Balt, lansh calz vonpho.',
          'I reign over you, saith the God of Justice, in power exalted above the firmaments of wrath:',
          'in whose hands the Sun is as a sword, and the Moon as a through-thrusting fire:',
          'which measureth your garments in the midst of my vestures, and trussed you together as the palms of my hands:',
          'whose seats I garnished with the fire of gathering, and beautified your garments with admiration.',
          'To whom I made a law to govern the holy ones, and delivered you a rod with the ark of knowledge.',
          'Moreover you lifted up your voices and sware obedience and faith to him that liveth and triumpheth:',
          'whose beginning is not, nor end cannot be: which shineth as a flame in the midst of your palace, and reigneth amongst you as the balance of righteousness and truth.',
          'Zacare ca od zamran: move therefore, and shew yourselves: open the mysteries of your creation:',
          'be friendly unto me: for I am the servant of the same your God, the true worshipper of the Highest.'],
        close: 'The words of the First Key, as John Dee wrote them down in 1584.' };
    } });

  /* ---------------------------------------------------------------- sound */
  var ac = null, master = null, voices = [];
  function audioStart(hz, binaural, beat) {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    master.gain.linearRampToValueAtTime(0.9, ac.currentTime + 6);
    var merger = ac.createChannelMerger(2);
    merger.connect(master);
    function tone(f, gain, channel, type) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.value = f;
      g.gain.value = gain;
      o.connect(g);
      if (channel == null) g.connect(master); else g.connect(merger, 0, channel);
      o.start();
      voices.push(o);
      return g;
    }
    if (binaural) { tone(hz, 0.16, 0); tone(hz + beat, 0.16, 1); } else tone(hz, 0.14);
    tone(hz / 2, 0.12);
    var fifth = tone(hz * 0.75, 0.05);
    var lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = 0.07;
    lg.gain.value = 0.035;
    lfo.connect(lg);
    lg.connect(fifth.gain);
    lfo.start();
    voices.push(lfo);
  }
  function bell(hz, when, strength) {
    if (!ac || !master) return;
    var t = ac.currentTime + (when || 0), base = hz * 2;
    [[1, 1], [2.76, 0.45], [5.4, 0.25], [8.93, 0.12]].forEach(function (pa) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = base * pa[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.22 * pa[1] * (strength || 1), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 7 / Math.sqrt(pa[0]));
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 8);
    });
  }
  function audioStop(fade) {
    if (!ac || !master) return;
    var m = master, vs = voices;
    voices = [];
    master = null;
    m.gain.cancelScheduledValues(ac.currentTime);
    m.gain.setValueAtTime(m.gain.value, ac.currentTime);
    m.gain.linearRampToValueAtTime(0, ac.currentTime + (fade || 0.5));
    setTimeout(function () { vs.forEach(function (o) { try { o.stop(); } catch (e) { /* already stopped */ } }); m.disconnect(); }, (fade || 0.5) * 1000 + 200);
  }

  /* ---------------------------------------------------------------- the rite */
  var run = null, wake = null;
  function plan(rite, minutes) {
    var total = minutes * 60, open = Math.min(60, total * 0.15), close = 40;
    var per = Math.max(7, Math.min(14, (total * 0.45) / rite.lines.length));
    var inv = per * rite.lines.length;
    return { total: total, open: open, inv: inv, per: per, close: close, silence: Math.max(0, total - open - inv - close) };
  }
  function heptagram(ctx, x, y, s, prog, color) {
    var pts = [], k;
    for (k = 0; k < 7; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / 7; pts.push([x + s / 2 + Math.cos(a) * s * 0.45, y + s / 2 + Math.sin(a) * s * 0.45]); }
    ctx.save();
    ctx.strokeStyle = 'rgba(226,189,108,.2)';
    ctx.lineWidth = s / 300;
    ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.47, 0, 2 * Math.PI); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = s / 110; ctx.shadowColor = color; ctx.shadowBlur = s / 40;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    var steps = 7 * prog;
    for (k = 1; k <= 7; k++) {
      var p0 = pts[((k - 1) * 3) % 7], p1 = pts[(k * 3) % 7];
      if (k <= steps) ctx.lineTo(p1[0], p1[1]);
      else { var f = steps - (k - 1); if (f > 0) ctx.lineTo(p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f); break; }
    }
    ctx.stroke();
    ctx.restore();
  }
  function frame() {
    if (!run) return;
    var now = (performance.now() - run.t0) / 1000, P = run.plan, rite = run.rite;
    var cv = $('rr-canvas'), ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // breath: in 4 s, out 6 s
    var cyc = now % 10, breath = cyc < 4 ? cyc / 4 : 1 - (cyc - 4) / 6, e = 0.5 - Math.cos(breath * Math.PI) / 2;
    var cx = w / 2, cy = h / 2, R = Math.min(w, h) * (0.3 + 0.14 * e);
    var g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    g.addColorStop(0, 'rgba(243,220,158,' + (0.10 + 0.12 * e) + ')');
    g.addColorStop(1, 'rgba(243,220,158,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    var prog = Math.max(0, Math.min(1, (now - P.open) / P.inv)), size = Math.min(w, h) * 0.62;
    if (rite.heptagram) heptagram(ctx, cx - size / 2, cy - size / 2, size, prog, rite.color);
    else A.drawSigil(ctx, rite.sigilName, rite.planet, cx - size / 2, cy - size / 2, size, { progress: prog, glow: true, color: rite.color, numbers: true, lineWidth: size / 80 });
    // text
    var line = '', phase;
    if (now < P.open) { phase = 'Settle'; line = cyc < 4 ? 'Breathe in…' : 'and out, slowly.'; }
    else if (now < P.open + P.inv) { phase = 'Invocation'; line = rite.lines[Math.min(rite.lines.length - 1, Math.floor((now - P.open) / P.per))]; }
    else if (now < P.total - P.close) { phase = 'Silence'; line = 'Rest in the silence. Keep the sigil before your mind.'; }
    else { phase = 'Closing'; line = rite.close; }
    if (run.line !== line) { run.line = line; $('rr-line').textContent = line; $('rr-line').classList.remove('in'); void $('rr-line').offsetWidth; $('rr-line').classList.add('in'); }
    $('rr-phase').textContent = phase;
    var left = Math.max(0, Math.ceil(P.total - now));
    $('rr-left').textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    // bells: start, start of invocation, every 3 min of silence, three at the close
    var marks = [0, P.open];
    for (var t = P.open + P.inv + 180; t < P.total - P.close; t += 180) marks.push(t);
    marks.push(P.total - P.close, P.total - P.close + 4, P.total - P.close + 8);
    marks.forEach(function (m, k) { if (now >= m && run.rung.indexOf(k) < 0) { run.rung.push(k); if (run.sound) bell(run.hz, 0, k === 0 ? 1.2 : 0.8); } });
    if (now >= P.total) { finish(true); return; }
    run.raf = requestAnimationFrame(frame);
  }
  function begin(rite, opts) {
    var r = rite.build(opts);
    run = { rite: r, plan: plan(r, opts.minutes), t0: performance.now(), rung: [], line: null, sound: opts.sound !== 'off', hz: PL[r.planet].hz };
    $('rr-title').textContent = rite.id === 'hour' ? 'The angel of this hour: ' + PL[r.planet].angel : rite.title;
    $('rr-stage').hidden = false;
    $('rr-list').hidden = true;
    $('rr-setup').hidden = true;
    document.body.classList.add('rr-live');
    if (run.sound) audioStart(run.hz, opts.sound === 'binaural', 6);
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wake = l; }).catch(function () {});
    $('rr-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    run.raf = requestAnimationFrame(frame);
    if (window.va) window.va('event', { name: 'Ritual Started', data: { rite: rite.id, minutes: opts.minutes } });
  }
  function finish(done) {
    if (!run) return;
    cancelAnimationFrame(run.raf);
    run = null;
    audioStop(done ? 8 : 0.6);
    if (wake) { try { wake.release(); } catch (e) { /* ignore */ } wake = null; }
    document.body.classList.remove('rr-live');
    $('rr-stage').hidden = true;
    $('rr-list').hidden = false;
    $('rr-done').hidden = !done;
  }

  /* ---------------------------------------------------------------- page */
  var member = false, chosen = null;
  function renderList() {
    $('rr-cards').innerHTML = RITES.map(function (r) {
      var locked = !r.free && !member;
      return '<button type="button" class="rr-card' + (locked ? ' locked' : '') + '" data-id="' + r.id + '"><span class="t">' + r.title + '</span>' +
        '<span class="s">' + r.sub + '</span><span class="b">' + (r.free ? 'Free' : locked ? 'Members' : 'Begin') + '</span></button>';
    }).join('');
    $('rr-member-state').textContent = member ? 'Member: all rites open on this device.' : '';
    $('rr-join').hidden = member;
  }
  function setup(id) {
    var rite = RITES.filter(function (r) { return r.id === id; })[0];
    if (!rite) return;
    if (!rite.free && !member) { $('rr-join').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('rr-key').focus(); return; }
    chosen = rite;
    $('rr-setup-title').textContent = rite.title;
    $('rr-birth').hidden = !rite.needsBirth;
    $('rr-setup').hidden = false;
    $('rr-done').hidden = true;
    $('rr-setup').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  $('rr-cards').addEventListener('click', function (e) { var b = e.target.closest('.rr-card'); if (b) setup(b.getAttribute('data-id')); });
  $('rr-begin').addEventListener('click', function () {
    if (!chosen) return;
    var o = { minutes: +$('rr-min').value, sound: $('rr-sound').value, date: $('rr-bdate').value, time: $('rr-btime').value };
    if (chosen.needsBirth && !o.date) { $('rr-bdate').focus(); return; }
    begin(chosen, o);
  });
  $('rr-stop').addEventListener('click', function () { finish(false); });
  function redeem() {
    var msg = $('rr-msg');
    msg.textContent = 'Checking your key…';
    A.unlock('member', $('rr-key').value).then(function (j) {
      if (!j.ok) { msg.textContent = j.message; return; }
      member = true;
      msg.textContent = 'Welcome! Every rite is open on this device.';
      renderList();
      if (window.va) window.va('event', { name: 'Member Unlocked' });
    });
  }
  $('rr-redeem').addEventListener('click', redeem);
  $('rr-key').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); redeem(); } });
  if (location.hash === '#hour') setTimeout(function () { setup('hour'); }, 50);
  if (O.member) Array.prototype.forEach.call(document.querySelectorAll('[data-offer="member"]'), function (a) { a.href = O.member; });
  if (O.memberYear) Array.prototype.forEach.call(document.querySelectorAll('[data-offer="memberYear"]'), function (a) { a.href = O.memberYear; });
  renderList();
  A.membership().then(function (ok) { member = ok; renderList(); });
  var h = A.currentHour();
  $('rr-now').textContent = 'Now: an hour of ' + (h.planet === 'Sun' || h.planet === 'Moon' ? 'the ' : '') + h.planet + ', kept by ' + PL[h.planet].angel + '.';
})();
