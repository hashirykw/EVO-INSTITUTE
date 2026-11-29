/* EVO Institute · 3D model of the Bahadurabad campus at night.
   Built from the real façade: brick ground floor, cream upper storey with the
   sloped parapet and "EVO | NEXGEN-ED" letters, teal uplights, white LED edges,
   the backlit INSTITUTE sign band, lattice gate, courtyard umbrellas and table tennis.
   Built by Nexlyr Solutions. */
import * as THREE from '/assets/vendor/three.module.min.js';

const TAU = Math.PI * 2;

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

function brickTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a3530'; g.fillRect(0, 0, w, h);
    const bh = 32, bw = 96;
    for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) {
      const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh;
      const l = rnd(30, 42), s = rnd(38, 52), hue = rnd(8, 18);
      g.fillStyle = `hsl(${hue} ${s}% ${l}%)`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x + 2, y + 2, bw - 4, 4);
    }
  }, [3, 1.4]);
}
function pavingTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#8d8e96'; g.fillRect(0, 0, w, h);
    const s = 128;
    for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) { g.fillStyle = `hsl(230 6% ${rnd(52, 60)}%)`; g.fillRect(x + 3, y + 3, s - 6, s - 6); }
    g.fillStyle = '#5d5e66';
    for (let x = 0; x < w; x += s) { g.fillRect(x - 5, 0, 10, h); g.fillRect(0, x - 5, w, 10); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd(150, 220)},${rnd(150, 210)},${rnd(150, 200)},.6)`; const t = Math.random() < .5; const p = Math.floor(rnd(0, 4)) * s; g.fillRect(t ? p + rnd(-4, 4) : rnd(0, w), t ? rnd(0, h) : p + rnd(-4, 4), 2, 2); }
  }, [6, 6]);
}
function latticeTex() {
  return canvasTex(512, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#6b3f22'); grd.addColorStop(1, '#4a2914');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a170b'; g.lineWidth = 3;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    // greek-key band
    g.strokeStyle = 'rgba(255,214,170,.55)'; g.lineWidth = 3;
    for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 30, 34); g.lineTo(x + 30, 14); g.lineTo(x + 12, 14); g.lineTo(x + 12, 26); g.lineTo(x + 22, 26); g.stroke(); }
  });
}
function textTex(lines, opt = {}) {
  const { w = 1024, h = 256, bg = null, glow = null } = opt;
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    lines.forEach(L => {
      g.save(); g.font = L.font; g.textAlign = L.align || 'center'; g.textBaseline = 'middle';
      if (L.ls) g.letterSpacing = L.ls + 'px';
      if (L.box) { g.fillStyle = L.box; const m = g.measureText(L.t).width; const bx = (L.align === 'left' ? L.x : L.x - m / 2) - 22; g.fillRect(bx, L.y - L.bh / 2, m + 44, L.bh); }
      if (glow || L.glow) { g.shadowColor = L.glow || glow; g.shadowBlur = L.blur || 28; }
      g.fillStyle = L.c || '#fff'; g.fillText(L.t, L.x, L.y);
      if (L.glow) { g.shadowBlur = (L.blur || 28) / 2; g.fillText(L.t, L.x, L.y); }
      g.restore();
    });
  });
}

export async function mountInstitute(canvas, opts = {}) {
  try { await Promise.all(['500', '600', '700'].map(w => document.fonts.load(w + ' 120px "Barlow Condensed"'))); } catch (e) {}
  const W = () => canvas.clientWidth || canvas.parentElement.clientWidth, H = () => canvas.clientHeight || canvas.parentElement.clientHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(W(), H(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x070920, 60, 120);
  const camera = new THREE.PerspectiveCamera(30, W() / H(), .1, 300);

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0x5d6bc8, 0x1a1214, .72));
  const moon = new THREE.DirectionalLight(0xb8c4ff, 1.15); moon.position.set(-18, 30, 16); moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); moon.shadow.bias = -.0006; moon.shadow.radius = 4;
  scene.add(moon);
  const rimL = new THREE.DirectionalLight(0xff8a3d, .55); rimL.position.set(20, 8, -20); scene.add(rimL);

  const root = new THREE.Group(); scene.add(root);
  const model = new THREE.Group(); root.add(model);

  /* ---------- materials ---------- */
  const M = {
    plinth: new THREE.MeshStandardMaterial({ color: 0x141a52, roughness: .55, metalness: .35 }),
    plinthTop: new THREE.MeshStandardMaterial({ map: pavingTex(), roughness: .9, metalness: 0 }),
    brick: new THREE.MeshStandardMaterial({ map: brickTex(), roughness: .92 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xe9e2d2, roughness: .82 }),
    creamDark: new THREE.MeshStandardMaterial({ color: 0xcfc6b2, roughness: .85 }),
    navy: new THREE.MeshStandardMaterial({ color: 0x0d1033, roughness: .45, metalness: .4 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1b2a7a, roughness: .15, metalness: .6, emissive: 0x0a1240, emissiveIntensity: .6 }),
    warm: new THREE.MeshStandardMaterial({ color: 0xffd3a0, emissive: 0xffb26b, emissiveIntensity: 1.6, roughness: .6 }),
    led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e6, emissiveIntensity: 3.2 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xf06408, emissive: 0xf06408, emissiveIntensity: 2.2 }),
    wood: new THREE.MeshStandardMaterial({ map: latticeTex(), roughness: .7 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: .7, metalness: .2 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x8b90a8, roughness: .35, metalness: .85 }),
    ttBlue: new THREE.MeshStandardMaterial({ color: 0x1f4fbf, roughness: .45 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: .8, flatShading: true }),
    leaf2: new THREE.MeshStandardMaterial({ color: 0x3e8a45, roughness: .8, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x6b5a45, roughness: .9 }),
    canopy: new THREE.MeshStandardMaterial({ color: 0x15151c, roughness: .8, side: THREE.DoubleSide }),
    grass: new THREE.MeshStandardMaterial({ color: 0x2c5a32, roughness: 1 })
  };
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = model, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  /* ---------- plinth (diorama base) ---------- */
  const R = 15.5;
  add(new THREE.CylinderGeometry(R, R + .6, 1.4, 96), M.plinth, 0, -.7, 0);
  const top = add(new THREE.CylinderGeometry(R - .05, R - .05, .06, 96), M.plinthTop, 0, .03, 0); top.castShadow = false;
  const ring = add(new THREE.TorusGeometry(R + .05, .045, 8, 160), M.orange, 0, .02, 0, model, false); ring.rotation.x = Math.PI / 2;
  const ring2 = add(new THREE.TorusGeometry(R + .62, .03, 8, 160), new THREE.MeshBasicMaterial({ color: 0x6f7cff, transparent: true, opacity: .5 }), 0, -1.4, 0, model, false); ring2.rotation.x = Math.PI / 2;
  // grass beds
  [[-10.8, 3.2, 5, 6], [10.6, -5.5, 5.2, 5], [-6, -10.2, 10, 2.4]].forEach(([x, z, w, d]) => add(box(w, .22, d), M.grass, x, .14, z));

  /* ---------- building ---------- */
  const B = new THREE.Group(); model.add(B); B.position.set(0, 0, -3.2);
  const BW = 14, BD = 9, G = 4.2, U = 3.8;
  // ground floor: brick sides + back, recessed front
  add(box(BW, G, BD), M.brick, 0, G / 2, 0, B);
  // upper storey cream
  add(box(BW + .3, U, BD + .3), M.cream, 0, G + U / 2, 0, B);
  // floor band
  add(box(BW + .6, .28, BD + .6), M.creamDark, 0, G + .05, 0, B);
  // roof slab + parapet
  add(box(BW + .5, .35, BD + .5), M.creamDark, 0, G + U + .17, 0, B);
  // sloped parapet front (the façade gable)
  const sh = new THREE.Shape();
  sh.moveTo(-7.4, 0); sh.lineTo(7.4, 0); sh.lineTo(7.4, 1.0); sh.lineTo(1.6, 1.0); sh.lineTo(-3.2, 3.2); sh.lineTo(-7.4, 3.2); sh.lineTo(-7.4, 0);
  const gable = add(new THREE.ExtrudeGeometry(sh, { depth: BD + .5, bevelEnabled: false }), M.cream, 0, G + U, -BD / 2 - .25, B);
  // LED strips along parapet edge (front + sides)
  const ledPts = [[-7.45, 3.25], [-3.2, 3.25], [1.6, 1.05], [7.45, 1.05]];
  for (let i = 0; i < ledPts.length - 1; i++) {
    const [x1, y1] = ledPts[i], [x2, y2] = ledPts[i + 1], len = Math.hypot(x2 - x1, y2 - y1);
    const s = add(box(len + .05, .07, .07), M.led, (x1 + x2) / 2, G + U + (y1 + y2) / 2, BD / 2 + .3, B, false);
    s.rotation.z = Math.atan2(y2 - y1, x2 - x1);
  }
  add(box(.07, .07, BD + .5), M.led, -7.45, G + U + 3.25, 0, B, false);
  add(box(.07, .07, BD + .5), M.led, 7.45, G + U + 1.05, 0, B, false);
  add(box(BW + .9, .06, .06), M.led, 0, G + .2, BD / 2 + .32, B, false);
  // EVO | NEXGEN-ED letters (backlit: glow plane + dark letters)
  const lettersGlow = textTex([{ t: 'EVO | NEXGEN-ED', x: 512, y: 128, font: '600 150px "Barlow Condensed"', c: '#ffffff', glow: '#ffffff', blur: 40, ls: 10 }], { w: 1024, h: 256 });
  const lettersFace = textTex([{ t: 'EVO | NEXGEN-ED', x: 512, y: 128, font: '600 150px "Barlow Condensed"', c: '#1a1d3a', ls: 10 }], { w: 1024, h: 256 });
  const slope = Math.atan2(1.0 - 3.2, 1.6 + 3.2);
  const lg = add(new THREE.PlaneGeometry(6.6, 1.65), new THREE.MeshBasicMaterial({ map: lettersGlow, transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), -.75, G + U + 1.38, BD / 2 + .27, B, false);
  const lf = add(new THREE.PlaneGeometry(6.3, 1.58), new THREE.MeshStandardMaterial({ map: lettersFace, transparent: true, roughness: .4, metalness: .6, depthWrite: false }), -.75, G + U + 1.38, BD / 2 + .3, B, false);
  lg.rotation.z = lf.rotation.z = slope;
  // upper windows: the "ii" slits + side windows
  [[-6.1], [-5.3]].forEach(([x]) => { add(box(.42, 2.4, .1), M.glass, x, G + 1.95, BD / 2 + .2, B); add(box(.42, .42, .1), M.glass, x, G + 3.55, BD / 2 + .2, B); });
  [[2.5], [5.2]].forEach(([x]) => { add(box(1.9, 1.5, .12), M.warm, x, G + 1.9, BD / 2 + .2, B, false); add(box(2.1, .12, .3), M.creamDark, x, G + 1.1, BD / 2 + .3, B); });
  for (let i = 0; i < 3; i++) { add(box(.12, 1.4, 1.7), M.warm, BW / 2 + .2, G + 1.9, -2.6 + i * 2.7, B, false); add(box(.12, 1.6, .9), M.warm, -BW / 2 - .2, G + 1.9, -2.6 + i * 2.7, B, false); }
  for (let i = 0; i < 3; i++) add(box(.12, 1.6, 1.4), M.warm, BW / 2 + .02, 2.3, -2.6 + i * 2.7, B, false);

  // sign band over the entrance: EVO INSTITUTE | A LEVELS | JUNIOR (GRADE 1–9) + NEX GEN-ED panel
  const signTex = canvasTex(2048, 256, (g, w, h) => {
    g.fillStyle = '#0b0d22'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1340c8'; g.fillRect(60, 40, 200, 176); g.font = '700 150px "Barlow Condensed"'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EVO', 160, 130);
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 34; g.font = '500 150px "Barlow Condensed"'; g.letterSpacing = '38px'; g.textAlign = 'left'; g.fillText('INSTITUTE', 320, 112); g.restore();
    g.font = '600 46px "Barlow Condensed"'; g.textAlign = 'center';
    const chip = (t, x, c, tc) => { const m = g.measureText(t).width + 50; g.fillStyle = c; g.beginPath(); g.roundRect(x - m / 2, 196, m, 48, 24); g.fill(); g.fillStyle = tc; g.fillText(t, x, 222); };
    chip('O LEVELS', 470, '#1a55e6', '#fff'); chip('A LEVELS', 760, '#1a55e6', '#fff'); chip('JUNIOR (GRADE 1–9)', 1140, '#f3c98c', '#5a2a00');
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(1480, 30, 4, 196);
    g.fillStyle = '#1340c8'; g.fillRect(1560, 18, 300, 222);
    g.font = '700 74px "Barlow Condensed"'; g.textAlign = 'left'; g.fillStyle = '#fff';
    g.fillText('NEX', 1600, 66); g.fillText('GEN', 1600, 132); g.fillText('-ED', 1600, 198);
    g.fillStyle = '#f06408'; g.fillRect(1600, 120, 44, 10); g.fillRect(1600, 186, 30, 10);
  });
  signTex.anisotropy = 8;
  const sign = add(box(12.6, 1.6, .5), [M.navy, M.navy, M.navy, M.navy, new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: .9, roughness: .5 }), M.navy], 0, G - 1.05, BD / 2 + .55, B);
  add(box(13.2, .12, 1.2), M.navy, 0, G - 1.95, BD / 2 + .65, B);
  // canopy downlights
  [-4.5, -1.5, 1.5, 4.5].forEach(x => { const d = add(new THREE.CylinderGeometry(.16, .16, .05, 16), M.led, x, G - 2.03, BD / 2 + .65, B, false); });
  // gate (lattice) with brick pillars
  add(box(9.2, 2.15, .25), M.wood, 0, 1.08, BD / 2 + .15, B);
  add(box(.9, 2.6, .9), M.brick, -5.2, 1.3, BD / 2 + .3, B); add(box(.9, 2.6, .9), M.brick, 5.2, 1.3, BD / 2 + .3, B);
  add(box(14.2, .3, .3), M.creamDark, 0, 2.3, BD / 2 + .35, B);
  // rooftop: water tank + railing
  add(new THREE.CylinderGeometry(.7, .7, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0x2a62c9, roughness: .5 }), 5.4, G + U + 1.58, -2.6, B);

  /* ---------- courtyard ---------- */
  const fairy = new THREE.MeshBasicMaterial({ color: 0xffd8a0, toneMapped: false });
  function umbrella(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); model.add(g);
    add(new THREE.CylinderGeometry(.06, .06, 3, 8), M.metal, 0, 1.5, 0, g);
    const c = add(new THREE.ConeGeometry(2.3, .9, 8, 1, true), M.canopy, 0, 3.05, 0, g);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; add(new THREE.SphereGeometry(.05, 6, 6), fairy, Math.cos(a) * 2.2, 2.62, Math.sin(a) * 2.2, g, false); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(new THREE.SphereGeometry(.04, 6, 6), fairy, Math.cos(a) * 1.2, 2.98, Math.sin(a) * 1.2, g, false); }
    add(new THREE.CylinderGeometry(.75, .75, .07, 24), new THREE.MeshStandardMaterial({ color: 0x8a3b24, roughness: .6 }), 0, .78, 0, g);
    add(new THREE.CylinderGeometry(.08, .08, .75, 8), M.dark, 0, .4, 0, g);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; const ch = add(box(.75, .8, .7), M.dark, Math.cos(a) * 1.35, .4, Math.sin(a) * 1.35, g); ch.rotation.y = -a; add(box(.75, .7, .12), M.dark, Math.cos(a) * 1.7, .95, Math.sin(a) * 1.7, g).rotation.y = -a + Math.PI / 2; }
    const pl = new THREE.PointLight(0xffb36b, 7, 7, 1.6); pl.position.set(0, 2.4, 0); g.add(pl);
  }
  umbrella(-8.6, 6.4); umbrella(-4.2, 8.8);
  // table tennis
  const tt = new THREE.Group(); tt.position.set(5.4, 0, 7.4); tt.rotation.y = .35; model.add(tt);
  add(box(2.74, .06, 1.52), M.ttBlue, 0, .78, 0, tt); add(box(2.74, .065, .02), M.white, 0, .78, 0, tt); add(box(.02, .065, 1.52), M.white, 0, .78, 0, tt);
  add(box(.02, .17, 1.6), new THREE.MeshStandardMaterial({ color: 0x111111, transparent: true, opacity: .7 }), 0, .9, 0, tt);
  [[-1.2, -.6], [1.2, -.6], [-1.2, .6], [1.2, .6]].forEach(([x, z]) => add(box(.06, .75, .06), M.dark, x, .38, z, tt));
  // second table in the side courtyard
  const tt2 = tt.clone(); tt2.position.set(10.4, 0, 1.2); tt2.rotation.y = 1.4; model.add(tt2);
  // foosball
  const fb = new THREE.Group(); fb.position.set(9.6, 0, 6.2); fb.rotation.y = -.5; model.add(fb);
  add(box(1.4, .45, .8), M.dark, 0, .82, 0, fb); add(box(1.3, .05, .7), new THREE.MeshStandardMaterial({ color: 0x2f8a46 }), 0, 1.06, 0, fb);
  for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(.015, .015, 1.4, 6), M.metal, -.55 + i * .22, 1.08, 0, fb).rotation.x = Math.PI / 2;
  [[-.6, -.32], [.6, -.32], [-.6, .32], [.6, .32]].forEach(([x, z]) => add(box(.08, .6, .08), M.dark, x, .3, z, fb));

  // palms + shrubs
  function palm(x, z, h = 6) {
    const g = new THREE.Group(); g.position.set(x, 0, z); model.add(g);
    const tr = add(new THREE.CylinderGeometry(.12, .2, h, 8), M.trunk, 0, h / 2, 0, g); tr.rotation.z = rnd(-.08, .08);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const l = add(new THREE.ConeGeometry(.35, 2.6, 4), i % 2 ? M.leaf : M.leaf2, Math.cos(a) * 1.05, h - .1, Math.sin(a) * 1.05, g); l.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); }
  }
  function shrub(x, z, s = 1) { const m = add(new THREE.IcosahedronGeometry(.75 * s, 0), Math.random() < .5 ? M.leaf : M.leaf2, x, .55 * s, z); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); }
  palm(-11.6, 1.6, 6.4); palm(-12.4, 4.4, 5.2); palm(11.8, -6.6, 6.8); palm(-7.8, -9.8, 5.6);
  [[-9.6, 1.8], [-12.8, 6.2], [-10.4, 9.6], [12.3, -3.6], [9.4, -7.6], [-2.4, -10.2], [-4.5, -9.6], [3.8, -10.6], [6.2, 10.8], [12.6, 4.2]].forEach(([x, z]) => shrub(x, z, rnd(.8, 1.3)));
  // boundary wall with lights
  const wallM = new THREE.MeshStandardMaterial({ color: 0xd8cfbb, roughness: .9 });
  for (let i = 0; i < 40; i++) { const a = -0.55 + i / 40 * 3.0 + Math.PI * .55; const x = Math.cos(a) * (R - .6), z = Math.sin(a) * (R - .6);
    if (z < -6) { const w = add(box(1.4, 1.2, .3), wallM, x, .6, z); w.rotation.y = -a + Math.PI / 2; } }
  // lamp posts
  [[-2.2, 11.2], [7.6, 11.6], [12.6, -1.2]].forEach(([x, z]) => {
    add(new THREE.CylinderGeometry(.06, .08, 3.6, 8), M.dark, x, 1.8, z);
    add(new THREE.SphereGeometry(.2, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe2b8, toneMapped: false }), x, 3.7, z, model, false);
    const p = new THREE.PointLight(0xffc98a, 5, 8, 1.7); p.position.set(x, 3.6, z); model.add(p);
  });

  /* ---------- façade lighting: teal uplights + warm entrance ---------- */
  const teal = new THREE.SpotLight(0x37e0c4, 260, 26, .62, .55, 1.4); teal.position.set(-1, .4, 9.5); teal.target.position.set(-1, 9, 1.4); model.add(teal, teal.target);
  const teal2 = new THREE.SpotLight(0x37e0c4, 150, 22, .5, .6, 1.4); teal2.position.set(10, .4, 2); teal2.target.position.set(7, 8, -2); model.add(teal2, teal2.target);
  const gateL = new THREE.PointLight(0xffc18a, 14, 10, 1.6); gateL.position.set(0, 1.6, 3.2); model.add(gateL);
  const signL = new THREE.PointLight(0xffffff, 6, 7, 1.8); signL.position.set(0, 3.3, 3.2); model.add(signL);

  /* ---------- hotspots (campus page) ---------- */
  const hot = (opts.hotspots || []).map(h => ({ ...h, v: new THREE.Vector3(...h.pos) }));

  /* ---------- camera rig + interaction ---------- */
  const target = new THREE.Vector3(0, 3.6, 0);
  let yaw = opts.yaw ?? -.42, pitch = opts.pitch ?? .32, vel = 0, dist = opts.dist ?? 52, auto = opts.auto !== false;
  let dragging = false, px = 0, py = 0, lastMove = 0, mx = 0, my = 0;
  const place = () => {
    const d = dist * (W() < 700 ? 1.18 : 1);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d + target.y, Math.cos(yaw) * Math.cos(pitch) * d);
    camera.lookAt(target.x + (opts.offsetX || 0), target.y, target.z);
  };
  const down = e => { dragging = true; px = e.clientX; py = e.clientY; vel = 0; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); };
  const move = e => { const r = canvas.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - .5); my = ((e.clientY - r.top) / r.height - .5);
    if (!dragging) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
    yaw -= dx * .006; vel = -dx * .006; pitch = Math.min(.9, Math.max(.08, pitch + dy * .003)); lastMove = performance.now(); };
  const up = () => { dragging = false; };
  canvas.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  canvas.addEventListener('wheel', e => { if (!opts.zoom) return; e.preventDefault(); dist = Math.min(70, Math.max(30, dist + e.deltaY * .03)); }, { passive: false });

  /* ---------- loop ---------- */
  let visible = true, raf = 0, t0 = performance.now();
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }, { threshold: 0 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) loop(); });
  function resize() { const w = W(), h = H(); if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  window.addEventListener('resize', resize);
  const tmp = new THREE.Vector3();
  function loop() {
    raf = 0; if (!visible || document.hidden) return;
    const t = (performance.now() - t0) / 1000;
    if (!dragging) { vel *= .95; yaw += vel; if (auto && performance.now() - lastMove > 2500) yaw += .0018; }
    root.position.y = Math.sin(t * .8) * .18;
    root.rotation.x = my * .04; root.rotation.z = -mx * .025;
    ring.material.emissiveIntensity = 1.8 + Math.sin(t * 2) * .5;
    place(); renderer.render(scene, camera);
    if (hot.length && opts.onHot) { const rect = canvas.getBoundingClientRect(); hot.forEach(h => { tmp.copy(h.v); model.localToWorld(tmp); tmp.project(camera); opts.onHot(h.id, (tmp.x * .5 + .5) * rect.width, (-tmp.y * .5 + .5) * rect.height, tmp.z < 1); }); }
    raf = requestAnimationFrame(loop);
  }
  resize(); place(); loop();
  canvas.dispatchEvent(new CustomEvent('ready'));
  return { renderer, scene, camera, setYaw: v => { yaw = v; }, spin: v => { vel = v; } };
}
