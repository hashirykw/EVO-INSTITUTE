/* EVO · "Judging the billboard" drive. Sir Osama Musani's car drives down a night avenue;
   scroll moves the car, it stops at each EVO billboard and the card for it opens.
   Three.js r170. Built by Nexlyr Solutions. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from '/assets/vendor/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from '/assets/vendor/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from '/assets/vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '/assets/vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '/assets/vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '/assets/vendor/jsm/postprocessing/OutputPass.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const GAP = 64;           // distance between billboards
const LANE = -1.9;        // Pakistan drives on the left

/* timeline: for each board, drive then hold. returns {z, hold:index|-1, k}. */
export function timeline(p, n) {
  const seg = 1 / (n + 1), lead = seg * .6;            // run-in before the first board, run-out after last
  if (p < lead) return { z: lerp(30, -GAP + 4, ease(p / lead)), hold: -1 };
  let q = p - lead; const per = (1 - lead - seg * .4) / n;
  for (let i = 0; i < n; i++) {
    const drive = per * .5, hold = per * .5;
    const z0 = -GAP * (i + 1) + 4, z1 = -GAP * (i + 2) + 4;
    if (q < hold) return { z: z0, hold: i, k: q / hold };
    q -= hold;
    if (i === n - 1) return { z: lerp(z0, z0 - 70, ease(clamp(q / (seg * .4 + drive), 0, 1))), hold: -1, out: true };
    if (q < drive) return { z: lerp(z0, z1, ease(q / drive)), hold: -1 };
    q -= drive;
  }
  return { z: -GAP * (n + 1) - 70, hold: -1, out: true };
}

function canvasTex(w, h, draw, aniso = 8) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

export async function createDrive(canvas, boards, opts = {}) {
  const mobile = matchMedia('(max-width: 820px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.3 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070818');
  scene.fog = new THREE.FogExp2('#0a0c26', mobile ? .012 : .0095);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
  const camera = new THREE.PerspectiveCamera(mobile ? 58 : 42, 1, .1, 600);

  await document.fonts.load('400 80px "Bodoni Moda"').catch(() => {}); await document.fonts.load('italic 400 80px "Bodoni Moda"').catch(() => {}); await document.fonts.load('400 30px "Jost"').catch(() => {});
  const logo = await loadImg('/assets/img/evo-logo-white.png');

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight('#3a4290', '#0a0a14', .55));
  const moon = new THREE.DirectionalLight('#9fb0ff', .7); moon.position.set(-40, 60, 30);
  moon.castShadow = !mobile; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 });
  scene.add(moon, moon.target);

  /* ---------- ground, road ---------- */
  const LEN = GAP * (boards.length + 2) + 160;
  const asphaltTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#16171f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 20 + Math.random() * 30; g.fillStyle = `rgba(${v},${v},${v + 6},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4); } });
  asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping; asphaltTex.repeat.set(3, LEN / 10);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, LEN), new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: .42, metalness: .15, color: '#9a9cab' }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -LEN / 2 + 60); road.receiveShadow = true; scene.add(road);
  const marks = canvasTex(64, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#e8e2c8'; g.fillRect(26, 0, 12, h * .55); });
  marks.wrapT = THREE.RepeatWrapping; marks.repeat.set(1, LEN / 9);
  const markM = new THREE.Mesh(new THREE.PlaneGeometry(.35, LEN), new THREE.MeshStandardMaterial({ map: marks, transparent: true, roughness: .6, emissive: '#3a3628', emissiveMap: marks }));
  markM.rotation.x = -Math.PI / 2; markM.position.set(0, .01, road.position.z); scene.add(markM);
  [-5.85, 5.85].forEach(x => { const e = new THREE.Mesh(new THREE.PlaneGeometry(.14, LEN), new THREE.MeshBasicMaterial({ color: '#d8d2b6' })); e.rotation.x = -Math.PI / 2; e.position.set(x, .012, road.position.z); scene.add(e); });
  const walkM = new THREE.MeshStandardMaterial({ color: '#2b2d3d', roughness: .85 });
  [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.BoxGeometry(5, .25, LEN), walkM); w.position.set(s * 8.5, .125, road.position.z); w.receiveShadow = true; scene.add(w);
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, LEN), new THREE.MeshStandardMaterial({ color: '#8a8a92', roughness: .7 })); kerb.position.set(s * 6.1, .15, road.position.z); scene.add(kerb); });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, LEN), new THREE.MeshStandardMaterial({ color: '#0c0d18', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.02, road.position.z); scene.add(ground);

  /* ---------- buildings ---------- */
  const winTex = [0, 1, 2].map(k => canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = ['#151830', '#1b1a24', '#111426'][k]; g.fillRect(0, 0, w, h);
    const cols = 6, rows = 16, cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = Math.random() < .42; const warm = Math.random() < .7;
      g.fillStyle = on ? (warm ? `hsl(${32 + Math.random() * 12},${70 + Math.random() * 20}%,${58 + Math.random() * 18}%)` : `hsl(${200 + Math.random() * 20},60%,${66 + Math.random() * 12}%)`) : '#0b0c18';
      g.fillRect(c * cw + cw * .18, r * rh + rh * .2, cw * .64, rh * .56);
    }
  }, 4));
  winTex.forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const count = mobile ? 34 : 60;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1, z = 40 - (i >> 1) * (LEN / (count / 2)) - rnd() * 6;
    const w = 9 + rnd() * 8, d = 9 + rnd() * 8, h = 10 + rnd() * (rnd() < .2 ? 46 : 24);
    const t = winTex[i % 3].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12)));
    const m = new THREE.MeshStandardMaterial({ color: '#2a2d44', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .75, roughness: .7, metalness: .1 });
    const b = new THREE.Mesh(bGeo, m); const nearBoard = side < 0 && boards.some((_, k) => Math.abs(z + GAP * (k + 1)) < 16 + d / 2); b.scale.set(w, h, d); b.position.set(side * ((nearBoard ? 23 : 14) + w / 2 + rnd() * 3), h / 2, z); b.castShadow = !mobile; scene.add(b);
    if (rnd() < .5) { const cap = new THREE.Mesh(bGeo, new THREE.MeshStandardMaterial({ color: '#0d0e1c', roughness: .8 })); cap.scale.set(w * .4, 2, d * .4); cap.position.set(b.position.x, h + 1, z); scene.add(cap); }
    if (rnd() < .35) { const strip = new THREE.Mesh(new THREE.BoxGeometry(w + .1, .18, d + .1), new THREE.MeshBasicMaterial({ color: rnd() < .5 ? '#3ce0d0' : '#ee6a12' })); strip.position.set(b.position.x, h - .4, z); scene.add(strip); }
  }

  /* ---------- street lights ---------- */
  const poleM = new THREE.MeshStandardMaterial({ color: '#2a2c38', metalness: .7, roughness: .4 });
  const bulbM = new THREE.MeshBasicMaterial({ color: '#ffd9a0' });
  const poolTex = canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,200,130,.55)'); r.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const poolM = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let z = 30; z > -LEN + 60; z -= 24) [-1, 1].forEach(s => {
    if (s === -1 && boards.some((_, i) => Math.abs(z - (-GAP * (i + 1))) < 10)) return;
    const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, 7.4, 8), poleM); pole.position.y = 3.7; g.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, .1, .14), poleM); arm.position.set(-s * 1.05, 7.3, 0); g.add(arm);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(.7, .12, .32), bulbM); bulb.position.set(-s * 2, 7.2, 0); g.add(bulb);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), poolM); pool.rotation.x = -Math.PI / 2; pool.position.set(-s * 2.4, .03, 0); g.add(pool);
    g.position.set(s * 6.9, 0, z); scene.add(g);
  });

  /* ---------- billboards ---------- */
  const boardObjs = boards.map((b, i) => {
    const tex = canvasTex(1536, 640, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, b.dark ? '#0e1030' : '#f3f1ea'); bg.addColorStop(1, b.dark ? '#1d2370' : '#e4e0d4'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      if (!b.dark) { for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .03})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
      g.fillStyle = '#ee6a12'; g.fillRect(0, h - 18, w, 18); g.fillRect(70, 96, 90, 3);
      const fg = b.dark ? '#ffffff' : '#0e1030';
      g.fillStyle = b.dark ? '#c9ccd9' : '#5b5f78'; g.font = '400 30px Jost'; g.letterSpacing = '8px'; g.fillText(b.kicker.toUpperCase(), 180, 108);
      g.fillStyle = fg; g.font = '400 150px "Bodoni Moda"'; g.letterSpacing = '-3px'; g.fillText(b.t1, 64, 290);
      g.fillStyle = '#ee6a12'; g.font = 'italic 400 150px "Bodoni Moda"'; g.fillText(b.t2, 64, 440);
      g.fillStyle = b.dark ? '#aeb3cf' : '#3a3e58'; g.font = '400 34px Jost'; g.letterSpacing = '1px'; g.fillText(b.line, 70, 540);
      if (logo) { const lh = 190, lw = logo.width / logo.height * lh; if (!b.dark) { g.save(); g.fillStyle = '#0e1030'; g.fillRect(w - lw - 140, 60, lw + 80, lh + 60); g.restore(); } g.drawImage(logo, w - lw - 100, 90, lw, lh); }
      g.fillStyle = b.dark ? 'rgba(255,255,255,.5)' : 'rgba(14,16,48,.5)'; g.font = '400 24px Jost'; g.letterSpacing = '6px'; g.fillText('EVO-INSTITUTE.NEXLYR.SOLUTIONS', w - 640, h - 50);
    });
    const grp = new THREE.Group();
    const W = 13, H = 5.4;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: b.dark ? .5 : .18, roughness: .55 }));
    face.position.set(0, 7.6, .16); grp.add(face);
    const frameM = new THREE.MeshStandardMaterial({ color: '#16182a', metalness: .8, roughness: .35 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(W + .5, H + .5, .3), frameM); back.position.set(0, 7.6, 0); back.castShadow = true; grp.add(back);
    [-3.6, 3.6].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(.45, 5, .45), frameM); p.position.set(x, 2.5, 0); grp.add(p); });
    const walk = new THREE.Mesh(new THREE.BoxGeometry(W + .6, .1, 1), frameM); walk.position.set(0, 4.75, .6); grp.add(walk);
    for (let k = -2; k <= 2; k++) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(.5, .16, .3), new THREE.MeshBasicMaterial({ color: '#fff3d6' })); lamp.position.set(k * 2.9, 4.9, 1.05); grp.add(lamp); }
    const spot = new THREE.SpotLight('#ffe7c4', mobile ? 0 : (b.dark ? 40 : 6), 14, .9, .6, 1.6); spot.position.set(0, 4.6, 2.6); spot.target.position.set(0, 7.8, 0); grp.add(spot, spot.target);
    grp.position.set(-11.8, 0, -GAP * (i + 1)); grp.rotation.y = .62;
    scene.add(grp); return { grp, face };
  });

  /* ---------- the car ---------- */
  const car = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: '#22304f', metalness: .6, roughness: .02, clearcoat: 1, envMapIntensity: 2.2 });
  const paint = new THREE.MeshPhysicalMaterial({ color: '#0d0f1e', metalness: .75, roughness: .28, clearcoat: 1, clearcoatRoughness: .06 });
  const prof = (pts, depth, bevel) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 4, curveSegments: 12 });
    g.translate(0, 0, -depth / 2); g.rotateY(-Math.PI / 2); return g; };
  const bodyPts = [[-2.12, .3], [-2.3, .42], [-2.34, .62], [-2.26, .8], [-2.0, .9], [-1.2, .97], [-.86, 1.0], [-.12, 1.44], [.78, 1.46], [1.58, 1.08], [2.12, 1.03], [2.3, .9], [2.33, .5], [2.16, .3]];
  const body = new THREE.Mesh(prof(bodyPts, 1.76, .1), paint); car.add(body);
  const sideGlass = new THREE.Mesh(prof([[-.74, 1.04], [-.1, 1.39], [.74, 1.41], [1.44, 1.09]], 2.0), glass); car.add(sideGlass);
  const topGlass = new THREE.Mesh(prof([[-.92, .99], [-.14, 1.5], [.8, 1.52], [1.64, 1.07], [1.3, 1.02], [-.6, 1.0]], 1.56), glass); car.add(topGlass);
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.02, .5, .07), paint); pillar.position.set(0, 1.2, -.33); pillar.rotation.x = .1; car.add(pillar);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.0, .14, 3.4), new THREE.MeshStandardMaterial({ color: '#07080f', roughness: .6 })); skirt.position.set(0, .34, 0); car.add(skirt);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.0, .045, 4.2), new THREE.MeshStandardMaterial({ color: '#ee6a12', emissive: '#ee6a12', emissiveIntensity: .35, metalness: .5, roughness: .3 })); stripe.position.set(0, .64, 0); car.add(stripe);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, .16, .05), new THREE.MeshStandardMaterial({ color: '#05060a', metalness: .8, roughness: .3 })); grille.position.set(0, .56, -2.36); car.add(grille);
  const chrome = new THREE.MeshStandardMaterial({ color: '#d9dce8', metalness: 1, roughness: .15 });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.03, .025, 2.2), chrome); trim.position.set(0, 1.03, .35); car.add(trim);
  const tireM = new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: .85 }), rimM = new THREE.MeshStandardMaterial({ color: '#c9ccd9', metalness: 1, roughness: .22 });
  const wheels = [];
  [[-.98, -1.48], [.98, -1.48], [-.98, 1.48], [.98, 1.48]].forEach(([x, z]) => {
    const w = new THREE.Group(); const tire = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .3, 28), tireM); tire.rotation.z = Math.PI / 2; w.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .32, 10), rimM); rim.rotation.z = Math.PI / 2; w.add(rim);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.34, .05, .06), rimM); sp.position.x = x > 0 ? .17 : -.17; sp.rotation.x = k * Math.PI * 2 / 5; w.add(sp); }
    w.position.set(x, .4, z); car.add(w); wheels.push(w);
  });
  const headM = new THREE.MeshBasicMaterial({ color: '#f4f6ff' }), tailM = new THREE.MeshBasicMaterial({ color: '#ff2b2b' });
  [-.66, .66].forEach(x => { const h = new THREE.Mesh(new THREE.BoxGeometry(.46, .08, .1), headM); h.position.set(x, .74, -2.3); car.add(h); const t = new THREE.Mesh(new THREE.BoxGeometry(.56, .1, .06), tailM); t.position.set(x, .82, 2.33); car.add(t); });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, .03, .05), tailM); tailBar.position.set(0, .82, 2.33); car.add(tailBar);
  const plate = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f5f3ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#0e1030'; g.fillRect(0, 0, 70, h); g.fillStyle = '#ee6a12'; g.font = '500 30px Jost'; g.fillText('PK', 14, 76); g.fillStyle = '#0e1030'; g.font = '500 76px Jost'; g.letterSpacing = '6px'; g.fillText('OSAMA', 96, 92); });
  [-2.39, 2.38].forEach((z, k) => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.78, .2), new THREE.MeshBasicMaterial({ map: plate })); pl.position.set(0, .5, z); if (k === 0) pl.rotation.y = Math.PI; car.add(pl); });
  const beam = new THREE.SpotLight('#eef2ff', 90, 34, .42, .5, 1.3); beam.position.set(0, .8, -2.2); beam.target.position.set(0, 0, -16); car.add(beam, beam.target);
  const glowTex = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const beamPool = new THREE.Mesh(new THREE.PlaneGeometry(5, 12), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending })); beamPool.rotation.x = -Math.PI / 2; beamPool.position.set(0, .02, -9); car.add(beamPool);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.6), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h / 2); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .015; car.add(shadow);
  car.traverse(o => { if (o.isMesh && o.material !== glass) o.castShadow = !mobile; });
  car.position.set(LANE, 0, 30); scene.add(car);

  /* ---------- post ---------- */
  let composer = null;
  if (!mobile) { composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), .55, .5, .82)); composer.addPass(new OutputPass()); }

  /* ---------- loop ---------- */
  const st = { target: 0, p: 0, z: 30, hold: -1, last: 30, speed: 0 };
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  camPos.set(LANE + 6, 3.4, 40); camLook.set(LANE, 1, 20);
  let run = true, raf = 0, holdMix = 0;
  const io = new IntersectionObserver(es => { run = es[0].isIntersecting; if (run && !raf) loop(); }, { rootMargin: '120px' }); io.observe(canvas);
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .9 ? 62 : 42; camera.updateProjectionMatrix(); composer && composer.setSize(w, h); }
  addEventListener('resize', resize);
  const clock = new THREE.Clock();
  function loop() {
    if (!run) { raf = 0; return; }
    const dt = Math.min(.05, clock.getDelta());
    st.p += (st.target - st.p) * (1 - Math.pow(.0012, dt));
    const tl = timeline(st.p, boards.length);
    const zPrev = car.position.z; car.position.z = tl.z;
    const dz = zPrev - car.position.z; st.speed = lerp(st.speed, tl.hold >= 0 ? 0 : Math.abs(dz) / Math.max(dt, .001), 1 - Math.pow(.02, dt));
    wheels.forEach(w => { w.rotation.x -= dz / .4; });
    body.position.y = Math.sin(performance.now() / 140) * .006 * Math.min(1, st.speed / 6);
    // camera: chase, or frame the billboard when holding
    holdMix = lerp(holdMix, tl.hold >= 0 ? 1 : 0, 1 - Math.pow(.02, dt));
    const cz = car.position.z, aspectNarrow = camera.aspect < .9;
    tmp.set(LANE + (aspectNarrow ? 4.5 : 6.5), aspectNarrow ? 4.2 : 3.3, cz + (aspectNarrow ? 12 : 10.5));
    tmp2.set(LANE - 2.2, 1.6, cz - 10);
    if (tl.hold >= 0) st.board = tl.hold;
    const bz = -GAP * ((st.board || 0) + 1), nx = Math.sin(.62), nz = Math.cos(.62);
    const dist = aspectNarrow ? 28 : 23, shift = aspectNarrow ? 0 : 3.4;
    const holdPos = new THREE.Vector3(-11.8 + nx * dist, aspectNarrow ? 6.6 : 4.6, bz + nz * dist);
    const holdLook = new THREE.Vector3(-11.8 + nz * shift, aspectNarrow ? 4.2 : 6.3, bz - nx * shift);
    tmp.lerp(holdPos, holdMix); tmp2.lerp(holdLook, holdMix);
    camPos.lerp(tmp, 1 - Math.pow(.004, dt)); camLook.lerp(tmp2, 1 - Math.pow(.004, dt));
    camera.position.copy(camPos); camera.lookAt(camLook);
    moon.position.set(car.position.x - 30, 60, car.position.z + 30); moon.target.position.set(car.position.x, 0, car.position.z);
    boardObjs.forEach((b, i) => { b.face.material.emissiveIntensity = lerp(b.face.material.emissiveIntensity, (boards[i].dark ? .8 : .3) * (tl.hold === i ? .9 : .55), .08); });
    if (tl.hold !== st.hold) { st.hold = tl.hold; opts.onHold && opts.onHold(tl.hold); }
    if (opts.onFrame) { tmp.set(car.position.x, 2.3, car.position.z).project(camera); opts.onFrame({ hold: holdMix, p: st.p, kmh: Math.round(st.speed * 3.2), sx: (tmp.x + 1) / 2, sy: (1 - tmp.y) / 2, out: !!tl.out }); }
    composer ? composer.render() : renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  resize(); loop();
  return { setProgress(p) { st.target = clamp(p, 0, 1); }, boardProgress(i) { // progress value at the middle of hold i
    const n = boards.length, seg = 1 / (n + 1), lead = seg * .6, per = (1 - lead - seg * .4) / n; return lead + per * i + per * .25; } };
}
