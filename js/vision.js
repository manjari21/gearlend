// AI condition check. A small open vision model (DINOv2-small, Apache-2.0)
// runs in the visitor's browser. Photos are never uploaded.
//
// Both photos are cut into a 32 x 32 grid. The model turns each square into a
// list of numbers describing what it sees. Every square in the return photo is
// compared with nearby squares in the pickup photo, so a small change in
// camera position doesn't count. Squares with no good match are likely new
// marks, and if they add up to enough, the check reports damage.
const Vision = (() => {
  const SIDE = 448, GRID = 32, DIM = 384, REACH = 2;
  // FLOOR: how different a square must be to count.
  // CUTS: total needed to report damage. Both were set on the practice gear.
  const { floor: FLOOR, cuts: CUTS } = AI_RESULTS;
  // It can't reliably judge how bad damage is, so it doesn't claim to
  const SAYS = ['No clear change', 'Damage found'];
  let worker, next = 0, progress = () => {}, loaded = false;
  const waiting = {};

  function ask(px) {
    if (!worker) {
      worker = new Worker(Vision.base + 'js/vision-worker.js', { type: 'module' });
      worker.onmessage = ({ data: m }) => { if (m.progress) return progress(...m.progress); const w = waiting[m.id]; delete waiting[m.id]; m.error ? (worker.terminate(), worker = null, w.no(new Error(m.error))) : (loaded = true, w.yes(m.v)); };
      worker.onerror = e => { e.preventDefault?.(); worker = null; Object.keys(waiting).forEach(k => { waiting[k].no(new Error('The AI check could not start')); delete waiting[k]; }); };
    }
    return new Promise((yes, no) => { const id = ++next; waiting[id] = { yes, no }; worker.postMessage({ id, px }); });
  }
  function describe(img) {
    const c = document.createElement('canvas'); c.width = c.height = SIDE;
    const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, SIDE, SIDE); g.drawImage(img, 0, 0, SIDE, SIDE);
    return ask(g.getImageData(0, 0, SIDE, SIDE).data);
  }
  // How poorly each return square matches the pickup photo nearby (0 = same)
  function compare(a, b) {
    const map = new Float32Array(GRID * GRID);
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
      let best = -1; const i = (y * GRID + x) * DIM;
      for (let v = Math.max(0, y - REACH); v <= Math.min(GRID - 1, y + REACH); v++) for (let u = Math.max(0, x - REACH); u <= Math.min(GRID - 1, x + REACH); u++) {
        const j = (v * GRID + u) * DIM; let d = 0; for (let k = 0; k < DIM; k++) d += b[i + k] * a[j + k]; if (d > best) best = d;
      }
      map[y * GRID + x] = 1 - best;
    }
    return map;
  }
  const total = (map, floor = FLOOR) => map.reduce((s, d) => s + Math.max(0, d - floor), 0);
  const grade = (score, cuts = CUTS) => cuts.filter(c => score >= c).length;

  async function check(before, after, onProgress = () => {}, onReady = () => {}) {
    progress = onProgress; await ask(); onReady();
    const a = await describe(before), b = await describe(after), map = compare(a, b), score = total(map);
    return { map: [...map].map(d => +d.toFixed(2)), score: +score.toFixed(2), level: grade(score) };
  }
  // Paint the changed squares over the return photo, leaving out the faintest
  function heat(canvas, map) {
    const s = document.createElement('canvas'); s.width = s.height = GRID; const g = s.getContext('2d'), d = g.createImageData(GRID, GRID);
    map.forEach((v, i) => d.data.set([255, 0, 110, Math.max(0, Math.min(1, (v - FLOOR - .05) / .2)) * 215], i * 4)); g.putImageData(d, 0, 0);
    canvas.width = 640; canvas.height = 480; const c = canvas.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, 640, 480);
  }
  return { base: '', describe, compare, total, grade, check, heat, SAYS, FLOOR, CUTS, get loaded() { return loaded; } };
})();
