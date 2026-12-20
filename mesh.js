// Sweep a circular section along a torus knot in its local normal plane.
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const button = document.querySelector("button");
const { sin, cos, PI } = Math;
const rows = 168;
const cols = 32;
const unit = (v) => v.map((x) => x / Math.hypot(...v));
const cross = ([a, b, c], [x, y, z]) => [
  b * z - c * y,
  c * x - a * z,
  a * y - b * x,
];
function curve(t) {
  const r = 2 + 0.86 * cos(3 * t);
  return [r * cos(2 * t), r * sin(2 * t), 1.12 * sin(3 * t)];
}
const points = [];
const faces = [];
for (let i = 0; i < rows; i++) {
  const t = (i * 2 * PI) / rows,
    p = curve(t),
    tangent = unit(curve(t + 0.0001).map((x, k) => x - p[k]));
  const n = unit(cross(tangent, [0, 0, 1])),
    b = cross(tangent, n);
  for (let j = 0; j < cols; j++) {
    const a = (j * 2 * PI) / cols;
    points.push(p.map((x, k) => x + 0.78 * (n[k] * cos(a) + b[k] * sin(a))));
    const u = i * cols,
      v = ((i + 1) % rows) * cols,
      l = (j + 1) % cols;
    faces.push([u + j, v + j, v + l, u + l]);
  }
}
let angle = 0.32,
  playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
  last = 0;
// Rotate and project the mesh, then draw its visible faces from back to front.
function draw() {
  const w = canvas.width,
    h = canvas.height,
    s = w / 8.45;
  ctx.clearRect(0, 0, w, h);
  const vertices = points.map(([x, y, z]) => {
    const X = x * cos(angle) - y * sin(angle),
      Y = x * sin(angle) + y * cos(angle);
    return [
      w * 0.5 + s * X,
      h * 0.5 + s * (Y * 0.88 - z * 0.475),
      Y * 0.475 + z * 0.88,
    ];
  });
  for (const f of faces) f.depth = vertices[f[0]][2] + vertices[f[2]][2];
  faces.sort((a, b) => a.depth - b.depth);
  ctx.lineWidth = w / 780;
  for (const [a, b, c, d] of faces) {
    const [x, y] = vertices[a],
      [u, v] = vertices[b],
      [m, n] = vertices[c],
      [q, r] = vertices[d];
    if ((u - x) * (r - y) - (v - y) * (q - x) > 0) continue;
    const light = Math.round(48 + vertices[a][2] * 13 - 12 * (y / h - 0.5));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.lineTo(m, n);
    ctx.lineTo(q, r);
    ctx.closePath();
    ctx.fillStyle = "hsl(222 80% " + light * 0.25 + "%)";
    ctx.fill();
    ctx.strokeStyle = "hsl(" + (219 - light * 0.25) + " 100% " + light + "%)";
    ctx.stroke();
  }
}
// Limit redraws to approximately 25 frames per second.
function tick(now) {
  if (!playing) return;
  if (now - last > 40) {
    angle += Math.min(60, now - last) * 0.00012;
    last = now;
    draw();
  }
  requestAnimationFrame(tick);
}
function syncPlayback() {
  button.textContent = playing ? "Ⅱ" : "▶";
  button.setAttribute(
    "aria-label",
    playing ? "Pause rotation" : "Start rotation",
  );
  if (playing) requestAnimationFrame(tick);
}
button.onclick = () => {
  playing = !playing;
  syncPlayback();
};
new ResizeObserver(() => {
  canvas.width = canvas.clientWidth * 2;
  canvas.height = canvas.clientHeight * 2;
  draw();
}).observe(canvas);
syncPlayback();
