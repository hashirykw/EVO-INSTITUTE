/* EVO · AI checker workspace. Posts to /api/check (Vercel). Built by Nexlyr Solutions. */
document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const snd = t => window.EVOSnd && EVOSnd[t] && EVOSnd[t](), toast = m => window.EVOtoast && EVOtoast(m);
  const F = $('#ckF'); if (!F) return;
  const files = [];
  const code = $('#ckCode'); try { code.value = localStorage.getItem('evo-code') || ''; } catch (e) {}

  /* modes + inputs */
  const seg = (sel, cb) => document.querySelectorAll(sel + ' button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll(sel + ' button').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v); }));
  let mode = 'practice', input = 'type';
  seg('#ckMode', v => mode = v);
  seg('#ckIn', v => { input = v; $('#ckType').hidden = v !== 'type'; $('#ckPhoto').hidden = v !== 'photo'; });
  $('#ckQinPage').addEventListener('change', e => { $('#ckQ').closest('.fld').style.display = e.target.checked ? 'none' : ''; });

  /* photos → compressed JPEG */
  const drop = $('#ckDrop'), fin = $('#ckFiles'), th = $('#ckThumbs');
  const shrink = f => new Promise(res => { if (f.type === 'application/pdf') { const r = new FileReader(); r.onload = () => res({ type: f.type, data: r.result.split(',')[1], url: null, name: f.name }); r.readAsDataURL(f); return; }
    const img = new Image(); img.onload = () => { const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .82); res({ type: 'image/jpeg', data: u.split(',')[1], url: u }); }; img.src = URL.createObjectURL(f); });
  const add = async list => { for (const f of [...list].slice(0, 6 - files.length)) files.push(await shrink(f)); draw(); };
  const draw = () => { th.innerHTML = files.map((f, i) => `<div style="${f.url ? `background-image:url(${f.url})` : ''}">${f.url ? '' : '<small style="font-size:10px;padding:4px;display:block">PDF</small>'}<button type="button" data-rm="${i}" aria-label="Remove">×</button></div>`).join(''); };
  drop.addEventListener('click', () => fin.click()); fin.addEventListener('change', () => add(fin.files));
  ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); if (ev === 'drop') add(e.dataTransfer.files); }));
  th.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); draw(); } });

  /* render a result */
  const out = $('#ckOut');
  window.EVOrenderCheck = (r, status, sample) => {
    const p = Math.round(r.score / r.max * 100);
    out.innerHTML = `<div class="card pane" style="padding:30px">
      <div class="res-head"><div class="ring" style="--p:${p}"><b>${r.score}<small>/${r.max}</small></b></div><div><span class="eyebrow">${sample ? 'Sample result' : status === 'pending' ? 'Test · waiting for your teacher' : 'Marked'}${r.level ? ' · ' + esc(r.level) : ''}</span><h3 class="d4" style="margin:8px 0 6px">${esc(r.summary)}</h3>${status === 'pending' ? '<p class="small">Your teacher checks this test before it counts. You’ll see the final mark in your portal.</p>' : ''}</div></div>
      <div class="marks">${(r.marks || []).map(m => `<div class="mk-row ${m.awarded ? '' : 'miss'}"><span class="c">${esc(m.code)}</span><div><b>${esc(m.for)}</b><p>${esc(m.comment)}</p></div></div>`).join('')}</div>
      ${(r.lost || []).length ? `<h4 class="d4" style="margin:22px 0 8px;font-size:22px">Where marks went</h4><ul style="margin:0;padding-left:18px">${r.lost.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <h4 class="d4" style="margin:22px 0 8px;font-size:22px">A full-mark answer</h4><div class="ans">${(r.working || []).map(x => esc(x)).join('<br>')}</div>
      <div class="card" style="margin-top:18px;padding:16px 18px;border-radius:12px"><span class="eyebrow">Next time</span><p style="margin:6px 0 0">${esc(r.next_step)}</p></div></div>`;
    window.EVOup && EVOup(out); out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  F.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('#ckGo'), body = { code: code.value.trim(), syllabus: $('#ckSyl').value, max: +$('#ckMax').value || 4, mode, qno: $('#ckRef').value.trim(), question: $('#ckQinPage').checked ? '' : $('#ckQ').value.trim(), questionInPages: $('#ckQinPage').checked, answer: input === 'type' ? $('#ckA').value.trim() : '', files: input === 'photo' ? files.map(f => ({ type: f.type, data: f.data })) : [], name: '' };
    if (!body.code) { toast('Add your class code first'); snd('err'); code.focus(); return; }
    if (input === 'type' ? body.answer.length < 5 : !files.length) { toast(input === 'type' ? 'Type your answer first' : 'Add a photo of your working'); snd('err'); return; }
    try { localStorage.setItem('evo-code', body.code); } catch (er) {}
    btn.classList.add('is-busy'); out.innerHTML = `<div class="card pane" style="padding:30px;text-align:center"><div class="ring" style="--p:30;margin:0 auto 14px;animation:spin 1.6s linear infinite"><b></b></div><p>Marking against the mark scheme…</p></div>`;
    try {
      const r = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.result) { snd('ok'); window.EVOrenderCheck(j.result, j.status); saveToPortal(body, j); }
      else { const why = { not_configured: 'The AI checker is being switched on for EVO. Here is a sample of what you will get.', off: 'The checker is paused right now. Here is a sample result.', bad_code: 'That class code isn’t right. Ask your teacher for this term’s code.', rate: 'You’ve sent a lot of checks this hour. Try again a little later.', too_big: 'Those photos are too large. Try fewer pages.' }[j.error] || 'The checker couldn’t mark that just now. Here is a sample result.';
        snd('err'); toast(why); if (j.error !== 'bad_code' && j.error !== 'rate') window.EVOrenderCheck(SAMPLE, 'final', true); else out.innerHTML = `<div class="card pane"><p>${esc(why)}</p></div>`; }
    } catch (er) { toast('Offline preview: showing a sample result'); window.EVOrenderCheck(SAMPLE, 'final', true); }
    btn.classList.remove('is-busy');
  });
  function saveToPortal(body, j) { try { const db = window.EVODB && EVODB.get(), s = db && EVODB.session('student'); if (!s) return; (db.checks[s.id] = db.checks[s.id] || []).unshift({ id: 'C' + Date.now(), subject: $('#ckSyl').selectedOptions[0].dataset.s, q: body.question || body.qno || 'Uploaded question', mode: body.mode, status: j.status, score: j.result.score, max: j.result.max, date: new Date().toISOString().slice(0, 10) }); EVODB.save(db); } catch (e) {} }

  const SAMPLE = { readable: true, score: 3, max: 4, level: '', summary: 'Two clear reasons, one developed well. The second needed a chain of effects for the fourth mark.',
    marks: [{ code: '+1', awarded: true, for: 'Identifies brand loyalty', comment: '“customers stay with the brand they trust” — a valid reason demand is inelastic.' }, { code: '+1', awarded: true, for: 'Develops it', comment: 'Explains that a price rise causes only a small fall in quantity demanded.' },
      { code: '+1', awarded: true, for: 'Few close substitutes', comment: 'Correctly links a lack of substitutes to inelastic demand.' }, { code: '0', awarded: false, for: 'Develops the second reason', comment: 'Needed to say why buyers will not switch, e.g. no equally prestigious alternative.' }],
    lost: ['The substitutes point was stated but not explained, so the development mark was not given.'],
    working: ['Demand for a luxury good can be price inelastic because buyers are loyal to the brand, so a rise in price causes a proportionately smaller fall in quantity demanded.', 'There are few close substitutes for a prestige brand, so consumers do not switch when its price rises; the status attached to it cannot be found elsewhere.'],
    next_step: 'For every “explain” mark, add one “so…” or “because…” that shows the effect.' };
  $('#ckSample') && $('#ckSample').addEventListener('click', () => window.EVOrenderCheck(SAMPLE, 'final', true));
});
