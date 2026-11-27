/* Small, dependency-free SVG chart helpers. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isDark = () => {
    const t = document.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  };

  /* ---------- Tooltip (one shared element, attached by delegation) ---------- */
  const tip = () => document.getElementById("tooltip");
  function showTip(html, x, y) {
    const t = tip(); if (!t) return;
    t.innerHTML = html; t.hidden = false;
    const r = t.getBoundingClientRect();
    let left = x + 14, top = y + 14;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > window.innerHeight - 8) top = y - r.height - 14;
    t.style.left = Math.max(8, left) + "px"; t.style.top = Math.max(8, top) + "px";
  }
  function hideTip() { const t = tip(); if (t) t.hidden = true; }
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest("[data-tip]");
    if (el) showTip(el.getAttribute("data-tip"), e.clientX, e.clientY); else hideTip();
  });
  document.addEventListener("focusin", e => {
    const el = e.target.closest && e.target.closest("[data-tip]");
    if (el) { const r = el.getBoundingClientRect(); showTip(el.getAttribute("data-tip"), r.right, r.top); }
  });
  document.addEventListener("focusout", hideTip);
  window.addEventListener("scroll", hideTip, { passive: true });

  /* ---------- Sequential colour (single blue hue) for heatmaps ---------- */
  function hexToRgb(h) { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; }
  // Colours come from CSS variables, so they follow the light/dark theme without re-rendering.
  // dim: "A"–"E" uses that dimension's colour; omitted = neutral.
  function seq(t, dim) {
    t = Math.max(0, Math.min(1, t));
    const hi = dim ? `var(--d${dim})` : "var(--heat-hi)", p = Math.round(6 + t * 94);
    return { bg: `color-mix(in srgb, ${hi} ${p}%, var(--page))`, ink: p > 68 ? "var(--on-dim)" : "var(--ink)" };
  }
  function seqGradient() { return "linear-gradient(90deg, var(--heat-lo), var(--heat-hi))"; }

  /* ---------- Radar ---------- */
  // axes: [{label, value (0–4 or null), tip}] ; ref: optional array of values for a dashed reference
  function radar(axes, opts = {}) {
    const size = opts.size || 420, cx = size / 2, cy = size / 2 + 6, R = size * 0.32, max = 4;
    const n = axes.length;
    const ang = i => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, v) => [cx + Math.cos(ang(i)) * R * (v / max), cy + Math.sin(ang(i)) * R * (v / max)];
    let s = `<svg class="chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(opts.label || "Radar chart")}">`;
    s += `<g class="grid">`;
    for (let k = 1; k <= max; k++) {
      s += `<polygon points="${axes.map((_, i) => pt(i, k).join(",")).join(" ")}" />`;
    }
    axes.forEach((_, i) => { const [x, y] = pt(i, max); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" />`; });
    s += `</g>`;
    for (let k = 1; k < max; k++) { const [x, y] = pt(0, k); s += `<text x="${x + 5}" y="${y + 4}" font-size="10">${k}</text>`; }
    if (opts.ref) {
      s += `<polygon class="ref-line" points="${opts.ref.map((v, i) => pt(i, v || 0).join(",")).join(" ")}" />`;
    }
    s += `<polygon class="series-fill" points="${axes.map((a, i) => pt(i, a.value || 0).join(",")).join(" ")}" />`;
    axes.forEach((a, i) => {
      const [x, y] = pt(i, a.value || 0);
      s += `<circle class="series-dot" cx="${x}" cy="${y}" r="6" style="${a.color ? `fill:${a.color}` : ""}" />`;
      s += `<circle class="hit" cx="${x}" cy="${y}" r="14" tabindex="0" data-tip="${esc(a.tip || a.label + ": " + (a.value == null ? "n/a" : a.value.toFixed(1)))}" />`;
      const [lx, ly] = pt(i, max + 0.7);
      const anchor = Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end";
      const lines = wrap(a.label, 16);
      lines.forEach((ln, j) => {
        s += `<text class="t-strong" x="${lx}" y="${ly + j * 14 - (lines.length - 1) * 7 + 4}" text-anchor="${anchor}">${esc(ln)}</text>`;
      });
      s += `<text x="${lx}" y="${ly + (lines.length) * 14 - (lines.length - 1) * 7 + 4}" text-anchor="${anchor}">${a.value == null ? "n/a" : a.value.toFixed(1)}</text>`;
    });
    return s + `</svg>`;
  }

  /* ---------- Vertical bars (one series; colours optional per bar) ---------- */
  // data: [{label, sub, value, color, tip}]
  function bars(data, opts = {}) {
    const W = opts.width || 560, H = opts.height || 260, m = { t: 22, r: 8, b: 48, l: 36 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = Math.max(1, ...data.map(d => d.value));
    const nice = niceMax(max), ticks = 4;
    const bw = iw / data.length, gap = Math.min(18, bw * 0.25);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label || "Bar chart")}">`;
    s += `<g class="grid">`;
    for (let k = 0; k <= ticks; k++) {
      const y = m.t + ih - (ih * k) / ticks;
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" />`;
      s += `<text x="${m.l - 8}" y="${y + 4}" text-anchor="end" class="tnum">${fmt((nice * k) / ticks, opts.pct)}</text>`;
    }
    s += `</g>`;
    data.forEach((d, i) => {
      const h = (ih * d.value) / nice, x = m.l + i * bw + gap / 2, y = m.t + ih - h, w = bw - gap;
      const r = Math.min(4, h);
      s += `<path class="bar" d="${topRounded(x, y, w, h, r)}" style="fill:${d.color || "var(--accent)"}" />`;
      s += `<rect class="hit" x="${m.l + i * bw}" y="${m.t}" width="${bw}" height="${ih}" tabindex="0" data-tip="${esc(d.tip || d.label + ": " + d.value)}" />`;
      s += `<text class="t-strong tnum" x="${x + w / 2}" y="${y - 6}" text-anchor="middle">${fmt(d.value, opts.pct)}</text>`;
      s += `<text class="t-strong" x="${x + w / 2}" y="${H - m.b + 18}" text-anchor="middle">${esc(d.label)}</text>`;
      if (d.sub) s += `<text x="${x + w / 2}" y="${H - m.b + 33}" text-anchor="middle" font-size="11">${esc(d.sub)}</text>`;
    });
    s += `<g class="axis"><line x1="${m.l}" x2="${W - m.r}" y1="${m.t + ih}" y2="${m.t + ih}" /></g>`;
    return s + `</svg>`;
  }

  /* ---------- helpers ---------- */
  function topRounded(x, y, w, h, r) {
    if (h <= 0) return `M${x},${y}h${w}`;
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }
  function niceMax(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v))); const f = v / p;
    const n = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 4 ? 4 : f <= 5 ? 5 : 10;
    return n * p;
  }
  function fmt(v, pct) { return pct ? Math.round(v) + "%" : (Math.round(v * 10) / 10).toString(); }
  function wrap(text, n) {
    const words = String(text).split(" "); const out = []; let cur = "";
    words.forEach(w => { if ((cur + " " + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) out.push(cur); return out;
  }

  window.Charts = { radar, bars, seq, seqGradient, esc, isDark };
})();
