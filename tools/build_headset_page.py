#!/usr/bin/env python3
"""Builds eeg-headset.html: the MYSTAGOGUE ONE custom-fitted EEG headset product page, with the six-step
configurator (assets/headset.js), the interactive concept visualization and the reservation flow.
Reservations, the customer's own view/delete, price and (later) checkout are served by the praying-web app at
pray.discovery-science.com/api/headset/* (see praying-web/docs/HEADSET.md).
Shell (head, menu, footer) borrowed from shop.html. Run, then
  python3 tools/apply_nav.py && python3 tools/apply_newsletter.py && python3 tools/apply_seo.py

Founder credential: set RPSGT_VERIFIED = True only once the RPSGT credential is officially obtained and verified."""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RPSGT_VERIFIED = False
API = 'https://pray.discovery-science.com/api/headset'

shop = open(os.path.join(ROOT, 'shop.html'), encoding='utf-8').read()
HEAD, FOOT = shop[:shop.index('<header')], shop[shop.index('<footer'):]
TITLE = 'MYSTAGOGUE ONE: Custom-Fitted 8-Channel EEG Headset'
DESC = ('An individually fitted, eight-channel EEG headset for neurofeedback, meditation and contemplative practice. '
        'Reserve today, nonbinding, no payment.')

FAQ = [
    ('Is MYSTAGOGUE ONE a medical device?', 'No. It is a wellness and experimental neurofeedback headset. It is not intended to diagnose, treat, cure or '
     'prevent any disease or condition, and it is not a substitute for clinical EEG.'),
    ('What does reserving cost?', 'Nothing. A reservation is nonbinding and no payment is taken. We will contact you to confirm your fit and the final '
     'price before anything is charged, and you can delete your reservation at any time.'),
    ('When will it ship?', 'MYSTAGOGUE ONE is in development. Payments and shipping open only after the product\u2019s safety, manufacturing and '
     'compliance review is complete. Reservations are served in order.'),
    ('What is passive magnetometry?', 'Your phone\u2019s built-in magnetometer records the magnetic field around you during a session, so you can see '
     'environmental changes alongside your EEG. It only measures the environment. It does not stimulate the brain, and it does not measure '
     'magnetic fields made by the brain.'),
    ('Do I need the membership?', 'No. Recording your EEG and exporting your data work without it. The $9.99 monthly Mystagogue Engine membership adds '
     'guided programs and the features listed above, and you can cancel it at any time.'),
    ('Whose components are inside?', 'The EEG front end is the Texas Instruments ADS1299 and the wireless module is an Espressif ESP32. They are '
     'trademarks of their owners, who do not endorse this product. The headset architecture, electrode mounts, fitting process and software '
     'integration are Discovery Science\u2019s own. Open-source software used in the firmware and apps will be listed with its licences here '
     'before orders open.'),
    ('What happens to my measurements and photos?', 'They are stored privately, used only to fit your headset, and never sold or shared. Photos are '
     'optional and need your explicit consent. You can view or delete your reservation with the private link you receive. Photos are deleted '
     'when a reservation is cancelled, and 90 days after delivery.'),
    ('Can I use it with my own software?', 'Yes. Core recording and data export do not need a subscription, so your data can be opened in other '
     'EEG tools.'),
]

founder_cred = ('Custom-fitted by Montgomery Ostrander, Registered Polysomnographic Technologist (RPSGT).' if RPSGT_VERIFIED else
                'Montgomery is training in sleep neurophysiology toward the Registered Polysomnographic Technologist (RPSGT) credential. '
                'Until it is awarded and verified, he does not use the title.')

BODY = f'''
<style>
:root{{--ob:#0a0a0c;--ob2:#111115;--ti:#9aa0a6;--ti2:#c7ccd1;--ch:#d9c38f;--ch2:#efe0b4;--ln:rgba(217,195,143,.22);--ln2:rgba(217,195,143,.1)}}
.hs body,body{{background:var(--ob)}}
.hs-hero{{position:relative;overflow:hidden;padding:70px 0 40px}}
.hs-hero .wrap{{display:grid;grid-template-columns:1fr 1.05fr;gap:40px;align-items:center}}
@media(max-width:920px){{.hs-hero .wrap{{grid-template-columns:1fr}}}}
.hs-hero .wrap.hs-wv{{display:block}}
.hs-hero h1{{font-size:clamp(42px,6vw,78px);line-height:1.02;margin-top:18px}}
.hs-hero .tag{{font:italic 400 22px/1.4 var(--serif);color:var(--ch2);margin-top:14px}}
.hs-hero .lead{{max-width:56ch}}
.hs-name{{font:500 12px var(--mono);letter-spacing:.32em;color:var(--ch)}}
.hs-render{{position:relative;border-radius:20px;overflow:hidden;border:1px solid var(--ln);background:#000}}
.hs-render img{{display:block;width:100%;height:auto}}
.hs-render figcaption,.hs-label{{position:absolute;left:12px;bottom:12px;font:500 10px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--ti2);background:rgba(0,0,0,.6);border:1px solid var(--ln);padding:5px 9px;border-radius:6px}}
.hs-wave{{display:block;width:100%;height:120px;margin-top:26px;border-top:1px solid var(--ln2);border-bottom:1px solid var(--ln2)}}
.hs-wave-note{{font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--faint);margin-top:6px}}
.hs-sec{{padding-block:80px}}.hs-sec.band{{background:var(--ob2)}}
.hs-sec h2{{font-size:clamp(34px,4.6vw,56px)}}
.hs-cols{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:34px}}@media(max-width:860px){{.hs-cols{{grid-template-columns:1fr}}}}
.hs-card{{border:1px solid var(--ln);border-radius:16px;padding:22px;background:linear-gradient(160deg,rgba(217,195,143,.05),transparent 50%)}}
.hs-card h3{{font-size:24px}}.hs-card p{{color:var(--dim);font-size:15px;margin-top:8px}}
.hs-spec{{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:30px}}@media(max-width:860px){{.hs-spec{{grid-template-columns:1fr}}}}
.hs-spec h3{{font:500 11px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--ch);margin-bottom:10px}}
.hs-spec ul{{list-style:none;border:1px solid var(--ln);border-radius:14px;overflow:hidden}}
.hs-spec li{{padding:12px 16px;border-top:1px solid var(--ln2);display:flex;justify-content:space-between;gap:14px;cursor:pointer;color:var(--ink)}}
.hs-spec li:first-child{{border-top:0}}.hs-spec li:hover,.hs-spec li[aria-expanded="true"]{{background:rgba(217,195,143,.06)}}
.hs-spec li small{{color:var(--faint);font:500 10px var(--mono);letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}}
.hs-spec li .x{{display:none;flex-basis:100%;color:var(--dim);font-size:14px}}.hs-spec li[aria-expanded="true"] .x{{display:block}}
.hs-spec li{{flex-wrap:wrap}}
.hs-viz{{display:grid;grid-template-columns:1.2fr .8fr;gap:24px;align-items:center;margin-top:30px}}@media(max-width:860px){{.hs-viz{{grid-template-columns:1fr}}}}
.hs-stage{{position:relative;border:1px solid var(--ln);border-radius:20px;background:radial-gradient(ellipse at 50% 40%,#17171d,#050506 75%);aspect-ratio:4/3;touch-action:none;cursor:grab}}
.hs-stage canvas{{display:block;width:100%;height:100%;border-radius:20px}}
.hs-pos{{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}}
.hs-pos button{{font:500 11px var(--mono);letter-spacing:.08em;padding:8px 6px;border-radius:8px;border:1px solid var(--ln);background:none;color:var(--ti2);cursor:pointer}}
.hs-pos button.on{{border-color:var(--ch);color:var(--ch2);background:rgba(217,195,143,.08)}}
.hs-swatches{{display:flex;gap:10px;margin-top:12px}}
.hs-swatches button{{width:34px;height:34px;border-radius:50%;border:2px solid var(--ln);cursor:pointer}}.hs-swatches button.on{{border-color:var(--ch2)}}
.hs-apps{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:30px}}
.hs-app{{border:1px solid var(--ln);border-radius:14px;padding:16px}}.hs-app b{{font:400 21px var(--serif);color:var(--ink)}}.hs-app p{{color:var(--dim);font-size:14px;margin-top:4px}}
.badge{{display:inline-block;font:500 10px var(--mono);letter-spacing:.12em;text-transform:uppercase;padding:4px 8px;border-radius:999px;border:1px solid var(--ln);color:var(--ti2);margin-top:8px}}
.badge.dev{{color:#e9cf8c;border-color:rgba(233,207,140,.45)}}.badge.plan{{color:var(--ti)}}.badge.now{{color:#8fd6b0;border-color:rgba(143,214,176,.45)}}
.hs-mem{{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:30px}}@media(max-width:860px){{.hs-mem{{grid-template-columns:1fr}}}}
.hs-mem ul{{list-style:none}}.hs-mem li{{padding:9px 0;border-top:1px solid var(--ln2);display:flex;justify-content:space-between;gap:12px;color:var(--ink)}}
.hs-founder{{display:grid;grid-template-columns:150px 1fr;gap:28px;align-items:start;margin-top:30px}}@media(max-width:700px){{.hs-founder{{grid-template-columns:1fr}}}}
.hs-seal{{width:150px;height:150px;border-radius:50%;border:1px solid var(--ln);display:grid;place-items:center;font:400 54px var(--serif);color:var(--ch)}}
.hs-steps{{counter-reset:s;display:grid;gap:12px;margin-top:30px}}
.hs-steps li{{list-style:none;border:1px solid var(--ln);border-radius:14px;padding:16px 18px 16px 58px;position:relative;color:var(--dim)}}
.hs-steps li::before{{counter-increment:s;content:counter(s);position:absolute;left:18px;top:14px;font:400 26px var(--serif);color:var(--ch)}}
.hs-steps li b{{color:var(--ink);font-weight:400;font-family:var(--serif);font-size:20px;display:block}}
.hs-price{{text-align:center;border:1px solid var(--ln);border-radius:22px;padding:34px 22px;background:radial-gradient(ellipse at 50% 0,rgba(217,195,143,.1),transparent 70%)}}
.hs-price .big{{font:400 64px var(--serif);color:var(--ch2)}}.hs-price .big small{{font-size:22px;color:var(--dim)}}
/* configurator */
.cf{{border:1px solid var(--ln);border-radius:22px;background:var(--ob2);overflow:hidden;margin-top:30px}}
.cf-steps{{display:flex;overflow-x:auto;border-bottom:1px solid var(--ln);scrollbar-width:none}}
.cf-steps button{{flex:1 0 auto;padding:14px 16px;background:none;border:0;border-bottom:2px solid transparent;color:var(--faint);font:500 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;cursor:pointer;white-space:nowrap}}
.cf-steps button.on{{color:var(--ch2);border-bottom-color:var(--ch)}}.cf-steps button.done{{color:var(--ti2)}}
.cf-body{{padding:26px}}.cf-pane{{display:none}}.cf-pane.on{{display:block}}
.cf h3{{font-size:30px}}.cf .sub{{color:var(--dim);margin-top:6px}}
.opts{{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:20px}}
.opt{{text-align:left;border:1px solid var(--ln);border-radius:14px;padding:16px;background:none;color:var(--ink);cursor:pointer;font:inherit}}
.opt b{{display:block;font:400 22px var(--serif)}}.opt span{{color:var(--dim);font-size:14px}}.opt.on{{border-color:var(--ch);background:rgba(217,195,143,.07)}}
.fld{{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:18px}}
.fld label{{display:block;font:500 11px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ch);margin-bottom:6px}}
.fld input,.fld select,.fld textarea{{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid var(--ln);background:#09090c;color:var(--ink);font:inherit;font-size:16px}}
.meas{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:20px}}@media(max-width:760px){{.meas{{grid-template-columns:1fr}}}}
.meas figure{{border:1px solid var(--ln);border-radius:14px;padding:12px;text-align:center}}.meas svg{{width:100%;max-width:200px;height:auto}}
.meas figcaption{{font-size:14px;color:var(--dim);margin-top:6px}}.meas figcaption b{{color:var(--ink);font-weight:400}}
.cf-nav{{display:flex;justify-content:space-between;gap:12px;padding:18px 26px;border-top:1px solid var(--ln)}}
.hbtn{{display:inline-block;padding:14px 24px;border-radius:999px;border:0;background:linear-gradient(#efe0b4,#b89a5c);color:#17120a;font:600 15px var(--sans);cursor:pointer;text-decoration:none}}
.hbtn.g{{background:none;border:1px solid var(--ln);color:var(--ch2)}}.hbtn[disabled]{{opacity:.45;cursor:default}}
.check{{display:flex;gap:10px;align-items:flex-start;margin-top:12px;color:var(--dim);font-size:15px}}.check input{{margin-top:4px;accent-color:#d9c38f}}
.cf-msg{{min-height:1.4em;color:#e9cf8c;margin-top:12px}}
.summary{{border:1px solid var(--ln);border-radius:14px;padding:16px;margin-top:16px;display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:15px}}.summary b{{color:var(--dim);font-weight:400}}
.thumbs{{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}}.thumbs img{{width:90px;height:90px;object-fit:cover;border-radius:10px;border:1px solid var(--ln)}}
.hs-note{{color:var(--faint);font-size:14px;margin-top:16px}}
@media(prefers-reduced-motion:reduce){{.hs-wave{{display:none}}}}
.cf [hidden]{{display:none!important}}
</style>

<header class="hs-hero" id="top"><div class="wrap">
  <div>
    <div class="hs-name">MYSTAGOGUE ONE</div>
    <h1>Your Brain. Your Practice. <em>Your Headset.</em></h1>
    <p class="tag">Engineered for your mind. Designed for your journey.</p>
    <p class="lead">An individually fitted, eight-channel EEG headset designed to bring personalized neurofeedback and contemplative
      intelligence into your everyday life.</p>
    <div class="btns"><a class="btn" href="#configure">Configure your headset</a><a class="btn ghost" href="#membership">Explore the Mystagogue Engine</a></div>
    <p class="meta">Custom Edition · <span data-price>$1,999</span> · reservations open · nonbinding, no payment today</p>
  </div>
  <figure class="hs-render">
    <img src="/assets/img/headset/mystagogue-one-concept-960.webp" srcset="/assets/img/headset/mystagogue-one-concept-960.webp 960w, /assets/img/headset/mystagogue-one-concept.webp 1920w" sizes="(max-width:920px) 100vw, 55vw" width="960" height="540" alt="Concept render of MYSTAGOGUE ONE: a black lattice headband with gold electrode pods and titanium arms">
    <figcaption>Concept design · not a photograph of the final product</figcaption>
  </figure>
</div>
<div class="wrap hs-wv"><canvas class="hs-wave" id="hs-wave" aria-hidden="true"></canvas>
<p class="hs-wave-note">Illustrative waveform animation, not recorded data</p></div>
</header>

<section class="hs-sec"><div class="wrap">
  <div class="eyebrow">Why custom fitting matters</div>
  <h2>Signal begins <em>at the scalp.</em></h2>
  <p class="lead">A dry electrode only reads what it touches. Mass-produced headbands assume one head shape and one hair type, and contact suffers
    for everyone else. MYSTAGOGUE ONE is configured to your measurements, your electrode placement and your comfort before it is made.</p>
  <div class="hs-cols">
    <div class="hs-card"><h3>Made to your measurements</h3><p>Head circumference, front-to-back and left-to-right measurements set the size of the
      3D-printed frame and where each electrode sits.</p></div>
    <div class="hs-card"><h3>Placed where it matters</h3><p>Electrode positions are chosen for how you will use it: meditation, neurofeedback,
      experimental brain-computer interfaces or contemplative practice.</p></div>
    <div class="hs-card"><h3>Adjusted for comfort</h3><p>Spring-loaded electrodes with adjustable contact pressure, padding of your choice, and
      electrode lengths matched to your hair.</p></div>
  </div>
</div></section>

<section class="hs-sec band" id="architecture"><div class="wrap">
  <div class="eyebrow">Eight-channel EEG architecture</div>
  <h2>What is inside, <em>and what is still a target.</em></h2>
  <p class="lead">Tap any line for detail. The left column comes from the published component datasheets. The right column lists design targets and
    features that will be verified on finished units before orders open.</p>
  <div class="hs-spec">
    <div><h3>From the component datasheets</h3><ul>
      <li tabindex="0" aria-expanded="false">Texas Instruments ADS1299 EEG chipset <small>Component</small><span class="x">An analog front end designed for EEG: low-noise amplifiers and converters on one chip.</span></li>
      <li tabindex="0" aria-expanded="false">Eight simultaneous EEG channels <small>Component</small><span class="x">The ADS1299 samples eight channels at the same moment.</span></li>
      <li tabindex="0" aria-expanded="false">24-bit analog-to-digital conversion <small>Component</small><span class="x">Each channel has its own 24-bit converter.</span></li>
      <li tabindex="0" aria-expanded="false">Dedicated reference and bias electrodes <small>Component</small><span class="x">Reference and bias drive are supported by the chipset; their placement is part of your fitting.</span></li>
      <li tabindex="0" aria-expanded="false">ESP32 wireless connectivity <small>Component</small><span class="x">An Espressif ESP32 module provides the wireless link.</span></li>
    </ul></div>
    <div><h3>Design targets, to be verified</h3><ul>
      <li tabindex="0" aria-expanded="false">250 Hz per channel <small>Target</small><span class="x">The target sampling rate for all eight channels at once.</span></li>
      <li tabindex="0" aria-expanded="false">Wireless EEG data transmission <small>In development</small><span class="x">Streaming to the phone or computer running the Discovery Science apps.</span></li>
      <li tabindex="0" aria-expanded="false">Rechargeable lithium polymer battery <small>In development</small><span class="x">Battery life has not been measured yet and will be published once tested.</span></li>
      <li tabindex="0" aria-expanded="false">Replaceable spring-loaded dry electrodes <small>In development</small><span class="x">No gel. Electrodes and their mounts can be replaced.</span></li>
      <li tabindex="0" aria-expanded="false">Custom 3D-printed modular headset <small>In development</small><span class="x">Printed to your measurements, with modules that can be serviced and replaced.</span></li>
      <li tabindex="0" aria-expanded="false">Personalized electrode positioning <small>In development</small><span class="x">Positions chosen in your configuration and fitting consultation.</span></li>
      <li tabindex="0" aria-expanded="false">Adjustable electrode contact pressure <small>In development</small><span class="x">Set at fitting and adjustable at home.</span></li>
      <li tabindex="0" aria-expanded="false">Smartphone-based passive magnetometry <small>Planned</small><span class="x">Your phone’s magnetometer records the environmental magnetic field alongside your EEG. It measures the environment only.</span></li>
      <li tabindex="0" aria-expanded="false">Serviceable and replaceable components <small>Design goal</small><span class="x">Battery, electrodes and modules are meant to be replaced, not the whole headset.</span></li>
    </ul></div>
  </div>
</div></section>

<section class="hs-sec" id="visualize"><div class="wrap">
  <div class="eyebrow">Interactive visualization</div>
  <h2>Turn it <em>in your hand.</em></h2>
  <div class="hs-viz">
    <div><div class="hs-stage" id="hs-stage"><canvas id="hs-3d" aria-label="Interactive 3D concept of the headset; drag to rotate"></canvas><span class="hs-label">Concept design · drag to rotate</span></div></div>
    <div>
      <p class="lead" style="margin-top:0">Eight electrodes in the positions of the international 10–20 system, with reference and bias at the ears.
        Choose a position to see where it sits and what it is usually used to read.</p>
      <div class="hs-pos" id="hs-pos"></div>
      <p id="hs-pos-text" style="color:var(--dim);margin-top:12px;min-height:3em"></p>
      <div class="eyebrow" style="margin-top:18px">Finish</div>
      <div class="hs-swatches" id="hs-sw"></div>
    </div>
  </div>
</div></section>

<section class="hs-sec band" id="configure"><div class="wrap">
  <div class="eyebrow">Personalization and measurement</div>
  <h2>Configure <em>your headset.</em></h2>
  <p class="lead">Six steps. Your reservation is nonbinding and no payment is taken today.</p>
  <div class="cf" id="cf">
    <div class="cf-steps" id="cf-steps" role="tablist"></div>
    <div class="cf-body">
      <div class="cf-pane" data-step="1">
        <h3>Choose your configuration</h3><p class="sub">How will you use it most? This sets where your electrodes sit.</p>
        <div class="opts" data-group="configuration">
          <button type="button" class="opt" data-v="meditation"><b>Meditation and mindfulness</b><span>Frontal and central positions for attention and calm.</span></button>
          <button type="button" class="opt" data-v="neurofeedback"><b>Advanced neurofeedback</b><span>A balanced eight-position layout for training across the head.</span></button>
          <button type="button" class="opt" data-v="bci"><b>Experimental BCI</b><span>Central and occipital positions for brain-computer interface research.</span></button>
          <button type="button" class="opt" data-v="contemplative"><b>Contemplative practice</b><span>Made for the Mystagogue Engine’s prayer and rite programs.</span></button>
        </div>
      </div>
      <div class="cf-pane" data-step="2">
        <h3>Personalize your fit</h3><p class="sub">Use a soft tape measure, snug but not tight. Measure twice.</p>
        <div class="meas">
          <figure>{{SVG_CIRC}}<figcaption><b>Head circumference.</b> Around the widest part: above the eyebrows and ears, over the bump at the back.</figcaption></figure>
          <figure>{{SVG_NI}}<figcaption><b>Front to back.</b> From the dip between the eyes (nasion) over the top of the head to the bump at the back (inion).</figcaption></figure>
          <figure>{{SVG_EE}}<figcaption><b>Left to right.</b> From just in front of one ear, over the top of the head, to the same point on the other side.</figcaption></figure>
        </div>
        <div class="fld">
          <div><label for="f-circ">Circumference (cm)</label><input id="f-circ" type="number" inputmode="decimal" min="45" max="66" step="0.1" placeholder="e.g. 57"></div>
          <div><label for="f-ni">Front to back (cm)</label><input id="f-ni" type="number" inputmode="decimal" min="25" max="45" step="0.1" placeholder="e.g. 35"></div>
          <div><label for="f-ee">Left to right (cm)</label><input id="f-ee" type="number" inputmode="decimal" min="25" max="45" step="0.1" placeholder="e.g. 36"></div>
          <div><label for="f-hair">Hair</label><select id="f-hair"><option value="">Choose…</option><option value="short-fine">Short or fine</option><option value="medium">Medium</option><option value="thick">Thick</option><option value="very-thick">Very thick or curly</option><option value="braids-locs">Braids or locs</option></select></div>
          <div><label for="f-pref">Preferred fit</label><select id="f-pref"><option value="">Choose…</option><option value="snug">Snug</option><option value="balanced">Balanced</option><option value="light">Light</option></select></div>
        </div>
        <details style="margin-top:18px"><summary style="cursor:pointer;color:var(--ch2)">Optional: add head photographs</summary>
          <p class="sub">Up to three photos (front, side, top) help with electrode placement. They are stored privately, used only to fit your headset,
            and deleted when you cancel or 90 days after delivery.</p>
          <label class="check"><input type="checkbox" id="c-photos"> I give explicit consent for Discovery Science to store these photographs of my head privately and use them only to fit my headset.</label>
          <input type="file" id="f-photos" accept="image/*" multiple style="margin-top:10px" disabled>
          <div class="thumbs" id="thumbs"></div>
        </details>
      </div>
      <div class="cf-pane" data-step="3">
        <h3>Customize your headset</h3>
        <div class="opts" data-group="color">
          <button type="button" class="opt" data-v="obsidian"><b>Obsidian Black</b><span>Matte black with champagne gold accents.</span></button>
          <button type="button" class="opt" data-v="titanium"><b>Titanium Gray</b><span>Brushed titanium tone.</span></button>
          <button type="button" class="opt" data-v="ivory"><b>Ivory White</b><span>Soft ivory with gold accents.</span></button>
        </div>
        <div class="fld">
          <div><label for="f-el">Electrode configuration</label><select id="f-el"><option value="standard-8">Standard eight-position layout</option><option value="frontal-focus">Frontal focus</option><option value="consult">Decide at my consultation</option></select></div>
          <div><label for="f-pad">Comfort padding</label><select id="f-pad"><option value="standard">Standard</option><option value="minimal">Minimal</option><option value="plush">Plush</option></select></div>
          <div><label for="f-eng">Personal engraving (optional)</label><input id="f-eng" maxlength="24" placeholder="Up to 24 characters"></div>
        </div>
      </div>
      <div class="cf-pane" data-step="4">
        <h3>Personal fitting consultation</h3>
        <p class="sub">A video appointment with the founder, Montgomery Ostrander, to review your measurements, electrode placement and comfort.</p>
        <label class="check"><input type="checkbox" id="k-want" checked> Yes, I would like a fitting consultation.</label>
        <div class="fld">
          <div><label for="k-tz">Your time zone</label><input id="k-tz"></div>
          <div><label for="k-times">Times that suit you</label><input id="k-times" maxlength="200" placeholder="e.g. weekday evenings"></div>
        </div>
      </div>
      <div class="cf-pane" data-step="5">
        <h3>Custom manufacturing</h3>
        <ol class="hs-steps">
          <li><b>Configured</b>Your measurements and choices set the frame size and electrode positions.</li>
          <li><b>3D-printed</b>The modular frame is printed for you in your chosen finish.</li>
          <li><b>Assembled</b>Electronics, electrodes, battery and padding are fitted by hand.</li>
          <li><b>Quality-tested</b>Each headset is checked for electrode contact, signal path and wireless link before it ships. The full test protocol will be published before orders open.</li>
        </ol>
      </div>
      <div class="cf-pane" data-step="6">
        <h3>Onboarding, then reserve</h3>
        <p class="sub">When your headset arrives you will install the Discovery Science app, pair the headset wirelessly with our help, and take an introductory
          neurofeedback session together.</p>
        <div class="summary" id="summary"></div>
        <div class="fld">
          <div><label for="p-name">Your name</label><input id="p-name" autocomplete="name" maxlength="80"></div>
          <div><label for="p-email">Email</label><input id="p-email" type="email" autocomplete="email" maxlength="160"></div>
          <div><label for="p-country">Country</label><input id="p-country" autocomplete="country-name" maxlength="60"></div>
        </div>
        <input id="p-web" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
        <label class="check"><input type="checkbox" id="c-data"> I agree that Discovery Science may store my measurements and choices privately to fit my headset. I can view or delete them at any time.</label>
        <label class="check"><input type="checkbox" id="c-adult"> I am 18 or older.</label>
        <label class="check"><input type="checkbox" id="c-nb"> I understand this reservation is nonbinding, no payment is taken, and MYSTAGOGUE ONE is a wellness and experimental neurofeedback product, not a medical device.</label>
        <p class="cf-msg" id="cf-msg" aria-live="polite"></p>
      </div>
      <div class="cf-pane" data-step="done">
        <h3>Your reservation is held.</h3>
        <p class="sub">Thank you. We will email you about your fitting consultation. Keep this private link: with it you can view or delete your reservation and photos at any time.</p>
        <p><a id="manage-link" class="hbtn g" href="#">Your private reservation link</a></p>
        <p class="sub">While you wait, the Mystagogue Engine is open at <a href="https://pray.discovery-science.com/" style="color:var(--ch2)">pray.discovery-science.com</a>.</p>
      </div>
      <div class="cf-pane" data-step="manage">
        <h3>Your reservation</h3><div class="summary" id="manage-summary"></div>
        <p style="margin-top:16px"><button type="button" class="hbtn g" id="manage-delete">Delete my reservation and photos</button></p>
        <p class="cf-msg" id="manage-msg"></p>
      </div>
    </div>
    <div class="cf-nav" id="cf-nav"><button type="button" class="hbtn g" id="cf-back">Back</button><button type="button" class="hbtn" id="cf-next">Continue</button></div>
  </div>
</div></section>

<section class="hs-sec" id="apps"><div class="wrap">
  <div class="eyebrow">Compatible applications</div>
  <h2>One headset, <em>a whole library.</em></h2>
  <p class="lead">MYSTAGOGUE ONE is designed to work with Discovery Science’s neurofeedback, meditation and contemplative applications. A “Verified”
    badge appears only after an integration has been tested with finished MYSTAGOGUE ONE hardware; none has been yet.</p>
  <div class="hs-apps">
    <div class="hs-app"><b>Mystagogue Engine</b><p>Prayer and rite programs timed to your sky, with your angel named.</p><span class="badge dev">Integration in development</span></div>
    <div class="hs-app"><b>Praying</b><p>The angelic and planetary rites. Today it can follow a Neurosity Crown’s live EEG.</p><span class="badge dev">Integration in development</span></div>
    <div class="hs-app"><b>NeuroTwin</b><p>A model of your own brainwave patterns over time.</p><span class="badge plan">Integration planned</span></div>
    <div class="hs-app"><b>Ars Paulina</b><p>The angels of the hours, after the Ars Paulina.</p><span class="badge plan">Integration planned</span></div>
    <div class="hs-app"><b>FiveBand</b><p>Live delta, theta, alpha, beta and gamma bands.</p><span class="badge plan">Integration planned</span></div>
    <div class="hs-app"><b>Gamma360</b><p>Gamma-range neurofeedback training.</p><span class="badge plan">Integration planned</span></div>
    <div class="hs-app"><b>Hypnagogia</b><p>Practice at the edge of sleep.</p><span class="badge plan">Integration planned</span></div>
    <div class="hs-app"><b>Other EEG software</b><p>Export your recordings and open them in other tools.</p><span class="badge plan">Planned with data export</span></div>
  </div>
</div></section>

<section class="hs-sec band" id="membership"><div class="wrap">
  <div class="eyebrow">Mystagogue Engine membership · optional</div>
  <h2>The headset reads. <em>The Engine guides.</em></h2>
  <p class="lead">$9.99 a month, cancel any time. The membership is optional: recording your EEG and exporting your data never need it.
    It opens every rite and prayer program today at pray.discovery-science.com; the headset features below arrive as they are finished.</p>
  <div class="hs-mem">
    <ul>
      <li>Meditation and prayer programs <span class="badge now">Available now</span></li>
      <li>Your birth-angel prayer, composed for you <span class="badge now">Available now</span></li>
      <li>Adaptive meditation sessions <span class="badge dev">In development</span></li>
      <li>Real-time neurofeedback with MYSTAGOGUE ONE <span class="badge dev">In development</span></li>
      <li>Brainwave visualization <span class="badge dev">In development</span></li>
    </ul>
    <ul>
      <li>Personalized contemplative guidance <span class="badge plan">Planned</span></li>
      <li>Historical session analytics and spectral trends <span class="badge plan">Planned</span></li>
      <li>Passive environmental magnetometry analysis <span class="badge plan">Planned</span></li>
      <li>Experimental brain-computer interfaces <span class="badge plan">Planned</span></li>
      <li>Supported smart-home integrations <span class="badge plan">Planned</span></li>
    </ul>
  </div>
  <div class="btns"><a class="btn" href="https://pray.discovery-science.com/">Open the Mystagogue Engine</a></div>
</div></section>

<section class="hs-sec" id="founder"><div class="wrap">
  <div class="eyebrow">The founder</div>
  <h2>Fitted by <em>the person who built it.</em></h2>
  <div class="hs-founder">
    <div class="hs-seal" aria-hidden="true">M·O</div>
    <div>
      <p class="lead" style="margin-top:0">Montgomery Ostrander founded Discovery Science. He builds its neuroscience technology and contemplative software:
        more than fifty meditation, prayer and neurofeedback apps, live EEG editions, and the Mystagogue Engine. His work centres on EEG analysis,
        contemplative practice and meditation software.</p>
      <p class="lead">{html.escape(founder_cred)}</p>
      <p class="hs-note">A credential describes training. It does not authorize medical diagnosis with this product, and it does not guarantee how any headset performs.</p>
    </div>
  </div>
</div></section>

<section class="hs-sec band" id="quality"><div class="wrap">
  <div class="eyebrow">Manufacturing and quality assurance</div>
  <h2>Made one at a time.</h2>
  <div class="hs-cols">
    <div class="hs-card"><h3>Individually configured</h3><p>Each order begins from your measurements, your configuration and your consultation.</p></div>
    <div class="hs-card"><h3>Printed and assembled</h3><p>The modular frame is 3D-printed for you; electronics and electrodes are fitted by hand.</p></div>
    <div class="hs-card"><h3>Tested before shipping</h3><p>Electrode contact, signal path and wireless link are checked on every unit. The protocol will be published before orders open.</p></div>
  </div>
</div></section>

<section class="hs-sec" id="order"><div class="wrap" style="max-width:760px">
  <div class="hs-price">
    <div class="eyebrow">MYSTAGOGUE ONE · Custom Edition</div>
    <div class="big" data-price>$1,999</div>
    <p class="sub" style="color:var(--dim)">Reserve today: nonbinding, no payment. We confirm your fit and the final price with you before anything is charged.
      Payments open after the product’s safety, manufacturing and compliance review.</p>
    <div class="btns" style="justify-content:center"><a class="btn" href="#configure">Configure your headset</a></div>
  </div>
</div></section>

<section class="hs-sec band" id="faq"><div class="wrap" style="max-width:820px">
  <div class="eyebrow">Support and questions</div>
  {{FAQ}}
  <p class="hs-note">MYSTAGOGUE ONE is a wellness and experimental neurofeedback product. It is not a medical device and is not intended to diagnose or
    treat any disease or condition, including psychiatric or neurological disorders. It makes no claim of clinical equivalence and detects nothing
    supernatural. Questions: <a href="mailto:montgomery@discovery-science.com" style="color:var(--ch2)">montgomery@discovery-science.com</a>.</p>
</div></section>
<script>window.HEADSET_API = {json.dumps(API)};</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
<script src="/assets/headset.js" defer></script>
'''


def head_svg(kind):
    base = ('<svg viewBox="0 0 200 200" role="img" aria-label="{a}"><g fill="none" stroke="#9aa0a6" stroke-width="2">'
            '<ellipse cx="100" cy="104" rx="58" ry="70"/><path d="M60 150 q40 34 80 0"/><circle cx="82" cy="98" r="4"/><circle cx="118" cy="98" r="4"/>'
            '<path d="M100 104 v16"/><path d="M42 104 q-8 10 0 20 M158 104 q8 10 0 20"/></g>{line}</svg>')
    gold = 'stroke="#d9c38f" stroke-width="4" fill="none" stroke-dasharray="7 5"'
    if kind == 'circ':
        return base.format(a='Tape around the widest part of the head', line=f'<ellipse cx="100" cy="74" rx="62" ry="16" {gold}/>')
    if kind == 'ni':
        return base.format(a='Tape from between the eyes over the top to the back', line=f'<path d="M100 92 Q100 10 100 36 M100 92 V40" {gold}/><circle cx="100" cy="92" r="5" fill="#d9c38f"/>')
    return base.format(a='Tape from ear to ear over the top of the head', line=f'<path d="M42 110 Q100 -10 158 110" {gold}/><circle cx="42" cy="110" r="5" fill="#d9c38f"/><circle cx="158" cy="110" r="5" fill="#d9c38f"/>')


body = BODY.replace('{SVG_CIRC}', head_svg('circ')).replace('{SVG_NI}', head_svg('ni')).replace('{SVG_EE}', head_svg('ee'))
body = body.replace('{FAQ}', ''.join(f'<h4>{html.escape(q)}</h4><p>{html.escape(a)}</p>' for q, a in FAQ))

head = re.sub(r'<title>.*?</title>', f'<title>{html.escape(TITLE)}</title>', HEAD, count=1)
head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(DESC)}">', head, count=1)
head = head.replace('https://www.discovery-science.com/shop.html', 'https://www.discovery-science.com/eeg-headset.html')
head = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(TITLE)}">', head, count=1)
head = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{html.escape(DESC)}">', head, count=1)
head = head.replace(' aria-current="page"', '')
ld = [{'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
    {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]},
    {'@context': 'https://schema.org', '@type': 'Product', 'name': 'MYSTAGOGUE ONE Custom Edition', 'brand': {'@type': 'Brand', 'name': 'Discovery Science'},
     'description': DESC, 'image': 'https://www.discovery-science.com/assets/img/headset/mystagogue-one-concept.webp',
     'offers': {'@type': 'Offer', 'price': '1999.00', 'priceCurrency': 'USD', 'availability': 'https://schema.org/PreOrder',
                'url': 'https://www.discovery-science.com/eeg-headset'}}]
head = head.replace('</head>', ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld) + '\n</head>', 1)
open(os.path.join(ROOT, 'eeg-headset.html'), 'w', encoding='utf-8').write(head + body + FOOT)
print('built eeg-headset.html')
