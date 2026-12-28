// Runs the vision model off the main thread so the page never freezes.
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1', MODEL = 'Xenova/dinov2-small';
const TILE = 224, GRID = 32, HALF = 16, DIM = 384;
let T, model, ready;

function load() {
  return ready ||= (async () => {
    T = await import(LIB);
    const seen = {};
    model = await T.AutoModel.from_pretrained(MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => { if (p.status !== 'progress' || !p.total) return; seen[p.file] = [p.loaded, p.total]; const v = Object.values(seen); postMessage({ progress: [v.reduce((a, b) => a + b[0], 0) / 1e6, v.reduce((a, b) => a + b[1], 0) / 1e6] }); }
    });
  })().catch(e => { ready = null; throw e; });
}

// 448 x 448 pixels, read as four tiles -> 32 x 32 squares, each a unit vector
async function describe(px) {
  const n = TILE * TILE, side = TILE * 2, data = new Float32Array(12 * n), mean = [.485, .456, .406], sd = [.229, .224, .225];
  for (let t = 0; t < 4; t++) for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const s = ((y + (t >> 1) * TILE) * side + x + (t & 1) * TILE) * 4;
    for (let k = 0; k < 3; k++) data[(t * 3 + k) * n + y * TILE + x] = (px[s + k] / 255 - mean[k]) / sd[k];
  }
  const out = (await model({ pixel_values: new T.Tensor('float32', data, [4, 3, TILE, TILE]) })).last_hidden_state.data, v = new Float32Array(GRID * GRID * DIM);
  for (let t = 0; t < 4; t++) for (let y = 0; y < HALF; y++) for (let x = 0; x < HALF; x++) {
    const from = (t * (HALF * HALF + 1) + 1 + y * HALF + x) * DIM, to = ((y + (t >> 1) * HALF) * GRID + x + (t & 1) * HALF) * DIM;
    let len = 0; for (let k = 0; k < DIM; k++) len += out[from + k] ** 2; len = Math.sqrt(len) || 1;
    for (let k = 0; k < DIM; k++) v[to + k] = out[from + k] / len;
  }
  return v;
}

onmessage = async ({ data: { id, px } }) => {
  try { await load(); const v = px ? await describe(px) : null; postMessage({ id, v }, v ? [v.buffer] : []); }
  catch (e) { postMessage({ id, error: String(e && e.message || e) }); }
};
