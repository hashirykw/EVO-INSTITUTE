/* EVO Institute · the campus in 3D, with a scroll-driven tour inside.
   Outside: the real night façade (brick ground floor, cream upper storey, sloped parapet,
   EVO | NEXGEN-ED letters, teal uplights, LED edges, INSTITUTE sign band, lattice gate).
   Inside: rooms styled from EVO's reels. The building opens like a map and the camera
   flies room to room. Built by Nexlyr Solutions. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/assets/vendor/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from '/assets/vendor/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from '/assets/vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '/assets/vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '/assets/vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '/assets/vendor/jsm/postprocessing/OutputPass.js';
import { GTAOPass } from '/assets/vendor/jsm/postprocessing/GTAOPass.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------ textures */
function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const T = {
  brick: () => tex(512, 512, (g, w, h) => { g.fillStyle = '#4a3530'; g.fillRect(0, 0, w, h); const bh = 32, bw = 96;
    for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh; g.fillStyle = `hsl(${rnd(8, 18)} ${rnd(38, 52)}% ${rnd(30, 42)}%)`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); } }, [3, 1.4]),
  paving: () => tex(512, 512, (g, w, h) => { g.fillStyle = '#8f877c'; g.fillRect(0, 0, w, h); const s = 128;
    for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) { g.fillStyle = `hsl(30 7% ${rnd(38, 43)}%)`; g.fillRect(x + 2, y + 2, s - 4, s - 4); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(255,240,220,${rnd(0, .05)})`; g.fillRect(x + rnd(0, s), y + rnd(0, s), 2, 2); } }
    g.fillStyle = '#2f2a25'; for (let x = 0; x < w; x += s) { g.fillRect(x - 2, 0, 4, h); g.fillRect(0, x - 2, w, 4); } }, [8, 8]),
  lattice: () => tex(512, 256, (g, w, h) => { g.fillStyle = '#2b1a10'; g.fillRect(0, 0, w, h); for (let y = 52; y < h; y += 9) { g.fillStyle = `hsl(24 38% ${rnd(14, 20)}%)`; g.fillRect(0, y, w, 7); }
    g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, 50); g.strokeStyle = '#2a170b'; g.lineWidth = 3; for (let x = 0; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = 'rgba(255,214,170,.55)'; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 30, 34); g.lineTo(x + 30, 14); g.lineTo(x + 12, 14); g.lineTo(x + 12, 26); g.lineTo(x + 22, 26); g.stroke(); } }),
  tiles: (c1 = '#d8d2c4', c2 = '#cfc8b8', rep = [4, 3]) => tex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2);
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, rep),
  wood: (rep = [3, 3], base = '#7a4b2c') => tex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${rnd(.04, .16)})`; g.fillRect(0, y, w, 30); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + 30, w, 2);
      for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(255,220,180,${rnd(.03, .08)})`; g.beginPath(); g.moveTo(0, y + rnd(2, 28)); g.bezierCurveTo(w / 3, y + rnd(0, 30), 2 * w / 3, y + rnd(0, 30), w, y + rnd(2, 28)); g.stroke(); } } }, rep),
  carpet: () => tex(512, 512, (g, w, h) => { g.fillStyle = '#6b1022'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd(80, 140)},10,30,.35)`; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); }
    g.fillStyle = '#d8bf8a'; for (let y = 0; y < h; y += 128) { g.fillRect(0, y + 100, w, 7); } }, [2, 2]),
  text: (lines, w = 1024, h = 256, bg = null) => tex(w, h, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    lines.forEach(L => { g.save(); g.font = L.font; g.textAlign = L.align || 'center'; g.textBaseline = 'middle'; if (L.ls) g.letterSpacing = L.ls + 'px';
      if (L.glow) { g.shadowColor = L.glow; g.shadowBlur = L.blur || 28; } g.fillStyle = L.c || '#fff'; g.fillText(L.t, L.x, L.y); if (L.glow) { g.shadowBlur = (L.blur || 28) / 2; g.fillText(L.t, L.x, L.y); } g.restore(); }); }),
  screen: (title, sub) => tex(1024, 576, (g, w, h) => { g.fillStyle = '#f5f6fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#1340c8'; g.fillRect(0, 0, w, 70);
    g.font = '600 44px "Barlow Condensed"'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(title, 30, 36);
    g.fillStyle = '#16194a'; g.font = '500 34px Poppins'; g.fillText(sub, 40, 130);
    g.fillStyle = '#d8d1c5'; for (let i = 0; i < 6; i++) g.fillRect(40, 190 + i * 56, rnd(420, 880), 18);
    g.fillStyle = '#f06408'; g.fillRect(40, 190, 120, 18); })
};

/* ------------------------------------------------------------------ the tour (rooms + camera) */
export const STOPS = [
  { id: 'gate', floor: 'out', label: 'The entrance', short: 'Entrance' },
  { id: 'lobby', floor: 'g', label: 'Front desk', short: 'Front desk' },
  { id: 'prayer', floor: 'g', label: 'Prayer area', short: 'Prayer' },
  { id: 'room1', floor: 'g', label: 'Room 1 · Lecture room', short: 'Room 1' },
  { id: 'room5', floor: 'u', label: 'Room 5 · Lecture hall', short: 'Room 5' },
  { id: 'study', floor: 'u', label: 'Silent study room', short: 'Study' },
  { id: 'board', floor: 'u', label: 'The boardroom', short: 'Boardroom' },
  { id: 'games', floor: 'out', label: 'Game zone', short: 'Games' },
  { id: 'food', floor: 'out', label: 'Chatakh · food spot', short: 'Chatakh' }
];

export async function createCampus(canvas, opts = {}) {
  try { await Promise.all(['500', '600', '700'].map(w => document.fonts.load(w + ' 120px "Barlow Condensed"')).concat(document.fonts.load('500 40px Poppins'), document.fonts.load('600 40px Poppins'))); } catch (e) {}
  const mobile = () => (canvas.clientWidth || innerWidth) < 760;
  const W = () => canvas.clientWidth || canvas.parentElement.clientWidth, H = () => canvas.clientHeight || canvas.parentElement.clientHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile() ? 1.35 : 1.5));
  renderer.setSize(W(), H(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2e2219, 80, 170);
  const BG_DARK = tex(1024, 1024, (g, w, h) => { const r = g.createRadialGradient(w * .66, h * .3, 10, w * .5, h * .55, w * .8); r.addColorStop(0, '#7a4a26'); r.addColorStop(.3, '#4a3424'); r.addColorStop(.65, '#33251b'); r.addColorStop(1, '#261c15'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    const hz = g.createLinearGradient(0, h * .55, 0, h); hz.addColorStop(0, 'rgba(238,106,18,0)'); hz.addColorStop(.5, 'rgba(238,106,18,.07)'); hz.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hz; g.fillRect(0, 0, w, h);
    for (let x = 0; x <= w; x += 17) { g.fillStyle = x % 85 === 0 ? 'rgba(255,226,190,.09)' : 'rgba(255,226,190,.04)'; g.fillRect(x, 0, 1, h); g.fillRect(0, x, w, 1); }
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,236,214,${rnd(.05, .3)})`; const s = rnd(.6, 1.4); g.fillRect(rnd(0, w), rnd(0, h * .5), s, s); } });
  const BG_LIGHT = tex(1024, 1024, (g, w, h) => { const r = g.createRadialGradient(w * .66, h * .28, 10, w * .5, h * .55, w * .85); r.addColorStop(0, '#ffffff'); r.addColorStop(.35, '#ffffff'); r.addColorStop(.7, '#fafafa'); r.addColorStop(1, '#f2f2f2'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    const sun = g.createRadialGradient(w * .7, h * .26, 0, w * .7, h * .26, w * .35); sun.addColorStop(0, 'rgba(255,255,255,0)'); sun.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sun; g.fillRect(0, 0, w, h);
    for (let x = 0; x <= w; x += 17) { g.fillStyle = x % 85 === 0 ? 'rgba(0,0,0,.06)' : 'rgba(0,0,0,.025)'; g.fillRect(x, 0, 1, h); g.fillRect(0, x, w, 1); }
  });
  scene.background = BG_DARK;
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;
  const camera = new THREE.PerspectiveCamera(32, W() / H(), .35, 260);
  let composer = null, bloom = null;
  if (!mobile()) {
    const rt = new THREE.WebGLRenderTarget(W(), H(), { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
    try { var ao = new GTAOPass(scene, camera, W(), H()); ao.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 }); ao.blendIntensity = .9; composer.addPass(ao); } catch (e) { console.warn('AO off', e); }
    bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), .26, .45, .92); composer.addPass(bloom); composer.addPass(new OutputPass()); }

  /* lights */
  const hemi = new THREE.HemisphereLight(0xffe6cc, 0x2a1f16, .5); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xffcf9e, 1.75); moon.position.set(-24, 20, 18); moon.castShadow = true; moon.shadow.mapSize.set(mobile() ? 1024 : 4096, mobile() ? 1024 : 4096);
  Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); moon.shadow.bias = -.00025; moon.shadow.normalBias = .03; moon.shadow.radius = 5; scene.add(moon);
  const rim = new THREE.DirectionalLight(0xff8a3d, .7); rim.position.set(20, 8, -20); scene.add(rim);
  let isDark = null;
  const applyTheme = () => { const d = document.documentElement.getAttribute('data-theme') === 'dark'; if (d === isDark) return; isDark = d;
    scene.background = d ? BG_DARK : null; renderer.setClearColor(0xffffff, 0); scene.fog.color.set(d ? 0x2e2219 : 0xf4f4f4);
    renderer.toneMappingExposure = d ? 1.02 : 1.12;
    hemi.color.set(d ? 0xffe6cc : 0xfff6ea); hemi.groundColor.set(d ? 0x2a1f16 : 0x8a7a66);
    moon.color.set(d ? 0xffcf9e : 0xfff1dc); moon.intensity = d ? 1.75 : 2.6; rim.intensity = d ? .7 : .35;
    scene.environmentIntensity = d ? .3 : .55;
    if (bloom) { bloom.strength = d ? .26 : .1; bloom.threshold = d ? .92 : .97; } };
  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const indoor = new THREE.AmbientLight(0xfff1dc, 0); scene.add(indoor);

  const root = new THREE.Group(); scene.add(root);
  const model = new THREE.Group(); root.add(model);
  const shell = new THREE.Group(); const ground = new THREE.Group(); const upper = new THREE.Group(); const outside = new THREE.Group();
  const B = new THREE.Group(); B.position.set(0, 0, -3.2); model.add(B, outside); B.add(shell, ground, upper);

  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    plinth: std({ color: 0x1b1814, roughness: .42, metalness: .55 }), plinthTop: std({ map: T.paving(), roughness: .9 }),
    warm: std({ color: 0xffd3a0, emissive: 0xffb26b, emissiveIntensity: 1.6, roughness: .6 }),
    led: std({ color: 0xffffff, emissive: 0xfff4e6, emissiveIntensity: 1.4 }), orange: std({ color: 0xf06408, emissive: 0xf06408, emissiveIntensity: 2.2 }),
    dark: std({ color: 0x1a1a22, roughness: .7, metalness: .2 }), metal: std({ color: 0x8b90a8, roughness: .35, metalness: .85 }),
    ttBlue: std({ color: 0x1d3f8a, roughness: .45 }), white: std({ color: 0xffffff, roughness: .5 }),
    leaf: std({ color: 0x41583a, roughness: .75 }), leaf2: std({ color: 0x55704a, roughness: .75 }),
    trunk: std({ color: 0x7a6650, roughness: .9 }), canopy: std({ color: 0xece3d3, roughness: .85, side: THREE.DoubleSide }), grass: std({ color: 0x3b5233, roughness: 1 }),
    // interiors
    wall: std({ color: 0xcfc6b4, roughness: .9 }), wallDark: std({ color: 0x1b1d2a, roughness: .7 }), floorTile: std({ map: T.tiles(), roughness: .55 }),
    floorClass: std({ map: T.tiles('#d9d3c6', '#d2ccbe', [5, 4]), roughness: .6 }), carpet: std({ map: T.carpet(), roughness: 1 }),
    woodFloor: std({ map: T.wood([2, 2], '#7a4b2c'), roughness: .55 }), woodDark: std({ map: T.wood([1, 1], '#4a2a17'), roughness: .5 }), woodLight: std({ map: T.wood([1, 1], '#b9874f'), roughness: .55 }),
    chairBlue: std({ color: 0x1d3fb0, roughness: .5 }), chairBlack: std({ color: 0x15161c, roughness: .55 }), desk: std({ color: 0xd8c7a6, roughness: .6 }),
    glassP: std({ color: 0xe8eef0, transparent: true, opacity: .18, roughness: .1, metalness: .1, depthWrite: false }),
    screen: std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .35 }), black: std({ color: 0x0c0d12, roughness: .5 }),
    plaque: std({ color: 0x1340c8, roughness: .4 }), red: std({ color: 0xb0161c, roughness: .45, metalness: .2 })
  };
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = model, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const rbox = (w, h, d, r = .06) => new RoundedBoxGeometry(w, h, d, 3, r);

  /* ---------------- plinth ---------------- */
  const R = 16.5;
  add(new THREE.CylinderGeometry(R, R + .6, 1.4, 96), M.plinth, 0, -.7, 0);
  add(new THREE.CylinderGeometry(R - .05, R - .05, .06, 96), M.plinthTop, 0, .03, 0).castShadow = false;
  const ring = add(new THREE.TorusGeometry(R + .05, .045, 8, 180), M.orange, 0, .02, 0, model, false); ring.rotation.x = Math.PI / 2;
  const ring2 = add(new THREE.TorusGeometry(R + .62, .03, 8, 180), new THREE.MeshBasicMaterial({ color: 0xee6a12, transparent: true, opacity: .22 }), 0, -1.4, 0, model, false); ring2.rotation.x = Math.PI / 2;
  [[-11.6, 3.2, 5, 6], [11.8, -6.8, 5, 4.6], [-6, -11.4, 10, 2.4]].forEach(([x, z, w, d]) => add(box(w, .22, d), M.grass, x, .14, z, outside));

  /* ---------------- exterior shell (fades away when entering) ---------------- */
  const brickT = T.brick(); const plaster = tex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rnd(90, 170) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } }, [4, 3]);
  const SM = { brick: std({ map: brickT, bumpMap: brickT, bumpScale: 2.2, roughness: .92 }), cream: std({ color: 0xd9d2c3, roughness: .85, bumpMap: plaster, bumpScale: .9 }), creamDark: std({ color: 0xcfc6b2, roughness: .85 }),
    navy: std({ color: 0x15130f, roughness: .4, metalness: .5 }), glass: std({ color: 0x1a1b1e, roughness: .05, metalness: .9, emissive: 0x2a1708, emissiveIntensity: .5 }),
    warm: std({ color: 0xffd3a0, emissive: 0xffb26b, emissiveIntensity: 2.2, roughness: .3, metalness: .2 }), frame: std({ color: 0x23232a, roughness: .4, metalness: .7 }), led: std({ color: 0xffffff, emissive: 0xfff4e6, emissiveIntensity: 1.6 }),
    wood: std({ map: T.lattice(), roughness: .7 }), tank: std({ color: 0xd8d4cc, roughness: .55, metalness: .2 }) };
  const BW = 14, BD = 9, G = 4.2, U = 3.8;
  add(rbox(BW, G, BD, .05), SM.creamDark, 0, G / 2, 0, shell);
  [-6.75, -3.35, 3.35, 6.75].forEach(x => add(box(.62, G - .2, .3), SM.brick, x, (G - .2) / 2, BD / 2 + .12, shell));
  add(rbox(BW + .3, U, BD + .3, .08), SM.cream, 0, G + U / 2, 0, shell);
  add(rbox(BW + .6, .28, BD + .6, .06), SM.creamDark, 0, G + .05, 0, shell);
  add(rbox(BW + .5, .35, BD + .5, .06), SM.creamDark, 0, G + U + .17, 0, shell);
  const sh = new THREE.Shape(); sh.moveTo(-7.4, 0); sh.lineTo(7.4, 0); sh.lineTo(7.4, 1.0); sh.lineTo(1.6, 1.0); sh.lineTo(-3.2, 3.2); sh.lineTo(-7.4, 3.2); sh.lineTo(-7.4, 0);
  add(new THREE.ExtrudeGeometry(sh, { depth: BD + .44, bevelEnabled: false }), SM.cream, 0, G + U + .004, -BD / 2 - .22, shell);
  const ledPts = [[-7.45, 3.25], [-3.2, 3.25], [1.6, 1.05], [7.45, 1.05]];
  for (let i = 0; i < 3; i++) { const [x1, y1] = ledPts[i], [x2, y2] = ledPts[i + 1]; const s = add(box(Math.hypot(x2 - x1, y2 - y1) + .05, .07, .07), SM.led, (x1 + x2) / 2, G + U + (y1 + y2) / 2, BD / 2 + .3, shell, false); s.rotation.z = Math.atan2(y2 - y1, x2 - x1); }
  add(box(.07, .07, BD + .5), SM.led, -7.45, G + U + 3.25, 0, shell, false); add(box(.07, .07, BD + .5), SM.led, 7.45, G + U + 1.05, 0, shell, false);
  add(box(BW + .9, .06, .06), SM.led, 0, G + .2, BD / 2 + .32, shell, false);
  const slope = Math.atan2(-2.2, 4.8);
  const lg = add(new THREE.PlaneGeometry(6.6, 1.65), new THREE.MeshBasicMaterial({ map: T.text([{ t: 'EVO | NEXGEN-ED', x: 512, y: 128, font: '600 150px "Barlow Condensed"', glow: '#fff', blur: 40, ls: 10 }]), transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), -.75, G + U + 1.38, BD / 2 + .27, shell, false);
  const lf = add(new THREE.PlaneGeometry(6.3, 1.58), std({ map: T.text([{ t: 'EVO | NEXGEN-ED', x: 512, y: 128, font: '600 150px "Barlow Condensed"', c: '#1a1d3a', ls: 10 }]), transparent: true, roughness: .4, metalness: .6, depthWrite: false }), -.75, G + U + 1.38, BD / 2 + .3, shell, false);
  lg.rotation.z = lf.rotation.z = slope;
  [-6.1, -5.3].forEach(x => { add(box(.42, 2.4, .1), SM.glass, x, G + 1.95, BD / 2 + .2, shell); add(box(.42, .42, .1), SM.glass, x, G + 3.55, BD / 2 + .2, shell); });
  const signTex = tex(2048, 336, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#f6f1e8'); bg.addColorStop(1, '#e9e1d4'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.textBaseline = 'alphabetic'; g.font = '600 168px Poppins'; let x = 120; const yb = 196;
    [['E', '#13203a'], ['V', '#ee6a12'], ['O', '#13203a']].forEach(([t, c]) => { g.fillStyle = c; g.shadowColor = 'rgba(255,170,90,.55)'; g.shadowBlur = 26; g.fillText(t, x, yb); x += g.measureText(t).width + 6; });
    g.shadowBlur = 0; g.fillStyle = '#13203a'; g.fillRect(x + 34, 70, 4, 138);
    g.font = '500 66px Poppins'; g.letterSpacing = '14px'; g.fillText('INSTITUTE', x + 84, 168); g.letterSpacing = '0px';
    g.fillStyle = '#ee6a12'; g.fillRect(110, 222, 1690, 4);
    const bx = 1650, by = 34, bw = 260, bh = 182; g.fillStyle = '#13203a'; g.beginPath(); g.roundRect(bx, by, bw, bh, 22); g.fill();
    g.fillStyle = '#fff'; g.font = '700 56px Poppins'; g.textAlign = 'center'; g.fillText('NEX', bx + bw / 2, by + 62); g.fillText('GEN', bx + bw / 2, by + 118); g.fillText('ED', bx + bw / 2 + 20, by + 172); g.fillStyle = '#ee6a12'; g.fillRect(bx + 56, by + 148, 40, 9);
    g.font = '600 34px Poppins'; g.letterSpacing = '2px';
    const chip = (t, cx, c) => { const m = g.measureText(t).width + 64; g.fillStyle = c; g.shadowColor = 'rgba(255,160,80,.6)'; g.shadowBlur = 18; g.beginPath(); g.roundRect(cx - m / 2, 252, m, 56, 10); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.fillText(t, cx, 292); };
    chip('O LEVELS', 330, '#13203a'); chip('IGCSE', 640, '#d4560c'); chip('A LEVELS', 940, '#13203a'); chip('JUNIOR (GRADE 1–9)', 1360, '#d4560c');
  });
  const haloT = tex(512, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,190,120,.55)'); r.addColorStop(.6, 'rgba(255,150,70,.18)'); r.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  { const halo = add(new THREE.PlaneGeometry(17, 4.6), new THREE.MeshBasicMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, G - 1.05, BD / 2 + .33, shell, false); halo.renderOrder = -1; }
  const signFace = std({ map: signTex, emissive: 0xfff0dc, emissiveMap: signTex, emissiveIntensity: .55, roughness: .55 });
  const bandM = std({ color: 0xf0e9dd, roughness: .6, emissive: 0xffe2bf, emissiveIntensity: .12 });
  add(box(13.4, 2.2, .5), [bandM, bandM, bandM, bandM, signFace, bandM], 0, G - 1.0, BD / 2 + .55, shell);
  add(box(13.8, .12, 1.2), SM.creamDark, 0, G - 2.16, BD / 2 + .65, shell);
  [-5.4, -3.2, -1, 1.2, 3.4, 5.6].forEach(x => add(new THREE.CylinderGeometry(.13, .13, .05, 16), SM.led, x, G - 2.23, BD / 2 + .65, shell, false));
  const gate = add(box(9.2, 2.15, .25), SM.wood, 0, 1.08, BD / 2 + .15, shell);
  add(box(.9, 2.6, .9), SM.brick, -5.2, 1.3, BD / 2 + .3, shell); add(box(.9, 2.6, .9), SM.brick, 5.2, 1.3, BD / 2 + .3, shell);
  add(box(14.2, .3, .3), SM.creamDark, 0, 2.3, BD / 2 + .35, shell);
  add(new THREE.CylinderGeometry(.7, .7, 1.1, 20), SM.tank, 5.4, G + U + 1.58, -2.6, shell);

  /* realism details: window frames, mullions, wall lamps, AC units, coping, downpipes, roof railing */
  const frameWin = (x, y, z, w, h, axis = 'z', mat = SM.warm) => { const g = new THREE.Group(); g.position.set(x, y, z); if (axis === 'x') g.rotation.y = Math.PI / 2; shell.add(g);
    add(box(w, h, .1), mat, 0, 0, 0, g, false); [[0, h / 2 + .05, w + .2, .1], [0, -h / 2 - .05, w + .3, .14]].forEach(([yy, , ww, hh]) => add(box(ww, hh, .18), SM.frame, 0, yy, .04, g));
    add(box(.08, h + .1, .16), SM.frame, -w / 2 - .04, 0, .04, g); add(box(.08, h + .1, .16), SM.frame, w / 2 + .04, 0, .04, g); add(box(.05, h, .12), SM.frame, 0, 0, .05, g); add(box(w, .05, .12), SM.frame, 0, h * .18, .05, g); };
  [2.5, 5.2].forEach(x => frameWin(x, G + 1.9, BD / 2 + .22, 1.9, 1.5));
  for (let i = 0; i < 3; i++) { frameWin(BW / 2 + .2, G + 1.9, -2.6 + i * 2.7, 1.7, 1.4, 'x'); frameWin(-BW / 2 - .2, G + 1.9, -2.6 + i * 2.7, .9, 1.6, 'x'); frameWin(BW / 2 + .04, 2.3, -2.6 + i * 2.7, 1.4, 1.6, 'x'); }
  [-6.1, -5.3].forEach(x => { add(box(.56, 3.05, .16), SM.frame, x, G + 2.2, BD / 2 + .17, shell); });
  // wall lamps beside the gate + up/down washers on the façade
  [-6.2, 6.2].forEach(x => { add(rbox(.26, .5, .2, .04), SM.frame, x, 2.6, BD / 2 + .35, shell); add(box(.16, .36, .04), SM.led, x, 2.6, BD / 2 + .46, shell, false); });
  [-4, -1, 2, 5].forEach(x => { add(rbox(.3, .12, .3, .03), SM.frame, x, G + 3.65, BD / 2 + .32, shell); });
  // AC outdoor units on the side walls
  for (let i = 0; i < 2; i++) { const ac = add(rbox(.32, .62, .9, .04), std({ color: 0xe9eaee, roughness: .5 }), -BW / 2 - .35, G + .9, -1.2 + i * 2.6, shell); add(new THREE.CircleGeometry(.24, 24), SM.frame, -BW / 2 - .52, G + .9, -1.2 + i * 2.6, shell, false).rotation.y = -Math.PI / 2; }
  // downpipes
  [[-BW / 2 + .2, BD / 2 + .2], [BW / 2 - .2, BD / 2 + .2]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.06, .06, G + U, 10), std({ color: 0xbdb6a6, roughness: .6 }), x, (G + U) / 2, z, shell));
  // railing on the low roof (right side)
  for (let i = 0; i <= 10; i++) add(box(.04, .8, .04), SM.frame, 1.8 + i * .55, G + U + 1.45, BD / 2 - .2, shell, false);
  add(box(5.6, .05, .05), SM.frame, 4.55, G + U + 1.85, BD / 2 - .2, shell, false);
  // perimeter boundary wall (back arc) with brick pillars + lamps
  const wallM = std({ color: 0xd9d0bd, roughness: .9, bumpMap: plaster, bumpScale: .6 });
  for (let i = 0; i < 26; i++) { const a = Math.PI * 1.08 + i / 25 * Math.PI * .84; const x = Math.cos(a) * (R - .8), z = Math.sin(a) * (R - .8);
    const w = add(rbox(2.1, 1.5, .32, .04), wallM, x, .75, z, outside); w.rotation.y = -a + Math.PI / 2;
    if (i % 4 === 0) { const p = add(rbox(.5, 1.9, .5, .04), SM.brick, x, .95, z, outside); p.rotation.y = -a + Math.PI / 2; add(new THREE.SphereGeometry(.12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffd9a8, toneMapped: false }), x, 2.0, z, outside, false); } }
  // soft contact shadow under the building
  const cs = add(new THREE.PlaneGeometry(22, 16), new THREE.MeshBasicMaterial({ map: tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }), 0, .075, 0, B, false); cs.rotation.x = -Math.PI / 2;
  { const coneT = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,196,128,.42)'); gr.addColorStop(.7, 'rgba(255,196,128,.08)'); gr.addColorStop(1, 'rgba(255,196,128,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * .3, h); g.lineTo(w * .7, h); g.lineTo(w, 0); g.lineTo(0, 0); g.fill(); });
    const coneM = new THREE.MeshBasicMaterial({ map: coneT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    [-6.75, -3.35, 3.35, 6.75].forEach(x => { const c = add(new THREE.PlaneGeometry(1.1, 2.4), coneM, x, 1.25, BD / 2 + .28, shell, false); c.renderOrder = 2; add(new THREE.BoxGeometry(.18, .08, .1), SM.led, x, .14, BD / 2 + .3, shell, false); }); }
  const shellMats = Object.values(SM).concat([lg.material, lf.material, signFace, bandM]);
  shellMats.forEach(m => { m.userData.t = m.transparent; m.userData.o = m.opacity; if (m.transparent) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; } });

  /* ---------------- interiors ---------------- */
  const WT = .14; const wallMeshes = [];
  function walls(parent, x0, x1, z0, z1, y0, h, door = null) {
    // door = { side:'n'|'s'|'e'|'w', at, w }
    const seg = (side, a0, a1) => {
      const L = a1 - a0; if (L <= .05) return;
      const geo = side === 'n' || side === 's' ? box(L, h, WT) : box(WT, h, L); geo.translate(0, h / 2, 0);
      const m = side === 'n' || side === 's' ? add(geo, M.wall, (a0 + a1) / 2, y0, side === 'n' ? z0 : z1, parent) : add(geo, M.wall, side === 'w' ? x0 : x1, y0, (a0 + a1) / 2, parent);
      wallMeshes.push(m); const cap = add(side === 'n' || side === 's' ? box(L, .04, WT + .02) : box(WT + .02, .04, L), M.wallDark, 0, h - .02, 0, m, false);
    };
    [['n', x0, x1], ['s', x0, x1], ['w', z0, z1], ['e', z0, z1]].forEach(([s, a, b]) => {
      if (door && door.side === s) { seg(s, a, door.at - door.w / 2); seg(s, door.at + door.w / 2, b); } else seg(s, a, b);
    });
  }
  function floor(parent, x0, x1, z0, z1, y, mat) { add(box(x1 - x0, .08, z1 - z0), mat, (x0 + x1) / 2, y + .04, (z0 + z1) / 2, parent); }
  function chairDesk(parent, x, y, z, ry = 0, mat = M.chairBlue) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
    add(box(.48, .06, .46), mat, 0, .46, 0, g); add(box(.48, .5, .06), mat, 0, .72, .22, g);
    add(box(.3, .03, .36), M.desk, .26, .72, -.04, g);
    [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]].forEach(([a, b]) => add(box(.035, .46, .035), M.dark, a, .23, b, g, false));
    return g;
  }
  function plaque(parent, x, y, z, ry, n) {
    const t = T.text([{ t: 'ROOM ' + n, x: 256, y: 64, font: '700 74px "Barlow Condensed"', c: '#f06408', glow: '#f06408', blur: 10 }], 512, 128, '#1340c8');
    const m = add(new THREE.PlaneGeometry(1.1, .28), std({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .45 }), x, y, z, parent, false); m.rotation.y = ry;
    add(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, toneMapped: false }), x, y + .3, z, parent, false);
  }
  function classroom(parent, x0, x1, z0, z1, y, n, door, opt = {}) {
    floor(parent, x0, x1, z0, z1, y, M.floorClass); walls(parent, x0, x1, z0, z1, y, 2.9, door);
    const cx = (x0 + x1) / 2, w = x1 - x0, d = z1 - z0;
    // screen on the north wall + black roller blind beside it
    const scr = add(new THREE.PlaneGeometry(Math.min(3.2, w * .5), 1.8), std({ map: T.screen(opt.title || 'O Level · Past paper walkthrough', opt.sub || 'Step by step, the way the mark scheme reads'), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: .12 }), cx + .4, y + 1.65, z0 + WT / 2 + .02, parent, false);
    add(box(Math.min(3.4, w * .52), .1, .1), M.dark, cx + .4, y + 2.6, z0 + .1, parent, false);
    add(box(1.4, 1.6, .04), M.black, cx - Math.min(3.2, w * .5) / 2 - .6, y + 1.55, z0 + .09, parent, false);
    add(box(1.3, .32, .22), M.white, x1 - 1.1, y + 2.4, z0 + .2, parent);   // AC
    add(box(1.6, .75, .7), M.desk, cx + 1.4, y + .38, z0 + 1.0, parent);       // teacher desk
    add(box(.5, .9, .5), M.chairBlack, cx + 1.4, y + .45, z0 + 1.6, parent);
    // rows of blue tablet-arm chairs facing the screen
    const rows = Math.max(2, Math.floor((d - 2.4) / .9)), cols = Math.max(3, Math.floor((w - 1.2) / .82));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) chairDesk(parent, x0 + .9 + c * ((w - 1.6) / (cols - 1 || 1)), y, z0 + 2.4 + r * .9, Math.PI);
    // ceiling light strips over the room (the black ceiling + track lights)
    plaque(parent, door.side === 's' ? door.at + .9 : x1 - .9, y + 2.2, door.side === 's' ? z1 + .08 : z0 - .08, 0, n);
    const l = new THREE.PointLight(0xfff1dc, 0, 9, 1.6); l.position.set(cx, y + 2.6, (z0 + z1) / 2); parent.add(l); lights.push(l);
  }
  const lights = [];

  /* ground floor (y = 0). Front band z 1..4.5, back band z -4.5..1 */
  const gy = .08;
  // lobby / front desk
  floor(ground, -2.5, 2.5, 1, 4.5, gy, M.floorTile); walls(ground, -2.5, 2.5, 1, 4.5, gy, 2.9, { side: 's', at: 0, w: 2.6 });
  add(box(2.6, 1.05, .7), M.woodDark, 0, gy + .52, 2.0, ground); add(box(2.7, .06, .8), M.orange, 0, gy + 1.07, 2.0, ground, false);
  const logoT = new THREE.TextureLoader().load('/assets/img/evo-logo.webp'); logoT.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(2.2, 1.87), new THREE.MeshBasicMaterial({ map: logoT, transparent: true }), 0, gy + 1.8, 1.08, ground, false);
  add(box(1.6, .45, .7), M.chairBlack, -1.6, gy + .25, 3.7, ground); add(box(.5, .45, .5), M.chairBlack, 1.7, gy + .25, 3.7, ground);
  // prayer area (left front)
  floor(ground, -7, -2.5, 1, 4.5, gy, M.carpet); walls(ground, -7, -2.5, 1, 4.5, gy, 2.9, { side: 'e', at: 3.4, w: 1.1 });
  const shelf = add(box(1.1, 2.2, .45), M.woodDark, -4.75, gy + 1.1, 1.3, ground);
  const arch = add(new THREE.CylinderGeometry(.55, .55, .45, 24, 1, false, 0, Math.PI), M.woodDark, -4.75, gy + 2.2, 1.3, ground); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2 * 0;
  add(box(.8, .02, 1.2), std({ color: 0xe8d6a8, roughness: 1 }), -5.9, gy + .1, 3.2, ground); add(box(.8, .02, 1.2), std({ color: 0xd9c08e, roughness: 1 }), -3.8, gy + .1, 3.0, ground);
  
  // admin office (right front): glass partition
  floor(ground, 2.5, 7, 1, 4.5, gy, M.woodFloor);
  add(box(4.5, 2.6, .06), M.glassP, 4.75, gy + 1.3, 1.02, ground, false); add(box(.06, 2.6, 3.5), M.glassP, 2.52, gy + 1.3, 2.75, ground, false);
  add(box(4.5, .08, .08), M.dark, 4.75, gy + 2.6, 1.02, ground); add(box(1.8, .75, .8), M.woodDark, 4.9, gy + .38, 2.7, ground); add(box(.55, 1, .55), M.chairBlack, 4.9, gy + .5, 3.5, ground);
  add(box(1.4, 2.0, .4), M.woodLight, 6.5, gy + 1, 4.2, ground);
  // Room 1 and Room 2 (back)
  classroom(ground, -7, 0, -4.5, 1, gy, 1, { side: 's', at: -1.2, w: 1.1 }, { title: 'Mathematics · O Level', sub: 'Maths feels difficult until you find the right guidance' });
  classroom(ground, 0, 7, -4.5, 1, gy, 2, { side: 's', at: 1.2, w: 1.1 }, { title: 'Business · 9609', sub: 'Judging the billboard: price, place, promotion' });

  /* upper floor (y = G) */
  const uy = G + .02;
  add(box(BW, .18, BD), std({ color: 0x2a2c3a, roughness: .8 }), 0, G - .06, 0, upper);
  classroom(upper, -7, 1, -4.5, 1, uy, 5, { side: 's', at: 0, w: 1.1 }, { title: 'Physics · O Level', sub: 'It’s about understanding how the world works' });
  // silent study (front left)
  floor(upper, -7, -1.5, 1, 4.5, uy, M.woodFloor); walls(upper, -7, -1.5, 1, 4.5, uy, 2.9, { side: 'e', at: 2.2, w: 1.1 });
  for (let i = 0; i < 4; i++) { add(box(1.2, .06, .6), M.woodLight, -6.3 + i * 1.3, uy + .75, 1.45, upper); add(box(.5, .8, .5), M.chairBlack, -6.3 + i * 1.3, uy + .4, 2.05, upper); add(box(.3, .2, .22), std({ color: 0xffffff, emissive: 0xffd9a8, emissiveIntensity: .6 }), -6.3 + i * 1.3, uy + .9, 1.3, upper, false); }
  for (let i = 0; i < 3; i++) { add(box(.6, .06, 1.2), M.woodLight, -6.65, uy + .75, 2.6 + i * 0 + .0, upper); }
  plaque(upper, -2.4, uy + 2.2, 1 - .08, 0, 6);
  // boardroom (front right) + room 6 strip (back right)
  floor(upper, -1.5, 7, 1, 4.5, uy, M.woodFloor); walls(upper, -1.5, 7, 1, 4.5, uy, 2.9, { side: 'w', at: 3.3, w: 1.1 });
  add(new THREE.CylinderGeometry(1.35, 1.35, .08, 40), M.woodDark, 2.8, uy + .76, 2.75, upper);
  add(new THREE.CylinderGeometry(.25, .35, .72, 16), M.dark, 2.8, uy + .36, 2.75, upper);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const c = add(box(.5, .95, .5), M.chairBlack, 2.8 + Math.cos(a) * 1.85, uy + .48, 2.75 + Math.sin(a) * 1.85, upper); c.rotation.y = -a; }
  add(box(5.8, 2.4, .08), M.woodDark, 2.9, uy + 1.4, 1.1, upper); [1.0, 4.8].forEach(x => add(box(.05, 1.0, .05), M.led, x, uy + 1.0, 1.16, upper, false));
  add(box(2.0, 1.1, .06), M.black, 2.9, uy + 1.6, 1.18, upper, false);
  floor(upper, 1, 7, -4.5, 1, uy, M.floorClass); walls(upper, 1, 7, -4.5, 1, uy, 2.9, { side: 's', at: 2.2, w: 1.1 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) chairDesk(upper, 1.8 + c * .9, uy, -2.2 + r * .9, Math.PI);
  add(new THREE.PlaneGeometry(2.6, 1.5), std({ map: T.screen('Economics · 2281', 'Unlocking the world of economics') }), 4, uy + 1.6, -4.43, upper, false);
  plaque(upper, 4.4, uy + 2.2, 1.08, 0, 4);
  // staircase hint
  for (let i = 0; i < 8; i++) add(box(1, .2, .35), M.woodLight, 2.0, .1 + i * .5, -.2 - i * .02, ground).visible = false;

  /* ---------------- outdoors ---------------- */
  const fairy = new THREE.MeshBasicMaterial({ color: 0xffd8a0, toneMapped: false });
  function umbrella(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); outside.add(g);
    add(new THREE.CylinderGeometry(.05, .05, 3.1, 10), M.metal, 0, 1.55, 0, g); add(new THREE.ConeGeometry(2.3, .75, 8, 1, true), M.canopy, 0, 3.0, 0, g); add(new THREE.CylinderGeometry(2.3, 2.3, .16, 8, 1, true), M.canopy, 0, 2.56, 0, g); add(new THREE.SphereGeometry(.09, 10, 8), M.metal, 0, 3.4, 0, g);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.PI / 8; const r = add(box(.03, .03, 2.3), M.metal, Math.cos(a) * 1.12, 2.98, Math.sin(a) * 1.12, g, false); r.rotation.y = -a + Math.PI / 2; r.rotation.x = .32; }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; add(new THREE.SphereGeometry(.05, 6, 6), fairy, Math.cos(a) * 2.2, 2.62, Math.sin(a) * 2.2, g, false); }
    add(new THREE.CylinderGeometry(.75, .75, .07, 24), std({ color: 0x8a3b24, roughness: .6 }), 0, .78, 0, g); add(new THREE.CylinderGeometry(.08, .08, .75, 8), M.dark, 0, .4, 0, g);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; add(box(.75, .8, .7), M.dark, Math.cos(a) * 1.35, .4, Math.sin(a) * 1.35, g).rotation.y = -a; }
    const pl = new THREE.PointLight(0xffb36b, 7, 7, 1.6); pl.position.set(0, 2.4, 0); g.add(pl); }
  umbrella(-8.9, 6.6); umbrella(-4.4, 9.2);
  // game zone under an arched canopy (right side)
  const GZ = new THREE.Group(); GZ.position.set(11.2, 0, 1.6); GZ.rotation.y = -Math.PI / 2; outside.add(GZ);
  const tt = new THREE.Group(); GZ.add(tt); tt.position.set(-1.6, 0, 0);
  add(box(2.74, .06, 1.52), M.ttBlue, 0, .78, 0, tt); add(box(2.74, .065, .02), M.white, 0, .78, 0, tt); add(box(.02, .065, 1.52), M.white, 0, .78, 0, tt);
  add(box(.02, .17, 1.6), std({ color: 0x111111, transparent: true, opacity: .7 }), 0, .9, 0, tt);
  [[-1.2, -.6], [1.2, -.6], [-1.2, .6], [1.2, .6]].forEach(([x, z]) => add(box(.06, .75, .06), M.dark, x, .38, z, tt));
  const fb = new THREE.Group(); fb.position.set(2.2, 0, 0); GZ.add(fb);
  add(box(1.4, .45, .8), M.dark, 0, .82, 0, fb); add(box(1.3, .05, .7), std({ color: 0x2f8a46 }), 0, 1.06, 0, fb);
  for (let i = 0; i < 8; i++) add(new THREE.CylinderGeometry(.015, .015, 1.4, 6), M.metal, -.6 + i * .17, 1.08, 0, fb).rotation.x = Math.PI / 2;
  [[-.6, -.32], [.6, -.32], [-.6, .32], [.6, .32]].forEach(([x, z]) => add(box(.08, .6, .08), M.dark, x, .3, z, fb));
  for (let i = 0; i < 6; i++) { const a = add(new THREE.TorusGeometry(2.2, .05, 6, 24, Math.PI), M.metal, -3.6 + i * 1.45, 1.9, 0, GZ, false); a.rotation.y = Math.PI / 2; }
  const roof = add(new THREE.CylinderGeometry(2.2, 2.2, 7.4, 24, 1, true, -Math.PI / 2, Math.PI), std({ color: 0xcfe4ff, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false }), 0, 1.9, 0, GZ, false); roof.rotation.z = Math.PI / 2;
  add(box(7.4, .05, 4.4), M.led, 0, 4.12, 0, GZ, false).scale.set(1, 1, .01);
  const gl = new THREE.PointLight(0xfff0dc, 8, 9, 1.6); gl.position.set(0, 3.4, 0); GZ.add(gl);
  // Chatakh kiosk (left back)
  const K = new THREE.Group(); K.position.set(-11.4, 0, -5.2); K.rotation.y = .6; outside.add(K);
  add(box(4, 2.6, 2.2), M.red, 0, 1.3, 0, K);
  const ck = T.text([{ t: 'CHATAKH', x: 512, y: 128, font: '700 170px "Barlow Condensed"', c: '#fff', glow: '#ff2a3a', blur: 30, ls: 14 }], 1024, 256, '#1a0306');
  add(new THREE.PlaneGeometry(3.6, .9), std({ map: ck, emissive: 0xffffff, emissiveMap: ck, emissiveIntensity: 1 }), 0, 2.2, 1.12, K, false);
  add(box(2.6, 1.0, .05), std({ color: 0x9fd8ff, emissive: 0x6aa8ff, emissiveIntensity: .7 }), 0, 1.15, 1.12, K, false);
  add(box(4.1, .05, .05), std({ color: 0xff2a3a, emissive: 0xff2a3a, emissiveIntensity: 3 }), 0, 2.62, 1.12, K, false);
  add(box(4.1, .05, .05), std({ color: 0xff2a3a, emissive: 0xff2a3a, emissiveIntensity: 3 }), 0, .02, 1.12, K, false);
  [[-1, 2.2], [1, 2.4]].forEach(([x, z]) => { add(new THREE.CylinderGeometry(.5, .5, .06, 20), M.dark, x, .75, z, K); add(new THREE.CylinderGeometry(.06, .06, .75, 8), M.dark, x, .38, z, K); });
  const kl = new THREE.PointLight(0xff4a3a, 6, 7, 1.7); kl.position.set(0, 2.4, 2.2); K.add(kl);
  // palms, shrubs, lamps, wall
  const frondTex = tex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 6); g.stroke();
    for (let y = h - 20; y > 14; y -= 12) { const t = y / h, len = (w / 2 - 8) * Math.sin(Math.PI * (1 - t) * .95 + .15); g.lineWidth = 5 * t + 2; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + sd * len * .5, y - 10, w / 2 + sd * len, y - 30 * t - 8); g.stroke(); }); } });
  frondTex.colorSpace = THREE.NoColorSpace;
  const frondM = std({ color: 0x4e6a3f, roughness: .7, side: THREE.DoubleSide, alphaMap: frondTex, alphaTest: .45 });
  const frondGeo = (() => { const g = new THREE.PlaneGeometry(1.5, 3.2, 2, 10); g.translate(0, 1.6, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -Math.pow(y / 3.2, 2) * 1.7 - Math.abs(x) * .25); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; })();
  const ringT = tex(64, 256, (g, w, h) => { g.fillStyle = '#8a7258'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) { g.fillStyle = 'rgba(40,28,18,.55)'; g.fillRect(0, y, w, 3); } }, [1, 6]);
  const trunkM = std({ map: ringT, roughness: .9 });
  function palm(x, z, h = 6) { const g = new THREE.Group(); g.position.set(x, 0, z); outside.add(g); const lean = rnd(-.35, .35);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * .3, h * .55, 0), new THREE.Vector3(lean, h, lean * .4)]);
    const tr = add(new THREE.TubeGeometry(curve, 16, .17, 10), trunkM, 0, 0, 0, g); const top = curve.getPoint(1);
    const crown = new THREE.Group(); crown.position.copy(top); g.add(crown);
    for (let i = 0; i < 13; i++) { const l = new THREE.Mesh(frondGeo, frondM); l.castShadow = true; l.rotation.y = i / 13 * TAU + rnd(0, .3); l.rotation.x = rnd(-.25, .2); l.scale.setScalar(rnd(.85, 1.15)); crown.add(l); }
    add(new THREE.SphereGeometry(.26, 12, 10), std({ color: 0x5b4632, roughness: .8 }), top.x, top.y - .1, top.z, g); }
  function shrub(x, z, s = 1) { const pot = add(new THREE.CylinderGeometry(.62 * s, .5 * s, .55 * s, 28), std({ color: 0x2a2622, roughness: .5, metalness: .3 }), x, .28 * s, z, outside); [[0, .95, 0, .62], [.32, .82, .18, .44], [-.3, .84, -.14, .46], [.05, 1.22, -.08, .4]].forEach(([dx, dy, dz, r]) => add(new THREE.SphereGeometry(r * s, 24, 16), Math.random() < .5 ? M.leaf : M.leaf2, x + dx * s, dy * s, z + dz * s, outside)); }
  palm(-12.6, 1.6, 6.4); palm(-13.4, 4.6, 5.2); palm(13, -7.2, 6.8); palm(-7.8, -11.2, 5.6);
  [[-10.4, 1.8], [-13.6, 6.8], [-11.4, 10], [13.4, -4.6], [10.2, -8.6], [-2.4, -11.4], [-4.5, -10.8], [3.8, -11.6], [6.4, 11.6], [13.8, 5.6]].forEach(([x, z]) => shrub(x, z, rnd(.8, 1.3)));
  [[-2.2, 12.4], [7.6, 12.6], [14, -2.4]].forEach(([x, z]) => { add(new THREE.CylinderGeometry(.06, .08, 3.6, 8), M.dark, x, 1.8, z, outside);
    add(new THREE.SphereGeometry(.2, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe2b8, toneMapped: false }), x, 3.7, z, outside, false);
    const p = new THREE.PointLight(0xffc98a, 5, 8, 1.7); p.position.set(x, 3.6, z); outside.add(p); });

  /* façade lighting */
  const teal = new THREE.SpotLight(0x37e0c4, 95, 26, .62, .6, 1.5); teal.position.set(-1, .4, 9.5); teal.target.position.set(-1, 9, 1.4); model.add(teal, teal.target);
  const teal2 = new THREE.SpotLight(0x37e0c4, 60, 22, .5, .6, 1.5); teal2.position.set(10, .4, 2); teal2.target.position.set(7, 8, -2); model.add(teal2, teal2.target);
  const gateL = new THREE.PointLight(0xffc18a, 14, 10, 1.6); gateL.position.set(0, 1.6, 3.2); model.add(gateL);

  /* ---------------- camera stops (world space; building centre z = -3.2) ---------------- */
  const z0 = -3.2;
  const K_ = {
    ext: { cam: [-27.5, 22, 50.4], look: [0, 3.6, 0] },
    gate: { cam: [3.5, 4.2, 15.5], look: [0, 2.8, 1.3] },
    map: { cam: [0, 33, 15], look: [0, 0, -2.2] },
    lobby: { cam: [2.2, 9.2, 7.8], look: [0, .4, -.6] },
    prayer: { cam: [-2.6, 8.8, 7.2], look: [-4.75, .3, -.6] },
    room1: { cam: [-.6, 10.2, 3.2], look: [-3.5, .4, -5.9] },
    umap: { cam: [0, 36, 13], look: [0, 4.2, -2.2] },
    room5: { cam: [.2, 14.2, 3.2], look: [-3, 4.6, -5.9] },
    study: { cam: [-2.2, 13.2, 7.4], look: [-4.25, 4.5, -.6] },
    board: { cam: [5.2, 13.6, 7.8], look: [2.75, 4.5, -.6] },
    games: { cam: [19.5, 8.4, 10.5], look: [11.2, 1.2, 1.6] },
    food: { cam: [-17.5, 7.4, 3.8], look: [-11.4, 1.4, -5.2] },
    end: { cam: [27, 20, 46], look: [0, 3.6, 0] }
  };
  // keyframes: progress → camera + scene state  (shell opacity, upper floor opacity, interior light)
  const KF = [
    [0.00, 'ext', 1, 1, 0], [0.07, 'ext', 1, 1, 0], [0.13, 'gate', 1, 1, 0], [0.19, 'map', 0, 0, 1],
    [0.25, 'lobby', 0, 0, 1], [0.33, 'prayer', 0, 0, 1], [0.41, 'room1', 0, 0, 1],
    [0.46, 'umap', 0, 1, 1], [0.52, 'room5', 0, 1, 1], [0.60, 'study', 0, 1, 1], [0.68, 'board', 0, 1, 1],
    [0.76, 'games', 0, 1, .4], [0.85, 'food', 0, 1, .4], [0.94, 'end', 1, 1, 0], [1.0, 'end', 1, 1, 0]
  ];
  const STOP_P = { gate: .13, lobby: .25, prayer: .33, room1: .41, room5: .52, study: .60, board: .68, games: .76, food: .85 };
  const state = { p: 0, target: 0, shell: 1, upper: 1, inside: 0 };
  const cam = new THREE.Vector3(...K_.ext.cam), look = new THREE.Vector3(...K_.ext.look), tCam = cam.clone(), tLook = look.clone();
  let manual = null; // explore mode target
  function sample(p) {
    let i = 0; while (i < KF.length - 2 && p > KF[i + 1][0]) i++;
    const a = KF[i], b = KF[i + 1], t = ease(clamp((p - a[0]) / Math.max(1e-4, b[0] - a[0]), 0, 1));
    const A = K_[a[1]], Bk = K_[b[1]];
    tCam.set(lerp(A.cam[0], Bk.cam[0], t), lerp(A.cam[1], Bk.cam[1], t), lerp(A.cam[2], Bk.cam[2], t));
    tLook.set(lerp(A.look[0], Bk.look[0], t), lerp(A.look[1], Bk.look[1], t), lerp(A.look[2], Bk.look[2], t));
    return { shell: lerp(a[2], b[2], t), upper: lerp(a[3], b[3], t), inside: lerp(a[4], b[4], t) };
  }
  const upperMats = new Set(); upper.traverse(o => { if (o.material && !Array.isArray(o.material)) upperMats.add(o.material); });
  // upper floor uses shared interior mats; fade by scaling visibility instead (cleaner): lift + hide
  function applyState(s) {
    shellMats.forEach(m => { m.opacity = (m.userData.o ?? 1) * s.shell; const want = m.userData.t || s.shell < .985; if (m.transparent !== want) { m.transparent = want; m.needsUpdate = true; } m.depthWrite = !m.userData.t && s.shell > .98; });
    shell.visible = s.shell > .01;
    upper.visible = s.upper > .02; upper.position.y = (1 - s.upper) * 6;
    upper.traverse(o => { if (o.isMesh) o.scale.y = 1; });
    indoor.intensity = s.inside * .28; lights.forEach(l => l.intensity = s.inside * 2.2);
    wallMeshes.forEach(w => w.scale.y = 1 - .62 * s.inside);
    hemi.intensity = (isDark ? .72 : 1.05) + s.inside * .25;
  }

  /* interaction */
  let drag = false, px = 0, py = 0, yawOff = 0, pitchOff = 0, mx = 0, my = 0;
  canvas.addEventListener('pointerdown', e => { drag = true; px = e.clientX; py = e.clientY; });
  addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
    if (!drag) return; yawOff = clamp(yawOff - (e.clientX - px) * .004, -.9, .9); pitchOff = clamp(pitchOff + (e.clientY - py) * .002, -.25, .35); px = e.clientX; py = e.clientY; });
  addEventListener('pointerup', () => { drag = false; });

  /* loop */
  let visible = true, raf = 0, last = performance.now(), t0 = last, activeStop = null;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) loop(); });
  const resize = () => { const w = W(), h = H(); if (!w || !h) return; renderer.setSize(w, h, false); composer && composer.setSize(w, h); camera.aspect = w / h; camera.fov = w < 760 ? 50 : 32; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  const offs = new THREE.Vector3(); const perf = { n: 0, sum: 0, prev: 0, level: 0 };
  function loop() {
    raf = 0; if (!visible || document.hidden) return;
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    /* adaptive quality: if frames are slow, drop AO, then resolution, then bloom */
    { const gap = now - (perf.prev || now); perf.prev = now; if (gap > 0 && gap < 200) { perf.n++; perf.sum += gap; } }
    if (perf.n === 50) { const avg = perf.sum / 50; perf.n = 0; perf.sum = 0;
      if (avg > 26 && perf.level === 0) { perf.level = 1; if (composer && typeof ao !== 'undefined' && ao) { ao.enabled = false; } }
      else if (avg > 26 && perf.level === 1) { perf.level = 2; renderer.setPixelRatio(1); resize(); }
      else if (avg > 30 && perf.level === 2) { perf.level = 3; composer = null; } }
    state.p += (state.target - state.p) * Math.min(1, dt * 4.2);
    const s = manual ? manual.s : sample(state.p);
    if (manual) { tCam.copy(manual.cam); tLook.copy(manual.look); }
    // gentle idle orbit on the exterior
    if (!manual && state.p < .08) { const a = Math.sin(t * .12) * .25 + yawOff; tCam.set(Math.sin(-.5 + a) * 58, 22 + pitchOff * 30, Math.cos(-.5 + a) * 58); }
    else if (yawOff || pitchOff) { yawOff *= .96; pitchOff *= .96; offs.copy(tCam).sub(tLook).applyAxisAngle(new THREE.Vector3(0, 1, 0), yawOff); tCam.copy(tLook).add(offs); tCam.y += pitchOff * 10; }
    const k = Math.min(1, dt * 3.4);
    cam.lerp(tCam, k); look.lerp(tLook, k);
    ['shell', 'upper', 'inside'].forEach(key => state[key] += (s[key] - state[key]) * Math.min(1, dt * 5));
    applyState(state);
    const mobileShift = mobile() ? 1.12 : 1;
    camera.position.copy(cam).sub(look).multiplyScalar(mobileShift).add(look);
    camera.position.x += mx * .6; camera.position.y -= my * .4;
    camera.lookAt(look);
    root.position.y = 0;
    ring.material.emissiveIntensity = 1.8 + Math.sin(t * 2) * .5;
    (composer && isDark) ? composer.render() : renderer.render(scene, camera);
    // which stop is active
    let st = null, best = .045; Object.entries(STOP_P).forEach(([id, p]) => { const d = Math.abs(state.p - p); if (d < best) { best = d; st = id; } });
    if (manual) st = manual.id;
    if (st !== activeStop) { activeStop = st; opts.onStop && opts.onStop(st); }
    { const w = W(), h = H();
      if (w && (w < 760 || (w < 1100 && w / h < 1.15))) { const k = Math.max(0, 1 - state.p / .09); const oy = -h * (w < 760 ? .2 : .24) * k * k; if (!camera.view || Math.abs(camera.view.offsetY - oy) > .5) camera.setViewOffset(w, h, 0, oy, w, h); }
      else if (w && manual && opts.explore) { const ox = -w * .13; if (!camera.view || Math.abs(camera.view.offsetX - ox) > .5) camera.setViewOffset(w, h, ox, 0, w, h); }
      else if (w && !manual) { const m = Math.min(1, Math.max(0, (state.p - .1) / .04)) * Math.min(1, Math.max(0, (.9 - state.p) / .04)); const intro = Math.max(0, 1 - state.p / .08); const ox = w * .13 * m - w * .16 * intro * 1; if (!camera.view || Math.abs(camera.view.offsetX - ox) > .5) camera.setViewOffset(w, h, ox, 0, w, h); }
      else if (camera.view) camera.clearViewOffset(); }
    opts.onFrame && opts.onFrame(state.p);
    raf = requestAnimationFrame(loop);
  }
  resize(); loop();
  return {
    setProgress(p) { manual = null; state.target = clamp(p, 0, 1); },
    stopProgress: STOP_P,
    goTo(id) { // explore mode: jump without scrolling
      const key = id === 'map' ? 'map' : id;
      const k = K_[key]; if (!k) return;
      const fl = STOPS.find(s => s.id === id); const up = fl ? (fl.floor === 'u' || fl.floor === 'out' ? 1 : 0) : 0;
      manual = { id, cam: new THREE.Vector3(...k.cam), look: new THREE.Vector3(...k.look), s: { shell: id === 'ext' || id === 'end' ? 1 : 0, upper: id === 'map' ? 0 : up, inside: fl && fl.floor === 'out' ? .4 : 1 } };
      if (id === 'umap') manual.s.upper = 1;
    },
    exterior() { manual = { id: null, cam: new THREE.Vector3(...K_.ext.cam), look: new THREE.Vector3(...K_.ext.look), s: { shell: 1, upper: 1, inside: 0 } }; },
    renderer
  };
}
