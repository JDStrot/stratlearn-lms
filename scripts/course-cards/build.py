# New course cards, step 2 of 3: writes cards_all.html (see extract.mjs for the steps).
# Builds cards_all.html: one card per course per language, data-slug/data-lang on each.
import json, re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open('all.json')); S = json.load(open('shared.json')); B = json.load(open('blurbs.json'))
slugs = list(d)
BRIGHT = [('#2F6FDE','#fff'),('#FFC531','#2A1B3D'),('#159E96','#fff'),('#FF8A3D','#2A1B3D'),('#7C5CE6','#fff'),
          ('#1E2A5A','#fff'),('#5CC6F2','#1E2A5A'),('#E8505B','#fff'),('#5B2A86','#fff'),('#0F7C8C','#fff')]
CALM = [('#8FA3D9','#1E2A5A'),('#4E6FAE','#fff'),('#EFE4D2','#2A1B3D'),('#6E5BA8','#fff'),('#FFE3A3','#2A1B3D'),('#2E7D7A','#fff'),('#C9B8F0','#2A1B3D'),('#B0656B','#fff'),('#A9D8EE','#1E2A5A'),('#D9A441','#2A1B3D')]
ICONFAM = {'#2F6FDE':'haz','#FFC531':'pink','#159E96':'haz','#FF8A3D':'teal','#7C5CE6':'pink','#1E2A5A':'haz','#5CC6F2':'haz',
           '#E8505B':'teal','#5B2A86':'pink','#0F7C8C':'haz','#8FA3D9':'teal','#EFE4D2':'teal','#FFE3A3':'teal','#C9B8F0':'teal','#A9D8EE':'haz','#F4C7B4':'teal','#4E6FAE':'haz','#6E5BA8':'pink','#2E7D7A':'haz','#B0656B':'teal','#D9A441':'teal'}
AXES = ['axo-happy','axo-starstruck','axo-woohoo','axo-hello','axo-idea','axo-nice','axo-laugh','axo-bubbly','axo-hug']
CALMAX = ['axo-calm','axo-hello','axo-nice','axo-happy']
LILY='''<ellipse cx="0" cy="6" rx="58" ry="16" fill="#3E8E50"/><ellipse cx="0" cy="1" rx="58" ry="16" fill="#5DBB6B"/>
<path d="M0,3 L60,-8 L60,15Z" fill="BGC"/><path d="M-40,-3 q18,-8 38,-9" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>
<g transform="translate(-44 -6)"><path d="M0,0 C-7,-5 -7,-14 0,-19 C7,-14 7,-5 0,0Z" fill="#F4A6BD"/><path d="M0,0 C-11,-2 -16,-9 -11,-14 C-5,-12 -1,-6 0,0Z M0,0 C11,-2 16,-9 11,-14 C5,-12 1,-6 0,0Z" fill="#FAD3DF"/></g>'''
strip = lambda s: re.sub(r'<animate[^>]*?(/>|>.*?</animate(Transform|Motion)?>)', '', s, flags=re.S)
def uniq(svg, n):  # make ids unique per card so defs don't collide
    ids = set(re.findall(r'id="([^"]+)"', svg))
    for i in ids: svg = re.sub(r'(["#(])' + re.escape(i) + r'([")])', lambda m: m.group(1) + f'{i}_{n}' + m.group(2), svg)
    return svg
NATURAL = {'flame':'haz','blood':'haz','hearts':'haz','thermo':'haz'}
WARM = {'#FF8A3D','#E8505B','#F4C7B4','#FFC531','#B0656B','#D9A441'}
def first_icon(s):
    ic = d[s]['en']['icons']
    return ICON_OVERRIDE.get(s, ic[0])
ICON_OVERRIDE = {'stress-anxiety-coping':'battery','coworker-conflict':'twobubbles','setting-expectations':'clipboard'}
import collections
_cnt = collections.Counter(first_icon(x) for x in slugs); _seen = collections.Counter(); ROT = {}
for x in slugs:
    f = first_icon(x)
    if _cnt[f] > 12 and x not in ICON_OVERRIDE:
        opts = d[x]['en']['icons']; ROT[x] = opts[_seen[f] % len(opts)]; _seen[f] += 1
# colors: walk the catalog, never repeat the previous two colors
assign = {}; prev = []; bi = ci = 0
for s in slugs:
    calm = d[s]['en']['calm']
    pool = CALM if calm else BRIGHT
    k = ci if calm else bi
    while pool[k % len(pool)][0] in prev or (ROT.get(s, first_icon(s)) in NATURAL and pool[k % len(pool)][0] in WARM): k += 1
    col = pool[k % len(pool)]
    if calm: ci = k + 1
    else: bi = k + 1
    assign[s] = col; prev = (prev + [col[0]])[-2:]
cards = []; n = 0
for idx, s in enumerate(slugs):
    bg, fg = assign[s]; b = B[s]
    for lang in ('en', 'es'):
        c = d[s][lang]; n += 1
        icons = c['icons'] or d[s]['en']['icons']; icon = ICON_OVERRIDE.get(s, ROT.get(s, icons[0]))
        fam = NATURAL.get(icon, ICONFAM[bg])
        ic = S['ic'].get(f'{icon}:{fam}') or next(v for k2, v in S['ic'].items() if k2.startswith(icon + ':'))
        lay = 'C' if len(d[s]['en']['title']) > 44 or len(d[s]['es']['title']) > 50 else 'ABC'[idx % 3]
        star = b['star']
        if star == 'L':
            ax = (CALMAX[idx % len(CALMAX)] if c['calm'] else AXES[idx % len(AXES)])
            who = re.sub(r'viewBox="[^"]*"', 'viewBox="2 6 180 140"', strip(S['ax'][ax]), count=1)
        else:
            who = strip(S['hosts'][d[s]['en']['host']])
        who = uniq(who, n)
        if lay == 'A': ripc=(280,190); pad=(80,186); sb='right:-4px;bottom:-2px;width:196px'; tb='left:18px;top:16px;width:190px;text-align:left'; bx=(220,70)
        elif lay == 'B': ripc=(80,190); pad=(296,186); sb='left:-26px;bottom:-2px;width:196px'; tb='right:18px;top:16px;width:200px;text-align:right'; bx=(170,96)
        else: ripc=(150,200); pad=(96,186); sb='right:8px;bottom:-2px;width:180px'; tb='left:0;right:0;top:14px;margin:auto;width:300px;text-align:center'; bx=(196,150)
        if star == 'H':
            sb = re.sub(r'width:\d+px', 'width:150px', sb).replace('right:-4px','right:14px').replace('left:-26px','left:14px').replace('bottom:-2px','bottom:4px')
        title = c['title']; L = len(title)
        if lay == 'C': fs = 31 if L < 18 else 27 if L < 34 else 23 if L < 52 else 20
        else: fs = 31 if L < 16 else 27 if L < 26 else 23 if L < 40 else 20 if L < 56 else 18
        rip = ''.join(f'<circle cx="{ripc[0]}" cy="{ripc[1]}" r="{r}" fill="none" stroke="{fg}" stroke-opacity="{o}" stroke-width="10"/>' for r, o in ((90, .10), (140, .07)))
        bub = ''.join(f'<circle cx="{bx[0]+x}" cy="{bx[1]+y}" r="{r}" fill="#BFE9FF" fill-opacity=".55" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>' for x, y, r in ((0,0,5),(10,-18,3.5),(-4,-32,2.5)))
        art = f'''<svg class="bg" viewBox="0 0 360 225">{rip}<g class="bub">{bub}</g><g transform="translate({pad[0]} {pad[1]}) scale(1.15)">{LILY.replace('BGC', bg)}</g>
          <g class="icon" transform="translate({pad[0]-46} {pad[1]-92}) scale(1.45)">{ic}</g></svg>'''
        cards.append(f'''<div class="art" data-slug="{s}" data-lang="{lang}" data-star="{star}" style="background:{bg}">{art}
          <div class="who" style="{sb}">{who}</div><div class="ttl" lang="{lang}" style="{tb};color:{fg};font-size:{fs}px">{title}</div></div>''')
json.dump({s: {'bg': assign[s][0], 'fg': assign[s][1]} for s in slugs}, open('colors.json', 'w'))
CSS = '''.art{position:relative;width:360px;height:225px;overflow:hidden;font-family:Fredoka,Nunito,sans-serif;flex:none}
.art .bg{position:absolute;inset:0;width:100%;height:100%}
.art .who{position:absolute}.art .who svg{width:100%;height:auto;display:block;overflow:visible}
.art .ttl{position:absolute;font-weight:700;line-height:1.02;letter-spacing:-.01em;text-wrap:balance;hyphens:manual}'''
open('cards_all.html', 'w').write('<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap" rel="stylesheet"><style>body{margin:0;display:flex;flex-wrap:wrap;gap:8px;background:#fff}' + CSS + '</style></head><body>' + ''.join(cards) + '</body></html>')
print(len(cards))
