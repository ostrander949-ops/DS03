#!/usr/bin/env python3
"""Simplifies the homepage (index.html) in place, keeping all its content:
  - a short hero with two clear first steps (pray now, find your angel);
  - "Start here": four plain choices;
  - a section on the Ritual Room with a live, silent preview (assets/home-rite.js);
  - the live planetary hour, then "How it works" (now holding the longer introduction), the apps, the newest rites
    (folded away under a summary), "Go deeper", the newsletter.
The promo banners are left off the homepage, since the sections above carry them. Safe to re-run: it does nothing
once the page has been converted. Run apply_nav.py, apply_newsletter.py and apply_seo.py afterwards as usual."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import birth_angel as B  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'index.html')
s = open(P, encoding='utf-8').read()
if '<!--ds-home-v2-->' in s:
    print('homepage already simplified')
    sys.exit(0)

hero_start = s.index('<header class="hero"')
hero_end = s.index('</header>', hero_start) + len('</header>')
hero = s[hero_start:hero_end]
art = hero[hero.index('<div class="hsig">'):hero.rindex('</div></div></header>')]
long_text = ''.join(re.findall(r'<p class="lead">.*?</p>', hero, re.S)).replace('class="lead"', '')

HERO = ('<header class="hero" id="top"><div class="wrap"><div><div class="eyebrow">Angels, prayer and the old rites</div>'
        '<h1>Ancient prayer, <em>made simple.</em></h1>'
        '<p class="lead">The old books kept exact ways of calling on angels: the right hour, the name, the seal, the words and the sound. '
        'Over years of patient reading, we have rebuilt them from the sources, so you can pray them today, in your browser or with our apps.</p>'
        '<div class="btns"><a class="btn" href="/ritual-room.html">Pray now, free</a><a class="btn ghost" href="/birth-angel.html">Find your angel</a></div>'
        '<p class="meta">Free to start · works on Mac, PC and phone · rebuilt from primary sources</p></div>'
        + art + '</div></header>')

CSS = '''<style>
.start{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:34px}
@media(max-width:980px){.start{grid-template-columns:1fr 1fr}}@media(max-width:560px){.start{grid-template-columns:1fr}}
.start a{display:flex;flex-direction:column;gap:8px;text-decoration:none;border:1px solid var(--line);border-radius:16px;padding:22px 22px 20px;
background:radial-gradient(ellipse at 20% 0,rgba(226,189,108,.10),transparent 70%);transition:border-color .25s,transform .25s}
.start a:hover{border-color:var(--gold2);transform:translateY(-2px)}
.start .n{font:500 10.5px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}
.start b{font:400 27px/1.15 var(--serif);color:var(--ink)}.start p{font-size:14.5px;color:var(--dim)}.start .go{margin-top:auto;font:500 11px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--gold2)}
.rite-home .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:50px;align-items:center}
@media(max-width:900px){.rite-home .wrap{grid-template-columns:1fr}}
.rite-home ul{list-style:none;margin-top:26px;display:grid;gap:14px}
.rite-home li{display:grid;grid-template-columns:28px 1fr;gap:12px;color:var(--dim);font-size:15.5px}
.rite-home li span{color:var(--gold);font:400 22px/1 var(--serif)}.rite-home li b{color:var(--ink);font-weight:400}
.hr-frame{border:1px solid var(--line);border-radius:22px;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#151b3a,#05060f 75%)}
#hr-canvas{display:block;width:100%;aspect-ratio:1/1}
#hr-cap{padding:14px 18px 18px;text-align:center;font:italic 400 19px/1.4 var(--serif);color:var(--ink)}
.morefold summary{cursor:pointer;list-style:none;display:inline-block;font:500 12px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--gold);border:1px solid var(--gold);padding:13px 20px;margin-top:26px}
.morefold summary::-webkit-details-marker{display:none}.morefold[open] summary{margin-bottom:24px}
</style>'''

START = ('<!--ds-home-v2-->' + CSS + '<section id="start" style="padding-block:70px 40px"><div class="wrap">'
         '<div class="eyebrow">Start here</div><h2>Where would you like <em>to begin?</em></h2><div class="start">'
         '<a href="/ritual-room.html"><span class="n">Pray now · free</span><b>The Ritual Room</b>'
         '<p>A guided prayer to the angel of this hour, with sound, breath and its sigil drawn as you pray.</p><span class="go">Begin →</span></a>'
         '<a href="/birth-angel.html"><span class="n">Free · one minute</span><b>Find your angel</b>'
         '<p>Which of the 72 angels kept the Sun on your birthday, and your own sigil.</p><span class="go">Find mine →</span></a>'
         '<a href="/angel-of-the-hour.html"><span class="n">Live · where you are</span><b>The angel of this hour</b>'
         '<p>Every hour of day and night belongs to a planet and an angel, counted from your sunrise.</p><span class="go">See now →</span></a>'
         '<a href="/google-play.html"><span class="n">Android · App Store</span><b>The apps</b>'
         '<p>Full rites from every tradition, for angels, the Throne, the gods and the mystics.</p><span class="go">Browse →</span></a>'
         '</div></div></section>')

RITE = ('<section class="band rite-home" id="ritual-room"><div class="wrap"><div>'
        '<div class="eyebrow">New · the Ritual Room</div><h2>A place to pray, <em>wherever you are.</em></h2>'
        '<p class="lead">Most prayer apps play a recording. The Ritual Room performs the rite with you, the way the old books describe it, '
        'on any phone, tablet or computer, with nothing to install.</p><ul>'
        '<li><span>✶</span><p><b>The angel’s own sigil, drawn as you pray.</b> Its name is traced line by line on the magic square of its planet, '
        'after Agrippa, while the words of the prayer appear.</p></li>'
        '<li><span>☽</span><p><b>Opened at the right hour.</b> It works out the planetary hour where you are and calls the angel who rules it.</p></li>'
        '<li><span>♫</span><p><b>Sound tuned to the planet.</b> A drone and bells made live on your device, with a binaural setting for headphones.</p></li>'
        '<li><span>◯</span><p><b>Breath, words, silence, thanks.</b> A soft light paces your breathing, then the prayer, a time of stillness and three closing bells.</p></li>'
        '<li><span>⚿</span><p><b>Private.</b> Nothing is recorded or sent anywhere. It is just you and the rite.</p></li></ul>'
        '<div class="btns"><a class="btn" href="/ritual-room.html#hour">Begin the free rite</a><a class="btn ghost" href="/ritual-room.html">All the rites · $10/month</a></div></div>'
        '<figure class="hr-frame"><canvas id="hr-canvas" aria-label="A preview of a rite: an angel’s sigil being drawn"></canvas><figcaption id="hr-cap"></figcaption></figure>'
        '</div></section>')

s = s[:hero_start] + HERO + START + RITE + s[hero_end:]

# the angels of the days: give the chips an id so sigil.js does not add its separate "home screen" section
s = s.replace('<div class="chips"><a href="/seven-angels.html">', '<div class="chips" id="seven-angels"><a href="/seven-angels.html">', 1)

# "How it works" now carries the longer introduction from the old hero
how = '<p>The old rites were exact procedures'
assert how in s
s = s.replace('<div class="eyebrow">How every app works</div><h2 style="margin-top:18px">The rite, the hour, <em>the state.</em></h2>',
              '<div class="eyebrow">How it works</div><h2 style="margin-top:18px">The rite, the hour, <em>the state.</em></h2>' + long_text, 1)

# the newest rites: folded away under a button
new_start = s.index('<section id="new"')
grid = s.index('<div class="soongrid">', new_start)
s = s[:grid] + '<details class="morefold"><summary>Show the newest rites</summary>' + s[grid:]
end = s.index('</div></section>', grid)  # close inside the section's .wrap, so the nesting stays valid
s = s[:end] + '</details>' + s[end:]

# banners are covered by the sections above
s = re.sub(r'<!--ds-rr-->.*?<!--/ds-rr-->', '', s, flags=re.S)
s = re.sub(r'<!--ds-ba-->.*?<!--/ds-ba-->', '', s, flags=re.S)

# data and scripts for the preview
data = {'angels': B.ANGELS, 'choirs': B.CHOIRS, 'signs': B.SIGNS, 'kamea': B.KAMEA, 'digraphs': B.DIGRAPHS, 'letters': B.LETTERS, 'dayAngel': B.DAY_ANGEL}
tag = (f'<script>window.BA={json.dumps(data, ensure_ascii=False)};</script>\n'
       '<script src="/assets/angel-core.js" defer></script>\n<script src="/assets/home-rite.js" defer></script>\n')
s = s.replace('</body>', tag + '</body>', 1)
open(P, 'w', encoding='utf-8').write(s)
print('homepage simplified')
