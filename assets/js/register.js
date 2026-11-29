/* EVO · register page: admission wizard, demo account, teacher application. */
document.addEventListener('DOMContentLoaded', () => {
  const C = window.EVO || {}, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const wa = window.EVOwa, snd = t => window.EVOSnd && EVOSnd[t] && EVOSnd[t](), toast = m => window.EVOtoast && EVOtoast(m);
  const FAC = C.faculty || [], tName = id => (FAC.find(f => f.id === id) || {}).short;
  const q = new URLSearchParams(location.search);

  /* tabs */
  const tabs = $('.reg-tabs'), ink = tabs.querySelector('.ink');
  const show = id => { $$('.reg-pane').forEach(p => p.classList.toggle('on', p.id === id)); tabs.querySelectorAll('button').forEach((b, i) => { const on = b.dataset.t === id; b.classList.toggle('on', on); if (on) { ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translateX(${b.offsetLeft}px)`; } }); };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(b.dataset.t); history.replaceState(null, '', '#' + b.dataset.t); } });
  show(['demo', 'teach'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'admit');
  addEventListener('resize', () => show($('.reg-pane.on').id));

  /* admission wizard */
  const subs = (C.subjects || []).map(s => ({ s: s.s, t: s.t }));
  $('#subOpts').innerHTML = subs.map((x, i) => `<label class="opt"><input type="checkbox" name="sub" value="${x.s}" ${q.get('teacher') && x.t === q.get('teacher') ? 'checked' : ''}><span>${x.s}${x.t ? ' · ' + tName(x.t) : ''}</span></label>`).join('');
  if (q.get('program') === 'morning') document.querySelector('input[name=level][value="O Level Morning Program"]').checked = true;
  let step = 1; const steps = $$('.stp'), lis = $$('.stepper li'), F = $('#admitF');
  const sum = () => { const lv = F.querySelector('[name=level]:checked').value, ss = [...F.querySelectorAll('[name=sub]:checked')].map(x => x.value), md = F.querySelector('[name=mode]:checked').value;
    const lines = ['Assalam-o-Alaikum, I would like to register at EVO Institute.', '', 'Student: ' + F.name.value, 'Level: ' + lv, 'Subjects: ' + (ss.join(', ') || 'to discuss'), 'Mode: ' + md];
    if (F.school.value) lines.push('School: ' + F.school.value); if (F.parent.value) lines.push('Parent/guardian: ' + F.parent.value); lines.push('WhatsApp: ' + F.phone.value); if (F.note.value) lines.push('', F.note.value);
    return lines.join('\n'); };
  const render = () => { steps.forEach(s => s.classList.toggle('on', +s.dataset.s === step)); lis.forEach((l, i) => { l.classList.toggle('on', i + 1 === step); l.classList.toggle('done', i + 1 < step); });
    $('#rBack').style.visibility = step > 1 ? 'visible' : 'hidden'; $('#rNext').style.display = step < 5 ? '' : 'none';
    if (step === 5) { const t = sum(); $('#rSum').textContent = t; $('#rSend').href = wa(t); } };
  const valid = () => { if (step === 2 && !F.querySelector('[name=sub]:checked')) { toast('Pick at least one subject'); snd('err'); return false; }
    if (step === 4) { let ok = true; ['name', 'phone'].forEach(n => { const f = F[n].closest('.fld'), bad = !F[n].value.trim(); f.classList.toggle('err', bad); if (bad) ok = false; }); if (!ok) snd('err'); return ok; } return true; };
  $('#rNext').addEventListener('click', () => { if (!valid()) return; step = Math.min(5, step + 1); render(); window.EVOup && EVOup(); });
  $('#rBack').addEventListener('click', () => { step = Math.max(1, step - 1); render(); });
  $('#rSend').addEventListener('click', () => { snd('ok'); toast('Opening WhatsApp…'); });
  render();

  /* demo account */
  const dSubs = ['Mathematics', 'Business', 'Economics', 'Pakistan Studies', 'English Language', 'Accounting', 'Physics', 'Chemistry'];
  $('#dSubs').innerHTML = dSubs.map((s, i) => `<label class="opt"><input type="checkbox" value="${s === 'English Language' ? 'English' : s}" ${i < 3 ? 'checked' : ''}><span>${s}</span></label>`).join('');
  $('#demoF').addEventListener('submit', e => {
    e.preventDefault(); const n = $('#dN'), f = n.closest('.fld'); if (!n.value.trim()) { f.classList.add('err'); snd('err'); return; } f.classList.remove('err');
    const subjects = [...$('#dSubs').querySelectorAll('input:checked')].map(x => x.value); if (!subjects.length) { toast('Pick at least one subject'); snd('err'); return; }
    const r = window.EVOcreateDemo({ name: n.value.trim(), level: $('#dL').value, subjects });
    snd('ok');
    $('#demoOut').innerHTML = `<span class="eyebrow" style="color:#ffb27a">Your demo account</span><div class="list" style="margin-top:14px">
      <div class="it" style="border-color:rgba(255,255,255,.1)"><span class="ico">ID</span><div><b>${r.id}</b><small style="color:#aeb3cf">Student ID</small></div><span></span></div>
      <div class="it" style="border-color:rgba(255,255,255,.1)"><span class="ico">PW</span><div><b>${r.pass}</b><small style="color:#aeb3cf">Password</small></div><span></span></div>
      <div class="it" style="border-color:rgba(255,255,255,.1)"><span class="ico">P</span><div><b>${r.pid} · ${r.ppass}</b><small style="color:#aeb3cf">Parent ID &amp; password</small></div><span></span></div></div>
      <a class="btn primary block" href="/portal" style="margin-top:18px">Open my portal</a><a class="btn glass block" href="/parent" style="margin-top:8px">See the parent view</a>`;
    window.EVOup && EVOup($('#demoOut'));
    toast('Account created. You are signed in.');
  });

  /* teacher application */
  $('#teachF').addEventListener('submit', e => {
    e.preventDefault(); let ok = true; ['tN', 'tP', 'tS'].forEach(id => { const i = $('#' + id), f = i.closest('.fld'), bad = !i.value.trim(); f.classList.toggle('err', bad); if (bad) ok = false; });
    if (!ok) { snd('err'); return; }
    const lv = [...document.querySelectorAll('[name=tl]:checked')].map(x => x.value).join(', '), md = [...document.querySelectorAll('[name=tm]:checked')].map(x => x.value).join(', ');
    const t = ['Assalam-o-Alaikum, I would like to teach at EVO Institute.', '', 'Name: ' + $('#tN').value, 'Subject: ' + $('#tS').value, 'Levels: ' + (lv || '—'), 'Can teach: ' + (md || '—'), 'Years teaching: ' + ($('#tY').value || '—'), 'WhatsApp: ' + $('#tP').value, '', $('#tX').value].join('\n');
    window.open(wa(t), '_blank'); snd('ok'); toast('Opening WhatsApp with your application');
  });
});
