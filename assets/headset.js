/* MYSTAGOGUE ONE product page: illustrative EEG waveform, interactive 3D concept model, specification details,
   the six-step configurator, private photo handling, the nonbinding reservation and the customer's own
   view/delete. The server is the praying-web app (window.HEADSET_API → /reserve, /manage, /config). */
(function () {
  'use strict';
  var API = window.HEADSET_API || 'https://pray.discovery-science.com/api/headset';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function post(path, body) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.'); return d; }); });
  }

  /* ---------------------------------------------------------------- price from the server (admin can change it) */
  fetch(API + '/config').then(function (r) { return r.json(); }).then(function (c) {
    if (!c || !c.retailCents) return;
    var p = '$' + (c.retailCents / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });
    Array.prototype.forEach.call(document.querySelectorAll('[data-price]'), function (el) { el.textContent = p; });
  }).catch(function () { /* keep the printed price */ });

  /* ---------------------------------------------------------------- illustrative waveform */
  var wave = $('hs-wave');
  if (wave && !reduce) {
    var t0 = performance.now();
    (function draw() {
      var dpr = window.devicePixelRatio || 1, w = wave.clientWidth, h = wave.clientHeight, ctx = wave.getContext('2d');
      if (wave.width !== Math.round(w * dpr)) { wave.width = Math.round(w * dpr); wave.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var t = (performance.now() - t0) / 1000;
      for (var ch = 0; ch < 8; ch++) {
        var y0 = (ch + 0.5) * h / 8;
        ctx.beginPath();
        ctx.strokeStyle = ch % 2 ? 'rgba(154,160,166,.55)' : 'rgba(217,195,143,.7)';
        ctx.lineWidth = 1;
        for (var x = 0; x <= w; x += 2) {
          var s = x / 60 + t * 2;
          var v = Math.sin(s * (1.1 + ch * 0.07)) * 0.5 + Math.sin(s * 3.7 + ch) * 0.25 + Math.sin(s * 9.3 + ch * 2) * 0.12;
          var y = y0 + v * (h / 22);
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---------------------------------------------------------------- specification details */
  Array.prototype.forEach.call(document.querySelectorAll('.hs-spec li'), function (li) {
    var toggle = function () { li.setAttribute('aria-expanded', li.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); };
    li.addEventListener('click', toggle);
    li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  /* ---------------------------------------------------------------- 3D concept model */
  var POS = [ // 10-20 positions: [label, azimuth deg (0 = front, + = right), elevation deg, what it usually reads]
    ['Fp1', -18, 18, 'Left frontal pole: attention, eye movement and blink activity.'],
    ['Fp2', 18, 18, 'Right frontal pole: attention, eye movement and blink activity.'],
    ['C3', -90, 62, 'Left central: sensorimotor rhythm, used in motor-imagery BCI.'],
    ['C4', 90, 62, 'Right central: sensorimotor rhythm, used in motor-imagery BCI.'],
    ['P3', -140, 50, 'Left parietal: alpha rhythm and attention.'],
    ['P4', 140, 50, 'Right parietal: alpha rhythm and attention.'],
    ['O1', -162, 22, 'Left occipital: visual cortex, strong eyes-closed alpha.'],
    ['O2', 162, 22, 'Right occipital: visual cortex, strong eyes-closed alpha.']];
  var FINISH = { obsidian: [0x141416, 0xd9c38f], titanium: [0x7f858b, 0xd9c38f], ivory: [0xe9e2d2, 0xc9a85e] };
  var scene3 = null;
  function init3d() {
    var THREE = window.THREE, cv = $('hs-3d'), stage = $('hs-stage');
    if (!THREE || !cv) return;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { stage.innerHTML = '<p style="padding:20px;color:var(--dim)">3D view needs WebGL.</p>'; return; }
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.1, 100);
    camera.position.set(0, 1.2, 7.2); camera.lookAt(0, 0.4, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    var key = new THREE.DirectionalLight(0xfff1d6, 1.1); key.position.set(3, 5, 4); scene.add(key);
    var rim = new THREE.DirectionalLight(0xd9c38f, 0.8); rim.position.set(-4, 2, -3); scene.add(rim);
    var group = new THREE.Group(); scene.add(group);
    var head = new THREE.Mesh(new THREE.SphereGeometry(1.95, 48, 32), new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.9, metalness: 0, transparent: true, opacity: 0.35 }));
    head.scale.set(0.92, 1.05, 1.12); group.add(head);
    var frameMat = new THREE.MeshStandardMaterial({ color: FINISH.obsidian[0], roughness: 0.55, metalness: 0.3 });
    var goldMat = new THREE.MeshStandardMaterial({ color: FINISH.obsidian[1], roughness: 0.3, metalness: 0.9 });
    var tiMat = new THREE.MeshStandardMaterial({ color: 0xa6acb2, roughness: 0.35, metalness: 0.95 });
    var R = 2.02;
    function onHead(az, el, r) {
      var a = az * Math.PI / 180, e = el * Math.PI / 180, rr = r || R;
      return new THREE.Vector3(Math.sin(a) * Math.cos(e) * rr * 0.92, Math.sin(e) * rr * 1.05, Math.cos(a) * Math.cos(e) * rr * 1.12);
    }
    function band(points) {
      var curve = new THREE.CatmullRomCurve3(points, true);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.07, 10, true), frameMat));
    }
    var ring = []; for (var i = 0; i < 48; i++) ring.push(onHead(i * 7.5, 20)); band(ring);
    var arcA = []; for (var j = 0; j <= 24; j++) arcA.push(onHead(0, 20 + j * 140 / 24)); for (var k = 0; k <= 24; k++) arcA.push(onHead(180, 160 - k * 140 / 24));
    var arcB = []; for (var m = 0; m <= 24; m++) arcB.push(onHead(-90, 20 + m * 140 / 24)); for (var n = 0; n <= 24; n++) arcB.push(onHead(90, 160 - n * 140 / 24));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcA.filter(function (p, ix) { return ix % 2 === 0; })), 120, 0.05, 8, false), frameMat));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcB.filter(function (p, ix) { return ix % 2 === 0; })), 120, 0.05, 8, false), frameMat));
    var pods = POS.map(function (p) {
      var pod = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 20), goldMat.clone());
      var at = onHead(p[1], p[2], R + 0.06); pod.position.copy(at); pod.lookAt(at.clone().multiplyScalar(2)); pod.rotateX(Math.PI / 2);
      group.add(pod); return pod;
    });
    [[-90, 0], [90, 0]].forEach(function (p) { // reference and bias near the ears
      var e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), tiMat); e.position.copy(onHead(p[0], -8, R + 0.04)); group.add(e);
    });
    var pack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.22), frameMat); pack.position.copy(onHead(180, 12, R + 0.18)); pack.lookAt(0, 0.3, 0); group.add(pack);
    var rotY = 0.6, rotX = -0.15, drag = null, auto = !reduce, sel = -1;
    function size() { var w = stage.clientWidth, h = stage.clientHeight; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    size(); window.addEventListener('resize', size);
    stage.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY, rotY, rotX]; auto = false; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function (e) { if (!drag) return; rotY = drag[2] + (e.clientX - drag[0]) / 120; rotX = Math.max(-0.9, Math.min(0.9, drag[3] + (e.clientY - drag[1]) / 160)); });
    stage.addEventListener('pointerup', function () { drag = null; });
    (function loop() {
      if (auto) rotY += 0.004;
      group.rotation.y = rotY; group.rotation.x = rotX;
      pods.forEach(function (p, ix) { var s = ix === sel ? 1.0 + 0.25 * Math.abs(Math.sin(performance.now() / 300)) : 1; p.scale.set(s, s, s); });
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    })();
    scene3 = {
      finish: function (f) { frameMat.color.setHex(FINISH[f][0]); pods.forEach(function (p) { p.material.color.setHex(FINISH[f][1]); }); },
      select: function (ix) { sel = ix; auto = false; rotY = -POS[ix][1] * Math.PI / 180; rotX = -0.25; }
    };
  }
  var pos = $('hs-pos');
  if (pos) {
    pos.innerHTML = POS.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + p[0] + '</button>'; }).join('');
    pos.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(pos.children, function (x) { x.classList.toggle('on', x === b); });
      var p = POS[+b.dataset.i]; $('hs-pos-text').textContent = p[0] + ' · ' + p[3];
      if (scene3) scene3.select(+b.dataset.i);
    });
  }
  var sw = $('hs-sw');
  if (sw) {
    sw.innerHTML = [['obsidian', '#141416', 'Obsidian Black'], ['titanium', '#7f858b', 'Titanium Gray'], ['ivory', '#e9e2d2', 'Ivory White']].map(function (c, i) {
      return '<button type="button" data-f="' + c[0] + '" title="' + c[2] + '" aria-label="' + c[2] + '" style="background:' + c[1] + '"' + (i ? '' : ' class="on"') + '></button>';
    }).join('');
    sw.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(sw.children, function (x) { x.classList.toggle('on', x === b); });
      if (scene3) scene3.finish(b.dataset.f);
      pickOpt('color', b.dataset.f);
    });
  }
  if (window.THREE) init3d(); else window.addEventListener('load', init3d);

  /* ---------------------------------------------------------------- configurator */
  var cf = $('cf');
  if (!cf) return;
  var STEP_NAMES = ['Configuration', 'Fit', 'Customize', 'Consultation', 'Manufacturing', 'Reserve'];
  var state = { step: 1, configuration: '', color: 'obsidian', photos: [] };
  $('cf-steps').innerHTML = STEP_NAMES.map(function (n, i) { return '<button type="button" role="tab" data-s="' + (i + 1) + '">' + (i + 1) + ' · ' + n + '</button>'; }).join('');
  try { $('k-tz').value = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old browser */ }
  function pickOpt(group, v) {
    var wrap = cf.querySelector('[data-group="' + group + '"]'); if (!wrap) return;
    Array.prototype.forEach.call(wrap.children, function (x) { x.classList.toggle('on', x.dataset.v === v); });
    state[group] = v;
  }
  pickOpt('color', 'obsidian');
  Array.prototype.forEach.call(cf.querySelectorAll('[data-group]'), function (wrap) {
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('.opt'); if (!b) return;
      pickOpt(wrap.dataset.group, b.dataset.v);
      if (wrap.dataset.group === 'color' && scene3) scene3.finish(b.dataset.v);
    });
  });
  function invalid(step) {
    if (step === 1 && !state.configuration) return 'Please choose a configuration.';
    if (step === 2) {
      var c = +$('f-circ').value, a = +$('f-ni').value, b = +$('f-ee').value;
      if (!(c >= 45 && c <= 66)) return 'Head circumference should be between 45 and 66 cm.';
      if (!(a >= 25 && a <= 45)) return 'Front to back should be between 25 and 45 cm.';
      if (!(b >= 25 && b <= 45)) return 'Left to right should be between 25 and 45 cm.';
      if (!$('f-hair').value) return 'Please choose your hair type.';
      if (!$('f-pref').value) return 'Please choose a preferred fit.';
      if (state.photos.length && !$('c-photos').checked) return 'Please give consent for the photographs, or remove them.';
    }
    return '';
  }
  var LABEL = { meditation: 'Meditation and mindfulness', neurofeedback: 'Advanced neurofeedback', bci: 'Experimental BCI', contemplative: 'Contemplative practice', obsidian: 'Obsidian Black', titanium: 'Titanium Gray', ivory: 'Ivory White', 'standard-8': 'Standard eight-position layout', 'frontal-focus': 'Frontal focus', consult: 'Decide at my consultation', standard: 'Standard', minimal: 'Minimal', plush: 'Plush' };
  function summary() {
    var rows = [['Configuration', LABEL[state.configuration]], ['Fit', $('f-circ').value + ' cm · ' + $('f-ni').value + ' cm · ' + $('f-ee').value + ' cm · ' + $('f-pref').value],
      ['Finish', LABEL[state.color]], ['Electrodes', LABEL[$('f-el').value]], ['Padding', LABEL[$('f-pad').value]], ['Engraving', $('f-eng').value || '—'],
      ['Consultation', $('k-want').checked ? 'Yes' : 'No'], ['Photos', state.photos.length ? state.photos.length + ' (private)' : 'None'], ['Price', document.querySelector('[data-price]').textContent + ' · no payment today']];
    $('summary').innerHTML = rows.map(function (r) { return '<b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span>'; }).join('');
  }
  function go(step) {
    state.step = step;
    Array.prototype.forEach.call(cf.querySelectorAll('.cf-pane'), function (p) { p.classList.toggle('on', p.dataset.step === String(step)); });
    Array.prototype.forEach.call($('cf-steps').children, function (b) { var s = +b.dataset.s; b.classList.toggle('on', s === step); b.classList.toggle('done', s < step); });
    var final = typeof step !== 'number';
    $('cf-nav').hidden = final;
    $('cf-steps').hidden = final;
    $('cf-back').disabled = step === 1;
    $('cf-next').textContent = step === 6 ? 'Reserve my headset' : 'Continue';
    if (step === 6) summary();
    $('cf-msg').textContent = '';
  }
  $('cf-steps').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var to = +b.dataset.s;
    for (var s = 1; s < to; s++) { var bad = invalid(s); if (bad) { go(s); $('cf-msg').textContent = bad; alertStep(bad); return; } }
    go(to);
  });
  function alertStep(msg) { var m = cf.querySelector('.cf-pane.on .cf-msg') || $('cf-msg'); m.textContent = msg; if (!cf.querySelector('.cf-pane.on .cf-msg')) { var p = document.createElement('p'); p.className = 'cf-msg'; p.textContent = msg; cf.querySelector('.cf-pane.on').appendChild(p); setTimeout(function () { p.remove(); }, 4000); } }
  $('cf-back').addEventListener('click', function () { if (state.step > 1) go(state.step - 1); });
  $('cf-next').addEventListener('click', function () {
    if (state.step < 6) { var bad = invalid(state.step); if (bad) { alertStep(bad); return; } go(state.step + 1); cf.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    reserve();
  });

  /* photos: shrunk in the browser to ≤1280 px JPEG before anything is sent */
  $('c-photos').addEventListener('change', function () { $('f-photos').disabled = !this.checked; if (!this.checked) { state.photos = []; $('thumbs').innerHTML = ''; $('f-photos').value = ''; } });
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var q = 0.82, out = c.toDataURL('image/jpeg', q);
        while (out.length * 0.75 > 950000 && q > 0.4) { q -= 0.12; out = c.toDataURL('image/jpeg', q); }
        resolve(out);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
      img.src = url;
    });
  }
  $('f-photos').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files, 0, 3);
    Promise.all(files.map(shrink)).then(function (list) {
      state.photos = list;
      $('thumbs').innerHTML = list.map(function (d) { return '<img alt="Your photo" src="' + d + '">'; }).join('');
    }).catch(function (e) { alertStep(e.message); });
  });

  function reserve() {
    var msg = $('cf-msg');
    if (!$('c-data').checked || !$('c-adult').checked || !$('c-nb').checked) { msg.textContent = 'Please tick the three boxes above to reserve.'; return; }
    if (!$('p-name').value.trim()) { msg.textContent = 'Please enter your name.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('p-email').value.trim())) { msg.textContent = 'Please enter a valid email address.'; return; }
    var btn = $('cf-next'); btn.disabled = true; msg.textContent = 'Reserving…';
    post('/reserve', {
      website: $('p-web').value,
      configuration: state.configuration,
      fit: { circumference: +$('f-circ').value, nasionInion: +$('f-ni').value, earToEar: +$('f-ee').value, hair: $('f-hair').value, preference: $('f-pref').value },
      customization: { color: state.color, electrodes: $('f-el').value, padding: $('f-pad').value, engraving: $('f-eng').value.trim() },
      consultation: { wanted: $('k-want').checked, timezone: $('k-tz').value, times: $('k-times').value },
      contact: { name: $('p-name').value.trim(), email: $('p-email').value.trim(), country: $('p-country').value.trim() },
      consent: { data: true, adult: true, nonbinding: true, photos: !!state.photos.length && $('c-photos').checked },
      photos: state.photos
    }).then(function (d) {
      var link = location.origin + location.pathname + '#manage=' + d.id + '.' + d.token;
      $('manage-link').href = link;
      $('manage-link').textContent = 'Open your private reservation link';
      try { localStorage.setItem('ds-headset-reservation', link); } catch (e) { /* storage off */ }
      go('done');
      if (window.va) window.va('event', { name: 'Headset Reserved', data: { configuration: state.configuration } });
    }).catch(function (e) { msg.textContent = e.message; }).then(function () { btn.disabled = false; });
  }

  /* the customer's own reservation, from the private link */
  var m = /#manage=([0-9a-f-]{36})\.([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m) {
    var id = m[1], token = m[2];
    go('manage');
    cf.scrollIntoView({ block: 'start' });
    post('/manage', { action: 'view', id: id, token: token }).then(function (d) {
      var r = d.reservation, f = r.fit || {}, c = r.customization || {};
      $('manage-summary').innerHTML = [['Reserved', new Date(r.created_at).toLocaleDateString()], ['Status', r.status], ['Payment', r.payment_status === 'none' ? 'None taken' : r.payment_status],
        ['Configuration', LABEL[r.configuration]], ['Fit', f.circumference + ' cm · ' + f.nasionInion + ' cm · ' + f.earToEar + ' cm'], ['Finish', LABEL[c.color]],
        ['Photos stored', String(r.photos)], ['Email', r.email]].map(function (x) { return '<b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span>'; }).join('');
    }).catch(function (e) { $('manage-msg').textContent = e.message; });
    $('manage-delete').addEventListener('click', function () {
      if (!window.confirm('Delete your reservation, measurements and photos permanently?')) return;
      post('/manage', { action: 'delete', id: id, token: token }).then(function () {
        $('manage-summary').innerHTML = ''; $('manage-delete').hidden = true;
        $('manage-msg').textContent = 'Deleted. Nothing of your reservation is kept.';
        try { localStorage.removeItem('ds-headset-reservation'); } catch (e) { /* storage off */ }
      }).catch(function (e) { $('manage-msg').textContent = e.message; });
    });
  } else go(1);
})();
