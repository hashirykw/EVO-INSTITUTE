#!/usr/bin/env python3
"""EVO Institute site builder.
Run from the site folder:  python3 tools/build.py
Reads tools/partials/*, tools/pages/*.html and config.js, writes the pages to the site root.
Built by Nexlyr Solutions."""
import json, os, re, subprocess, hashlib, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(ROOT, 'tools')
cfg = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('%s');console.log(JSON.stringify(window.EVO))" % os.path.join(ROOT, 'config.js')]).decode())
SITE = cfg['site']
FAC = {f['id']: f for f in cfg['faculty']}
e = html.escape

def h(*parts):
    return hashlib.md5(''.join(open(os.path.join(ROOT, p), 'rb').read().decode('utf8', 'ignore') for p in parts).encode()).hexdigest()[:8]
V = h('assets/css/evo.css', 'assets/js/evo.js', 'config.js', 'assets/js/portal.js', 'assets/js/checker.js', 'assets/js/home.js', 'assets/js/institute3d.js') if all(os.path.exists(os.path.join(ROOT, p)) for p in ['assets/js/portal.js', 'assets/js/checker.js', 'assets/js/home.js']) else '1'

ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12L12 4M5.5 4H12v6.5"/></svg>'
PLAY = '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z"/></svg>'

# ---------------------------------------------------------------- generators
def person(f, cls='person card', tag=None):
    ph = f'<img src="{f["photo"]}" alt="{e(f["short"])}" loading="lazy" decoding="async">' if f.get('photo') else f'<div class="ini">{e(f.get("initials", f["name"][0]))}</div>'
    codes = ''.join(f'<span class="chip">{e(c)}</span>' for c in f.get('codes', []))
    t = tag or (f'<span class="chip" style="background:rgba(12,11,9,.55);color:#fff;border-color:rgba(255,255,255,.25)"><span class="dot"></span>Co-founder</span>' if f.get('founder') else '')
    return f'''<article class="{cls}{' mono-card' if not f.get('photo') else ''}" data-faculty="{f['id']}" data-sub="{e(f['subject'])}" data-founder="{'1' if f.get('founder') else '0'}" data-rv aria-label="{e(f['short'])}, {e(f['subject'])}">
  <div class="ph">{ph}<span class="tag">{t}</span><div class="nm"><h3>{e(f['name'])}</h3><p>{e(f['subject'])} · {e(', '.join(f['levels']))}</p></div></div>
  <div class="meta"><span class="mono">{e(f['role'])}</span><span class="open" aria-hidden="true">{ARROW}</span></div>
  {f'<div class="codes">{codes}</div>' if codes and 'fac' in cls else ''}
</article>'''

def founders(): return ''.join(person(f) for f in cfg['faculty'] if f.get('founder'))
def faculty_cards(): return ''.join(person(f, 'person card fac') for f in cfg['faculty'])
def cells(): return '<i></i>' * 12
def faculty_grid(): return ''.join(person(f, 'person card fac').replace('<article','<article data-tilt',1) for f in cfg['faculty'])
def fac_filters():
    subs = []
    [subs.append(f['subject']) for f in cfg['faculty'] if f['subject'] not in subs]
    return '<button class="opt-b on" data-f="*">All</button><button class="opt-b" data-f="founders">Founders</button>' + ''.join(f'<button class="opt-b" data-f="{e(x)}">{e(x)}</button>' for x in subs)

def marquee():
    items = ['Evolving <em>together</em>', 'Who said Pakistan Studies <em>has to be boring?</em>', 'Maths feels difficult <em>until you find the right guidance</em>',
             'Physics isn’t just formulas. <em>It’s how the world works</em>', 'One great mentor <em>can change the direction of your life</em>',
             'Not just learning English, <em>but speaking it with confidence</em>', 'Koi test chota bara nahi hota']
    return ''.join(f'<span class="it-m">{i}</span>' for i in items)

def progs():
    subj = cfg['subjects']
    def li(level):
        rows = []
        for s in subj:
            code = s['o'] if level == 'o' else s['ig'] if level == 'ig' else s['a']
            if code: rows.append(f'<li><span>{e(s["s"].replace(" (A Level, new syllabus)", ""))}</span><span>{e(code if code != "✓" else "new syllabus")}</span></li>')
        return ''.join(rows[:6])
    cards = [
        ('O', 'Level', 'Cambridge O Level', li('o'), '/programmes#olevel'),
        ('IG', 'CSE', 'Cambridge IGCSE', li('ig'), '/programmes#igcse'),
        ('A', 'Level', 'AS &amp; A2', li('a'), '/programmes#alevel'),
        ('JR', '1–9', 'Junior · Grade 1 to 9', '<li><span>Junior classes</span><span>Grade 1–9</span></li><li><span>Listed on EVO’s signage</span><span>Ask</span></li><li><span>Batches & timings</span><span>Front desk</span></li>', '/programmes#junior'),
    ]
    ids = ['olevel', 'igcse', 'alevel', 'junior']
    return ''.join(f'''<button type="button" class="prog card" data-tilt data-level="{ids[i]}" data-rv><span class="pg-no">0{i+1}</span><div class="lvl">{a}<span class="hollow">{b}</span></div><div class="sub">{s}</div><ul>{l}</ul><span class="tl go">Subjects &amp; teachers {ARROW}</span></button>''' for i, (a, b, s, l, u) in enumerate(cards))

LEDGER_ROWS = [
    ('One structured day', 'The O Level day runs in the morning at EVO, instead of school first and academy after.'),
    ('All O Level subjects', 'Every subject in one place, taught by EVO’s own faculty.'),
    ('Regular assessments', 'Tests through the year, so progress is checked rather than guessed.'),
    ('Past papers', 'Cambridge past papers worked as part of the programme.'),
    ('Academic desk', 'A desk students can turn to for academic help during the day.'),
    ('Sports &amp; activities', 'Time for sport and activities, and time to enjoy being a student.'),
]
def arches():
    out = []
    for i, f in enumerate(cfg['faculty']):
        img = f'<img src="{f["photo"]}" alt="{e(f["short"])}" loading="lazy" decoding="async">' if f.get('photo') else f'<span class="ini">{e(f.get("initials", f["name"][0]))}</span>'
        out.append(f'<button class="arch {"o" if i % 2 == 0 else "k"}" data-faculty="{f["id"]}" data-rv style="--i:{i}">{img}<span class="ar-n"><b>{e(f["short"])}</b><small>{e(f["role"])}</small></span></button>')
    return ''.join(out)

def ledger():
    rows = ''.join(f'<li data-rv><span class="lg-n">{["I","II","III","IV","V","VI"][i]}</span><h4>{t}</h4><p>{d}</p><span class="lg-line"></span></li>' for i, (t, d) in enumerate(LEDGER_ROWS))
    return f'''<div class="ledger"><figure class="lg-photo" data-rv><img src="/assets/img/photos/boardroom-osama.webp" alt="Sir Osama Musani in EVO's boardroom during the Morning Program launch film" loading="lazy" decoding="async"><figcaption>From the launch film · EVO boardroom</figcaption></figure><ol class="lg-list" data-rv-group>{rows}</ol></div>
    <div class="btn-row" style="margin-top:30px"><a class="btn primary" href="/register?program=morning">Register interest</a><a class="btn ghost" data-wa="Assalam-o-Alaikum, I want to know more about EVO's O Level Morning Program (timings, subjects and fee)." href="#">Ask on WhatsApp</a></div>'''

def modes():
    return f'''<div class="modes2" data-rv-group>
      <article class="m2 m2-campus" data-rv><img src="/assets/img/photos/facade-dusk.webp" alt="The EVO Institute building in Bahadurabad at dusk" loading="lazy" decoding="async"><div class="m2-glass"><span class="eyebrow">Physical · Bahadurabad</span><h3>EVO <span class="it">Campus</span></h3><p>Projector classrooms, a silent study room, a prayer area, and a courtyard with table tennis, foosball and Chatakh between lessons.</p><ul class="m2-tags"><li>Classrooms</li><li>Silent study</li><li>Prayer area</li><li>Game zone</li></ul><div class="btn-row"><a class="btn sm primary" href="/campus">Walk the campus</a><a class="btn sm glass" data-wa="Assalam-o-Alaikum, I want to visit the EVO campus." href="#">Book a visit</a></div></div></article>
      <article class="m2 m2-online" data-rv><img src="/assets/img/photos/lecture-hall.webp" alt="A full EVO lecture, the same classes streamed live on NexGen-Ed" loading="lazy" decoding="async"><div class="m2-glass"><span class="eyebrow">Online · NexGen-Ed</span><h3>NexGen<span class="it">-Ed</span></h3><p>EVO’s online arm: live classes on a weekly schedule, every class recorded, topical past papers, notes and query support, from anywhere.</p><ul class="m2-tags"><li>Live classes</li><li>Recordings</li><li>Past papers</li><li>Query support</li></ul><div class="btn-row"><a class="btn sm primary" data-wa="Assalam-o-Alaikum, I want to ask about online classes at NexGen-Ed." data-online href="#">WhatsApp NexGen-Ed</a><a class="btn sm glass" href="/register">Register</a></div></div></article>
    </div>'''


TILES = [
    ('c-a', 'classroom', 'Lecture rooms', 'Projector classrooms, step by step'),
    ('c-b', 'courtyard', 'The courtyard', 'Umbrellas, palms and table tennis'),
    ('c-c', 'prayer', 'Prayer area', 'Finding peace in the little things'),
    ('c-d', 'study-room', 'Silent study room', 'A dedicated quiet space to study'),
    ('c-e', 'food', 'The food spot', 'Chatakh, the go-to food spot at EVO'),
    ('c-f', 'maths', 'Maths classroom', 'Until you find the right guidance'),
    ('c-g', 'building-night', 'After dark', 'EVO | NexGen-Ed, lit up'),
]
def mosaic():
    return ''.join(f'''<div class="tile {c}" data-video="/assets/video/{v}.mp4" data-title="{e(t)}" data-sub="{e(s)}" data-rv><img src="/assets/img/campus/{v}.webp" alt="{e(t)} at EVO Institute" loading="lazy" decoding="async"><div class="lbl"><div><b>{e(t)}</b><small>{e(s)}</small></div><span class="play">{PLAY}</span></div></div>''' for c, v, t, s in TILES)

LIFE = [
    ('trophy', 'trophy', 'Titan Sports Fest 4.0', 'Champions', 'EVO’s first championship trophy.'),
    ('foosball', None, 'EVO Indoor Sports', 'Tournament', 'Foosball and table tennis, with EVO trophies.'),
    ('futsal', 'futsal', 'Futsal', 'EVO’s team', 'Training sessions for EVO’s futsal team.'),
    ('drop-tower', 'drop-tower', 'Field trip', 'Day out', 'The whole batch, one theme park.'),
    ('coaster', 'coaster', 'Field trip', 'Rides', 'Screams included.'),
    ('bbq', 'bbq', 'Management', 'BBQ night', 'The team, the grill and the courtyard.'),
]
def life():
    out = []
    for i, (img, vid, k, t, p) in enumerate(LIFE):
        v = f' data-video="/assets/video/{vid}.mp4" data-title="{e(k)} · {e(t)}" data-sub="{e(p)}"' if vid else ''
        out.append(f'<article class="ev"{v} data-rv><img src="/assets/img/campus/{img}.webp" alt="{e(k)} {e(t)}" loading="lazy" decoding="async"><span class="no">{i+1:02d}</span><div class="t"><span class="mono">{e(k)}</span><h4>{e(t)}</h4><p>{e(p)}</p></div></article>')
    out.append('<article class="ev" data-rv style="background:linear-gradient(160deg,#2a241d,#0c0b09)"><img src="/assets/img/photos/building-evo.webp" alt="The EVO building before the renovation" loading="lazy" decoding="async" style="opacity:.55"><span class="no">07</span><div class="t"><span class="mono">Building EVO</span><h4>From scratch</h4><p>The founders documented the build, episode by episode.</p></div></article>')
    return ''.join(out)

QUOTES = [
    ('Sir Ghulam Nabi Kholia, because he explains accounting really easily. The concepts are really easy, the way he explains them.', 'Student on Accounting'),
    ('Sir Osama, because unki energy bohat positive hai.', 'Student on Business'),
    ('I really love how he makes students comfortable around him, and I would really recommend you guys to come to EVO.', 'Student testimonial'),
]
def quotes(): return ''.join(f'<figure class="q card" data-tilt data-rv><blockquote>{e(q)}</blockquote><figcaption class="who">{e(w)} · @evo.institute</figcaption></figure>' for q, w in QUOTES)

FAQS = [
    ('Where is EVO?', 'In Bahadurabad, Karachi. WhatsApp the front desk on 0323 2288077 for the exact pin before your first visit.'),
    ('Which levels do you teach?', 'Cambridge O Level, IGCSE and AS &amp; A Level, plus Junior classes for Grade 1 to 9, as listed on EVO’s signage.'),
    ('Can I study online?', 'Yes. Online classes run through NexGen-Ed, EVO’s online arm, with live classes and recordings. WhatsApp 0300 2282797.'),
    ('What is the Morning Program?', 'An O Level programme EVO is launching: the whole O Level day in one structured morning at EVO, with all subjects, regular assessments, past papers, an academic desk, and time for sports and activities.'),
    ('How do I register?', 'Use the <a class="tl" href="/register">registration page</a>: pick level, subjects and teachers and it writes the WhatsApp message for you. EVO’s official Google form works too.'),
    ('What are the fees?', 'Fees depend on subjects and batch, so the front desk shares them on WhatsApp.'),
    ('How does the AI checker work?', 'It marks a typed answer or photos of your working against the Cambridge mark scheme, and tells you the mark, what earned it, what was missed and what a full-mark answer looks like. Tests are approved by your teacher.'),
    ('Can I see the portal before joining?', 'Yes. <a class="tl" href="/register#demo">Create a demo student account</a> and you’ll be signed straight into a working student portal with sample data.'),
]
def faq(): return ''.join(f'<details><summary><span class="n">{i+1:02d}</span><span>{q}</span><i></i></summary><div class="a">{a}</div></details>' for i, (q, a) in enumerate(FAQS))

def subject_table():
    rows = []
    for s in cfg['subjects']:
        t = FAC.get(s['t'])
        who = f'<a href="#" data-faculty="{t["id"]}" class="tl">{e(t["short"])}</a>' if t else '<span class="small">Ask the front desk</span>'
        rows.append(f'<tr><td data-l="Subject"><b>{e(s["s"])}</b></td><td class="mono" data-l="O Level">{e(s["o"] or "—")}</td><td class="mono" data-l="IGCSE">{e(s["ig"] or "—")}</td><td class="mono" data-l="AS &amp; A Level">{e(s["a"] if s["a"] != "✓" else "new syllabus") if s["a"] else "—"}</td><td data-l="Taught by">{who}</td></tr>')
    return ''.join(rows)

GEN = {'MARQUEE': marquee, 'FOUNDERS': founders, 'CELLS': cells, 'PROGS': progs, 'FACULTY_CARDS': faculty_cards, 'MOSAIC': mosaic,
       'LIFE': life, 'QUOTES': quotes, 'FAQ': faq, 'SUBJECT_TABLE': subject_table, 'FACULTY_GRID': faculty_grid, 'FAC_FILTERS': fac_filters, 'LEDGER': ledger, 'ARCHES': arches, 'MODES': modes}

JSONLD = '''<script type="application/ld+json">{"@context":"https://schema.org","@type":"EducationalOrganization","name":"EVO Institute","alternateName":"EVO · An institute for O & A Levels","slogan":"Evolving together.","url":"%s/","logo":"%s/assets/img/evo-logo.png","image":"%s/og/og.jpg","telephone":"+92 323 2288077","address":{"@type":"PostalAddress","addressLocality":"Bahadurabad, Karachi","addressRegion":"Sindh","addressCountry":"PK"},"sameAs":["https://www.instagram.com/evo.institute/","https://www.instagram.com/nexgen_ed/"],"founder":[{"@type":"Person","name":"Mohammad Zaid Ayaz"},{"@type":"Person","name":"Arsalan Musani"},{"@type":"Person","name":"Osama Musani"}]}</script>''' % (SITE, SITE, SITE)

def build():
    head = open(os.path.join(T, 'partials/head.html')).read()
    nav = open(os.path.join(T, 'partials/nav.html')).read()
    foot = open(os.path.join(T, 'partials/foot.html')).read()
    pages = sorted(p for p in os.listdir(os.path.join(T, 'pages')) if p.endswith('.html'))
    sm = []
    for p in pages:
        src = open(os.path.join(T, 'pages', p)).read()
        m = re.match(r'<!--(\{.*?\})-->', src, re.S); meta = json.loads(m.group(1)); body = src[m.end():]
        for k, fn in GEN.items():
            if '{{' + k + '}}' in body: body = body.replace('{{' + k + '}}', fn())
        n = nav
        for cur in ['programmes', 'faculty', 'campus', 'ai-checker', 'contact']:
            n = n.replace('{{CUR_%s}}' % cur, ' aria-current="page"' if meta.get('id') == cur else '')
        out = head + n + body + foot
        rep = {'TITLE': e(meta['title']), 'DESC': e(meta['desc']), 'PATH': meta['path'], 'SITE': SITE, 'OG': meta.get('og', 'og'),
               'TONE': meta.get('tone', 'paper'), 'PAGEID': meta.get('id', ''), 'ROBOTS': meta.get('robots', 'index,follow'),
               'JSONLD': JSONLD if meta.get('jsonld') else '', 'SCRIPTS': meta.get('scripts', '')}
        for k, v in rep.items(): out = out.replace('{{' + k + '}}', v)
        out = out.replace('{{V}}', V)
        if meta.get('nofoot'): out = re.sub(r'<footer class="foot.*?</footer>', '', out, flags=re.S)
        if meta.get('nonav'): out = re.sub(r'<header class="nav".*?</header>', '', out, flags=re.S)
        open(os.path.join(ROOT, p), 'w').write(out)
        if meta.get('robots', 'index') .startswith('index'): sm.append(meta['path'])
        print('built', p)
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in sm) + '</urlset>\n')

if __name__ == '__main__':
    build()
