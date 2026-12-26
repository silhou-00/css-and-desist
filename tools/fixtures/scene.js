/* Draws the fixture pictures, so no photographs live in this public repo. scene(seed, night, blur) → data URL */
function scene(seed, night = false, blur = 0) {
  const c = document.createElement('canvas'), w = c.width = 2400, h = c.height = 1350, g = c.getContext('2d');
  let s = seed * 9301; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const sky = g.createLinearGradient(0, 0, 0, h * .6); const hue = (seed * 67) % 360;
  sky.addColorStop(0, night ? '#0a1230' : `hsl(${hue} 60% 42%)`); sky.addColorStop(1, night ? '#1c2a55' : `hsl(${(hue + 40) % 360} 85% 78%)`);
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = night ? '#dfe6ff' : '#fff3c4'; g.beginPath(); g.arc(w * .31, h * .3, 70, 0, 7); g.fill();
  for (let r = 0; r < 3; r++) {
    let x = 0; while (x < w) {
      const bw = 40 + rnd() * 110, bh = (120 + rnd() * 330) * (1 - r * .12), y = h * (.62 + r * .13) - bh;
      const l = night ? 9 + r * 4 : 62 - r * 22; g.fillStyle = `hsl(${hue} 22% ${l}%)`; g.fillRect(x, y, bw - 6, h);
      for (let wy = y + 14; wy < h * (.62 + r * .13); wy += 26) for (let wx = x + 9; wx < x + bw - 22; wx += 24) { if (rnd() > .55) continue; g.fillStyle = night ? '#ffd27a' : `hsl(${hue} 20% ${l - 26}%)`; g.fillRect(wx, wy, 11, 14); }
      x += bw;
    }
  }
  if (!blur) return c.toDataURL('image/jpeg', .9);
  const d = document.createElement('canvas'); d.width = w; d.height = h; const k = d.getContext('2d'); k.filter = `blur(${blur}px)`; k.drawImage(c, 0, 0); return d.toDataURL('image/jpeg', .9);
}
document.querySelectorAll('img[data-scene]').forEach(i => { const [a, n, b] = i.dataset.scene.split(','); i.src = scene(+a, n === '1', +(b || 0)); });
