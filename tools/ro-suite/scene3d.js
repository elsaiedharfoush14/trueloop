/* TrueLoop RO Design Suite — 3D scenes (three.js, vendored in assets/three).
   plant(el, {onPick}) : small RO plant, 10 clickable pieces of equipment, water moving in the pipes.
   skid(el, cfg)       : RO skid for an array {split:[n1,n2,..], perPV, port:'side'|'end'}. */
import * as THREE from '../../assets/three/three.module.min.js';
import { OrbitControls } from '../../assets/three/OrbitControls.js';

const C = { feed: 0x1268d3, filt: 0x16b9e0, perm: 0x1db57a, conc: 0xc2561b, cip: 0x8a99a6, steel: 0xc9d3da, navy: 0x0b2236, pump: 0x2f6f8f, motor: 0x3a4a57 };
const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;

function stage(el, camPos, target) {
  const w = el.clientWidth || 600, h = el.clientHeight || 400;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 500);
  camera.position.copy(camPos);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 4; controls.maxDistance = 80;
  scene.add(new THREE.HemisphereLight(0xffffff, dark() ? 0x0a1a26 : 0x8aa0b0, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(12, 22, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 80 });
  scene.add(sun);
  const grid = new THREE.GridHelper(80, 80, dark() ? 0x1e3d50 : 0xc5d3dc, dark() ? 0x14303f : 0xdbe5ec);
  grid.position.y = -0.01; scene.add(grid);
  const ro = new ResizeObserver(() => { const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; renderer.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix(); });
  ro.observe(el);
  let raf = 0, ticks = [];
  const loop = (ts) => { raf = requestAnimationFrame(loop); ticks.forEach(f => f(ts)); controls.update(); renderer.render(scene, camera); };
  raf = requestAnimationFrame(loop);
  return {
    renderer, scene, camera, controls, ticks,
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    }
  };
}

const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.25 }, o));
function mesh(g, m, x = 0, y = 0, z = 0) { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true; return k; }

/* pipe through orthogonal points + moving water dots */
function pipe(group, pts, color, r, ticks, speed = 2.2) {
  const m = mat(color, { roughness: 0.35, metalness: 0.4 });
  const v = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
  let len = 0; const segs = [];
  for (let i = 0; i < v.length - 1; i++) {
    const a = v[i], b = v[i + 1], d = b.clone().sub(a), L = d.length(); if (L < 1e-6) continue;
    const c = mesh(new THREE.CylinderGeometry(r, r, L, 14), m);
    c.position.copy(a.clone().add(b).multiplyScalar(0.5));
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    group.add(c);
    group.add(mesh(new THREE.SphereGeometry(r * 1.15, 12, 10), m, b.x, b.y, b.z));
    segs.push({ a, d, L, s: len }); len += L;
  }
  if (!ticks || len < 0.5) return;
  const n = Math.max(3, Math.round(len / 1.1)), dots = [];
  const dm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 8, 6), dm); group.add(s); dots.push(s); }
  ticks.push(ts => {
    const off = (ts / 1000 * speed) % len;
    dots.forEach((s, i) => {
      let p = (off + i * len / n) % len, k = segs.find(q => p >= q.s && p <= q.s + q.L) || segs[segs.length - 1];
      s.position.copy(k.a).addScaledVector(k.d, (p - k.s) / k.L);
    });
  });
}

function badge(n) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  g.fillStyle = '#071b2b'; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fill();
  g.lineWidth = 8; g.strokeStyle = '#16b9e0'; g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 58px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 68);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false }));
  sp.scale.set(0.75, 0.75, 1); sp.renderOrder = 10; return sp;
}

function vtank(r, h, color) {
  const g = new THREE.Group(), m = mat(color, { metalness: 0.15, roughness: 0.6 });
  g.add(mesh(new THREE.CylinderGeometry(r, r, h, 40), m, 0, h / 2, 0));
  g.add(mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.08, 40), mat(0x8fa3b0), 0, h, 0));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.25, 16), mat(0x8fa3b0), 0, h + 0.12, 0));
  return g;
}
function pumpSet(color) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.12, 0.8), mat(0x3d4b55), 0, 0.06, 0));
  const vol = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.32, 28), mat(color)); vol.rotation.x = Math.PI / 2; vol.position.set(-0.55, 0.5, 0); g.add(vol);
  const mot = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.95, 24), mat(C.motor)); mot.rotation.z = Math.PI / 2; mot.position.set(0.35, 0.45, 0); g.add(mot);
  for (let i = 0; i < 6; i++) { const f = mesh(new THREE.BoxGeometry(0.85, 0.03, 0.04), mat(C.motor)); f.position.set(0.35, 0.45 + 0.28 * Math.cos(i), 0.28 * Math.sin(i)); g.add(f); }
  return g;
}
function filterVessel(r, h, color) {
  const g = new THREE.Group(), m = mat(color, { metalness: 0.35 });
  g.add(mesh(new THREE.CylinderGeometry(r, r, h, 32), m, 0, h / 2 + 0.4, 0));
  const top = mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, h + 0.4, 0); g.add(top);
  const bot = mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m, 0, 0.4, 0); g.add(bot);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), mat(0x3d4b55), a * r * 0.6, 0.2, b * r * 0.6)));
  return g;
}

/* ---------------- plant ---------------- */
export function plant(el, opts = {}) {
  const narrow = () => (el.clientWidth || 1) / (el.clientHeight || 1) < 1.1;
  const HOME = () => narrow() ? new THREE.Vector3(3, 26, 38) : new THREE.Vector3(4, 15, 22);
  const S = stage(el, HOME(), new THREE.Vector3(1, 1, 0));
  const { scene, ticks, camera, controls } = S;
  const slab = mesh(new THREE.BoxGeometry(28, 0.3, 10), mat(C.navy, { metalness: 0.1, roughness: 0.8 }), 1, -0.15, 0); scene.add(slab);
  const items = [];
  const add = (g, x, z, top, i) => { g.position.set(x, 0, z); g.userData.idx = i; scene.add(g); const b = badge(i + 1); b.position.set(x, top + 0.7, z); b.userData.idx = i; scene.add(b); items.push({ g, b, x, z, top }); };

  add(vtank(1.4, 2.8, 0xdfe6ea), -11, 0, 2.9, 0);                                   // 1 feed tank
  add(pumpSet(C.pump), -8, 0.3, 0.9, 1);                                             // 2 booster
  const mmf = new THREE.Group(); [-0.85, 0.85].forEach(z => { const f = filterVessel(0.6, 1.9, 0x2a5bd7); f.position.z = z; mmf.add(f); });
  add(mmf, -5.3, 0, 3.0, 2);                                                         // 3 MMF
  const dos = new THREE.Group(); dos.add(mesh(new THREE.BoxGeometry(2.2, 0.1, 1.1), mat(0x3d4b55), 0, 0.05, 0));
  [[0x7c4dcc, -0.7], [0xe0901b, 0], [0xd23b3b, 0.7]].forEach(([c, x]) => { const tk = vtank(0.27, 0.9, c); tk.position.set(x, 0.1, -0.2); dos.add(tk); dos.add(mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), mat(0x22313c), x, 0.2, 0.35)); });
  add(dos, -2.4, -2.3, 1.3, 3);                                                      // 4 dosing
  add(filterVessel(0.32, 1.2, 0xe3e8ec), -0.2, 0, 2.1, 4);                           // 5 cartridge
  add(pumpSet(0x1d8a63), 2.4, 0.3, 0.9, 5);                                          // 6 HP pump
  const rack = new THREE.Group(), pvm = mat(0xf3f5f7, { metalness: 0.1, roughness: 0.4 });
  for (let lv = 0; lv < 3; lv++) for (let c = 0; c < 2; c++) {
    const pv = mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.2, 24), pvm); pv.rotation.z = Math.PI / 2; pv.position.set(0, 0.55 + lv * 0.55, -0.35 + c * 0.7); rack.add(pv);
    [-2.65, 2.65].forEach(x => rack.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 24), mat(0x6b7b86), x, 0.55 + lv * 0.55, -0.35 + c * 0.7).rotateZ(Math.PI / 2)));
  }
  [-2.2, 2.2].forEach(x => [-0.7, 0.7].forEach(z => rack.add(mesh(new THREE.BoxGeometry(0.08, 2.1, 0.08), mat(0x3d4b55), x, 1.05, z))));
  add(rack, 7.3, 0, 2.2, 6);                                                         // 7 PVs
  const valve = new THREE.Group(); valve.add(mesh(new THREE.SphereGeometry(0.22, 16, 12), mat(0x22313c), 0, 0.9, 0)); valve.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), mat(0x22313c), 0, 1.25, 0)); valve.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 20), mat(0xd23b3b), 0, 1.5, 0));
  add(valve, 11.4, 2.4, 1.6, 7);                                                     // 8 conc valve
  add(vtank(1.15, 2.5, 0xdfe6ea), 12.6, -1.2, 2.6, 8);                               // 9 permeate tank
  const cip = new THREE.Group(); cip.add(vtank(0.55, 1.2, 0xbfc9d0)); const cp = pumpSet(0x6b7b86); cp.scale.setScalar(0.6); cp.position.set(1.2, 0, 0.2); cip.add(cp);
  add(cip, 7, -3.4, 1.5, 9);                                                         // 10 CIP

  const P = new THREE.Group(); scene.add(P);
  pipe(P, [[-11, 0.5, 1.45], [-11, 0.5, 1.6], [-8.6, 0.5, 1.6], [-8.6, 0.5, 0.3]], C.feed, 0.09, ticks);
  pipe(P, [[-7.5, 0.5, 0.3], [-6.4, 0.5, 0.3], [-6.4, 2.6, 0.3], [-5.3, 2.6, 0]], C.feed, 0.09, ticks);
  pipe(P, [[-5.3, 0.3, 0], [-4.3, 0.3, 0], [-0.2, 0.3, 0]], C.filt, 0.09, ticks);
  pipe(P, [[-2.4, 0.35, -1.9], [-2.4, 0.35, 0]], 0xe0901b, 0.04, ticks, 0.8);
  pipe(P, [[-0.2, 1.6, 0], [0.8, 1.6, 0], [0.8, 0.5, 0.3], [1.85, 0.5, 0.3]], C.filt, 0.09, ticks);
  pipe(P, [[2.9, 0.5, 0.3], [3.9, 0.5, 0.3], [3.9, 0.55, 1.2], [4.4, 0.55, 1.2], [4.4, 1.65, 1.2]], C.feed, 0.11, ticks, 3);
  pipe(P, [[10.2, 1.65, 1.2], [10.2, 0.9, 1.2], [10.2, 0.9, 2.4], [11.4, 0.9, 2.4], [13.5, 0.9, 2.4], [13.5, 0.3, 4.6]], C.conc, 0.09, ticks);
  pipe(P, [[10.2, 1.1, -0.9], [11.4, 1.1, -0.9], [11.4, 2.3, -1.2], [11.6, 2.3, -1.2]], C.perm, 0.09, ticks);
  pipe(P, [[12.6, 0.35, -2.45], [12.6, 0.35, -3.4], [7.6, 0.35, -3.4]], C.cip, 0.06, null);
  pipe(P, [[6.4, 0.35, -3.4], [4.6, 0.35, -3.4], [4.6, 0.35, -0.9], [4.4, 0.6, -0.9]], C.cip, 0.06, null);

  // picking
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  const owner = o => { while (o && o.userData.idx === undefined) o = o.parent; return o ? o.userData.idx : undefined; };
  const targets = items.flatMap(it => [it.g, it.b]);
  let down = null, sel = -1;
  const pos = e => { const r = S.renderer.domElement.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  const hit = () => { ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(targets, true)[0]; return h ? owner(h.object) : undefined; };
  const cv = S.renderer.domElement;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointermove', e => { pos(e); cv.style.cursor = hit() !== undefined ? 'pointer' : 'grab'; });
  cv.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    pos(e); const i = hit(); if (i !== undefined) { select(i); opts.onPick && opts.onPick(i); }
  });
  // focus animation
  let anim = null;
  function fly(to, look) { const p0 = camera.position.clone(), t0 = controls.target.clone(), st = performance.now(); anim = ts => { const k = Math.min(1, (ts - st) / 700), e = k * (2 - k); camera.position.lerpVectors(p0, to, e); controls.target.lerpVectors(t0, look, e); if (k >= 1) anim = null; }; }
  ticks.push(ts => { if (anim) anim(ts); items.forEach((it, i) => { const s = i === sel ? 1.0 + 0.07 * Math.sin(ts / 180) : 0.75; it.b.scale.set(s, s, 1); }); });
  function select(i) {
    sel = i; const it = items[i];
    items.forEach((x, j) => x.b.material.color.set(j === i ? 0xffb21e : 0xffffff));
    fly(new THREE.Vector3(it.x + 5, it.top + (narrow() ? 10 : 7), it.z + (narrow() ? 16 : 11)), new THREE.Vector3(it.x, it.top * 0.45, it.z));
  }
  return {
    select,
    reset() { sel = -1; items.forEach(x => x.b.material.color.set(0xffffff)); fly(HOME(), new THREE.Vector3(1, 1, 0)); },
    dispose: S.dispose
  };
}

/* ---------------- skid ---------------- */
export function skid(el, cfg) {
  const S = stage(el, new THREE.Vector3(9, 7, 12), new THREE.Vector3(0, 1.6, 0));
  const { scene, ticks } = S;
  let G = null, myTicks = [];
  function build(c) {
    if (G) { scene.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose(); }); ticks.splice(0, ticks.length, ...ticks.filter(f => myTicks.indexOf(f) < 0)); }
    G = new THREE.Group(); myTicks = []; scene.add(G);
    const split = (c.split || [1]).slice(0, 3), n = Math.max(1, c.perPV || 6), side = c.port !== 'end';
    const small = c.dia === 4, L = Math.min(9, 0.95 * n + 0.6), R = small ? 0.1 : 0.2, gapY = small ? 0.32 : 0.5, gapZ = small ? 0.36 : 0.55, maxLv = 6;   // 4-inch or 8-inch vessels (40-inch elements)
    const pvm = mat(0xf5f7f9, { metalness: 0.08, roughness: 0.35 }), cap = mat(0x5f6f7a), frame = mat(0x2b3a45);
    let z0 = 0; const stagesInfo = [];
    split.forEach((cnt, s) => {
      const cols = Math.ceil(cnt / maxLv), lv = Math.min(cnt, maxLv), info = { zs: [], ys: [] };
      for (let i = 0; i < cnt; i++) {
        const col = Math.floor(i / maxLv), row = i % maxLv, z = z0 + col * gapZ, y = 0.5 + row * gapY;
        const pv = mesh(new THREE.CylinderGeometry(R, R, L, 24), s === 0 ? pvm : mat(s === 1 ? 0xe6eef4 : 0xd9e4ec, { metalness: 0.08, roughness: 0.35 }));
        pv.rotation.z = Math.PI / 2; pv.position.set(0, y, z); G.add(pv);
        [-L / 2, L / 2].forEach(x => { const e = mesh(new THREE.CylinderGeometry(R * 1.12, R * 1.12, 0.1, 24), cap); e.rotation.z = Math.PI / 2; e.position.set(x, y, z); G.add(e); });
        for (let k = 1; k < n; k++) G.add(mesh(new THREE.TorusGeometry(R * 1.01, 0.008, 6, 24), mat(0x9fb0bb), -L / 2 + L * k / n, y, z).rotateY(Math.PI / 2));
        // ports
        const pm = side ? new THREE.CylinderGeometry(0.06, 0.06, 0.28, 10) : new THREE.CylinderGeometry(0.06, 0.06, 0.24, 10);
        if (side) { [[-L / 2 + 0.25, C.feed], [L / 2 - 0.25, C.conc]].forEach(([x, col]) => G.add(mesh(pm, mat(s === 0 || x > 0 ? col : C.conc), x, y + R + 0.12, z))); }
        else { [[-L / 2 - 0.12, C.feed], [L / 2 + 0.12, C.conc]].forEach(([x, col]) => { const p = mesh(pm, mat(col), x, y + 0.1, z); p.rotation.z = Math.PI / 2; G.add(p); }); }
        [-L / 2 - 0.13, L / 2 + 0.13].forEach(x => { const p = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 8), mat(C.filt)); p.rotation.z = Math.PI / 2; p.position.set(x, y - (side ? 0 : 0.08), z); G.add(p); });
        info.zs.push(z); info.ys.push(y);
      }
      info.zMin = z0; info.zMax = z0 + (cols - 1) * gapZ; info.top = 0.5 + (lv - 1) * gapY; stagesInfo.push(info);
      z0 += cols * gapZ + 0.7;
    });
    const zEnd = z0 - 0.7, zMid = zEnd / 2;
    G.position.z = -zMid;
    // frame
    const H = Math.max(...stagesInfo.map(s => s.top)) + 0.45;
    [-L / 2 + 0.4, L / 2 - 0.4].forEach(x => [-0.35, zEnd + 0.35].forEach(z => G.add(mesh(new THREE.BoxGeometry(0.1, H, 0.1), frame, x, H / 2, z))));
    [-L / 2 + 0.4, L / 2 - 0.4].forEach(x => { G.add(mesh(new THREE.BoxGeometry(0.1, 0.1, zEnd + 0.8), frame, x, H, zEnd / 2)); G.add(mesh(new THREE.BoxGeometry(0.1, 0.1, zEnd + 0.8), frame, x, 0.05, zEnd / 2)); });
    // headers: feed into stage 1 (left), interstage (right -> next stage left via under-run), concentrate out of last stage (right), permeate both ends
    const yP = side ? (y => y + R + 0.26) : (y => y + 0.1);
    const xF = side ? -L / 2 + 0.25 : -L / 2 - 0.3, xC = side ? L / 2 - 0.25 : L / 2 + 0.3;
    stagesInfo.forEach((s, i) => {
      const yTop = Math.max(...s.ys.map(yP)), zA = s.zMin, zB = s.zMax;
      const inCol = i === 0 ? C.feed : C.conc;
      pipe(G, [[xF, 0.18, zA - 0.2], [xF, yTop, zA - 0.2], [xF, yTop, zB + 0.01]], inCol, 0.07, myTicks, 1.4);
      const outX = xC;
      if (i < stagesInfo.length - 1) {
        const nx = stagesInfo[i + 1];
        pipe(G, [[outX, yTop, zA], [outX, yTop, zB + 0.35], [outX, 0.18, zB + 0.35], [xF, 0.18, zB + 0.35], [xF, 0.18, nx.zMin - 0.2]], C.conc, 0.07, myTicks, 1.4);
      } else {
        pipe(G, [[outX, yTop, zA], [outX, yTop, zB], [outX + 0.6, yTop, zB], [outX + 0.6, 0.25, zB]], C.conc, 0.07, myTicks, 1.4);
        const v = mesh(new THREE.SphereGeometry(0.13, 14, 10), mat(0xd23b3b), outX + 0.6, 0.6, zB); G.add(v);
      }
      [-L / 2 - 0.25, L / 2 + 0.25].forEach(x => pipe(G, [[x, s.ys[0] - 0.05, zA], [x, s.ys[0] - 0.05, zB + 0.001], [x, 0.12, zB + 0.001]], C.filt, 0.045, null));
    });
    pipe(G, [[xF - 1.2, 0.18, -0.2], [xF, 0.18, -0.2]], C.feed, 0.07, myTicks, 1.4);
    myTicks.forEach(f => ticks.push(f));
    const box = new THREE.Box3().setFromObject(G), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();
    const dir = new THREE.Vector3(0.62, 0.45, 0.78).normalize();
    S.controls.target.copy(ctr); S.camera.position.copy(ctr).addScaledVector(dir, size * 0.36 / Math.tan(S.camera.fov * Math.PI / 360) * (S.camera.aspect < 1 ? 1.5 : 1) + 1);
  }
  build(cfg);
  return { update(c) { const key = JSON.stringify(c); if (key === build._k) return; build._k = key; build(c); }, dispose: S.dispose };
}
