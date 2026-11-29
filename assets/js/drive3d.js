/* EVO · "Judging the billboard" drive. Sir Osama Musani's car on a sunset highway:
   scroll moves the car, it stops at each EVO billboard and the card for it opens.
   Three.js r170. Built by Nexlyr Solutions. */
import * as THREE from 'three';
import { RoomEnvironment } from '/assets/vendor/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from '/assets/vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '/assets/vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '/assets/vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '/assets/vendor/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from '/assets/vendor/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '/assets/vendor/jsm/libs/meshopt_decoder.module.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const GAP = 70;           // distance between billboards
const LANE = -1.9;        // Pakistan drives on the left
const BX = -13.6, BY = 8.6, BROT = .5; // billboard placement

export function timeline(p, n) {
  const seg = 1 / (n + 1), lead = seg * .6;
  if (p < lead) return { z: lerp(30, -GAP + 4, ease(p / lead)), hold: -1 };
  let q = p - lead; const per = (1 - lead - seg * .4) / n;
  for (let i = 0; i < n; i++) {
    const drive = per * .5, hold = per * .5;
    const z0 = -GAP * (i + 1) + 4, z1 = -GAP * (i + 2) + 4;
    if (q < hold) return { z: z0, hold: i, k: q / hold };
    q -= hold;
    if (i === n - 1) return { z: lerp(z0, z0 - 80, ease(clamp(q / (seg * .4 + drive), 0, 1))), hold: -1, out: true };
    if (q < drive) return { z: lerp(z0, z1, ease(q / drive)), hold: -1 };
    q -= drive;
  }
  return { z: -GAP * (n + 1) - 80, hold: -1, out: true };
}

function canvasTex(w, h, draw, aniso = 8) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);

export async function createDrive(canvas, boards, opts = {}) {
  const mobile = matchMedia('(max-width: 820px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.3 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const HAZE = new THREE.Color('#5a2c14');
  scene.fog = new THREE.FogExp2(HAZE, mobile ? .0065 : .0052);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .4;
  const camera = new THREE.PerspectiveCamera(42, 1, .3, 1400);

  await Promise.all(['400 80px "Bodoni Moda"', 'italic 400 80px "Bodoni Moda"', '400 30px "Jost"', '500 30px "Jost"'].map(f => document.fonts.load(f).catch(() => {})));
  const [logoInk, logoW, paperImg, palmImg] = await Promise.all(['/assets/img/evo-logo.webp', '/assets/img/evo-logo-white.webp', '/assets/img/paper-light.webp', '/assets/img/palm-shadow.webp'].map(loadImg));

  /* ---------- sky, sun, clouds, mountain (follow the camera) ---------- */
  const skyTex = canvasTex(8, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    [[0, '#120c0a'], [.18, '#2b1a13'], [.34, '#4d2716'], [.43, '#8a3c14'], [.475, '#d9601a'], [.497, '#ffa24a'], [.503, '#f08a3a'], [.52, '#3a2015'], [1, '#120c09']].forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 1);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }));
  scene.add(sky);
  const cloudTex = canvasTex(2048, 256, (g, w, h) => {
    for (let i = 0; i < 260; i++) { const x0 = R() * w, y = 40 + R() * (h - 90), rx = 40 + R() * 160, ry = 10 + R() * 26, a = .05 + R() * .1;
      [x0 - w, x0, x0 + w].forEach(x => { const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(48,26,18,${a * 2.4})`); gr.addColorStop(1, 'rgba(48,26,18,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }); }
    for (let i = 0; i < 80; i++) { const x = 140 + R() * (w - 280), y = h * .62 + R() * h * .2, rx = 60 + R() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(255,150,70,.16)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = gr; g.save(); g.translate(x, y); g.scale(1, .18); g.translate(-x, -y); g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }
  }, 4);
  cloudTex.wrapS = THREE.RepeatWrapping; cloudTex.repeat.set(2, 1);
  const clouds = new THREE.Mesh(new THREE.CylinderGeometry(800, 800, 300, 48, 1, true), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  clouds.position.y = 230; scene.add(clouds);
  const sunTex = canvasTex(256, 256, (g, w) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,236,200,1)'); r.addColorStop(.12, 'rgba(255,190,110,.9)'); r.addColorStop(.4, 'rgba(255,120,40,.28)'); r.addColorStop(1, 'rgba(255,100,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sun.scale.set(260, 260, 1); scene.add(sun);
  const mtTex = canvasTex(2048, 512, (g, w, h) => {
    const ridge = (base, amp, col, peaks) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) { let y = base; peaks.forEach(([cx, ph, sp]) => { y -= ph * Math.exp(-Math.pow((x - cx) / sp, 2)); }); y -= amp * Math.sin(x / 70) * Math.sin(x / 23); g.lineTo(x, y); } g.lineTo(w, h); g.fill(); };
    ridge(h * .86, 6, 'rgba(78,36,20,.6)', [[300, 60, 180], [1500, 70, 260], [1900, 40, 120]]);
    ridge(h * .9, 5, 'rgba(40,20,13,.96)', [[820, 300, 230], [1150, 90, 260], [200, 70, 200], [1700, 120, 220]]);
    const hz = g.createLinearGradient(0, h * .55, 0, h); hz.addColorStop(0, 'rgba(255,140,60,0)'); hz.addColorStop(1, 'rgba(255,140,60,.12)'); g.fillStyle = hz; g.fillRect(0, 0, w, h);
  }, 4);
  const mountain = new THREE.Mesh(new THREE.PlaneGeometry(1700, 210), new THREE.MeshBasicMaterial({ map: mtTex, transparent: true, fog: false, depthWrite: false }));
  scene.add(mountain);

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight('#ffb27a', '#1b110b', .75));
  const key = new THREE.DirectionalLight('#ffb067', 2.1); key.castShadow = !mobile; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 220 }); key.shadow.bias = -.0003; key.shadow.normalBias = .03;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#ffd9b8', .35); fill.position.set(10, 12, 40); scene.add(fill);

  /* ---------- highway ---------- */
  const LEN = GAP * (boards.length + 2) + 260, MID = -LEN / 2 + 80;
  const asphaltTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#211d1b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const v = 22 + R() * 30; g.fillStyle = `rgba(${v + 6},${v + 2},${v},.55)`; g.fillRect(R() * w, R() * h, 1.4, 1.4); } for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(R() * w, 0, 30 + R() * 50, h); } });
  asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping; asphaltTex.repeat.set(4, LEN / 12);
  const RW = 17;
  const road = new THREE.Mesh(new THREE.BoxGeometry(RW, 1.6, LEN), [0, 0, 0, 0, 0, 0].map((_, i) => i === 2 ? new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: .5, metalness: .05, color: '#c4b8ae' }) : new THREE.MeshStandardMaterial({ color: '#5b524a', roughness: .8 })));
  road.position.set(0, -.8, MID); road.receiveShadow = true; scene.add(road);
  const yel = new THREE.MeshBasicMaterial({ color: '#f2a531' });
  const dash = canvasTex(32, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h * .45); }, 4); dash.wrapT = THREE.RepeatWrapping; dash.repeat.set(1, LEN / 11);
  const dashM = new THREE.MeshBasicMaterial({ color: '#f2a531', alphaMap: dash, transparent: true });
  const strip = (x, wdt, m) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(wdt, LEN), m); s.rotation.x = -Math.PI / 2; s.position.set(x, .012, MID); scene.add(s); };
  strip(-7.7, .2, yel); strip(7.7, .2, yel); strip(-.12, .14, yel); strip(.12, .14, yel); strip(-3.9, .18, dashM); strip(3.9, .18, dashM);
  // Jersey barriers + deck edge
  const barM = new THREE.MeshStandardMaterial({ color: '#8c8178', roughness: .85 });
  const jersey = new THREE.Shape(); jersey.moveTo(-.4, 0); jersey.lineTo(.4, 0); jersey.lineTo(.32, .28); jersey.lineTo(.14, .4); jersey.lineTo(.11, 1.05); jersey.lineTo(-.11, 1.05); jersey.lineTo(-.14, .4); jersey.lineTo(-.32, .28); jersey.closePath();
  const jg = new THREE.ExtrudeGeometry(jersey, { depth: LEN, bevelEnabled: false }); jg.translate(0, 0, -LEN / 2);
  [-RW / 2 + .4, RW / 2 - .4].forEach(x => { const b = new THREE.Mesh(jg, barM); b.position.set(x, 0, MID); b.castShadow = !mobile; b.receiveShadow = true; scene.add(b); });
  const capM = new THREE.MeshBasicMaterial({ color: '#ffb067' });
  for (let z = 20; z > -LEN + 80; z -= 9) [-RW / 2 + .4, RW / 2 - .4].forEach(x => { const r = new THREE.Mesh(new THREE.BoxGeometry(.08, .1, .3), capM); r.position.set(x + (x < 0 ? .13 : -.13), .7, z); scene.add(r); });
  // pillars under the deck
  const pilM = new THREE.MeshStandardMaterial({ color: '#3a322c', roughness: .9 });
  for (let z = 10; z > -LEN + 80; z -= 40) { const p = new THREE.Mesh(new THREE.BoxGeometry(3, 14, 2.2), pilM); p.position.set(0, -8.6, z); scene.add(p); }

  /* ---------- valley: terrain + city lights ---------- */
  const terr = new THREE.Mesh(new THREE.PlaneGeometry(1600, LEN + 900), new THREE.MeshStandardMaterial({ color: '#1e140e', roughness: 1 }));
  terr.rotation.x = -Math.PI / 2; terr.position.set(0, -15, MID - 300); scene.add(terr);
  const N = mobile ? 2600 : 5200, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cA = new THREE.Color('#ffb15a'), cB = new THREE.Color('#fff1d6'), cC = new THREE.Color('#ff6a2a');
  for (let i = 0; i < N; i++) { const side = R() < .5 ? -1 : 1; const x = side * (30 + Math.pow(R(), .7) * 520); const z = 60 - R() * (LEN + 700);
    pos.set([x, -14.6, z], i * 3); const c = R() < .6 ? cA : R() < .7 ? cB : cC; col.set([c.r, c.g, c.b], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dotTex = canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }, 1);
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 1.3, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })));

  /* ---------- palms ---------- */
  const trunkM = new THREE.MeshStandardMaterial({ color: '#2a1d15', roughness: .9 }), frondM = new THREE.MeshStandardMaterial({ color: '#1f1a12', roughness: .8, side: THREE.DoubleSide });
  const frondTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 6); g.stroke();
    for (let y = h - 20; y > 14; y -= 13) { const t = y / h, len = (w / 2 - 8) * Math.sin(Math.PI * (1 - t) * .95 + .15); g.lineWidth = 5 * t + 2; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + sd * len * .5, y - 10, w / 2 + sd * len, y - 34 * t - 8); g.stroke(); }); } }, 4);
  frondM.alphaMap = frondTex; frondM.alphaTest = .45; frondM.transparent = false;
  const leafGeo = (() => { const g = new THREE.PlaneGeometry(2.4, 5, 2, 12); g.translate(0, 2.5, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -Math.pow(y / 5, 2) * 2.6 - Math.abs(x) * .35); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; })();
  function palm(x, z, h) {
    const g = new THREE.Group(); const lean = (R() - .5) * .5;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * .3, h * .5, 0), new THREE.Vector3(lean, h, lean * .3)]);
    const tr = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, .2, 7), trunkM); tr.castShadow = !mobile; g.add(tr);
    const top = curve.getPoint(1); const crown = new THREE.Group(); crown.position.copy(top); g.add(crown);
    for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(leafGeo, frondM); l.rotation.y = i / 14 * Math.PI * 2 + R() * .3; l.rotation.x = (R() - .3) * .5; l.rotation.z = (R() - .5) * .2; l.scale.setScalar(.9 + R() * .35); l.castShadow = !mobile; crown.add(l); }
    g.position.set(x, 0, z); scene.add(g);
  }
  for (let z = 24; z > -LEN + 90; z -= 15 + R() * 12) { if (R() < .8) palm(RW / 2 + 2.6 + R() * 3, z, 10 + R() * 5); if (R() < .45 && !boards.some((_, k) => Math.abs(z + GAP * (k + 1)) < 14)) palm(-RW / 2 - 2.6 - R() * 3, z, 9 + R() * 5); }
  // ground under palms (embankment shoulders)
  [-1, 1].forEach(s => { const sh = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, LEN), new THREE.MeshStandardMaterial({ color: '#1a130e', roughness: 1 })); sh.position.set(s * (RW / 2 + 7), -.62, MID); sh.receiveShadow = true; scene.add(sh); });

  /* ---------- billboards (paper, like the cards) ---------- */
  const boardObjs = boards.map((b, i) => {
    const tex = canvasTex(1536, 640, (g, w, h) => {
      if (b.dark) { g.fillStyle = '#17140f'; g.fillRect(0, 0, w, h); const r = g.createRadialGradient(w * .8, 0, 10, w * .8, 0, w * .7); r.addColorStop(0, 'rgba(238,106,18,.22)'); r.addColorStop(1, 'rgba(238,106,18,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
      else { if (paperImg) g.drawImage(paperImg, 0, 0, w, h * paperImg.width / w > h ? h : w * paperImg.height / paperImg.width); else { g.fillStyle = '#f1efe9'; g.fillRect(0, 0, w, h); }
        if (palmImg) { g.save(); g.globalAlpha = .28; g.globalCompositeOperation = 'multiply'; g.drawImage(palmImg, w * .45, -h * .2, w * .65, w * .65 * palmImg.height / palmImg.width); g.restore(); } }
      const ink = b.dark ? '#f4efe6' : '#17140f', sub = b.dark ? '#c8bfb2' : '#4a443b';
      g.fillStyle = '#ee6a12'; g.fillRect(84, 112, 70, 3);
      g.fillStyle = sub; g.font = '500 28px Jost'; g.letterSpacing = '9px'; g.fillText(b.kicker.toUpperCase(), 176, 124);
      g.fillStyle = ink; g.font = '400 150px "Bodoni Moda"'; g.letterSpacing = '-4px'; g.fillText(b.t1, 74, 300);
      g.fillStyle = '#ee6a12'; g.font = 'italic 400 150px "Bodoni Moda"'; g.fillText(b.t2, 74, 450);
      g.fillStyle = sub; g.font = '400 34px Jost'; g.letterSpacing = '1px'; g.fillText(b.line, 82, 548);
      const lg = b.dark ? logoW : logoInk; if (lg) { const lh = 200, lw = lg.width / lg.height * lh; g.drawImage(lg, w - lw - 96, 70, lw, lh); }
      g.fillStyle = b.dark ? 'rgba(244,239,230,.12)' : 'rgba(23,20,15,.12)'; g.fillRect(w - 600, h - 92, 520, 1);
      g.fillStyle = b.dark ? 'rgba(244,239,230,.55)' : 'rgba(23,20,15,.55)'; g.font = '400 22px Jost'; g.letterSpacing = '6px'; g.fillText('EVO-INSTITUTE.NEXLYR.SOLUTIONS', w - 600, h - 50);
    });
    const grp = new THREE.Group(); const W = 14, H = 5.8;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: b.dark ? .5 : .14, roughness: .75 }));
    face.position.set(0, BY, .17); grp.add(face);
    const frameM = new THREE.MeshStandardMaterial({ color: '#141210', metalness: .75, roughness: .35 });
    const back = new THREE.Mesh(new THREE.BoxGeometry(W + .36, H + .36, .3), frameM); back.position.set(0, BY, 0); back.castShadow = !mobile; grp.add(back);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(W + .5, .08, .5), new THREE.MeshStandardMaterial({ color: '#ee6a12', metalness: .4, roughness: .4 })); lip.position.set(0, BY - H / 2 - .2, .15); grp.add(lip);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, BY - H / 2 + 14, 20), frameM); pole.position.set(0, (BY - H / 2 - 14) / 2, -.4); grp.add(pole);
    const walk = new THREE.Mesh(new THREE.BoxGeometry(W + .4, .08, 1.1), frameM); walk.position.set(0, BY - H / 2 - .35, .55); grp.add(walk);
    for (let k = -2; k <= 2; k++) { const arm = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 1.2), frameM); arm.position.set(k * 3, BY + H / 2 + .2, .6); grp.add(arm);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(.7, .16, .26), new THREE.MeshBasicMaterial({ color: '#fff1dc' })); lamp.position.set(k * 3, BY + H / 2 + .2, 1.2); grp.add(lamp); }
    if (!mobile) { const spot = new THREE.SpotLight('#ffe9cc', b.dark ? 22 : 6, 16, .95, .7, 1.4); spot.position.set(0, BY + H / 2 + 1.2, 3.2); spot.target.position.set(0, BY - .6, 0); grp.add(spot, spot.target); }
    grp.position.set(BX, 0, -GAP * (i + 1)); grp.rotation.y = BROT;
    scene.add(grp); return { grp, face };
  });

  /* ---------- the car ---------- */
  const car = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: '#1a1512', metalness: .6, roughness: .02, clearcoat: 1, envMapIntensity: 2.2 });
  const paint = new THREE.MeshPhysicalMaterial({ color: '#7d0f12', metalness: .6, roughness: .26, clearcoat: 1, clearcoatRoughness: .05 });
  const prof = (pts, depth, bevel) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 4, curveSegments: 12 });
    g.translate(0, 0, -depth / 2); g.rotateY(-Math.PI / 2); return g; };
  const bodyPts = [[-2.12, .3], [-2.3, .42], [-2.34, .62], [-2.26, .8], [-2.0, .9], [-1.2, .97], [.4, 1.0], [2.12, 1.03], [2.3, .9], [2.33, .5], [2.16, .3]];
  const body = new THREE.Mesh(prof(bodyPts, 1.76, .1), paint); car.add(body);
  const house = new THREE.Mesh(prof([[-.92, .98], [-.14, 1.42], [.76, 1.44], [1.62, 1.02]], 1.34, .1), paint); car.add(house);
  const sideGlass = new THREE.Mesh(prof([[-.7, 1.06], [-.1, 1.37], [.72, 1.39], [1.4, 1.08]], 1.56), glass); car.add(sideGlass);
  const topGlass = new THREE.Mesh(prof([[-.98, 1.0], [-.16, 1.49], [-.02, 1.5], [-.2, 1.43], [-.8, 1.05]], 1.24), glass); const rearGlass = new THREE.Mesh(prof([[1.1, 1.22], [.82, 1.5], [.7, 1.5], [1.0, 1.24]], 1.24), glass); car.add(rearGlass); car.add(topGlass);
  
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.0, .14, 3.4), new THREE.MeshStandardMaterial({ color: '#07080f', roughness: .6 })); skirt.position.set(0, .34, 0); car.add(skirt);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.0, .045, 4.2), new THREE.MeshStandardMaterial({ color: '#ee6a12', emissive: '#ee6a12', emissiveIntensity: .35, metalness: .5, roughness: .3 })); stripe.position.set(0, .64, 0); car.add(stripe);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, .16, .05), new THREE.MeshStandardMaterial({ color: '#05060a', metalness: .8, roughness: .3 })); grille.position.set(0, .56, -2.36); car.add(grille);
  const chrome = new THREE.MeshStandardMaterial({ color: '#d9dce8', metalness: 1, roughness: .15 });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.6, .025, 2.4), chrome); trim.position.set(0, 1.05, .35); car.add(trim);
  const tireM = new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: .85 }), rimM = new THREE.MeshStandardMaterial({ color: '#d8d1c5', metalness: 1, roughness: .22 });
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
  const plate = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f5f3ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#17140f'; g.fillRect(0, 0, 70, h); g.fillStyle = '#ee6a12'; g.font = '500 30px Jost'; g.fillText('PK', 14, 76); g.fillStyle = '#17140f'; g.font = '500 76px Jost'; g.letterSpacing = '6px'; g.fillText('OSAMA', 96, 92); });
  [-2.39, 2.38].forEach((z, k) => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.78, .2), new THREE.MeshBasicMaterial({ map: plate })); pl.position.set(0, .5, z); if (k === 0) pl.rotation.y = Math.PI; car.add(pl); });
  const beam = new THREE.SpotLight('#fff0dc', 30, 30, .42, .5, 1.3); beam.position.set(0, .8, -2.2); beam.target.position.set(0, 0, -16); car.add(beam, beam.target);
  const glowTex = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const beamPool = new THREE.Mesh(new THREE.PlaneGeometry(5, 12), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending })); beamPool.rotation.x = -Math.PI / 2; beamPool.position.set(0, .02, -9); car.add(beamPool);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.6), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h / 2); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .015; car.add(shadow);
  /* the real car: Mercedes E-Class W212 by Peter_D (CC BY 4.0), swapped in for the stand-in body */
  let spinners = [];
  try {
    const gl = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/assets/models/car-eclass.glb');
    const m = gl.scene; let box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
    if (size.x > size.z) { m.rotation.y = Math.PI / 2; m.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(m); size = box.getSize(new THREE.Vector3()); }
    const k = 4.85 / size.z; m.scale.multiplyScalar(k); m.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(m); const c = box.getCenter(new THREE.Vector3());
    const holder = new THREE.Group(); m.position.sub(new THREE.Vector3(c.x, box.min.y, c.z)); holder.add(m); holder.rotation.y = 0;
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = !mobile; o.receiveShadow = true; const mt = o.material; if (!mt) return;
      const n = (mt.name || '').toLowerCase();
      if (n === 'paint' || n.includes('body')) { mt.color = new THREE.Color('#6e0b10'); mt.metalness = .55; mt.roughness = .22; if ('clearcoat' in mt) { mt.clearcoat = 1; mt.clearcoatRoughness = .04; } }
      if (n.includes('lights') && !n.includes('glass')) { mt.emissive = new THREE.Color('#ff3b2e'); mt.emissiveIntensity = .6; }
      mt.envMapIntensity = 1.3; });
    m.traverse(o => { if (/^Wheel(FL|FR|RL|RR)$/i.test(o.name)) spinners.push(o); });
    [...car.children].forEach(ch => { if (ch !== beam && ch !== beam.target && ch !== beamPool && ch !== shadow) car.remove(ch); });
    car.add(holder); wheels.length = 0;
  } catch (e) { console.warn('car model fallback', e); }
  car.traverse(o => { if (o.isMesh && o.material !== glass) o.castShadow = !mobile; });
  car.position.set(LANE, 0, 30); scene.add(car);


  /* ---------- post ---------- */
  let composer = null;
  if (!mobile) { const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), .42, .55, .9)); composer.addPass(new OutputPass()); }

  /* ---------- loop ---------- */
  const st = { target: 0, p: 0, hold: -1, speed: 0, board: 0 };
  const camPos = new THREE.Vector3(LANE + .6, 3.2, 44), camLook = new THREE.Vector3(LANE, 2, 0), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const holdPos = new THREE.Vector3(), holdLook = new THREE.Vector3();
  let run = true, raf = 0, holdMix = 0; const perf = { n: 0, sum: 0, level: 0 };
  const io = new IntersectionObserver(es => { run = es[0].isIntersecting; if (run && !raf) loop(); }, { rootMargin: '120px' }); io.observe(canvas);
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .9 ? 60 : 40; camera.updateProjectionMatrix(); composer && composer.setSize(w, h); }
  addEventListener('resize', resize);
  const clock = new THREE.Clock();
  function loop() {
    if (!run) { raf = 0; return; }
    const dt = Math.min(.05, clock.getDelta());
    if (dt < .049) { perf.n++; perf.sum += dt; } if (perf.n === 50) { const avg = perf.sum / 50 * 1000; perf.n = 0; perf.sum = 0;
      if (avg > 26 && perf.level === 0) { perf.level = 1; renderer.setPixelRatio(1); resize(); } else if (avg > 30 && perf.level === 1) { perf.level = 2; composer = null; renderer.shadowMap.enabled = false; } }
    st.p += (st.target - st.p) * (1 - Math.pow(.0012, dt));
    const tl = timeline(st.p, boards.length);
    const zPrev = car.position.z; car.position.z = tl.z;
    const dz = zPrev - car.position.z; st.speed = lerp(st.speed, tl.hold >= 0 ? 0 : Math.abs(dz) / Math.max(dt, .001), 1 - Math.pow(.02, dt));
    wheels.forEach(w => { w.rotation.x -= dz / .4; }); spinners.forEach(w => { w.rotateX(-dz / .36); });
    car.children.forEach(ch => { if (ch.isGroup) ch.position.y = Math.sin(performance.now() / 140) * .006 * Math.min(1, st.speed / 6); });
    holdMix = lerp(holdMix, tl.hold >= 0 ? 1 : 0, 1 - Math.pow(.02, dt));
    const cz = car.position.z, narrow = camera.aspect < .9;
    tmp.set(LANE + (narrow ? .3 : .7), narrow ? 4.4 : 3.1, cz + (narrow ? 13 : 10.5));
    tmp2.set(LANE + .2, narrow ? 2.6 : 2.3, cz - 34);
    if (tl.hold >= 0) st.board = tl.hold;
    const bz = -GAP * (st.board + 1), nx = Math.sin(BROT), nz = Math.cos(BROT);
    const dist = narrow ? 30 : 24, shift = narrow ? 0 : 3.6;
    holdPos.set(BX + nx * dist, narrow ? 8.6 : 6.2, bz + nz * dist);
    holdLook.set(BX + nz * shift, narrow ? 6.2 : BY - .3, bz - nx * shift);
    tmp.lerp(holdPos, holdMix); tmp2.lerp(holdLook, holdMix);
    camPos.lerp(tmp, 1 - Math.pow(.004, dt)); camLook.lerp(tmp2, 1 - Math.pow(.004, dt));
    camera.position.copy(camPos); camera.lookAt(camLook);
    // the sky world follows the camera
    sky.position.copy(camera.position); clouds.position.set(camera.position.x, 230, camera.position.z);
    sun.position.set(camera.position.x + 90, 30, camera.position.z - 700);
    mountain.position.set(camera.position.x - 40, 66, camera.position.z - 780);
    key.position.set(car.position.x + 30, 40, car.position.z - 90); key.target.position.set(car.position.x, 0, car.position.z - 10);
    boardObjs.forEach((b, i) => { b.face.material.emissiveIntensity = lerp(b.face.material.emissiveIntensity, (boards[i].dark ? .48 : .13) * (tl.hold === i ? 1.2 : 1), .08); });
    if (tl.hold !== st.hold) { st.hold = tl.hold; opts.onHold && opts.onHold(tl.hold); }
    if (opts.onFrame) { tmp.set(car.position.x, 2.3, car.position.z).project(camera); opts.onFrame({ hold: holdMix, p: st.p, kmh: Math.round(st.speed * 3.2), sx: (tmp.x + 1) / 2, sy: (1 - tmp.y) / 2, out: !!tl.out }); }
    composer ? composer.render() : renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  resize(); loop();
  return { setProgress(p) { st.target = clamp(p, 0, 1); } };
}
