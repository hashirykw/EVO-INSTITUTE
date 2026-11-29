document.addEventListener('DOMContentLoaded', () => {
  const f = document.getElementById('ctF'); if (!f) return;
  f.addEventListener('submit', e => { e.preventDefault(); let ok = true;
    ['cN', 'cM'].forEach(id => { const i = document.getElementById(id), b = !i.value.trim(); i.closest('.fld').classList.toggle('err', b); if (b) ok = false; });
    if (!ok) { window.EVOSnd && EVOSnd.err && EVOSnd.err(); return; }
    const ab = f.querySelector('[name=ab]:checked').value, online = ab === 'Online classes';
    const t = `Assalam-o-Alaikum, this is ${cN.value.trim()} (${cW.value.toLowerCase()}).\nAbout: ${ab}\n\n${cM.value.trim()}`;
    window.open(window.EVOwa(t, online), '_blank'); window.EVOSnd && EVOSnd.ok && EVOSnd.ok(); window.EVOtoast && EVOtoast('Opening WhatsApp…'); });
});
