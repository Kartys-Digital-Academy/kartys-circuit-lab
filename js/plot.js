// Tiny dependency-free line plotter for <canvas>.

function niceStep(range, target = 5) {
  const raw = range / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const norm = raw / mag;
  const nice = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
  return nice * mag;
}

function tickLabel(v) {
  const a = Math.abs(v);
  if (a !== 0 && (a >= 10000 || a < 0.01)) return v.toExponential(0);
  return String(Number(v.toPrecision(3)));
}

/** Compute plot bounds from lines (exported for tests). */
export function bounds(lines, marker) {
  let xs = [];
  let ys = [];
  for (const l of lines) for (const p of l.points) { xs.push(p.x); ys.push(p.y); }
  if (marker) { xs.push(marker.x); ys.push(marker.y); }
  if (!xs.length) return { xMin: 0, xMax: 1, yMin: 0, yMax: 1 };
  let xMin = Math.min(...xs), xMax = Math.max(...xs);
  let yMin = Math.min(0, ...ys), yMax = Math.max(0, ...ys);
  if (xMax === xMin) xMax = xMin + 1;
  if (yMax === yMin) yMax = yMin + 1;
  return { xMin, xMax, yMin, yMax: yMax + (yMax - yMin) * 0.08 };
}

export function drawPlot(canvas, plot) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || 560;
  const cssH = canvas.clientHeight || 300;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  const m = { l: 56, r: 14, t: 14, b: 44 };
  const w = cssW - m.l - m.r;
  const h = cssH - m.t - m.b;
  const { xMin, xMax, yMin, yMax } = bounds(plot.lines, plot.marker);
  const X = (x) => m.l + ((x - xMin) / (xMax - xMin)) * w;
  const Y = (y) => m.t + h - ((y - yMin) / (yMax - yMin)) * h;

  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;

  const xs = niceStep(xMax - xMin);
  for (let v = Math.ceil(xMin / xs) * xs; v <= xMax + 1e-9; v += xs) {
    ctx.beginPath(); ctx.moveTo(X(v), m.t); ctx.lineTo(X(v), m.t + h); ctx.stroke();
    ctx.textAlign = "center"; ctx.fillText(tickLabel(v), X(v), m.t + h + 16);
  }
  const ys = niceStep(yMax - yMin);
  for (let v = Math.ceil(yMin / ys) * ys; v <= yMax + 1e-9; v += ys) {
    ctx.beginPath(); ctx.moveTo(m.l, Y(v)); ctx.lineTo(m.l + w, Y(v)); ctx.stroke();
    ctx.textAlign = "right"; ctx.fillText(tickLabel(v), m.l - 6, Y(v) + 4);
  }

  ctx.strokeStyle = "#64748b";
  ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, m.t + h); ctx.lineTo(m.l + w, m.t + h); ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "center";
  ctx.fillText(plot.xLabel, m.l + w / 2, cssH - 8);
  ctx.save();
  ctx.translate(14, m.t + h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(plot.yLabel, 0, 0);
  ctx.restore();

  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  for (const line of plot.lines) {
    ctx.strokeStyle = line.color;
    ctx.beginPath();
    line.points.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
    ctx.stroke();
  }

  if (plot.marker) {
    ctx.fillStyle = "#ea580c";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(X(plot.marker.x), Y(plot.marker.y), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // legend
  let lx = m.l + 10;
  ctx.textAlign = "left";
  ctx.lineWidth = 3;
  for (const line of plot.lines) {
    if (!line.label) continue;
    ctx.strokeStyle = line.color;
    ctx.beginPath(); ctx.moveTo(lx, m.t + 12); ctx.lineTo(lx + 18, m.t + 12); ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.fillText(line.label, lx + 24, m.t + 16);
    lx += 34 + ctx.measureText(line.label).width;
  }
}
