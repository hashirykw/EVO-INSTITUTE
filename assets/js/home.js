/* EVO · home page: the scroll-through campus tour, morning-program lines, parallax. */
import { createCampus, STOPS } from '/assets/js/campus3d.js';

const $ = s => document.querySelector(s);
const CARDS = {
  gate: { floor: 'Outside', title: 'The <span class="it">entrance</span>', text: 'EVO | NexGen-Ed in backlit letters, lit teal at night. The sign band reads O Levels, A Levels and Junior (Grade 1–9).', img: '/assets/img/photos/signage-night.webp', video: '/assets/video/building-night.mp4' },
  lobby: { floor: 'Ground floor', title: 'Front <span class="it">desk</span>', text: 'Admissions, timetables and fee slips start here, with the admin office behind the glass.', img: '/assets/img/photos/facade-day.webp' },
  prayer: { floor: 'Ground floor', title: 'Prayer <span class="it">area</span>', text: '“Finding peace in the little things.” Maroon carpet with saf lines, prayer mats and the arched shelf.', img: '/assets/img/campus/prayer.webp', video: '/assets/video/prayer.mp4' },
  room1: { floor: 'Ground floor', title: 'Room <span class="it">1</span>', text: 'Projector up front, blue tablet-arm chairs, past papers worked step by step on the screen.', img: '/assets/img/campus/classroom.webp', video: '/assets/video/classroom.mp4' },
  room5: { floor: 'First floor', title: 'Room <span class="it">5</span>', text: 'The bigger lecture room upstairs, where batches fill every row.', img: '/assets/img/campus/maths.webp', video: '/assets/video/maths.mp4' },
  study: { floor: 'First floor', title: 'Silent <span class="it">study</span>', text: '“A dedicated silent space for students to study.” Desks along the wall, phones on silent.', img: '/assets/img/campus/study-room.webp', video: '/assets/video/study-room.mp4' },
  board: { floor: 'First floor', title: 'The <span class="it">boardroom</span>', text: 'Where the founders plan batches, tests and the new O Level Morning Program.', img: '/assets/img/photos/boardroom.webp' },
  games: { floor: 'Outside', title: 'Game <span class="it">zone</span>', text: 'Table tennis and foosball under the arched roof. Home of the EVO Indoor Sports Tournament.', img: '/assets/img/campus/foosball.webp', video: '/assets/video/courtyard.mp4' },
  food: { floor: 'Outside', title: 'Chatakh', text: '“Your go-to food spot at EVO.” The red kiosk in the courtyard, open between classes.', img: '/assets/img/campus/food.webp', video: '/assets/video/food.mp4' }
};
const ORDER = STOPS.map(s => s.id);

/* ---------- floor map (SVG) ---------- */
const svg = $('#tSvg');
const R = { // local building coords → svg
  g: [['lobby', -2.5, 2.5, 1, 4.5, 'Front desk'], ['prayer', -7, -2.5, 1, 4.5, 'Prayer'], ['admin', 2.5, 7, 1, 4.5, 'Admin'], ['room1', -7, 0, -4.5, 1, 'Room 1'], ['room2', 0, 7, -4.5, 1, 'Room 2']],
  u: [['room5', -7, 1, -4.5, 1, 'Room 5'], ['room4', 1, 7, -4.5, 1, 'Room 4'], ['study', -7, -1.5, 1, 4.5, 'Study'], ['board', -1.5, 7, 1, 4.5, 'Boardroom']]
};
const sx = x => 52 + (x + 7) * 14, sy = z => 34 + (z + 4.5) * 14;
const ox = X => 150 + X * 5.4, oy = Z => 96 + Z * 5.4;
function drawMap() {
  if (!svg) return;
  let h = '';
  ['g', 'u'].forEach(fl => {
    h += `<g class="fl" data-fl="${fl}">`;
    R[fl].forEach(([id, x0, x1, z0, z1, lbl]) => { h += `<rect class="rm" data-id="${id}" x="${sx(x0)}" y="${sy(z0)}" width="${(x1 - x0) * 14}" height="${(z1 - z0) * 14}"/><text x="${sx((x0 + x1) / 2)}" y="${sy((z0 + z1) / 2) + 3}" text-anchor="middle">${lbl}</text>`; });
    R[fl].filter(r => CARDS[r[0]]).forEach(([id, x0, x1, z0, z1]) => { h += `<g class="pin" data-go="${id}" tabindex="0" role="button" aria-label="Go to ${id}"><circle cx="${sx((x0 + x1) / 2)}" cy="${sy((z0 + z1) / 2) - 12}" r="5"/></g>`; });
    h += `<text x="52" y="${sy(4.5) + 16}">${fl === 'g' ? 'Ground floor' : 'First floor'} · entrance ↓</text></g>`;
  });
  h += `<g class="fl" data-fl="out"><circle cx="150" cy="96" r="${16.5 * 5.4}" fill="none" stroke="rgba(240,100,8,.5)"/>
    <rect class="rm" x="${ox(-7)}" y="${oy(-7.7)}" width="${14 * 5.4}" height="${9 * 5.4}"/><text x="${ox(0)}" y="${oy(-3.2) + 3}" text-anchor="middle">EVO</text>
    <rect class="rm" data-id="games" x="${ox(9)}" y="${oy(-2.1)}" width="${4.4 * 5.4}" height="${7.4 * 5.4}"/><text x="${ox(11.2)}" y="${oy(6.6)}" text-anchor="middle">Games</text>
    <rect class="rm" data-id="food" x="${ox(-13.4)}" y="${oy(-6.3)}" width="${4 * 5.4}" height="${2.2 * 5.4}"/><text x="${ox(-11.4)}" y="${oy(-8)}" text-anchor="middle">Chatakh</text>
    <rect class="rm" data-id="gate" x="${ox(-4.6)}" y="${oy(1.4)}" width="${9.2 * 5.4}" height="${1.2 * 5.4}"/><text x="${ox(0)}" y="${oy(4)}" text-anchor="middle">Gate</text>
    <circle cx="${ox(-8.9)}" cy="${oy(6.6)}" r="9" fill="none" stroke="rgba(240,230,215,.3)"/><circle cx="${ox(-4.4)}" cy="${oy(9.2)}" r="9" fill="none" stroke="rgba(240,230,215,.3)"/>
    ${[['games', 11.2, 1.6], ['food', -11.4, -5.2], ['gate', 0, 2]].map(([id, X, Z]) => `<g class="pin" data-go="${id}" tabindex="0" role="button" aria-label="Go to ${id}"><circle cx="${ox(X)}" cy="${oy(Z) - 10}" r="5"/></g>`).join('')}</g>`;
  svg.innerHTML = h;
}
drawMap();
function showFloor(fl) {
  svg && svg.querySelectorAll('.fl').forEach(g => g.classList.toggle('on', g.dataset.fl === fl));
  document.querySelectorAll('.tm-tabs button').forEach(b => b.classList.toggle('on', b.dataset.fl === fl));
}
showFloor('out');

/* ---------- rail ---------- */
const rail = $('#tRail');
if (rail) rail.innerHTML = STOPS.map(s => `<li><button data-go="${s.id}">${s.short}</button></li>`).join('');

/* ---------- scroll ↔ progress ---------- */
const sec = $('.tour'), cv = $('#campus3d');
let ctl = null;
const progress = () => { if (!sec) return 0; const r = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
const scrollToP = p => { const top = sec.getBoundingClientRect().top + scrollY + p * (sec.offsetHeight - innerHeight); window.__lenis ? window.__lenis.scrollTo(top, { duration: 2.2 }) : scrollTo({ top, behavior: 'smooth' }); };
const goStop = id => { if (!ctl) return; const p = ctl.stopProgress[id]; if (p != null) scrollToP(p + .012); };
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go],[data-tour-go]'); if (!g || !g.closest('.tour')) return;
  goStop(g.dataset.go || g.dataset.tourGo); window.EVOSnd && EVOSnd.click();
});
document.querySelectorAll('.tm-tabs button').forEach(b => b.addEventListener('click', () => { showFloor(b.dataset.fl); }));
$('#tSkip') && $('#tSkip').addEventListener('click', () => { const top = sec.offsetTop + sec.offsetHeight; window.__lenis ? window.__lenis.scrollTo(top) : scrollTo({ top, behavior: 'smooth' }); });

let current = null;
function setStop(id) {
  current = id;
  const card = $('#tCard'), title = $('#tTitle'), kick = $('#tKick');
  document.querySelectorAll('#tRail button').forEach(b => b.classList.toggle('on', b.dataset.go === id));
  svg && svg.querySelectorAll('.rm,.pin').forEach(el => el.classList.toggle('on', el.dataset.id === id || el.dataset.go === id));
  if (!id || !CARDS[id]) { card.classList.remove('on'); return; }
  const c = CARDS[id], i = ORDER.indexOf(id), st = STOPS[i];
  showFloor(st.floor);
  card.classList.remove('on');
  setTimeout(() => {
    $('#tMedia').innerHTML = c.video ? `<video src="${c.video}" poster="${c.img}" muted loop playsinline autoplay></video>` : `<img src="${c.img}" alt="">`;
    $('#tName').innerHTML = c.title; $('#tText').textContent = c.text; $('#tFloor').textContent = c.floor;
    $('#tCount').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(ORDER.length).padStart(2, '0');
    title.innerHTML = c.title; kick.textContent = 'Inside EVO · ' + c.floor;
    $('#tPlay').style.display = c.video ? '' : 'none';
    card.classList.add('on'); window.EVOSnd && EVOSnd.tick();
  }, 220);
}
$('#tPlay') && $('#tPlay').addEventListener('click', () => { const c = CARDS[current]; if (c && c.video && window.EVOvideo) EVOvideo(c.video, c.title.replace(/<[^>]+>/g, ''), c.text); });
$('#tNext') && $('#tNext').addEventListener('click', () => { const i = ORDER.indexOf(current); goStop(ORDER[Math.min(ORDER.length - 1, i + 1)] || ORDER[0]); });

function onScroll() {
  const p = progress();
  if (ctl) ctl.setProgress(p);
  const intro = $('.tour-intro'), ui = $('.tour-ui'), big = $('.tour .big');
  if (intro) { const o = Math.max(0, 1 - p / .05); intro.style.opacity = o; intro.style.transform = `translateY(${-p * 600}px)`; intro.style.pointerEvents = o < .2 ? 'none' : ''; }
  if (ui) ui.classList.toggle('on', p > .1 && p < .93);
  if (big) big.style.opacity = p < .12 ? 1 - p / .12 : p > .93 ? (p - .93) / .07 : 0;
  const bar = $('#tBar'); if (bar) bar.style.width = (p * 100) + '%';
}
addEventListener('scroll', onScroll, { passive: true });

if (cv) {
  const start = () => createCampus(cv, { onStop: setStop }).then(c => { ctl = c; cv.classList.add('on'); onScroll(); }).catch(err => { console.warn('3D unavailable', err); });
  ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 700 }) : setTimeout(start, 150);
}
onScroll();

/* ---------- morning program lines ---------- */
const lines = [...document.querySelectorAll('#mpLines .ln')];
if (lines.length) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' }); lines.forEach(l => io.observe(l)); }

/* ---------- billboard drive ---------- */
const BOARDS = [
  { kicker: 'AI Checker', t1: 'Marked the', t2: 'Cambridge way.', line: 'Practice instantly · tests approved by your teacher', dark: true,
    card: ['01 · AI Checker', 'Marked the <span class="it o">Cambridge way.</span>', 'Type an answer or photograph your working. Get the mark, what earned it, what was missed and a full-mark answer.', [['/ai-checker', 'Try the checker', 'primary'], ['/ai-checker#workspace', 'Open workspace', 'ghost']]] },
  { kicker: 'Portals', t1: 'Your term,', t2: 'one login.', line: 'Students · parents · teachers', dark: false,
    card: ['02 · Portals', 'Your term, <span class="it o">one login.</span>', 'Timetable, lectures, protected notes, results, rank and fees for students. Attendance alerts and results for parents. A teacher desk for marks and approvals.', [['/portal', 'Student portal', 'primary'], ['/parent', 'Parent portal', 'ghost'], ['/teachers', 'Teacher desk', 'ghost']]] },
  { kicker: 'Faculty', t1: 'Taught by', t2: 'the names.', line: 'Zaid Ayaz · Osama Musani · Arsalan Musani · Daniyal Aslam', dark: true,
    card: ['03 · Faculty', 'Taught by <span class="it o">the names.</span>', 'Founders Mohammad Zaid Ayaz, Arsalan Musani and Osama Musani, with Daniyal Aslam, Sir Xahid Anwar and the rest of EVO’s faculty.', [['/faculty', 'Meet the faculty', 'primary'], ['/faculty?t=osama', 'Sir Osama Musani', 'ghost']]] },
  { kicker: 'New this year', t1: 'One day.', t2: 'Every subject.', line: 'The O Level Morning Program at EVO', dark: false,
    card: ['04 · Morning Program', 'One day. <span class="it o">Every subject.</span>', 'One structured day with all O Level subjects, regular assessments, past papers, an academic desk, and sports and activities.', [['/programmes#morning', 'See the program', 'primary'], ['/register?program=morning', 'Register', 'ghost']]] },
  { kicker: 'Admissions', t1: 'Join', t2: 'EVO.', line: 'Register online or WhatsApp 0323 2288077', dark: true,
    card: ['05 · Admissions', 'Join <span class="it o">EVO.</span>', 'Pick your level, subjects and teachers, and send it to the front desk in one message. Or try the portal with a demo account first.', [['/register', 'Register now', 'primary'], ['/register#demo', 'Demo account', 'ghost']]] }
];
const dv = $('#drive');
if (dv) (() => {
  const card = $('#dvCard'), tag = $('#dvTag');
  let drv = null, shown = -2;
  const prog = () => { const r = dv.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
  const showCard = i => {
    if (i === shown) return; shown = i;
    if (i < 0) { card.classList.remove('on'); return; }
    const c = BOARDS[i].card;
    card.classList.remove('on');
    setTimeout(() => {
      card.innerHTML = `<span class="eyebrow">${c[0]}</span><h3 class="d3">${c[1]}</h3><p>${c[2]}</p><div class="btn-row">${c[3].map(b => `<a class="btn sm ${b[2]}" href="${b[0]}">${b[1]}</a>`).join('')}</div>`;
      window.EVOup && EVOup(card); card.classList.add('on'); window.EVOSnd && EVOSnd.open && EVOSnd.open();
    }, 180);
    $('#dvN').textContent = String(i + 1).padStart(2, '0');
  };
  const onDv = () => { const p = prog(); drv && drv.setProgress(p); $('.dv-head').style.opacity = Math.max(0, 1 - p / .05); $('#dvBar').style.transform = `scaleX(${p})`; };
  addEventListener('scroll', onDv, { passive: true });
  const vid = dv.querySelector('.dv-video');
  const videoMode = matchMedia('(max-width: 820px)').matches;
  /* ---- phones: the real sunset drive, scrubbed by scroll, pausing at each billboard ---- */
  if (videoMode && vid) {
    dv.classList.add('vmode');
    vid.removeAttribute('loop'); vid.src = '/assets/video/sunset-drive-scrub.mp4'; vid.preload = 'auto'; vid.pause();
    const n = BOARDS.length, vb = document.createElement('div'); vb.className = 'vboard'; dv.querySelector('.drive-stick').appendChild(vb);
    const seg = 1 / (n + 1), lead = seg * .6, per = (1 - lead - seg * .4) / n;
    const map = p => { // -> { f: 0..1 of the clip, hold }
      const D = n + 1; // driving pieces
      if (p < lead) return { f: (p / lead) / D, hold: -1 };
      let q = p - lead;
      for (let i = 0; i < n; i++) { if (q < per * .5) return { f: (i + 1) / D, hold: i, k: q / (per * .5) }; q -= per * .5;
        if (q < per * .5 || i === n - 1) return { f: Math.min(1, (i + 1 + Math.min(1, q / (per * .5))) / D), hold: -1 }; q -= per * .5; }
      return { f: 1, hold: -1 };
    };
    let tgt = 0, cur = 0, lastT = 0, kmh = 0, hold = -2;
    const drawBoard = i => { const b = BOARDS[i];
      vb.className = 'vboard' + (b.dark ? ' dark' : '');
      vb.innerHTML = `<div class="vb-face"><span class="vb-k">${b.kicker}</span><b>${b.t1}</b><i>${b.t2}</i><small>${b.line}</small><img src="/assets/img/${b.dark ? 'evo-logo-white' : 'evo-logo'}.png" alt=""></div><span class="vb-pole"></span>`; };
    const onScrollV = () => { const p = prog(); const m = map(p); if (hold < 0) tag.style.opacity = p < .07 ? 1 : 0; tgt = m.f; $('.dv-head').style.opacity = Math.max(0, 1 - p / .05); $('#dvBar').style.transform = `scaleX(${p})`;
      if (m.hold !== hold) { hold = m.hold; if (hold >= 0) { drawBoard(hold); vb.classList.remove('in'); void vb.offsetWidth; vb.classList.add('in'); } else vb.classList.remove('in'); showCard(hold); tag.style.opacity = 0; } };
    addEventListener('scroll', onScrollV, { passive: true });
    const loop = () => { if (vid.duration) { cur += (tgt - cur) * .14; const t = cur * (vid.duration - .05); if (Math.abs(t - vid.currentTime) > .02) { try { vid.fastSeek ? vid.fastSeek(t) : (vid.currentTime = t); } catch (e) {} }
      const now = performance.now(), sp = Math.abs(t - lastT) / Math.max(.016, (now - (loop.t || now)) / 1000); loop.t = now; lastT = t; kmh += (Math.min(120, sp * 70) - kmh) * .1; $('#dvKmh').textContent = Math.round(kmh); }
      requestAnimationFrame(loop); };
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); vid.load(); vid.addEventListener('loadedmetadata', () => { onScrollV(); loop(); }, { once: true }); } }, { rootMargin: '150% 0px' }); io.observe(dv);
    tag.style.opacity = 1;
    return;
  }
  const mount = () => import('/assets/js/drive3d.js').then(m => m.createDrive($('#dvCv'), BOARDS, {
    onHold: showCard,
    onFrame: f => { $('#dvKmh').textContent = Math.min(120, f.kmh); tag.style.transform = `translate(${f.sx * 100}vw, ${f.sy * 100}vh)`; tag.style.opacity = f.sy > 0 && f.sy < 1 && f.hold < .3 && f.p < .07 ? 1 : 0; }
  })).then(d => { drv = d; $('#dvCv').classList.add('on'); setTimeout(() => vid && vid.pause(), 1500); onDv(); }).catch(e => { console.warn('drive unavailable', e); dv.classList.add('no3d'); });
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); if (vid) { vid.preload = 'auto'; vid.play().catch(() => {}); } mount(); } }, { rootMargin: '150% 0px' }); io.observe(dv);
})();
