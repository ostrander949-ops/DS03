#!/usr/bin/env python3
"""Adds a two-part banner (Guardian Angel Card, Ritual Room) between <!--ds-rr--> markers, just before the birth-angel
banner or the newsletter block. Re-run after pages are regenerated (after apply_newsletter.py and apply_birth_angel_promo.py)."""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['index.html', 'shop.html', 'angels.html', 'seven-angels.html', 'angel-of-the-hour.html', 'planetary-hour-now.html',
         'planetary-hours.html', 'birth-angel.html', 'newsletter.html']
A = ('display:block;text-decoration:none;border:1px solid rgba(226,189,108,.4);border-radius:18px;padding:18px 22px;'
     'background:radial-gradient(ellipse at 20% 0,rgba(226,189,108,.14),transparent 70%)')
K = "display:block;font:500 11px/1.4 'IBM Plex Mono',monospace;letter-spacing:.2em;text-transform:uppercase;color:#e2bd6c"
T = "display:block;font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;color:#f3ecd9;line-height:1.2"


def card(href, kicker, title, text):
    return (f'<a href="{href}" style="{A}"><span style="{K}">{kicker}</span><span style="{T}">{title}</span>'
            f'<span style="color:#b9b4a6">{text}</span></a>')


BLOCK = ('<!--ds-rr--><section style="padding:34px 0 0"><div class="wrap" style="max-width:860px;display:grid;'
         'grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">'
         + card('/ritual-room.html', 'Works on Mac, PC and phone', 'The Ritual Room',
                'Guided rites for the angels of the week, with sound, breath and sigil. The angel of this hour is free →')
         + card('/guardian-angel-card.html', 'Instant · $2.99', 'Your Guardian Angel Card',
                'Your angel, your sigil and a prayer on a print-ready card and phone wallpaper. Free preview →')
         + '</div></section><!--/ds-rr-->')
n = 0
for page in PAGES:
    p = os.path.join(ROOT, page)
    if not os.path.exists(p):
        continue
    s0 = s = open(p, encoding='utf-8').read()
    s = re.sub(r'<!--ds-rr-->.*?<!--/ds-rr-->', '', s, flags=re.S)
    for mark in ('<!--ds-ba-->', '<!--ds-news-->'):
        if mark in s:
            s = s.replace(mark, BLOCK + mark, 1)
            break
    if s != s0:
        open(p, 'w', encoding='utf-8').write(s)
        n += 1
print('members banner on', n, 'pages')
