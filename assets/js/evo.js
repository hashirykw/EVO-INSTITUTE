/* EVO Institute · core behaviour (every page). Built by Nexlyr Solutions. */
(() => {
  const C = window.EVO || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
                  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- icons ---------- */
  const I = {
    arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12L12 4M5.5 4H12v6.5"/></svg>',
    close: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l10 10M15 5L5 15"/></svg>',
    play: '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z"/></svg>',
    send: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 10h13M11 5l5 5-5 5"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 000-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.2c0-.1-.2-.2-.5-.3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>'
  };
  window.EVOI = I;

  /* ---------- sound (soft, made in the browser) ---------- */
  const Snd = (() => {
    let ctx = null, on = store.get('evo-sound', true);
    const ok = () => { if (!on) return null; if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
    const tone = (f, t0, d, g = .05, type = 'sine') => { const c = ok(); if (!c) return; const o = c.createOscillator(), a = c.createGain(), lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 3200; o.type = type; o.frequency.value = f; const t = c.currentTime + t0;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(lp); lp.connect(a); a.connect(c.destination); o.start(t); o.stop(t + d + .02); };
    const api = {
      tick() { tone(1850, 0, .05, .012, 'triangle'); },
      click() { tone(660, 0, .12, .05, 'sine'); tone(1320, .004, .09, .018, 'sine'); },
      open() { tone(523.25, 0, .5, .035); tone(783.99, .07, .6, .03); },
      close() { tone(783.99, 0, .35, .025); tone(523.25, .06, .4, .02); },
      ok() { tone(523.25, 0, .5, .035); tone(659.25, .09, .5, .032); tone(1046.5, .18, .8, .028); },
      err() { tone(220, 0, .25, .05, 'triangle'); tone(196, .1, .3, .04, 'triangle'); },
      get on() { return on; },
      toggle() { on = !on; store.set('evo-sound', on); if (on) api.ok(); sync(); return on; }
    };
    const sync = () => $$('.snd').forEach(b => { b.classList.toggle('muted', !on); b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Sound on' : 'Sound off'; });
    document.addEventListener('DOMContentLoaded', sync);
    return api;
  })();
  window.EVOSnd = Snd;

  /* ---------- buttons: rolling label + sliding arrow ---------- */
  function upgradeButtons(root = document) {
    $$('.btn:not([data-up])', root).forEach(b => {
      b.dataset.up = 1;
      if (b.dataset.plain !== undefined) return;
      const t = b.textContent.trim();
      b.innerHTML = `<span class="lb"><span>${esc(t)}</span><span aria-hidden="true">${esc(t)}</span></span><span class="ar" aria-hidden="true">${I.arrow}${I.arrow}</span>`;
    });
  }
  window.EVOup = upgradeButtons;

  /* ---------- toast ---------- */
  let tT;
  function toast(msg, ms = 3200) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), ms); }
  window.EVOtoast = toast;

  /* ---------- WhatsApp ---------- */
  const wa = (text, online) => `https://wa.me/${online ? C.onlineWhatsapp : C.whatsapp}?text=${encodeURIComponent(text || 'Assalam-o-Alaikum, I would like to know more about EVO Institute.')}`;
  window.EVOwa = wa;

  /* ---------- modal ---------- */
  let lastFocus = null;
  function modal(html, cls = '') {
    let m = $('#evo-modal');
    if (!m) { m = document.createElement('div'); m.id = 'evo-modal'; m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.innerHTML = `<div class="scrim" data-close></div><div class="box"><button class="ib x" data-close aria-label="Close">${I.close}</button><div class="mc"></div></div>`;
      document.body.appendChild(m);
      m.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); }); }
    lastFocus = document.activeElement;
    m.querySelector('.box').className = 'box ' + cls;
    m.querySelector('.mc').innerHTML = html;
    upgradeButtons(m);
    m.classList.add('open'); document.documentElement.style.overflow = 'hidden'; window.__lenis && window.__lenis.stop();
    Snd.open(); setTimeout(() => m.querySelector('.x').focus(), 60);
    return m;
  }
  function closeModal() { const m = $('#evo-modal'); if (!m || !m.classList.contains('open')) return;
    m.classList.remove('open'); document.documentElement.style.overflow = ''; window.__lenis && window.__lenis.start();
    $$('video', m).forEach(v => v.pause()); Snd.close(); lastFocus && lastFocus.focus && lastFocus.focus(); }
  window.EVOmodal = modal; window.EVOclose = closeModal;

  /* faculty profile pop-up */
  function facultyModal(id) {
    const f = (C.faculty || []).find(x => x.id === id); if (!f) return;
    const ph = f.photo ? `<img src="${f.photo}" alt="${esc(f.short)}">` : `<div class="ini">${esc(f.initials || f.name[0])}</div>`;
    const dl = (f.facts || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    const links = (f.links || []).map(([k, u]) => `<a class="tl" href="${u}" target="_blank" rel="noopener">${esc(k)} ${I.arrow}</a>`).join(' ');
    const others = (C.faculty || []).filter(x => x.id !== f.id).map(x => `<button class="mp-o" data-fac-hop="${x.id}" title="${esc(x.short)}">${x.photo ? `<img src="${x.photo}" alt="">` : `<span>${esc(x.initials || x.name[0])}</span>`}</button>`).join('');
    const codes = (f.codes || []).map(c => `<span>${esc(c)}</span>`).join('');
    modal(`<div class="mprof v3"><div class="ph">${ph}<div class="ph-cap"><span class="eyebrow">${f.founder ? 'Co-founder · ' : ''}EVO faculty</span><h3>${esc(f.name)}</h3><div class="role">${esc(f.role)}</div></div></div><div class="bd">
      <div class="mp-top"><span class="mp-lv">${esc(f.levels.join(' · '))}</span>${codes ? `<span class="mp-codes">${codes}</span>` : ''}</div>
      <p class="mp-bio">${esc(f.bio)}</p>
      <div class="mp-facts">${(f.facts || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</div>
      <div class="btn-row"><a class="btn primary" href="/register?teacher=${f.id}">Register with ${esc(f.short)}</a>
      <a class="btn ghost" href="${wa('Assalam-o-Alaikum, I would like to ask about ' + f.short + '’s ' + f.subject + ' classes at EVO.')}" target="_blank" rel="noopener">Ask on WhatsApp</a></div>
      ${links ? `<div class="mp-links">${links}</div>` : ''}
      <div class="mp-more"><span>More faculty</span><div>${others}</div></div>
      <p class="src">Details from ${esc(f.short)}’s and EVO’s own published pages.</p></div></div>`, 'prof');
    document.querySelectorAll('.mp-o').forEach(o => o.addEventListener('click', () => { closeModal && closeModal(); setTimeout(() => facultyModal(o.dataset.facHop), 260); }));
  }
  window.EVOfaculty = facultyModal;

  function videoModal(src, title, sub) {
    modal(`<div class="mvid"><video src="${src}" autoplay muted loop playsinline controls></video><div class="cap"><div><span class="eyebrow">Inside EVO</span><div class="d4" style="margin-top:6px">${esc(title)}</div>${sub ? `<div class="small">${esc(sub)}</div>` : ''}</div><a class="btn sm primary" href="/register">Register</a></div></div>`, 'vid');
  }
  window.EVOvideo = videoModal;

  /* ---------- pop panels (menu / sign-in) ---------- */
  function setupPops() {
    const scrim = document.createElement('div'); scrim.className = 'pop-scrim'; document.body.appendChild(scrim);
    const closeAll = () => { $$('.pop.open').forEach(p => p.classList.remove('open')); $$('[data-pop]').forEach(b => b.setAttribute('aria-expanded', 'false')); scrim.classList.remove('on'); };
    $$('[data-pop]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault(); const p = $('#' + b.dataset.pop); if (!p) return; const was = p.classList.contains('open'); closeAll();
      if (!was) { p.classList.add('open'); b.setAttribute('aria-expanded', 'true'); scrim.classList.add('on'); Snd.open(); }
    }));
    scrim.addEventListener('click', closeAll);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); closeModal(); closeBot(); } });
    $$('.pop a').forEach(a => a.addEventListener('click', closeAll));
  }

  /* ---------- nav: hide on scroll down, colour by section ---------- */
  function setupNav() {
    const nav = $('.nav'); if (!nav) return; let last = 0;
    const update = () => {
      const y = window.scrollY;
      nav.classList.toggle('hide', y > 240 && y > last + 4 && !$('.pop.open'));
      if (y < last - 4 || y < 240) nav.classList.remove('hide');
      last = y;
      const probe = document.elementsFromPoint(window.innerWidth / 2, 40).find(el => el.closest && el.closest('[data-tone]') && !el.closest('.nav'));
      const host = probe ? probe.closest('[data-tone]') : null;
      const dark = document.documentElement.dataset.theme === 'dark'; const tone = host ? ((!dark && host.dataset.toneLight) || host.dataset.tone) : (document.body.dataset.tone || 'paper'); nav.classList.toggle('on-paper', !dark && tone === 'paper');
    };
    update(); window.addEventListener('scroll', update, { passive: true }); window.__navUpdate = update;
  }

  /* ---------- reveals ---------- */
  function setupReveal() {
    $$('.split-l').forEach(el => { if (el.dataset.done) return; el.dataset.done = 1;
      const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w)); else { const s = document.createElement('span'); s.className = 'w'; s.innerHTML = `<span>${esc(w)}</span>`; frag.appendChild(s); } });
        c.replaceWith(frag); } else if (c.nodeType === 1 && !c.classList.contains('w')) walk(c); }); };
      walk(el); $$('.w>span', el).forEach((s, i) => s.style.transitionDelay = (i * 0.045) + 's'); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('[data-rv],.split-l,.shot').forEach(el => {
      const r = el.getBoundingClientRect(); if (r.top < innerHeight * .95 && r.bottom > 0 && el.closest('.hero,.phero,.auth')) { el.classList.add('in'); return; }
      io.observe(el);
    });
    $$('[data-rv-group]').forEach(g => $$('[data-rv]', g).forEach((el, i) => el.style.transitionDelay = (i * 0.08) + 's'));
  }

  /* ---------- smooth scroll ---------- */
  function setupScroll() {
    if (!window.Lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.4 });
    window.__lenis = lenis;
    if (window.gsap && window.ScrollTrigger) { gsap.registerPlugin(ScrollTrigger); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length < 2) return; const t = $(id); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); }));
  }

  /* ---------- campus tiles / events ---------- */
  function setupTiles() {
    $$('.tile[data-video],.ev[data-video]').forEach(t => {
      const src = t.dataset.video; let v = null;
      const hover = matchMedia('(hover:hover)').matches;
      if (hover && t.classList.contains('tile')) {
        t.addEventListener('mouseenter', () => { if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = src; t.insertBefore(v, t.firstChild.nextSibling); }
          v.play().then(() => t.classList.add('playing')).catch(() => {}); Snd.tick(); });
        t.addEventListener('mouseleave', () => { if (v) { v.pause(); t.classList.remove('playing'); } });
      }
      t.addEventListener('click', () => videoModal(src, t.dataset.title || '', t.dataset.sub || ''));
      t.setAttribute('tabindex', '0'); t.setAttribute('role', 'button');
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } });
    });
    $$('[data-faculty]').forEach(el => { el.setAttribute('tabindex', el.getAttribute('tabindex') || '0');
      el.addEventListener('click', e => { if (e.target.closest('a[href]:not([data-faculty])')) return; e.preventDefault(); facultyModal(el.dataset.faculty); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter') facultyModal(el.dataset.faculty); }); });
    $$('[data-rail]').forEach(ctl => { const rail = $(ctl.dataset.rail); if (!rail) return;
      $$('button', ctl).forEach(b => b.addEventListener('click', () => { const w = rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width + 18 : 320; rail.scrollBy({ left: (b.dataset.dir === 'prev' ? -1 : 1) * w, behavior: 'smooth' }); })); });
    // drag-to-scroll rails on desktop
    $$('.rail,.life').forEach(r => { let d = false, x0, s0, moved = false;
      r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; d = true; moved = false; x0 = e.clientX; s0 = r.scrollLeft; });
      addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; r.scrollLeft = s0 - dx; });
      addEventListener('pointerup', () => { d = false; });
      r.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); });
  }

  /* ---------- chatbot (compact panel) ---------- */
  let botEl, botBtn;
  const closeBot = () => { if (botEl && botEl.classList.contains('open')) { botEl.classList.remove('open'); botBtn.setAttribute('aria-expanded', 'false'); Snd.close(); } };
  function setupBot() {
    botBtn = document.createElement('button'); botBtn.className = 'bot-btn'; botBtn.setAttribute('aria-label', 'Ask EVO'); botBtn.setAttribute('aria-expanded', 'false');
    botBtn.innerHTML = I.chat + '<span class="badge"></span>';
    botEl = document.createElement('div'); botEl.className = 'bot'; botEl.setAttribute('role', 'dialog'); botEl.setAttribute('aria-label', 'EVO assistant');
    botEl.innerHTML = `<div class="bot-h"><div class="av"><img src="/assets/img/evo-mark.webp" alt=""></div><div><b>Ask EVO</b><small>Answers from EVO’s own pages</small></div><button class="ib" aria-label="Close">${I.close}</button></div>
      <div class="bot-m" aria-live="polite"></div>
      <div class="bot-q"></div>
      <form class="bot-f"><label class="sr" for="bot-in">Your question</label><input id="bot-in" autocomplete="off" placeholder="Ask about subjects, teachers, timings…"><button aria-label="Send">${I.send}</button></form>`;
    document.body.append(botBtn, botEl);
    const m = $('.bot-m', botEl), q = $('.bot-q', botEl), f = $('.bot-f', botEl), inp = $('input', botEl);
    const say = (html, who = 'b') => { const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; m.appendChild(d); m.scrollTop = m.scrollHeight; };
    const chips = list => { q.innerHTML = list.map(c => `<button type="button">${c}</button>`).join(''); };
    const fac = C.faculty || [];
    const T = n => fac.find(x => x.id === n);
    const reply = text => {
      const s = text.toLowerCase();
      const has = (...w) => w.some(x => s.includes(x));
      for (const f of fac) { const k = [f.subject.toLowerCase(), f.name.toLowerCase().split(' ').slice(-1)[0], f.name.toLowerCase().split(' ')[0]];
        if (f.id === 'arsalan') k.push('pak', 'pakistan', 'history', 'geography', 'am ');
        if (f.id === 'zaid') k.push('math', 'maths');
        if (f.id === 'osama') k.push('econobuz');
        if (f.id === 'daniyal') k.push('econ');
        if (has(...k)) return `<b>${esc(f.subject)}</b> is taught by <b>${esc(f.short)}</b>${f.founder ? ' (co-founder)' : ''}. ${esc(f.bio)}<br><a href="#" data-fac="${f.id}">Open his profile</a>`; }
      if (has('where', 'location', 'address', 'map', 'bahadurabad', 'campus')) return `EVO’s campus is in <b>${esc(C.area)}</b>. Message the front desk for the pin: <a href="${wa('Assalam-o-Alaikum, please share EVO Institute’s location.')}" target="_blank" rel="noopener">WhatsApp ${esc(C.phone)}</a>, or see the <a href="/contact">visit page</a>.`;
      if (has('fee', 'price', 'cost', 'charges')) return `Fees are shared directly by the front desk, per subject and batch. <a href="${wa('Assalam-o-Alaikum, please share the fee details for EVO Institute.')}" target="_blank" rel="noopener">Ask on WhatsApp</a>.`;
      if (has('morning')) return `EVO is launching an <b>O Level Morning Program</b>: one structured day with all O Level subjects, regular assessments, past papers and an academic desk, plus sports and activities, so students aren’t stuck between school, academy and assignments. <a href="/programmes#morning">Read more</a>.`;
      if (has('online', 'nexgen', 'zoom')) return `Online classes run through <b>NexGen-Ed</b>, EVO’s online partner. WhatsApp <a href="${wa('Assalam-o-Alaikum, I want to ask about online classes at NexGen-Ed.', true)}" target="_blank" rel="noopener">${esc(C.onlinePhone)}</a>.`;
      if (has('register', 'admission', 'enrol', 'enroll', 'join', 'apply')) return `You can register in a few steps on the <a href="/register">registration page</a> (it writes the WhatsApp message for you), or fill EVO’s <a href="${C.googleForm}" target="_blank" rel="noopener">official form</a>.`;
      if (has('timing', 'time', 'schedule', 'days', 'when')) return `Published timings: <b>English</b> with Sir Xahid Anwar, Fri 6:00 pm and Sat 2:00 pm. <b>Economics online</b> (Sir Daniyal Aslam): O Level/IGCSE Mon, Wed, Fri 7:15–8:00 pm. For other batches, <a href="${wa('Assalam-o-Alaikum, please share the class timings.')}" target="_blank" rel="noopener">ask the front desk</a>.`;
      if (has('checker', ' ai', 'ai ', 'mark my', 'check my')) return `The <a href="/ai-checker">AI checker</a> marks a typed answer or photos of your working the way a Cambridge mark scheme would: the mark, what earned it, what was missed and a model answer.`;
      if (has('portal', 'login', 'sign in', 'demo', 'parent', 'attendance', 'result')) return `There are three portals: <a href="/portal">students</a>, <a href="/parent">parents</a> and <a href="/teachers">teachers</a>. Want to try it? <a href="/register#demo">Create a demo student account</a> and you’ll be signed straight in.`;
      if (has('junior', 'grade', 'class 1', 'kids')) return `EVO’s signage lists <b>Junior (Grade 1–9)</b> alongside O and A Levels. <a href="${wa('Assalam-o-Alaikum, I want to ask about the Junior (Grade 1–9) classes.')}" target="_blank" rel="noopener">Ask about Junior batches</a>.`;
      if (has('subject', 'teacher', 'faculty', 'sir ')) return 'Subjects and teachers: ' + fac.map(f => `<a href="#" data-fac="${f.id}">${esc(f.subject)} · ${esc(f.short)}</a>`).join(', ') + '. Physics and Chemistry are taught too; ask the front desk for those batches.';
      if (has('sport', 'trip', 'event', 'futsal', 'tournament')) return `Life at EVO: the Titan Sports Fest 4.0 trophy, an indoor table-tennis and foosball tournament, futsal team training, field trips and more. <a href="/campus#life">See it</a>.`;
      if (has('hi', 'hello', 'salam', 'aoa', 'hey')) return 'Wa alaikum assalam! Ask me about subjects, teachers, timings, the Morning Program, online classes or registration.';
      return `I’m not sure about that one. The front desk can answer it: <a href="${wa('Assalam-o-Alaikum, ' + text)}" target="_blank" rel="noopener">send it on WhatsApp</a>.`;
    };
    let greeted = false;
    const open = () => { botEl.classList.add('open'); botBtn.setAttribute('aria-expanded', 'true'); $('.badge', botBtn) && $('.badge', botBtn).remove(); Snd.open();
      if (!greeted) { greeted = true; say('Assalam-o-Alaikum! I’m EVO’s assistant. What would you like to know?'); chips(['Subjects & teachers', 'Timings', 'Morning Program', 'Online classes', 'Location', 'Register', 'Try the portal']); }
      setTimeout(() => inp.focus(), 250); };
    botBtn.addEventListener('click', () => botEl.classList.contains('open') ? closeBot() : open());
    $('.bot-h .ib', botEl).addEventListener('click', closeBot);
    const ask = t => { if (!t.trim()) return; say(esc(t), 'u'); Snd.tick(); const ty = document.createElement('div'); ty.className = 'msg b typing'; ty.innerHTML = '<i></i><i></i><i></i>'; m.appendChild(ty); m.scrollTop = m.scrollHeight;
      setTimeout(() => { ty.remove(); say(reply(t)); Snd.click(); }, 520); };
    f.addEventListener('submit', e => { e.preventDefault(); ask(inp.value); inp.value = ''; });
    q.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent === 'Try the portal' ? 'portal demo' : b.textContent); });
    m.addEventListener('click', e => { const a = e.target.closest('[data-fac]'); if (a) { e.preventDefault(); facultyModal(a.dataset.fac); } });
    $$('[data-bot]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(); }));
  }


  /* ---------- 3D card systems: tilt + sheen, raked deck, arc wheel ---------- */
  function setupFX() {
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    $$('[data-tilt]').forEach(el => {
      if (!el.querySelector(':scope > .sheen')) { const s = document.createElement('span'); s.className = 'sheen'; el.appendChild(s); }
      if (!fine) return;
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(1100px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg) translateZ(6px)`; el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%'); });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.deck').forEach(d => { [...d.children].forEach((c, i) => c.style.setProperty('--i', i));
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { d.classList.add('in'); setTimeout(() => d.classList.add('set'), 1400); io.disconnect(); } }), { threshold: .25 }); io.observe(d); });
    $$('.wheel').forEach(w => {
      const t = w.querySelector('.wt'), items = [...t.children], n = items.length; if (!n) return;
      const cs = getComputedStyle(w), ww = parseFloat(cs.getPropertyValue('--ww')) || 300;
      const cyl = w.hasAttribute('data-cyl'), full = cyl || n >= 8, step = full ? 360 / n : 22, r = Math.round((ww / 2 + 30) / Math.tan(step * Math.PI / 360));
      let rot = 0, target = 0, drag = false, x0 = 0, r0 = 0, moved = false, idle = 0, vis = false;
      const minR = 0, maxR = (n - 1) * step;
      t.style.transform = cyl ? `translateZ(${-r + 60}px) rotateX(-6deg)` : `translateZ(${-r}px)`;
      const layout = () => { let best = null, bd = 1e9;
        items.forEach((el, i) => { const a = i * step - rot, ad = Math.abs(((a % 360) + 540) % 360 - 180);
          el.style.transform = `rotateY(${a}deg) translateZ(${r}px)`;
          const far = full ? ad : Math.abs(a);
          if (cyl) { el.style.opacity = String(.22 + .78 * Math.pow(1 - far / 180, 1.6)); el.style.filter = `blur(${Math.min(3, far / 50)}px) brightness(${1 - far / 260})`; el.style.pointerEvents = far > 30 ? 'none' : ''; }
          else { el.style.opacity = far > 80 ? 0 : String(1 - far / 110); el.style.filter = `blur(${Math.min(4, far / 18)}px)`; el.style.pointerEvents = far > 60 ? 'none' : ''; } if (far < bd) { bd = far; best = el; } });
        items.forEach(el => el.classList.toggle('front', el === best)); if (best !== w.__front) { w.__front = best; w.dispatchEvent(new CustomEvent('front', { detail: { i: items.indexOf(best), n, el: best } })); } };
      const tick = () => { if (!drag) { if (vis && performance.now() - idle > 3500) target += full ? .04 : 0; if (!full) target = Math.max(minR, Math.min(maxR, target)); }
        rot += (target - rot) * .09; layout(); requestAnimationFrame(tick); };
      new IntersectionObserver(es => vis = es[0].isIntersecting).observe(w);
      w.addEventListener('pointerdown', e => { drag = true; moved = false; x0 = e.clientX; r0 = target; idle = performance.now(); });
      addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) moved = true; target = r0 - dx * (step / ww) * 1.1; });
      addEventListener('pointerup', () => { if (!drag) return; drag = false; idle = performance.now(); target = Math.round(target / step) * step; if (!full) target = Math.max(minR, Math.min(maxR, target)); });
      w.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); return; } const el = e.target.closest('.wt > *'); if (el && !el.classList.contains('front')) { e.stopPropagation(); e.preventDefault(); target = items.indexOf(el) * step; idle = performance.now(); } }, true);
      const ctl = document.querySelector(`[data-wheel="#${w.id}"]`); if (ctl) $$('button', ctl).forEach(b => b.addEventListener('click', () => { target = Math.round(target / step) * step + (b.dataset.dir === 'prev' ? -step : step); if (!full) target = Math.max(minR, Math.min(maxR, target)); idle = performance.now(); }));
      if (!full) { target = rot = Math.floor((n - 1) / 2) * step; }
      layout(); tick();
    });
  }

  /* ---------- cookie note ---------- */
  function setupCookie() {
    if (store.get('evo-cookie', false)) return;
    const c = document.createElement('div'); c.className = 'cookie card';
    c.innerHTML = `<span class="eyebrow">No tracking</span><p>This site only remembers your sound setting and, if you try the portal, your demo account on this device.</p><div class="btn-row"><button class="btn sm primary" data-ok>Okay</button><button class="btn sm ghost" data-snd>Sound off</button></div>`;
    document.body.appendChild(c); upgradeButtons(c); setTimeout(() => c.classList.add('on'), 1600);
    c.addEventListener('click', e => { if (e.target.closest('[data-snd]')) { if (Snd.on) Snd.toggle(); } if (e.target.closest('button')) { store.set('evo-cookie', true); c.remove(); } });
  }

  /* ---------- global sound hooks ---------- */
  function setupSounds() {
    $$('.snd').forEach(b => b.addEventListener('click', () => { const on = Snd.toggle(); toast(on ? 'Sound on' : 'Sound off', 1400); }));
    document.addEventListener('click', e => { if (e.target.closest('.btn,.ib,.opt,.tabs button,.side nav button,.app-dock button,summary')) Snd.click(); });
    let lastHover = null;
    document.addEventListener('pointerover', e => { const b = e.target.closest('.btn,.links a,.pop-list a'); if (b && b !== lastHover && e.pointerType === 'mouse') { lastHover = b; Snd.tick(); } });
  }

  /* ---------- fill config values ---------- */
  function fillConfig() {
    $$('[data-c]').forEach(el => { const v = C[el.dataset.c]; if (v) el.textContent = v; else if (el.dataset.hideEmpty !== undefined) el.remove(); });
    $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa || '', a.dataset.online !== undefined); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-tel]').forEach(a => { const n = a.dataset.tel === 'online' ? C.onlinePhone : a.dataset.tel === '2' ? C.phone2 : C.phone; a.href = 'tel:+92' + n.replace(/\D/g, '').replace(/^0/, ''); });
    $$('[data-form]').forEach(a => { a.href = C.googleForm; a.target = '_blank'; a.rel = 'noopener'; });
    $$('.yr').forEach(e => e.textContent = new Date().getFullYear());
  }

  document.addEventListener('DOMContentLoaded', () => {
    upgradeButtons(); fillConfig(); setupPops(); setupNav(); setupScroll(); setupReveal(); setupTiles(); setupFX(); setupBot(); setupSounds(); setupCookie();
    document.documentElement.classList.add('ready');
    const pre = document.getElementById('pre');
    if (pre) { const go = () => { pre.classList.add('done'); try { sessionStorage.setItem('evo-pre', '1'); } catch (e) {} setTimeout(() => pre.remove(), 1300); };
      if (document.readyState !== 'loading') setTimeout(go, 650); else addEventListener('DOMContentLoaded', () => setTimeout(go, 650)); setTimeout(go, 1500); }
  });
  window.EVOstore = store; window.EVOesc = esc;
})();

/* ---------- liquid cursor reveal: [data-reveal="top image"] over a base image ---------- */
(() => {
  const els = document.querySelectorAll('[data-reveal]'); if (!els.length) return;
  els.forEach(el => {
    const top = new Image(); top.src = el.dataset.reveal;
    const cv = document.createElement('canvas'), mk = document.createElement('canvas'); cv.className = 'rv-cv'; el.appendChild(cv);
    const g = cv.getContext('2d'), m = mk.getContext('2d');
    const blobs = Array.from({ length: 9 }, (_, i) => ({ x: -999, y: -999, r: 115 - i * 8 }));
    let W = 0, H = 0, mx = -999, my = -999, inside = false, vis = false, raf = 0, auto = 0, power = 0;
    const size = () => { const r = el.getBoundingClientRect(), d = Math.min(devicePixelRatio, 1.5); W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); mk.width = W >> 1; mk.height = H >> 1; };
    size(); addEventListener('resize', size);
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * W; my = (e.clientY - r.top) / r.height * H; inside = true; });
    el.addEventListener('pointerleave', () => { inside = false; });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) loop(); }).observe(el);
    function loop() {
      if (!vis) { raf = 0; return; }
      if (!inside) { auto += .012; mx = W * (.5 + .3 * Math.cos(auto)); my = H * (.5 + .25 * Math.sin(auto * 1.7)); }
      power += ((inside ? 1 : .55) - power) * .06;
      let px = mx, py = my;
      blobs.forEach((b, i) => { const k = i ? .32 : .5; if (b.x < -900) { b.x = px; b.y = py; } b.x += (px - b.x) * k; b.y += (py - b.y) * k; px = b.x; py = b.y; });
      const s = W / 900;
      m.clearRect(0, 0, mk.width, mk.height); m.filter = 'blur(10px)'; m.fillStyle = '#000';
      blobs.forEach((b, i) => { m.beginPath(); m.arc(b.x / 2, b.y / 2, Math.max(6, b.r * s * power * (1 + .08 * Math.sin(performance.now() / 300 + i))) * 1.6, 0, 7); m.fill(); });
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
      if (top.complete && top.naturalWidth) { const ir = top.naturalWidth / top.naturalHeight, cr = W / H; let dw = W, dh = H, dx = 0, dy = 0; if (ir > cr) { dw = H * ir; dx = (W - dw) / 2; } else { dh = W / ir; dy = (H - dh) / 2; } g.drawImage(top, dx, dy, dw, dh); }
      g.globalCompositeOperation = 'destination-in'; g.filter = 'contrast(1)'; g.drawImage(mk, 0, 0, W, H);
      raf = requestAnimationFrame(loop);
    }
  });
})();

/* ---------- themed scroll rail (replaces the native page scrollbar) ---------- */
(() => {
  if (matchMedia('(hover:none)').matches) return;
  const r = document.createElement('div'); r.className = 'srail'; r.innerHTML = '<i></i><b></b>'; r.setAttribute('aria-hidden', 'true'); document.body.appendChild(r);
  const th = r.firstChild, lab = r.lastChild; let hideT = 0, drag = false, y0 = 0, s0 = 0;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const upd = () => { const H = r.clientHeight, m = max(); if (m <= 0) { r.style.display = 'none'; return; } r.style.display = '';
    const h = Math.max(46, H * innerHeight / document.documentElement.scrollHeight), p = scrollY / m;
    th.style.height = h + 'px'; th.style.top = (p * (H - h)) + 'px'; lab.style.top = (p * (H - h) + h / 2) + 'px'; lab.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
    r.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(() => !drag && r.classList.remove('on'), 1200); };
  const to = y => { const m = max(); y = Math.max(0, Math.min(m, y)); window.__lenis ? window.__lenis.scrollTo(y, { immediate: drag }) : scrollTo(0, y); };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); setTimeout(upd, 400);
  r.addEventListener('pointerdown', e => { const b = r.getBoundingClientRect(); if (e.target !== th) { to((e.clientY - b.top) / b.height * max()); return; }
    drag = true; r.classList.add('drag'); y0 = e.clientY; s0 = scrollY; r.setPointerCapture(e.pointerId); e.preventDefault(); });
  r.addEventListener('pointermove', e => { if (!drag) return; const H = r.clientHeight, h = th.offsetHeight; to(s0 + (e.clientY - y0) / (H - h) * max()); });
  r.addEventListener('pointerup', () => { drag = false; r.classList.remove('drag'); upd(); });
})();

/* ================= v3 components ================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.EVO || {}, esc = window.EVOesc || (x => x), snd = t => window.EVOSnd && EVOSnd[t] && EVOSnd[t]();
  const lockOn = () => { document.documentElement.style.overflow = 'hidden'; window.__lenis && window.__lenis.stop(); };
  const lockOff = () => { document.documentElement.style.overflow = ''; window.__lenis && window.__lenis.start(); };

  /* any [data-video] button outside tiles opens the video modal */
  document.addEventListener('click', e => { const b = e.target.closest('button[data-video],a[data-video]'); if (!b || b.closest('.tile,.ev')) return; e.preventDefault(); window.EVOvideo && EVOvideo(b.dataset.video, b.dataset.title || '', b.dataset.sub || ''); });

  /* ---------- wheel caption (name + counter + progress) ---------- */
  $$('[data-wheel-info]').forEach(info => {
    const w = $(info.dataset.wheelInfo); if (!w) return;
    const fac = C.faculty || [];
    const upd = ({ i, n, el }) => { const id = el && (el.dataset.faculty || (el.querySelector('[data-faculty]') || {}).dataset?.faculty); const f = fac.find(x => x.id === id) || fac[i] || {};
      info.querySelector('.wi-n').textContent = String(i + 1).padStart(2, '0'); info.querySelector('.wi-of').textContent = '/ ' + String(n).padStart(2, '0');
      info.querySelector('b').textContent = f.short || ''; info.querySelector('small').textContent = [f.role, (f.levels || []).join(' · ')].filter(Boolean).join(' — ');
      info.querySelector('.wi-bar i').style.transform = `scaleX(${(i + 1) / n})`; info.classList.remove('flip'); void info.offsetWidth; info.classList.add('flip'); };
    w.addEventListener('front', e => upd(e.detail));
    if (w.__front) { const items = [...w.querySelectorAll('.wt > *')]; upd({ i: items.indexOf(w.__front), n: items.length, el: w.__front }); }
  });

  /* ---------- level sheets (full-screen) ---------- */
  const LV = {
    olevel: { t: 'O Level', s: 'Cambridge O Level', k: 'o', img: '/assets/img/campus/classroom.webp' },
    igcse: { t: 'IGCSE', s: 'Cambridge IGCSE', k: 'ig', img: '/assets/img/photos/maths-class.webp' },
    alevel: { t: 'A Level', s: 'Cambridge AS & A Level', k: 'a', img: '/assets/img/photos/lecture-hall.webp' },
    junior: { t: 'Junior', s: 'Grade 1 to 9', k: null, img: '/assets/img/photos/facade-dusk.webp' }
  };
  let sheet = null;
  function openLevel(id) {
    const L = LV[id]; if (!L) return; const fac = C.faculty || [];
    const rows = L.k ? (C.subjects || []).filter(x => x[L.k]).map(x => { const t = fac.find(f => f.id === x.t);
      return `<li><span class="ls-s">${esc(x.s.replace(' (A Level, new syllabus)', ''))}</span><span class="ls-c">${esc(x[L.k] === '✓' ? 'new syllabus' : x[L.k])}</span><span class="ls-t">${t ? `<button data-faculty="${t.id}">${t.photo ? `<img src="${t.photo}" alt="">` : ''}${esc(t.short)}</button>` : '<em>Front desk confirms</em>'}</span></li>`; }).join('')
      : '<li><span class="ls-s">Junior classes</span><span class="ls-c">Grade 1–9</span><span class="ls-t"><em>Listed on EVO’s signage</em></span></li><li><span class="ls-s">Batches &amp; timings</span><span class="ls-c">—</span><span class="ls-t"><em>Shared by the front desk</em></span></li>';
    sheet = document.createElement('div'); sheet.className = 'lsheet';
    sheet.innerHTML = `<div class="ls-bg"><img src="${L.img}" alt=""></div><div class="ls-in">
      <button class="ls-x" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
      <div class="ls-head"><span class="eyebrow">Programme · ${esc(L.s)}</span><h2 class="d1">${esc(L.t)}<span class="it o">.</span></h2><p class="lead">${L.k ? 'Every subject EVO teaches at this level, with its Cambridge syllabus code and the teacher who takes it. Tap a teacher for the profile.' : 'Junior classes for Grade 1 to 9 run at EVO. The front desk shares batches and timings.'}</p>
      <div class="btn-row"><a class="btn primary" href="/register">Register for ${esc(L.t)}</a><a class="btn glass" data-wa="Assalam-o-Alaikum, I want to ask about ${esc(L.t)} at EVO." href="#">Ask on WhatsApp</a></div></div>
      <ul class="ls-list"><li class="ls-h"><span>Subject</span><span>Code</span><span>Taught by</span></li>${rows}</ul></div>`;
    document.body.appendChild(sheet); lockOn(); snd('open');
    sheet.querySelectorAll('[data-wa]').forEach(a => { a.href = window.EVOwa(a.dataset.wa); a.target = '_blank'; });
    requestAnimationFrame(() => sheet.classList.add('on'));
    const close = () => { sheet.classList.remove('on'); snd('close'); lockOff(); const s0 = sheet; setTimeout(() => s0.remove(), 700); sheet = null; removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', key);
    sheet.addEventListener('click', e => { if (e.target.closest('.ls-x')) close(); const f = e.target.closest('[data-faculty]'); if (f) { close(); setTimeout(() => window.EVOfaculty && EVOfaculty(f.dataset.faculty), 350); } });
  }
  window.EVOlevel = openLevel;
  document.addEventListener('click', e => { const b = e.target.closest('[data-level]'); if (b) { e.preventDefault(); openLevel(b.dataset.level); } });

  /* ---------- fanned gallery (Life at EVO) ---------- */
  const fan = $('#fan');
  if (fan) {
    const SETS = [
      { label: 'Events', items: [['/assets/img/campus/trophy.webp', 'Titan Sports Fest 4.0 · champions', '/assets/video/trophy.mp4'], ['/assets/img/campus/foosball.webp', 'EVO Indoor Sports Tournament'], ['/assets/img/campus/futsal.webp', 'EVO’s futsal team', '/assets/video/futsal.mp4'], ['/assets/img/campus/bbq.webp', 'Management BBQ night', '/assets/video/bbq.mp4'], ['/assets/img/photos/test-day.webp', 'Test day']] },
      { label: 'Classes', items: [['/assets/img/photos/lecture-hall.webp', 'A full lecture room'], ['/assets/img/photos/maths-class.webp', 'Mathematics'], ['/assets/img/photos/physics-class.webp', 'Physics'], ['/assets/img/photos/accounting-class.webp', 'Accounting'], ['/assets/img/campus/classroom.webp', 'Projector classrooms', '/assets/video/classroom.mp4'], ['/assets/img/photos/boardroom-osama.webp', 'The boardroom']] },
      { label: 'Campus', items: [['/assets/img/photos/facade-dusk.webp', 'EVO | NexGen-Ed at dusk'], ['/assets/img/campus/games-real.webp', 'The game zone'], ['/assets/img/campus/courtyard.webp', 'The courtyard', '/assets/video/courtyard.mp4'], ['/assets/img/campus/prayer.webp', 'Prayer area', '/assets/video/prayer.mp4'], ['/assets/img/campus/study-room.webp', 'Silent study room', '/assets/video/study-room.mp4'], ['/assets/img/campus/food.webp', 'Chatakh food spot', '/assets/video/food.mp4']] },
      { label: 'Trips', items: [['/assets/img/campus/drop-tower.webp', 'Field trip · the drop tower', '/assets/video/drop-tower.mp4'], ['/assets/img/campus/coaster.webp', 'Field trip · rides', '/assets/video/coaster.mp4'], ['/assets/img/photos/garden-talk.webp', 'Between classes']] }
    ];
    const ROT = [-6, 4, -2.5, 5, -4, 3, -5], LIFT = [14, -8, 10, -12, 6, -6, 12];
    const tabs = $('#fanTabs'); let cur = 0, list = [], dealt = false;
    const touch = () => matchMedia('(hover: none), (max-width: 760px)').matches;
    SETS.forEach((st, i) => { const b = document.createElement('button'); b.className = 'pick' + (i ? '' : ' on'); b.innerHTML = `${st.label}<span>${st.items.length}</span>`; b.addEventListener('click', () => show(i, true)); tabs.appendChild(b); });
    function render(i) { list = SETS[i].items; const n = list.length; fan.innerHTML = '';
      list.forEach(([src, cap, vid], k) => { const x = n === 1 ? 50 : 12 + k * (76 / (n - 1)); const c = document.createElement('button'); c.className = 'fcard'; c.type = 'button';
        c.style.cssText = `--x:${x}%;--r:${ROT[k % 7]}deg;--y:${LIFT[k % 7]}px;--z:${10 + k}`; c.setAttribute('aria-label', 'Open photo: ' + cap);
        c.innerHTML = `<span class="fc-in"><img src="${src}" alt="${esc(cap)} at EVO Institute" loading="lazy"><span class="fc-cap"><i>${String(k + 1).padStart(2, '0')}</i>${esc(cap)}${vid ? ' <b>▶ clip</b>' : ''}</span></span>`;
        c.addEventListener('click', () => lbOpen(k)); fan.appendChild(c); });
      $('#fanN').textContent = n; }
    function deal() { if (!window.gsap) return; const ins = $$('.fc-in', fan), w = fan.clientWidth, deck = !touch();
      gsap.fromTo(ins, { y: 170, x: (k, el) => deck ? (50 - parseFloat(el.parentNode.style.getPropertyValue('--x'))) / 100 * w : 0, rotation: k => -ROT[k % 7] * 2, opacity: 0 }, { y: 0, x: 0, rotation: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: .07, overwrite: true }); }
    function show(i, anim) { if (i === cur && dealt) return; $$('.pick', tabs).forEach((b, k) => b.classList.toggle('on', k === i)); snd('tick');
      const go = () => { cur = i; render(i); if (anim) deal(); }; const ins = $$('.fc-in', fan);
      if (anim && window.gsap && ins.length) gsap.to(ins, { y: 90, opacity: 0, duration: .3, ease: 'power2.in', stagger: .02, onComplete: go }); else go(); }
    render(0);
    fan.addEventListener('pointerover', e => { if (!touch()) fan.classList.toggle('hov', !!e.target.closest('.fcard')); });
    fan.addEventListener('pointerleave', () => fan.classList.remove('hov'));
    const once = new IntersectionObserver(es => { if (es[0].isIntersecting && !dealt) { dealt = true; deal(); once.disconnect(); } }, { threshold: .25 }); once.observe(fan);
    if (window.gsap) gsap.set($$('.fc-in', fan), { opacity: 0, y: 170 });
    /* lightbox */
    const lb = document.createElement('div'); lb.className = 'lbx'; lb.hidden = true;
    lb.innerHTML = `<button class="lb-b lb-x" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l10 10M15 5L5 15"/></svg></button><button class="lb-b lb-p" aria-label="Previous"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4l-6 6 6 6"/></svg></button><figure><img alt=""><figcaption><span class="c"></span><span class="n"></span><button class="btn sm primary lb-v" hidden>Play the clip</button></figcaption></figure><button class="lb-b lb-n" aria-label="Next"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 4l6 6-6 6"/></svg></button>`;
    document.body.appendChild(lb); let gi = 0;
    const lbShow = i => { gi = (i + list.length) % list.length; const [src, cap, vid] = list[gi]; const im = lb.querySelector('img'); im.classList.remove('in'); im.src = src; im.alt = cap; im.onload = () => im.classList.add('in');
      lb.querySelector('.c').textContent = cap; lb.querySelector('.n').textContent = (gi + 1) + ' / ' + list.length; const v = lb.querySelector('.lb-v'); v.hidden = !vid; v.dataset.v = vid || ''; };
    const lbOpen = i => { lb.hidden = false; lockOn(); snd('open'); lbShow(i); };
    const lbClose = () => { lb.hidden = true; lockOff(); snd('close'); };
    lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lb-x')) lbClose(); if (e.target.closest('.lb-p')) lbShow(gi - 1); if (e.target.closest('.lb-n')) lbShow(gi + 1);
      const v = e.target.closest('.lb-v'); if (v) { const [, cap] = list[gi]; lbClose(); window.EVOvideo && EVOvideo(v.dataset.v, cap, 'EVO Institute'); } });
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') lbShow(gi + 1); if (e.key === 'ArrowLeft') lbShow(gi - 1); });
  }

  /* ---------- sticky scroll scenes: Morning Program zoom-in, More-than-classes zoom-out ---------- */
  const scenes = $$('.mp2,.zoomout');
  if (scenes.length) {
    const tick = () => { scenes.forEach(sc => { const r = sc.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); sc.style.setProperty('--p', p.toFixed(4));
      if (sc.classList.contains('mp2')) { const step = p < .14 ? 1 : p < .28 ? 2 : p < .42 ? 3 : p < .56 ? 4 : 5; if (sc.dataset.step != step) { sc.dataset.step = step; } }
      else sc.classList.toggle('done', p > .55); }); };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  }
})();


/* ---------- light / dark theme ---------- */
(() => {
  const root = document.documentElement;
  const set = t => { root.setAttribute('data-theme', t); try { localStorage.setItem('evo-theme-v2', t); } catch (e) {} const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#120e0b' : '#17140f'; window.__navUpdate && window.__navUpdate(); window.EVOSnd && EVOSnd.tick && EVOSnd.tick(); };
  if (!root.getAttribute('data-theme')) root.setAttribute('data-theme', 'light');
  document.addEventListener('click', e => { if (e.target.closest('[data-theme-btn],.thm,.thm-row')) { const cur = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.classList.add('theme-anim'); set(cur); setTimeout(() => root.classList.remove('theme-anim'), 700); } });
})();

/* ---------- floating dock: step aside when a button passes under it ---------- */
(() => {
  const d = document.querySelector('.dock'); if (!d) return;
  requestAnimationFrame(() => setTimeout(() => d.classList.add('ready'), 600));
  let raf = 0;
  const check = () => { raf = 0; const r = d.getBoundingClientRect(); if (!r.width) return; d.style.pointerEvents = 'none';
    const pts = []; for (let i = 0; i <= 5; i++) for (let j = 0; j <= 2; j++) pts.push([r.left + 4 + (r.width - 8) * i / 5, r.top + 2 + (r.height - 4) * j / 2]);
    const hit = pts.some(([x, y]) => { const el = document.elementFromPoint(x, y); return el && el.closest('.btn,a,button,input,textarea,select,.opt,label,.dv-hud,.tour-map,.tour-ui,.ex-rooms,.hero-meta,.drive,.mp2-title') && !el.closest('.dock'); });
    d.style.pointerEvents = ''; d.classList.toggle('yield', hit); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true }); setTimeout(check, 1200);
})();

/* ---------- torn paper edges between sections of different paper ---------- */
(() => {
  const skip = el => el.matches('.tour,.drive,.mp2,.zoomout,.explore,[data-app] *');
  const kind = el => { const bg = getComputedStyle(el).backgroundImage; return bg.includes('brown-tile') ? 'brown' : bg.includes('latte-tile') ? 'latte' : bg.includes('paper-tile') ? 'paper' : 'other'; };
  const run = () => {
    document.querySelectorAll('.tear').forEach(t => t.remove());
    const list = [...document.querySelectorAll('main > section, main > div > section, footer.foot2')].filter(s => s.offsetHeight > 40);
    let prev = null;
    list.forEach(s => { const k = skip(s) ? 'other' : kind(s);
      if (prev && k !== 'other' && k !== prev) { const t = document.createElement('span'); t.className = 'tear ' + (k === 'paper' ? '' : k); t.setAttribute('aria-hidden', 'true'); s.prepend(t); }
      prev = k; });
  };
  run();
  new MutationObserver(() => requestAnimationFrame(run)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
