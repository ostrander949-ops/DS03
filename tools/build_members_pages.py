#!/usr/bin/env python3
"""Builds the two paid-feature pages, with no accounts, database or monthly costs (Gumroad sells, /api/license checks):
  guardian-angel-card.html  free preview, then a printable card and phone wallpaper for a one-off Gumroad purchase
  ritual-room.html          guided rites in the browser; "the angel of this hour" free, the rest for Gumroad members
Shell (head, menu, footer) borrowed from shop.html. Run, then
  python3 tools/apply_nav.py && python3 tools/apply_newsletter.py && python3 tools/apply_seo.py
Gumroad links are in assets/offers.js; Gumroad product ids go in api/license.js (or Vercel environment variables)."""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import birth_angel as B  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = {'angels': B.ANGELS, 'choirs': B.CHOIRS, 'signs': B.SIGNS, 'kamea': B.KAMEA, 'digraphs': B.DIGRAPHS, 'letters': B.LETTERS,
        'dayAngel': B.DAY_ANGEL}
shop = open(os.path.join(ROOT, 'shop.html'), encoding='utf-8').read()
HEAD, FOOT = shop[:shop.index('<header')], shop[shop.index('<footer'):]

CSS = '''<style>
.m-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;max-width:760px;margin:0 auto 10px}
.m-form label{display:block;font:500 11px/1.4 "IBM Plex Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#cdb57a;margin-bottom:6px}
.m-form input,.m-form select,.m-key input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid rgba(226,189,108,.45);background:#0b0f1d;color:#f3ecd9;font:inherit;font-size:16px}
.m-go,.gc-btn{display:inline-block;margin:16px auto 0;padding:14px 26px;border-radius:999px;border:0;background:linear-gradient(#f3dc9e,#c99a45);color:#1a1206;font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
.m-go.s{background:none;border:1px solid rgba(226,189,108,.6);color:#f3dc9e}
.m-center{text-align:center}
.m-card{border:1px solid rgba(226,189,108,.35);border-radius:18px;padding:26px;background:radial-gradient(ellipse at 30% 0,rgba(226,189,108,.12),transparent 70%)}
.m-card h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;font-size:clamp(34px,6vw,52px);margin:4px 0 6px;color:#f3ecd9}
.m-card .k{font:500 11px/1.4 "IBM Plex Mono",monospace;letter-spacing:.2em;text-transform:uppercase;color:#e2bd6c}
.m-card p{color:#d6d0c2;line-height:1.65;margin:8px 0}
.m-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:start}
@media (max-width:760px){.m-grid{grid-template-columns:1fr}}
.gc-canvas{width:100%;height:auto;display:block;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
.gc-note{color:#e9cf8c}
.m-key{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.m-key input{flex:1 1 260px;font-family:"IBM Plex Mono",monospace;font-size:14px}
.m-key .m-go{margin:0}
.m-msg{min-height:1.4em;color:#e9cf8c;margin-top:8px}
#gc-files{display:flex;gap:12px;flex-wrap:wrap;margin-top:14px}#gc-files .gc-btn{margin:0}
.m-price{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;margin:18px 0 6px}
.m-price div{border:1px solid rgba(226,189,108,.4);border-radius:14px;padding:16px 22px;min-width:180px;text-align:center}
.m-price b{display:block;font:500 40px/1.1 "Cormorant Garamond",Georgia,serif;color:#f3dc9e}.m-price span{color:#bdb5a2;font-size:14px}
.m-list{color:#d6d0c2;line-height:1.7;max-width:620px;margin:10px auto 16px;text-align:left}
.rr-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;margin-top:20px}
.rr-card{display:flex;flex-direction:column;gap:6px;text-align:left;padding:18px 20px;border-radius:16px;border:1px solid rgba(226,189,108,.4);background:#0b0f1d;color:#f3ecd9;font:inherit;cursor:pointer}
.rr-card:hover{border-color:#f3dc9e}.rr-card .t{font:500 24px/1.15 "Cormorant Garamond",Georgia,serif}.rr-card .s{color:#bdb5a2;font-size:14px}
.rr-card .b{margin-top:6px;font:500 10.5px "IBM Plex Mono",monospace;letter-spacing:.18em;text-transform:uppercase;color:#e2bd6c}
.rr-card.locked{opacity:.72}.rr-card.locked .b::before{content:"\\1F512  "}
#rr-stage{position:relative;scroll-margin-top:84px;border:1px solid rgba(226,189,108,.35);border-radius:20px;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#151b3a,#05060f 75%)}
#rr-canvas{display:block;width:100%;height:min(64vh,620px)}
.rr-top{position:absolute;top:14px;left:18px;right:18px;display:flex;justify-content:space-between;gap:10px;font:500 11px "IBM Plex Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#cdb57a}
#rr-line{min-height:4.2em;padding:18px 24px 6px;text-align:center;font:italic 400 clamp(22px,3.2vw,32px)/1.35 "Cormorant Garamond",Georgia,serif;color:#f3ecd9;opacity:0}
#rr-line.in{animation:rrin 1.6s ease forwards}@keyframes rrin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.rr-bar{display:flex;justify-content:center;padding:0 0 22px}
body.rr-live nav.top{opacity:.35}
@media (prefers-reduced-motion:reduce){#rr-line.in{animation:none;opacity:1}}
</style>'''


def page(slug, title, desc, body, faq, scripts):
    head = re.sub(r'<title>.*?</title>', f'<title>{html.escape(title)}</title>', HEAD, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(desc)}">', head, count=1)
    head = head.replace('https://www.discovery-science.com/shop.html', f'https://www.discovery-science.com/{slug}')
    head = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(title)}">', head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{html.escape(desc)}">', head, count=1)
    head = head.replace(' aria-current="page"', '')
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}, ensure_ascii=False)
    head = head.replace('</head>', f'<script type="application/ld+json">{ld}</script>\n</head>', 1)
    faq_html = ''.join(f'<h4>{html.escape(q)}</h4><p>{html.escape(a)}</p>' for q, a in faq)
    js = f'<script>window.BA={json.dumps(DATA, ensure_ascii=False)};</script>\n<script src="/assets/offers.js"></script>\n' + \
        '<script src="/assets/angel-core.js" defer></script>\n' + ''.join(f'<script src="/assets/{s}" defer></script>\n' for s in scripts)
    body = body.replace('{{FAQ}}', faq_html)
    open(os.path.join(ROOT, slug), 'w', encoding='utf-8').write(head + CSS + body + js + FOOT)
    print('built', slug)


# --------------------------------------------------------------------------------------------- Guardian Angel Card
page('guardian-angel-card.html',
     'Guardian Angel Card: Your Angel, Sigil and Prayer, Ready to Print — Discovery Science',
     'Find your guardian angel among the 72 angels from your birth date and see a free preview. Unlock a print-ready card '
     'and a phone wallpaper with your name sigil and a short prayer, made instantly in your browser.',
     '''<header class="lhero"><div class="wrap"><div class="eyebrow">Guardian Angel Card · instant</div>
<h1>Your guardian angel, <em>on a card.</em></h1>
<p class="lead">Your angel among the 72, your name traced as a sigil on your planet’s magic square, and a short prayer in the old form.
See it free, then download a print-ready card and a matching phone wallpaper.</p></div></header>
<section style="padding-top:20px"><div class="wrap">
<form class="m-form" id="gc-form">
<div><label for="gc-name">Name for the card</label><input id="gc-name" required placeholder="e.g. Mary" autocomplete="given-name"></div>
<div><label for="gc-date">Birth date</label><input id="gc-date" type="date" required></div>
<div><label for="gc-time">Birth time (optional)</label><input id="gc-time" type="time"></div>
</form>
<div class="m-center"><button class="m-go" id="gc-go" type="button">Show my angel</button></div>
<div id="gc-out" hidden style="max-width:980px;margin:34px auto 0">
<div class="m-grid">
<div id="gc-preview"></div>
<div>
<div class="m-card" id="gc-angel"></div>
<div class="m-card" id="gc-buy" style="margin-top:16px">
<div class="k">The full card · $2.99</div>
<p>A 5×7 inch card at print resolution and a phone wallpaper, with your sigil and prayer unveiled. Made on your device the moment you unlock it.</p>
<p><a class="m-go" data-offer="card" href="#" rel="noopener" style="margin:6px 0 0">Get my card · $2.99</a></p>
<p style="margin-top:18px">Already bought it? Enter the license key from your Gumroad receipt:</p>
<div class="m-key"><input id="gc-key" placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX" autocomplete="off" spellcheck="false" aria-label="License key"><button class="m-go s" id="gc-redeem" type="button">Unlock</button></div>
<div class="m-msg" id="gc-msg" aria-live="polite"></div>
</div>
<div class="m-center"><button class="m-go" id="gc-make" type="button" hidden>Make my card</button></div>
<div id="gc-files" hidden></div>
<p style="color:#8a8576;font-size:13px;margin-top:16px">For reflection and devotion. Makes no promise of any outcome.</p>
</div></div></div>
</div></section>
<section><div class="wrap" style="max-width:820px">
<div class="eyebrow">Questions</div>{{FAQ}}
<p style="margin-top:22px">Want more? The <a href="/birth-angel.html">free birth-angel tool</a> shows your three angels, and the
<a href="/ritual-room.html">Ritual Room</a> holds guided rites for every angel of the week.</p>
</div></section>
''',
     [('What is on the card?', 'Your guardian angel among the 72 angels of the Shem ha-Mephorash, found from the Sun’s degree on your birth date; '
       'the choir it belongs to; your name traced as a sigil on the magic square of the planet of the weekday you were born, after Agrippa; '
       'and a short prayer naming your angel. You also get a phone wallpaper with the angel and sigil.'),
      ('How do I get it after paying?', 'Gumroad emails you a receipt with a license key. Enter it on this page and your card and wallpaper are made '
       'straight away as images you can save, print or set as your wallpaper.'),
      ('Is my birth date sent anywhere?', 'No. The angel, sigil and card are worked out and drawn in your browser. Only the license key is checked with Gumroad.'),
      ('Can I make a card for someone else?', 'Yes. After unlocking, enter any name and birth date on the same device and make another card.')],
     ['guardian-card.js'])

# --------------------------------------------------------------------------------------------- Ritual Room
page('ritual-room.html',
     'The Ritual Room: Guided Angel Rites in Your Browser, on Mac, PC or Phone — Discovery Science',
     'Guided invocation rites for the seven planetary angels, your birth angel and the First Enochian Key, with binaural sound, '
     'bells, paced breathing and your angel’s sigil drawn as you pray. Works in any browser. The angel of this hour is free.',
     '''<header class="lhero"><div class="wrap"><div class="eyebrow">The Ritual Room · works on Mac, PC and phone</div>
<h1>Guided rites, <em>in your browser.</em></h1>
<p class="lead">Each rite follows the old pattern: settle and breathe, call the angel by name while its sigil is drawn on the planet’s square,
rest in silence, then close with thanks. A drone tuned to the planet and soft bells mark each part. Use headphones for the binaural setting.</p>
<p id="rr-now" style="color:#e9cf8c;margin-top:14px"></p></div></header>
<section style="padding-top:10px"><div class="wrap" id="rr">
<div id="rr-list">
<p id="rr-member-state" style="color:#8fd6b0"></p>
<div class="rr-cards" id="rr-cards"></div>
<div class="m-card" id="rr-setup" hidden style="margin-top:22px;max-width:760px">
<div class="k">Before you begin</div><h2 id="rr-setup-title"></h2>
<div class="m-form" style="margin:14px 0 0;max-width:none">
<div><label for="rr-min">Length</label><select id="rr-min"><option value="5">5 minutes</option><option value="11" selected>11 minutes</option><option value="22">22 minutes</option></select></div>
<div><label for="rr-sound">Sound</label><select id="rr-sound"><option value="binaural">Binaural (headphones)</option><option value="drone">Drone and bells</option><option value="off">Silent</option></select></div>
</div>
<div class="m-form" id="rr-birth" hidden style="margin:12px 0 0;max-width:none">
<div><label for="rr-bdate">Your birth date</label><input id="rr-bdate" type="date"></div>
<div><label for="rr-btime">Birth time (optional)</label><input id="rr-btime" type="time"></div>
</div>
<p style="color:#bdb5a2;font-size:14px">Find a quiet place. Your screen stays on during the rite. Nothing is recorded or sent anywhere.</p>
<button class="m-go" id="rr-begin" type="button" style="margin:10px 0 0">Begin the rite</button>
</div>
<p id="rr-done" hidden style="margin-top:20px;color:#e9cf8c">The rite is complete. Sit a moment before you return to the day.</p>
<div class="m-card m-center" id="rr-join" style="margin-top:34px">
<div class="k">Membership</div><h2>Every rite, as often as you like</h2>
<div class="m-price"><div><b>$10</b><span>a month</span></div><div><b>$79</b><span>a year</span></div></div>
<ul class="m-list"><li>All the rites: the seven angels of the week, your birth angel and the First Enochian Key, with new rites added</li>
<li>Unlimited use on your Mac, PC, iPhone, iPad or Android, in the browser, with nothing to install</li>
<li>Cancel any time from your Gumroad receipt or library</li></ul>
<a class="m-go" data-offer="member" href="#" rel="noopener">Join the Ritual Room</a>
<p style="margin-top:22px">Already a member? Enter the license key from your Gumroad receipt:</p>
<div class="m-key" style="max-width:620px;margin:10px auto 0"><input id="rr-key" placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX" autocomplete="off" spellcheck="false" aria-label="License key"><button class="m-go s" id="rr-redeem" type="button">Unlock</button></div>
<div class="m-msg" id="rr-msg" aria-live="polite"></div>
</div>
</div>
<div id="rr-stage" hidden>
<div class="rr-top"><span id="rr-title"></span><span><span id="rr-phase"></span> · <span id="rr-left"></span></span></div>
<canvas id="rr-canvas" aria-hidden="true"></canvas>
<div id="rr-line" aria-live="polite"></div>
<div class="rr-bar"><button class="m-go s" id="rr-stop" type="button" style="margin:0">End the rite</button></div>
</div>
</div></section>
<section><div class="wrap" style="max-width:820px">
<div class="eyebrow">Questions</div>{{FAQ}}
<p style="color:#8a8576;font-size:14px;margin-top:22px">These rites describe a devotional tradition, for reflection. They make no promise of any outcome.</p>
</div></section>
''',
     [('Does it work on a Mac?', 'Yes. The Ritual Room runs in Safari, Chrome, Edge or Firefox on a Mac or PC, and on iPhone, iPad and Android. '
       'There is nothing to install.'),
      ('What happens in a rite?', 'A bell opens the rite and a soft light paces your breathing. Then the prayer appears line by line while the '
       'angel’s name is traced as a sigil on the magic square of its planet, after Agrippa. A time of silence follows, and three bells close the rite.'),
      ('What is the sound?', 'A drone tuned to the planet, using the modern “Cosmic Octave” tones of Hans Cousto, with bells, all made live on your device. '
       'The binaural setting plays a slightly different tone in each ear, so use headphones for it.'),
      ('How does membership work?', 'Join through Gumroad, monthly or yearly. Your receipt has a license key: enter it here once on each device. '
       'Cancel any time from your Gumroad receipt or library.'),
      ('Which rite is free?', 'The angel of this hour is free for everyone. It works out the planetary hour where you are and opens the rite of the angel who rules it.')],
     ['ritual-room.js'])
