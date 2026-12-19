/* TrueLoop RE adaptor - 3D view: each drawing revolved (lathe) from engine.profile(), side by side, orbit / zoom / pan.
   Sections that differ from drawing 1 are drawn in the TrueLoop amber. Renders on demand only (no animation loop). */
import * as THREE from '../../assets/three/three.module.min.js';
import { OrbitControls } from '../../assets/three/OrbitControls.js';

const E = window.REAdaptor;
const host = document.getElementById('v3');
const PART_KEYS = { spigot: ['sD', 'sL', 'hole', 'gN', 'gTip', 'gPitch', 'gW', 'gDepth'], collar: ['cD', 'cL', 'hole'], body: ['bD', 'bL', 'hole'] };

function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 5000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4a58, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(160, 260, 220); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfe9ff, 1.1); rim.position.set(-200, 120, -180); scene.add(rim);
  const matBase = new THREE.MeshStandardMaterial({ color: 0x24313c, roughness: 0.42, metalness: 0.12, side: THREE.DoubleSide });
  const matChg = new THREE.MeshStandardMaterial({ color: 0xffb21e, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide });
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.screenSpacePanning = true;
  let world = null, fitted = '';
  const draw = () => renderer.render(scene, camera);
  controls.addEventListener('change', draw);
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); draw();
  };
  new ResizeObserver(size).observe(host);

  function badge(text, chg) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = chg ? '#ffb21e' : '#1268d3'; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fill();
    g.fillStyle = chg ? '#071b2b' : '#ffffff'; g.font = 'bold 64px "IBM Plex Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 64, 68);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  }
  function partOf(d, y) { return y < d.sL ? 'spigot' : y < d.sL + d.cL ? 'collar' : 'body'; }

  function update(ds) {
    if (world) { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }); }
    world = new THREE.Group(); scene.add(world);
    const ref = ds[0], good = ds.map(d => E.ok(d));
    const maxD = Math.max(40, ...ds.filter((d, i) => good[i]).map(d => Math.max(d.sD, d.cD, d.bD)));
    const gap = maxD * 1.9, n = ds.length;
    let maxL = 0;
    ds.forEach((d, i) => {
      const x = (document.documentElement.dir === 'rtl' ? -1 : 1) * (i - (n - 1) / 2) * gap;   // same order as the drawings and chips
      if (!good[i]) return;
      const L = E.overall(d); maxL = Math.max(maxL, L);
      const chgPart = {}; Object.keys(PART_KEYS).forEach(p => { chgPart[p] = i > 0 && PART_KEYS[p].some(k => E.changed(ref, d, k)); });
      const g = new THREE.Group(); g.position.x = x;
      const pts = E.profile(d);
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j], b = pts[j + 1];
        if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) continue;
        const geo = new THREE.LatheGeometry([new THREE.Vector2(a[0], L - a[1]), new THREE.Vector2(b[0], L - b[1])], 96);
        const part = partOf(d, (a[1] + b[1]) / 2 - 1e-6 * Math.sign(b[1] - a[1]));
        g.add(new THREE.Mesh(geo, chgPart[part] ? matChg : matBase));
      }
      world.add(g);
      const s = badge(String(i + 1), i > 0 && E.changed(ref, d, 'L') || Object.values(chgPart).some(Boolean));
      s.scale.set(maxD * 0.32, maxD * 0.32, 1); s.position.set(x, L + maxD * 0.4, 0); world.add(s);
    });
    const span = gap * Math.max(n, 2) + maxD;
    const grid = new THREE.GridHelper(Math.ceil(span / 20) * 20 + 40, Math.ceil(span / 20) + 2, 0x16b9e0, 0x8aa3b3);
    grid.material.transparent = true; grid.material.opacity = 0.35; world.add(grid);
    // fit the camera when the set of parts changes size noticeably, otherwise keep the user's view
    const sig = n + ':' + Math.round(maxL / 15) + ':' + Math.round(maxD / 10) + ':' + document.documentElement.dir;
    if (sig !== fitted) {
      fitted = sig;
      const w = gap * (n - 1) + maxD, h = maxL + maxD * 0.6;
      const fov = camera.fov * Math.PI / 180, dist = Math.max(h, w / Math.max(camera.aspect, 0.6)) / (2 * Math.tan(fov / 2)) * 1.4;
      controls.target.set(0, maxL * 0.55, 0);
      camera.position.set(dist * 0.42, maxL * 0.55 + dist * 0.3, dist * 0.88);
      camera.near = dist / 50; camera.far = dist * 20; camera.updateProjectionMatrix();
      controls.update();
    }
    draw();
  }
  return { update, refit() { fitted = ''; }, resize: size };
}

let api = null;
try { api = start(); } catch (e) { api = null; }
if (!api) { host.classList.add('no3d'); window.RE3D = { update() {}, failed: true }; }
else window.RE3D = api;
window.dispatchEvent(new Event('re3d-ready'));
