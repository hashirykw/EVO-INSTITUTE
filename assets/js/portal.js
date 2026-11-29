/* EVO Institute · portals (student, parent, teacher) + demo accounts.
   Front end only: data lives in this browser (localStorage) and is labelled "Preview".
   The real backend (Supabase + admin panel) replaces EVODB later with the same shapes.
   Built by Nexlyr Solutions. */
(() => {
  const C = window.EVO || {}, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'evo-db-v1';
  const today = new Date();
  const d = n => { const x = new Date(today); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const fmt = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const rand4 = () => String(Math.floor(1000 + Math.random() * 9000));
  const FAC = C.faculty || [];
  const teacherOf = subj => (FAC.find(f => f.subject === subj) || {}).short || 'EVO faculty';

  /* ------------------------------------------------ seed (sample data) */
  function seed() {
    const subj = ['Mathematics', 'Business', 'Economics', 'Pakistan Studies', 'English'];
    const mk = (id, name, level, subjects, pid, mode = 'Physical') => ({ id, name, level, subjects, parentId: pid, mode, pass: 'EVO-DEMO', batch: level === 'A Level' ? 'AS · Batch A' : 'O2 · Batch B', joined: d(80), rankPublic: true, demo: false });
    const students = [mk('EVO-0001', 'Ayesha Khan', 'O Level', subj, 'P-1001'), mk('EVO-0002', 'Hamza Khan', 'A Level', ['Mathematics', 'Business', 'Economics'], 'P-1001'),
      mk('EVO-0003', 'Zoya Ahmed', 'O Level', ['Mathematics', 'Business', 'Pakistan Studies', 'English'], 'P-1002'), mk('EVO-0004', 'Rayyan Ali', 'O Level', ['Mathematics', 'Economics', 'Pakistan Studies'], 'P-1003'),
      mk('EVO-0005', 'Mahnoor Siddiqui', 'O Level', ['Business', 'Economics', 'English'], 'P-1004'), mk('EVO-0006', 'Saad Qureshi', 'O Level', ['Mathematics', 'Business', 'Pakistan Studies'], 'P-1005')];
    const results = {}, attendance = {}, checks = {}, fees = {};
    students.forEach((s, si) => {
      results[s.id] = []; attendance[s.id] = []; checks[s.id] = []; fees[s.id] = [];
      s.subjects.forEach((sub, k) => { for (let t = 0; t < 5; t++) { const max = sub === 'Mathematics' ? 40 : 30; const base = .55 + ((si * 7 + k * 3) % 10) / 30 + t * .03; results[s.id].push({ subject: sub, test: 'Test ' + (t + 1), date: d(70 - t * 14 - k), score: Math.min(max, Math.round(max * Math.min(.98, base))), max }); } });
      for (let i = 30; i >= 1; i--) { if (i % 7 === 5 || i % 7 === 6) continue; const sub = s.subjects[i % s.subjects.length]; attendance[s.id].push({ date: d(i), subject: sub, present: !((i + si * 3) % (si === 3 ? 5 : 11) === 0) }); }
      ['Business', 'Economics', 'Pakistan Studies'].filter(x => s.subjects.includes(x)).forEach((sub, k) => checks[s.id].push({ id: 'C' + si + k, subject: sub, q: sub === 'Business' ? 'Explain two advantages of market segmentation. [4]' : sub === 'Economics' ? 'Explain why demand for a luxury good may be price inelastic. [4]' : 'Describe the role of the Simla Deputation (1906). [4]', mode: k === 2 ? 'test' : 'practice', status: k === 2 ? 'pending' : 'final', score: 3 - (k % 2), max: 4, date: d(3 + k * 4) }));
      for (let m = 3; m >= 0; m--) { const dt = new Date(today); dt.setMonth(dt.getMonth() - m); fees[s.id].push({ month: dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), status: m === 0 ? (si % 3 === 0 ? 'due' : 'paid') : 'paid', slip: m === 0 && si % 3 === 0 ? null : 'Bank transfer' }); }
    });
    const parents = [{ id: 'P-1001', name: 'Mr. Imran Khan', pass: 'EVO-DEMO', kids: ['EVO-0001', 'EVO-0002'] }, { id: 'P-1002', name: 'Mrs. Sana Ahmed', pass: 'EVO-DEMO', kids: ['EVO-0003'] }, { id: 'P-1003', name: 'Mr. Kashif Ali', pass: 'EVO-DEMO', kids: ['EVO-0004'] }, { id: 'P-1004', name: 'Mrs. Hina Siddiqui', pass: 'EVO-DEMO', kids: ['EVO-0005'] }, { id: 'P-1005', name: 'Mr. Adnan Qureshi', pass: 'EVO-DEMO', kids: ['EVO-0006'] }];
    const teachers = FAC.map((f, i) => ({ id: 'T-0' + (i + 1), fid: f.id, name: f.short, subject: f.subject, pass: 'EVO-DEMO' }));
    const announcements = [
      { id: 'A1', date: d(1), from: 'EVO Admin', title: 'Mock exams timetable', body: 'The O Level mock timetable is up on the notice board and in your portal. Bring your admit card.', to: 'all' },
      { id: 'A2', date: d(3), from: teacherOf('Business'), title: 'Case file: KitKat', body: 'Read the KitKat case slides before Thursday. We will judge the billboard in class.', to: 'Business' },
      { id: 'A3', date: d(5), from: teacherOf('Mathematics'), title: 'Batch C orientation', body: 'Batch C students: orientation runs this week. Bring a scientific calculator.', to: 'Mathematics' },
      { id: 'A4', date: d(8), from: 'EVO Admin', title: 'Indoor Sports Tournament', body: 'Foosball and table tennis registrations are open at the front desk. Trophies are in.', to: 'all' }
    ];
    const notes = ['Mathematics|Algebraic fractions · worked examples', 'Mathematics|Trigonometry formula sheet', 'Business|Market segmentation · case notes', 'Business|Break-even · formula & diagrams', 'Economics|Price elasticity · model answers', 'Economics|Market failure · glossary', 'Pakistan Studies|1857–1947 timeline', 'Pakistan Studies|Paper 2 · water resources', 'English|Directed writing · formats', 'English|Summary skills checklist'].map((x, i) => ({ id: 'N' + i, subject: x.split('|')[0], title: x.split('|')[1], pages: 6 + (i % 5) * 2 }));
    const lectures = ['Mathematics|Quadratics: completing the square', 'Mathematics|Vectors in 2D', 'Business|Judging the billboard: promotion', 'Business|Cash-flow forecasts', 'Economics|Demand & supply shifts', 'Economics|Inflation causes', 'Pakistan Studies|The Khilafat Movement', 'English|Narrative writing openers'].map((x, i) => ({ id: 'L' + i, subject: x.split('|')[0], title: x.split('|')[1], mins: 38 + i * 6, date: d(2 + i * 3) }));
    const messages = [];
    return { v: 1, students, parents, teachers, results, attendance, checks, fees, announcements, notes, lectures, messages, nextStudent: 7, nextParent: 1006 };
  }
  const DB = {
    get() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) return j; } catch (e) {} const s = seed(); this.save(s); return s; },
    save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} },
    session(role, v) { const k = 'evo-session-' + role; if (v === undefined) { try { return JSON.parse(sessionStorage.getItem(k) || localStorage.getItem(k)); } catch (e) { return null; } } if (v === null) { sessionStorage.removeItem(k); localStorage.removeItem(k); } else { localStorage.setItem(k, JSON.stringify(v)); } }
  };
  window.EVODB = DB;

  /* create a demo student (from /register#demo) */
  window.EVOcreateDemo = function ({ name, level, subjects, parentName }) {
    const db = DB.get();
    const id = 'EVO-' + String(db.nextStudent++).padStart(4, '0');
    const pass = 'EVO-' + new Date().getFullYear() + '-' + rand4();
    const pid = 'P-' + db.nextParent++;
    const ppass = 'EVO-' + rand4();
    db.students.push({ id, name, level, subjects, parentId: pid, mode: 'Physical', pass, batch: (level === 'A Level' ? 'AS' : 'O2') + ' · Demo batch', joined: d(0), rankPublic: true, demo: true });
    db.parents.push({ id: pid, name: parentName || ('Parent of ' + name.split(' ')[0]), pass: ppass, kids: [id] });
    db.results[id] = []; db.attendance[id] = []; db.checks[id] = []; db.fees[id] = [];
    subjects.forEach((sub, k) => { for (let t = 0; t < 3; t++) { const max = 30; db.results[id].push({ subject: sub, test: 'Diagnostic ' + (t + 1), date: d(20 - t * 7 - k), score: Math.round(max * (.6 + Math.random() * .3)), max }); } });
    for (let i = 14; i >= 1; i--) { if (i % 7 === 5 || i % 7 === 6) continue; db.attendance[id].push({ date: d(i), subject: subjects[i % subjects.length], present: Math.random() > .1 }); }
    const dt = new Date(); db.fees[id].push({ month: dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), status: 'due', slip: null });
    DB.save(db);
    DB.session('student', { id });
    return { id, pass, pid, ppass };
  };

  /* ------------------------------------------------ icons */
  const ic = {
    home: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l7-6 7 6v8H3z"/><path d="M8 17v-5h4v5"/></svg>',
    cal: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="14" height="13"/><path d="M3 8h14M7 2v4M13 2v4"/></svg>',
    play: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="4" width="15" height="12"/><path d="M8.5 7.5l4 2.5-4 2.5z"/></svg>',
    note: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 2.5h7l3 3v12H5z"/><path d="M8 9h5M8 12h5M8 15h3"/></svg>',
    ai: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 16l2.5-.5L16 6 14 4 4.5 13.5z"/><path d="M12.5 5.5l2 2M3 3l1 2M16 13l1 2M2 9h2"/></svg>',
    chart: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 17V3M3 17h14"/><path d="M6 13l3-4 3 2 4-6"/></svg>',
    rank: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 2l2.4 5 5.6.6-4.2 3.8 1.2 5.6L10 14.2 5 17l1.2-5.6L2 7.6l5.6-.6z"/></svg>',
    fee: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="5" width="15" height="10"/><circle cx="10" cy="10" r="2.2"/></svg>',
    bell: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 14V9a5 5 0 0110 0v5l1.5 1.5h-13z"/><path d="M8 17.5a2 2 0 004 0"/></svg>',
    user: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="7" r="3.2"/><path d="M3.5 17c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5"/></svg>',
    out: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 4H4v12h4M12 6l4 4-4 4M16 10H7"/></svg>',
    msg: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h14v10H8l-5 3z"/></svg>',
    check: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 10l4 4 8-8"/></svg>',
    users: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="2.6"/><circle cx="14" cy="8" r="2.2"/><path d="M2 16c.8-2.6 2.6-4 5-4s4.2 1.4 5 4M12 12.5c2.3 0 4 1.2 5 3.5"/></svg>',
    up: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 14V3M5 8l5-5 5 5M3 17h14"/></svg>'
  };

  /* ------------------------------------------------ helpers */
  const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const pct = r => Math.round(r.score / r.max * 100);
  const grade = p => p >= 90 ? 'A*' : p >= 80 ? 'A' : p >= 70 ? 'B' : p >= 60 ? 'C' : p >= 50 ? 'D' : 'E';
  const TIERS = [['Starter', 0], ['Bronze', 55], ['Silver', 65], ['Gold', 75], ['Platinum', 85], ['Diamond', 92]];
  const tier = p => [...TIERS].reverse().find(t => p >= t[1])[0];
  function studentStats(db, s) {
    const res = db.results[s.id] || [], att = db.attendance[s.id] || [];
    const overall = Math.round(avg(res.map(pct)));
    const attP = att.length ? Math.round(att.filter(a => a.present).length / att.length * 100) : 100;
    const missed = att.filter(a => !a.present).length;
    const peers = db.students.filter(x => x.level === s.level).map(x => ({ id: x.id, p: Math.round(avg((db.results[x.id] || []).map(pct))) })).sort((a, b) => b.p - a.p);
    const pos = peers.findIndex(x => x.id === s.id) + 1;
    const month = new Date().toISOString().slice(0, 7);
    const used = (db.checks[s.id] || []).filter(c => c.date.slice(0, 7) === month);
    return { overall, attP, missed, pos, of: peers.length, practiceLeft: Math.max(0, 5 - used.filter(c => c.mode === 'practice').length), testLeft: Math.max(0, 1 - used.filter(c => c.mode === 'test').length) };
  }
  function chartSVG(series, h = 220) {
    const W = 640, H = h, pad = 34, max = 100;
    if (!series.length) return '<p class="small">No marks yet.</p>';
    const x = i => pad + i * ((W - pad * 2) / Math.max(1, series.length - 1)), y = v => H - pad - (v / max) * (H - pad * 2);
    const pts = series.map((v, i) => `${x(i)},${y(v.v)}`).join(' ');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Marks over time"><defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ee6a12" stop-opacity=".28"/><stop offset="1" stop-color="#ee6a12" stop-opacity="0"/></linearGradient></defs>
      ${[0, 25, 50, 75, 100].map(g => `<line class="gl" x1="${pad}" x2="${W - pad}" y1="${y(g)}" y2="${y(g)}"/><text x="4" y="${y(g) + 3}">${g}</text>`).join('')}
      <polygon class="ar" points="${x(0)},${H - pad} ${pts} ${x(series.length - 1)},${H - pad}"/><polyline class="ln" points="${pts}"/>
      ${series.map((v, i) => `<circle cx="${x(i)}" cy="${y(v.v)}" r="4"><title>${esc(v.l)}: ${v.v}%</title></circle>`).join('')}</svg>`;
  }
  const kpi = (k, v, sub, cls = '') => `<div class="card pane kpi" data-tilt><div class="k">${k}</div><div class="v">${v}</div><div class="d ${cls}">${sub}</div></div>`;
  const toast = m => window.EVOtoast && EVOtoast(m);
  const snd = t => window.EVOSnd && EVOSnd[t] && EVOSnd[t]();

  /* ------------------------------------------------ shell (sidebar + views) */
  function shell(root, { role, who, sub, tabs, render }) {
    const app = $('.app', root), main = $('.main', app);
    $('.side .who', app).innerHTML = `<span class="av">${esc(who[0])}</span><span><b>${esc(who)}</b><small>${esc(sub)}</small></span>`;
    $('.side nav', app).innerHTML = tabs.map(([id, label, icon, ct]) => `<button data-v="${id}">${ic[icon]}${label}${ct ? `<span class="ct">${ct}</span>` : ''}</button>`).join('');
    $('.app-dock', app).innerHTML = tabs.slice(0, 6).map(([id, label, icon]) => `<button data-v="${id}">${ic[icon]}${label.split(' ')[0]}</button>`).join('');
    const go = id => { $$('[data-v]', app).forEach(b => b.classList.toggle('on', b.dataset.v === id)); main.innerHTML = render(id); window.EVOup && EVOup(main); bindTilt(main); main.scrollTo && main.scrollTo(0, 0); window.scrollTo(0, 0); location.hash = id; };
    app.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { go(b.dataset.v); } const out = e.target.closest('[data-out]'); if (out) { DB.session(role, null); location.reload(); } });
    const h = location.hash.slice(1); go(tabs.find(t => t[0] === h) ? h : tabs[0][0]);
    return go;
  }
  function bindTilt(r) { $$('[data-tilt]', r).forEach(el => { if (el.dataset.tb) return; el.dataset.tb = 1; if (!matchMedia('(hover:hover)').matches) return;
    el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; el.style.transform = `perspective(1100px) rotateX(${(.5 - y) * 5}deg) rotateY(${(x - .5) * 6}deg)`; });
    el.addEventListener('pointerleave', () => el.style.transform = ''); }); }
  function topbar(title, extra = '') { return `<div class="topbar"><div><span class="eyebrow">EVO Institute</span><h1>${title}</h1></div><div class="sp">${extra}<span class="preview-tag">Preview data</span></div></div>`; }

  /* ================================================ STUDENT */
  function student(root) {
    const db = DB.get(); const ses = DB.session('student'); const s = ses && db.students.find(x => x.id === ses.id);
    if (!s) return false;
    $('.auth', root).classList.add('hide'); $('.app', root).classList.remove('hide');
    const ann = db.announcements.filter(a => a.to === 'all' || s.subjects.includes(a.to));
    const seen = JSON.parse(localStorage.getItem('evo-seen-' + s.id) || '[]'); const unread = ann.filter(a => !seen.includes(a.id)).length;
    const st = studentStats(db, s);
    const tabs = [['home', 'Overview', 'home'], ['timetable', 'Timetable', 'cal'], ['lectures', 'Lectures', 'play'], ['notes', 'Notes', 'note'], ['checker', 'AI checker', 'ai', st.practiceLeft + st.testLeft], ['results', 'Results', 'chart'], ['rank', 'Rank', 'rank'], ['fees', 'Fees', 'fee'], ['news', 'Notifications', 'bell', unread || ''], ['profile', 'Profile', 'user']];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], slots = ['3:00', '4:30', '6:00', '7:30'];
    const tt = {}; s.subjects.forEach((sub, i) => { tt[days[i % 6] + '|' + slots[i % 3]] = sub; tt[days[(i + 3) % 6] + '|' + slots[(i + 1) % 4]] = sub; });
    shell(root, {
      role: 'student', who: s.name, sub: s.id + ' · ' + s.level, tabs,
      render(v) {
        const res = db.results[s.id] || [];
        if (v === 'home') {
          const last = [...res].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
          return topbar(`Hello, <span class="it o">${esc(s.name.split(' ')[0])}.</span>`, `<button class="ib noti" data-v="news" aria-label="Notifications">${ic.bell}</button>`) +
          `<div class="cover"><img src="/assets/img/photos/facade-dusk.webp" alt="EVO Institute"><div class="cv-t"><span class="eyebrow">${esc(s.level)} · ${esc(s.batch)}</span><b>${esc(s.name)}</b><small>${s.id} · ${esc(s.mode)} · EVO Institute, Bahadurabad</small></div><div class="cv-r"><span>${st.overall}%</span><small>Overall</small></div></div>` +
          `<div class="grid g4" style="margin-bottom:16px">${kpi('Overall', st.overall + '<small>%</small>', grade(st.overall) + ' average across tests')}${kpi('Attendance', st.attP + '<small>%</small>', st.missed >= 3 ? st.missed + ' classes missed' : 'On track', st.missed >= 3 ? 'dn' : 'up')}${kpi('Position', '#' + st.pos + '<small> / ' + st.of + '</small>', s.level + ' · this term')}${kpi('AI checks left', st.practiceLeft + '<small> + ' + st.testLeft + '</small>', '5 practice + 1 test this month')}</div>
          <div class="grid g21"><div class="card pane"><h3>Marks over time <span class="mono">All subjects</span></h3>${chartSVG(res.sort((a, b) => a.date.localeCompare(b.date)).slice(-12).map(r => ({ v: pct(r), l: r.subject + ' ' + r.test })))}</div>
          <div class="card pane"><h3>Latest <span class="mono">Results</span></h3><div class="list">${last.map(r => `<div class="it"><span class="ico">${ic.chart}</span><div><b>${esc(r.subject)}</b><small>${esc(r.test)} · ${fmt(r.date)}</small></div><b>${r.score}/${r.max}</b></div>`).join('')}</div></div></div>
          <div class="grid g2" style="margin-top:16px"><div class="card pane"><h3>Notice board <span class="mono">${ann.length} posts</span></h3><div class="list">${ann.slice(0, 3).map(a => `<div class="it"><span class="ico">${ic.bell}</span><div><b>${esc(a.title)}</b><small>${esc(a.from)} · ${fmt(a.date)}</small></div><span></span></div>`).join('')}</div></div>
          <div class="card pane"><h3>Your subjects <span class="mono">${esc(s.batch)}</span></h3><div class="list">${s.subjects.map(sub => `<div class="it"><span class="ico">${ic.note}</span><div><b>${esc(sub)}</b><small>${esc(teacherOf(sub))}</small></div><span class="st info">${esc(s.mode)}</span></div>`).join('')}</div></div></div>`;
        }
        if (v === 'timetable') return topbar('Timetable') + `<div class="card pane" style="overflow:auto"><div class="tt"><div class="h"></div>${days.map(dd => `<div class="h">${dd}</div>`).join('')}${slots.map(sl => `<div class="h">${sl} pm</div>${days.map(dd => { const sub = tt[dd + '|' + sl]; return sub ? `<div class="cls"><b>${esc(sub)}</b><small>${esc(teacherOf(sub))}</small></div>` : '<div></div>'; }).join('')}`).join('')}</div><p class="small" style="margin-top:12px">Sample timetable. EVO's front desk publishes the real one for your batch.</p></div>`;
        if (v === 'lectures') return topbar('Lectures') + `<div class="grid g3">${db.lectures.filter(l => s.subjects.includes(l.subject)).map(l => `<div class="card pane" data-tilt><div class="shot" style="aspect-ratio:16/9;border-radius:12px;margin-bottom:12px;display:grid;place-items:center;background:linear-gradient(140deg,#1f1b16,#3a2f24)"><span style="color:#fff;font-family:var(--f-display);font-size:30px;font-style:italic">${esc(l.subject.split(' ')[0])}</span></div><span class="mono small">${esc(l.subject)} · ${l.mins} min</span><h3 style="margin-top:6px;font-size:21px">${esc(l.title)}</h3><button class="btn sm" data-lec="${l.id}">Watch</button></div>`).join('')}</div>`;
        if (v === 'notes') return topbar('Notes') + `<p class="lead" style="margin-bottom:16px">Notes open inside the portal, watermarked with your ID. They hide when you leave the tab or press screenshot keys.</p><div class="grid g3">${db.notes.filter(n => s.subjects.includes(n.subject)).map(n => `<div class="card pane" data-tilt><span class="mono small">${esc(n.subject)} · ${n.pages} pages</span><h3 style="margin-top:8px;font-size:22px">${esc(n.title)}</h3><button class="btn sm ghost" data-note="${n.id}">Open</button></div>`).join('')}</div>`;
        if (v === 'checker') return topbar('AI checker') + `<div class="grid g3" style="margin-bottom:16px">${kpi('Practice left', st.practiceLeft + '<small>/5</small>', 'This month')}${kpi('Tests left', st.testLeft + '<small>/1</small>', 'Teacher approves tests')}${kpi('Checks done', (db.checks[s.id] || []).length, 'Since you joined')}</div>
          <div class="grid g21"><div class="card pane"><h3>New check</h3><p class="small" style="margin-bottom:12px">Opens the checker workspace with your details filled in.</p><a class="btn primary" href="/ai-checker#workspace">Open the workspace</a></div>
          <div class="card pane"><h3>History</h3><div class="list">${(db.checks[s.id] || []).map(c => `<div class="it"><span class="ico">${ic.ai}</span><div><b>${esc(c.subject)} · ${c.score}/${c.max}</b><small>${esc(c.q)}</small></div><span class="st ${c.status === 'final' ? 'ok' : 'wait'}">${c.status === 'final' ? 'Marked' : 'With teacher'}</span></div>`).join('') || '<p class="small">No checks yet.</p>'}</div></div></div>`;
        if (v === 'results') { const bySub = s.subjects.map(sub => { const r = res.filter(x => x.subject === sub); return { sub, p: Math.round(avg(r.map(pct))), r }; });
          return topbar('Results') + `<div class="grid g3" style="margin-bottom:16px">${bySub.map(b => `<div class="card pane" data-tilt><div class="kpi"><div class="k">${esc(b.sub)}</div><div class="v">${b.p}<small>%</small></div><div class="d">${grade(b.p)} · ${esc(teacherOf(b.sub))}</div></div><div class="bar" style="margin-top:10px"><i style="--w:${b.p}%"></i></div></div>`).join('')}</div>
          <div class="card pane" style="overflow:auto"><table class="tbl"><thead><tr><th>Date</th><th>Subject</th><th>Test</th><th>Marks</th><th>%</th><th>Grade</th></tr></thead><tbody>${[...res].sort((a, b) => b.date.localeCompare(a.date)).map(r => `<tr><td>${fmt(r.date)}</td><td>${esc(r.subject)}</td><td>${esc(r.test)}</td><td><b>${r.score}/${r.max}</b></td><td>${pct(r)}%</td><td>${grade(pct(r))}</td></tr>`).join('')}</tbody></table></div>`; }
        if (v === 'rank') { const t = tier(st.overall); return topbar('Rank') + `<div class="grid g21"><div class="card pane"><div class="rank"><div class="medal">${t[0]}</div><div><span class="eyebrow">${esc(s.level)} · this term</span><div class="d3" style="margin-top:8px">${t} <span class="it o">#${st.pos}</span></div><p class="small">Of ${st.of} students in ${esc(s.level)}. Tiers: ${TIERS.map(x => x[0]).join(' → ')}.</p></div></div>
          <div class="bar" style="margin-top:16px"><i style="--w:${st.overall}%"></i></div></div><div class="card pane"><h3>Privacy</h3><p class="small">Show my name on the class leaderboard.</p><label class="opt" style="margin-top:10px"><input type="checkbox" id="rankPub" ${s.rankPublic ? 'checked' : ''}><span>Visible to my class</span></label></div></div>`; }
        if (v === 'fees') { const fs = db.fees[s.id] || []; return topbar('Fees') + `<div class="grid g21"><div class="card pane"><h3>Fee status</h3><div class="list">${fs.map((f, i) => `<div class="it"><span class="ico">${ic.fee}</span><div><b>${esc(f.month)}</b><small>${f.slip ? esc(f.slip) : 'No slip uploaded yet'}</small></div><span style="display:flex;gap:8px;align-items:center"><span class="st ${f.status === 'paid' ? 'ok' : f.status === 'review' ? 'info' : 'wait'}">${f.status === 'paid' ? 'Paid' : f.status === 'review' ? 'In review' : 'Due'}</span>${f.status === 'paid' ? `<button class="tl" data-receipt="${i}">Receipt</button>` : ''}</span></div>`).join('')}</div></div>
          <div class="card pane"><h3>Upload a fee slip</h3><p class="small" style="margin-bottom:12px">Photo of the bank slip or transfer screenshot. The front desk confirms it. ${C.fees && C.fees.note ? esc(C.fees.note) : 'Fee amounts are shared by the front desk.'}</p><label class="drop" id="slipDrop">${ic.up}<div>Tap to choose a photo</div><input type="file" accept="image/*,application/pdf" hidden id="slipIn"></label><div class="thumbs" id="slipTh"></div><button class="btn primary block" id="slipSend" style="margin-top:12px">Send for review</button></div></div>`; }
        if (v === 'news') { localStorage.setItem('evo-seen-' + s.id, JSON.stringify(ann.map(a => a.id))); return topbar('Notifications') + `<div class="grid">${ann.map(a => `<div class="card pane"><span class="mono small">${esc(a.from)} · ${fmt(a.date)}</span><h3 style="margin:8px 0 6px;font-size:24px">${esc(a.title)}</h3><p style="margin:0">${esc(a.body)}</p></div>`).join('')}</div>`; }
        if (v === 'profile') { const p = db.parents.find(x => x.id === s.parentId); return topbar('Profile') + `<div class="grid g2"><div class="card pane"><h3>Your details</h3><table class="tbl"><tbody><tr><td>Student ID</td><td><b>${s.id}</b></td></tr><tr><td>Name</td><td>${esc(s.name)}</td></tr><tr><td>Level</td><td>${esc(s.level)}</td></tr><tr><td>Batch</td><td>${esc(s.batch)}</td></tr><tr><td>Mode</td><td>${esc(s.mode)}</td></tr><tr><td>Subjects</td><td>${esc(s.subjects.join(', '))}</td></tr></tbody></table></div>
          <div class="card pane"><h3>Parent access</h3><p class="small">Share this ID with your parent. They sign in at <a class="tl" href="/parent">/parent</a>.</p><div class="d3" style="margin:10px 0">${esc(s.parentId)}</div>${s.demo && p ? `<p class="small">Demo parent password: <b>${esc(p.pass)}</b></p>` : ''}<button class="btn sm ghost" data-out>Sign out</button></div></div>`; }
        return '';
      }
    });
    // delegated actions
    root.addEventListener('click', e => {
      const n = e.target.closest('[data-note]'); if (n) openNote(db.notes.find(x => x.id === n.dataset.note), s);
      const l = e.target.closest('[data-lec]'); if (l) { const lec = db.lectures.find(x => x.id === l.dataset.lec); window.EVOmodal && EVOmodal(`<div class="mvid" style="background:#0c0b09"><div style="aspect-ratio:16/9;display:grid;place-items:center;color:#f1ede5;text-align:center;padding:30px"><div><span class="eyebrow" style="color:#d8d1c5">Lecture · ${esc(lec.subject)}</span><div class="d3" style="margin:12px 0">${esc(lec.title)}</div><p class="small" style="color:#b8afa2">Recorded lectures play here once EVO's lecture library is connected (unlisted YouTube or the NexGen-Ed app).</p></div></div></div>`); }
      const r = e.target.closest('[data-receipt]'); if (r) receipt(s, (db.fees[s.id] || [])[+r.dataset.receipt]);
      if (e.target.closest('#slipDrop')) $('#slipIn').click();
      if (e.target.closest('#slipSend')) { const f = (db.fees[s.id] || []).find(x => x.status === 'due'); if (!$('#slipTh') || !$('#slipTh').children.length) { toast('Choose the slip photo first'); snd('err'); return; } if (f) { f.status = 'review'; f.slip = 'Slip uploaded ' + fmt(new Date()); DB.save(db); } snd('ok'); toast('Slip sent. The front desk will confirm it.'); $('[data-v="fees"]').click(); }
    });
    root.addEventListener('change', e => {
      if (e.target.id === 'slipIn' && e.target.files[0]) { const rd = new FileReader(); rd.onload = () => { $('#slipTh').innerHTML = `<div style="background-image:url(${rd.result})"></div>`; }; rd.readAsDataURL(e.target.files[0]); }
      if (e.target.id === 'rankPub') { s.rankPublic = e.target.checked; DB.save(db); toast(s.rankPublic ? 'Your name shows on the leaderboard' : 'Hidden from the leaderboard'); }
    });
    return true;
  }
  function openNote(n, s) {
    const body = Array.from({ length: 6 }, (_, i) => `<p style="margin:0 0 14px">${esc(n.title)}, part ${i + 1}. Sample page: EVO's real notes load here from the notes library once it is connected. Each page is watermarked with your ID so it can be traced if shared.</p>`).join('');
    const m = window.EVOmodal(`<div style="padding:40px 36px"><span class="eyebrow">${esc(n.subject)} · Protected notes</span><h3 class="d3" style="margin:12px 0 18px">${esc(n.title)}</h3><div class="watermark ans" data-wm="${s.id} · ${s.name}\n${s.id} · EVO\n${s.id} · ${s.name}" id="noteBody">${body}</div></div>`);
    const hide = () => { const b = $('#noteBody'); if (b) b.style.filter = 'blur(14px) brightness(.2)'; }, show = () => { const b = $('#noteBody'); if (b) b.style.filter = ''; };
    const onKey = e => { if (e.key === 'PrintScreen' || (e.metaKey && e.shiftKey) || (e.ctrlKey && e.key === 'p')) { hide(); toast('Screenshots are blocked on notes'); setTimeout(show, 2000); } };
    addEventListener('blur', hide); addEventListener('focus', show); addEventListener('keyup', onKey); addEventListener('keydown', onKey);
  }
  function receipt(s, f) {
    window.EVOmodal(`<div style="padding:44px 40px" id="rcpt"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px"><img src="/assets/img/evo-logo.webp" alt="EVO" style="height:70px"><div style="text-align:right"><span class="eyebrow">Fee receipt</span><div class="small">${new Date().toLocaleDateString('en-GB')}</div></div></div>
      <table class="tbl"><tbody><tr><td>Student</td><td><b>${esc(s.name)}</b> · ${s.id}</td></tr><tr><td>Month</td><td>${esc(f.month)}</td></tr><tr><td>Method</td><td>${esc(f.slip || '—')}</td></tr><tr><td>Status</td><td><span class="st ok">Paid</span></td></tr></tbody></table>
      <p class="small" style="margin-top:16px">Preview receipt. EVO Institute · Bahadurabad, Karachi · ${esc(C.phone || '')}</p><div class="btn-row" style="margin-top:16px"><button class="btn sm" onclick="window.print()">Print</button></div></div>`);
  }

  /* ================================================ PARENT */
  function parent(root) {
    const db = DB.get(); const ses = DB.session('parent'); const p = ses && db.parents.find(x => x.id === ses.id);
    if (!p) return false;
    $('.auth', root).classList.add('hide'); $('.app', root).classList.remove('hide');
    let kid = ses.kid && p.kids.includes(ses.kid) ? ses.kid : p.kids[0];
    const tabs = [['home', 'Overview', 'home'], ['results', 'Results', 'chart'], ['attendance', 'Attendance', 'cal'], ['fees', 'Fees', 'fee'], ['news', 'Announcements', 'bell'], ['message', 'Message EVO', 'msg']];
    let go;
    const sw = () => p.kids.length > 1 ? `<div class="kid-sw" style="margin-bottom:16px">${p.kids.map(k => { const s = db.students.find(x => x.id === k); return `<button data-kid="${k}" class="${k === kid ? 'on' : ''}"><i>${esc(s.name[0])}</i>${esc(s.name)} · ${esc(s.level)}</button>`; }).join('')}</div>` : '';
    go = shell(root, {
      role: 'parent', who: p.name, sub: p.id + ' · ' + p.kids.length + ' child' + (p.kids.length > 1 ? 'ren' : ''), tabs,
      render(v) {
        const s = db.students.find(x => x.id === kid), st = studentStats(db, s), res = db.results[s.id] || [], att = db.attendance[s.id] || [];
        const warn = st.missed >= 3 ? `<div class="card pane" style="margin-bottom:16px;border-left:3px solid #c33"><b>Attendance warning:</b> ${esc(s.name.split(' ')[0])} has missed ${st.missed} classes in the last month.</div>` : '';
        if (v === 'home') return topbar(esc(s.name.split(' ')[0]) + '’s <span class="it o">term.</span>') + sw() + `<div class="cover"><img src="/assets/img/campus/games-real.webp" alt="EVO Institute"><div class="cv-t"><span class="eyebrow">Parent portal</span><b>${esc(p.name)}</b><small>${p.id} · ${p.kids.length} child${p.kids.length > 1 ? 'ren' : ''} at EVO</small></div><div class="cv-r"><span>${st.attP}%</span><small>${esc(s.name.split(' ')[0])}’s attendance</small></div></div>` + warn + `<div class="grid g4" style="margin-bottom:16px">${kpi('Overall', st.overall + '<small>%</small>', grade(st.overall) + ' average')}${kpi('Position', '#' + st.pos + '<small> / ' + st.of + '</small>', s.level)}${kpi('Attendance', st.attP + '<small>%</small>', st.missed + ' missed', st.missed >= 3 ? 'dn' : 'up')}${kpi('Fees', ((db.fees[s.id] || []).slice(-1)[0] || {}).status === 'paid' ? 'Paid' : 'Due', 'This month')}</div>
          <div class="card pane"><h3>Marks over time <span class="mono">${esc(s.subjects.length)} subjects</span></h3>${chartSVG(res.sort((a, b) => a.date.localeCompare(b.date)).slice(-12).map(r => ({ v: pct(r), l: r.subject })))}</div>`;
        if (v === 'results') return topbar('Results') + sw() + `<div class="card pane" style="overflow:auto"><table class="tbl"><thead><tr><th>Date</th><th>Subject</th><th>Teacher</th><th>Test</th><th>Marks</th><th>Grade</th></tr></thead><tbody>${[...res].sort((a, b) => b.date.localeCompare(a.date)).map(r => `<tr><td>${fmt(r.date)}</td><td>${esc(r.subject)}</td><td>${esc(teacherOf(r.subject))}</td><td>${esc(r.test)}</td><td><b>${r.score}/${r.max}</b></td><td>${grade(pct(r))}</td></tr>`).join('')}</tbody></table></div>`;
        if (v === 'attendance') return topbar('Attendance') + sw() + warn + `<div class="card pane" style="overflow:auto"><table class="tbl"><thead><tr><th>Date</th><th>Subject</th><th>Status</th></tr></thead><tbody>${[...att].reverse().map(a => `<tr><td>${fmt(a.date)}</td><td>${esc(a.subject)}</td><td><span class="st ${a.present ? 'ok' : 'bad'}">${a.present ? 'Present' : 'Absent'}</span></td></tr>`).join('')}</tbody></table></div>`;
        if (v === 'fees') return topbar('Fees') + sw() + `<div class="card pane"><div class="list">${(db.fees[s.id] || []).map(f => `<div class="it"><span class="ico">${ic.fee}</span><div><b>${esc(f.month)}</b><small>${esc(f.slip || 'Awaiting slip')}</small></div><span class="st ${f.status === 'paid' ? 'ok' : 'wait'}">${f.status === 'paid' ? 'Paid' : f.status === 'review' ? 'In review' : 'Due'}</span></div>`).join('')}</div><p class="small" style="margin-top:12px">Fee amounts are shared by EVO's front desk. Slips are uploaded from the student portal.</p></div>`;
        if (v === 'news') return topbar('Announcements') + `<div class="grid">${db.announcements.map(a => `<div class="card pane"><span class="mono small">${esc(a.from)} · ${fmt(a.date)}</span><h3 style="margin:8px 0 6px;font-size:24px">${esc(a.title)}</h3><p style="margin:0">${esc(a.body)}</p></div>`).join('')}</div>`;
        if (v === 'message') return topbar('Message EVO') + sw() + `<div class="grid g21"><div class="card pane"><h3>Write to the team</h3><form class="form" id="pmsg"><div class="fld"><label for="pTo">To</label><select class="inp" id="pTo"><option>EVO front desk</option>${s.subjects.map(sub => `<option>${esc(teacherOf(sub))} · ${esc(sub)}</option>`).join('')}</select></div><div class="fld"><label for="pTx">Message</label><textarea class="inp" id="pTx" required placeholder="Your message about ${esc(s.name.split(' ')[0])}"></textarea></div><button class="btn primary">Send on WhatsApp</button></form></div>
          <div class="card pane"><h3>Sent</h3><div class="list">${db.messages.filter(m => m.from === p.id).map(m => `<div class="it"><span class="ico">${ic.msg}</span><div><b>${esc(m.to)}</b><small>${esc(m.text.slice(0, 60))}</small></div><small>${fmt(m.date)}</small></div>`).join('') || '<p class="small">Nothing sent yet.</p>'}</div></div></div>`;
        return '';
      }
    });
    root.addEventListener('click', e => { const k = e.target.closest('[data-kid]'); if (k) { kid = k.dataset.kid; DB.session('parent', { id: p.id, kid }); go(location.hash.slice(1) || 'home'); } });
    root.addEventListener('submit', e => { if (e.target.id !== 'pmsg') return; e.preventDefault(); const s = db.students.find(x => x.id === kid); const to = $('#pTo').value, tx = $('#pTx').value.trim(); if (!tx) return;
      db.messages.push({ from: p.id, to, text: tx, date: new Date().toISOString() }); DB.save(db); window.open(window.EVOwa(`Assalam-o-Alaikum, this is ${p.name} (${p.id}), parent of ${s.name} (${s.id}). To: ${to}.\n\n${tx}`), '_blank'); snd('ok'); go('message'); });
    return true;
  }

  /* ================================================ TEACHER */
  function teacher(root) {
    const db = DB.get(); const ses = DB.session('teacher'); const t = ses && db.teachers.find(x => x.id === ses.id);
    if (!t) return false;
    $('.auth', root).classList.add('hide'); $('.app', root).classList.remove('hide');
    const mine = () => db.students.filter(s => s.subjects.includes(t.subject));
    const pending = () => db.students.flatMap(s => (db.checks[s.id] || []).filter(c => c.subject === t.subject && c.status === 'pending').map(c => ({ s, c })));
    const tabs = [['home', 'Overview', 'home'], ['attendance', 'Attendance', 'check'], ['marks', 'Enter marks', 'chart'], ['approvals', 'AI test approvals', 'ai', pending().length || ''], ['students', 'Students', 'users'], ['post', 'Announce', 'bell']];
    let go = shell(root, {
      role: 'teacher', who: t.name, sub: t.id + ' · ' + t.subject, tabs,
      render(v) {
        const list = mine();
        if (v === 'home') { const cov = `<div class="cover"><img src="/assets/img/photos/lecture-hall.webp" alt="EVO lecture room"><div class="cv-t"><span class="eyebrow">Teacher desk</span><b>${esc(t.name)}</b><small>${t.id} · ${esc(t.subject)} · EVO Institute</small></div></div>`; const avgp = Math.round(avg(list.map(s => avg((db.results[s.id] || []).filter(r => r.subject === t.subject).map(pct)))));  return topbar(`Teacher <span class="it o">desk.</span>`) + cov + `<div class="grid g4" style="margin-bottom:16px">${kpi('Students', list.length, t.subject)}${kpi('Class average', avgp + '<small>%</small>', grade(avgp))}${kpi('Tests to approve', pending().length, 'AI-checked, waiting')}${kpi('Announcements', db.announcements.filter(a => a.from === t.name).length, 'Posted by you')}</div>
          <div class="card pane"><h3>Class marks <span class="mono">${esc(t.subject)}</span></h3>${chartSVG(list.map(s => ({ v: Math.round(avg((db.results[s.id] || []).filter(r => r.subject === t.subject).map(pct))), l: s.name })))}</div>`; }
        if (v === 'attendance') return topbar('Attendance') + `<div class="card pane"><h3>${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} <span class="mono">${esc(t.subject)}</span></h3><form id="attF"><div class="list">${list.map(s => `<div class="it"><span class="ico">${ic.user}</span><div><b>${esc(s.name)}</b><small>${s.id}</small></div><label class="opt"><input type="checkbox" name="${s.id}" checked><span>Present</span></label></div>`).join('')}</div><button class="btn primary" style="margin-top:14px">Save attendance</button></form></div>`;
        if (v === 'marks') return topbar('Enter marks') + `<div class="card pane"><form id="mkF" class="form"><div class="f2"><div class="fld"><label for="mkT">Test name</label><input class="inp" id="mkT" required value="Weekly test"></div><div class="fld"><label for="mkM">Out of</label><input class="inp" id="mkM" type="number" min="1" value="30" required></div></div><table class="tbl"><thead><tr><th>Student</th><th>ID</th><th>Marks</th></tr></thead><tbody>${list.map(s => `<tr><td>${esc(s.name)}</td><td>${s.id}</td><td><input class="inp" style="height:40px;max-width:120px" type="number" min="0" name="${s.id}"></td></tr>`).join('')}</tbody></table><button class="btn primary">Publish marks</button></form></div>`;
        if (v === 'approvals') { const pe = pending(); return topbar('AI test approvals') + (pe.length ? `<div class="grid">${pe.map(({ s, c }) => `<div class="card pane"><div class="tc-top" style="color:var(--muted)"><span>${esc(s.name)} · ${s.id}</span><span>${fmt(c.date)}</span></div><h3 style="margin:8px 0;font-size:22px">${esc(c.q)}</h3><p class="small">AI mark: <b>${c.score}/${c.max}</b>. Approve it, or change the mark.</p><div class="btn-row"><input class="inp" style="height:42px;max-width:110px" type="number" min="0" max="${c.max}" value="${c.score}" data-mk="${c.id}"><button class="btn sm primary" data-approve="${c.id}" data-sid="${s.id}">Approve</button></div></div>`).join('')}</div>` : '<div class="card pane"><p>All tests are checked. New AI-marked tests land here.</p></div>');
        }
        if (v === 'students') return topbar('Students') + `<div class="card pane" style="overflow:auto"><table class="tbl"><thead><tr><th>ID</th><th>Name</th><th>Level</th><th>Average</th><th>Attendance</th></tr></thead><tbody>${list.map(s => { const st = studentStats(db, s); return `<tr><td>${s.id}</td><td><b>${esc(s.name)}</b></td><td>${esc(s.level)}</td><td>${st.overall}%</td><td><span class="st ${st.missed >= 3 ? 'bad' : 'ok'}">${st.attP}%</span></td></tr>`; }).join('')}</tbody></table></div>`;
        if (v === 'post') return topbar('Announce') + `<div class="card pane"><form id="anF" class="form"><div class="fld"><label for="anT">Title</label><input class="inp" id="anT" required></div><div class="fld"><label for="anB">Message</label><textarea class="inp" id="anB" required></textarea></div><button class="btn primary">Post to ${esc(t.subject)} students</button></form></div>`;
        return '';
      }
    });
    root.addEventListener('submit', e => {
      const f = e.target; if (!['attF', 'mkF', 'anF'].includes(f.id)) return; e.preventDefault();
      if (f.id === 'attF') { mine().forEach(s => db.attendance[s.id].push({ date: new Date().toISOString().slice(0, 10), subject: t.subject, present: !!f.elements[s.id].checked })); DB.save(db); snd('ok'); toast('Attendance saved'); }
      if (f.id === 'mkF') { const max = +$('#mkM').value, name = $('#mkT').value; let n = 0; mine().forEach(s => { const v = f.elements[s.id].value; if (v !== '') { db.results[s.id].push({ subject: t.subject, test: name, date: new Date().toISOString().slice(0, 10), score: Math.min(max, +v), max }); n++; } }); DB.save(db); snd('ok'); toast(n + ' marks published to students and parents'); }
      if (f.id === 'anF') { db.announcements.unshift({ id: 'A' + Date.now(), date: new Date().toISOString().slice(0, 10), from: t.name, title: $('#anT').value, body: $('#anB').value, to: t.subject }); DB.save(db); snd('ok'); toast('Posted'); go('home'); }
    });
    root.addEventListener('click', e => { const a = e.target.closest('[data-approve]'); if (!a) return; const c = (db.checks[a.dataset.sid] || []).find(x => x.id === a.dataset.approve); const inp = $(`[data-mk="${c.id}"]`); c.score = Math.max(0, Math.min(c.max, +inp.value)); c.status = 'final'; DB.save(db); snd('ok'); toast('Approved and sent back to the student'); go('approvals'); });
    return true;
  }

  /* ================================================ sign-in screens */
  function auth(root, role) {
    const form = $('.auth form', root); if (!form) return;
    const idIn = $('[name=id]', form), pw = $('[name=pw]', form);
    $$('.pw button', root).forEach(b => b.addEventListener('click', () => { pw.type = pw.type === 'password' ? 'text' : 'password'; }));
    $$('[data-fill]', root).forEach(b => b.addEventListener('click', () => { idIn.value = b.dataset.fill; pw.value = 'EVO-DEMO'; snd('click'); }));
    form.addEventListener('submit', e => {
      e.preventDefault(); const db = DB.get(); const id = idIn.value.trim().toUpperCase(), p = pw.value.trim();
      const list = role === 'student' ? db.students : role === 'parent' ? db.parents : db.teachers;
      const u = list.find(x => x.id.toUpperCase() === id);
      const fld = idIn.closest('.fld');
      if (!u || u.pass !== p) { fld.classList.add('err'); snd('err'); return; }
      fld.classList.remove('err'); DB.session(role, { id: u.id }); snd('ok'); location.reload();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const root = $('[data-app]'); if (!root) return;
    const role = root.dataset.app;
    const ok = role === 'student' ? student(root) : role === 'parent' ? parent(root) : teacher(root);
    if (!ok) auth(root, role);
  });
})();
