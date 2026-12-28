// Turns the site's illustrations into "photos" the AI check can read. Each one
// is shifted, turned, relit and given a little grain, like two handheld shots.
const Photos = (() => {
  const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const W = 640, H = 480;
  async function drawing(gear, surface, damage) {
    const svg = art(gear, surface, { damage }).replace('<svg class="art"', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"`).replace('class="lift"', 'style="filter:drop-shadow(5px 8px 0 rgb(10 12 40/.24))"');
    const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await img.decode(); return img;
  }
  // seed 0 gives the clean picture. how: 1 is a normal handheld change
  async function shoot(gear, surface, damage, seed = 0, how = 1) {
    const img = await drawing(gear, surface, damage), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }), r = random(seed), j = seed ? (r() - .5) * 2 * how : 0, k = seed ? (r() - .5) * 2 * how : 0, turn = seed ? (r() - .5) * 2 * how : 0, zoom = seed ? (r() - .5) * 2 * how : 0, light = seed ? (r() - .5) * 2 * how : 0;
    if (seed) g.filter = `brightness(${1 + light * .12})`;
    g.translate(W / 2 + j * W * .015, H / 2 + k * H * .015); g.rotate(turn * 1.5 * Math.PI / 180); const z = 1.06 + zoom * .015; g.scale(z, z); g.drawImage(img, -W / 2, -H / 2, W, H);
    if (seed) { const d = g.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (r() - .5) * 14 * how; p[i] += n; p[i + 1] += n; p[i + 2] += n; } g.putImageData(d, 0, 0); }
    return c;
  }
  return { shoot };
})();
