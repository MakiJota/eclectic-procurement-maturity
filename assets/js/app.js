/* ECLECTIC – LCA–Procurement Maturity Self-Assessment */
(function () {
  "use strict";
  const M = window.MODEL, C = window.CONFIG, CH = window.Charts, esc = CH.esc;
  const app = document.getElementById("app");
  const STORE = "eclectic-maturity-v1";
  const DASH_STORE = "eclectic-dashboard-v1";
  const ALL_IDS = [M.overall.id].concat(M.questions.map(q => q.id)); // Q0..Q16
  const STEPS = [{ id: "profile", name: "Profile" }].concat(M.dimensions.map(d => ({ id: d.id, name: d.name })));

  /* ======================= State ======================= */
  const PF = M.profileFields;
  function blankProfile() { const p = {}; PF.forEach(f => (p[f.key] = "")); return p; }
  function blank() { return { id: uid(), profile: blankProfile(), answers: {}, updated: null, submitted: null }; }
  let state = load();
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE)) || {};
      const s = Object.assign(blank(), saved);
      s.profile = Object.assign(blankProfile(), saved.profile || {});
      if (!s.id) s.id = uid();
      return s;
    } catch (e) { return blank(); }
  }
  function save() { state.updated = new Date().toISOString(); try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  /* ======================= Scoring =======================
   * - Each capability is answered on a 0–4 scale ("Don't know" is excluded).
   * - Dimension score = mean of its answered capabilities.
   * - Maturity index  = mean of the five dimension scores (each dimension weighs the same).
   * - Phase = the whole level the index has reached (e.g. 2.0–2.99 → Phase 2).
   * - Q0 (overall digital readiness) is a self-perception and is NOT part of the index;
   *   it is compared against the measured index.
   */
  const num = v => (typeof v === "number" && v >= 0 && v <= 4 ? v : null);
  const mean = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  const phaseOf = v => (v == null ? null : Math.min(4, Math.floor(v + 1e-9)));

  function score(answers) {
    const dims = M.dimensions.map(d => {
      const vals = d.questions.map(q => num(answers[q.id]));
      const m = mean(vals);
      return { id: d.id, name: d.name, mean: m, phase: phaseOf(m),
        answered: vals.filter(v => v != null).length, total: d.questions.length,
        dk: d.questions.filter(q => answers[q.id] === "dk").length };
    });
    const index = mean(dims.map(d => d.mean));
    const answered = M.questions.filter(q => num(answers[q.id]) != null).length;
    const dk = M.questions.filter(q => answers[q.id] === "dk").length;
    return { dims, index, phase: phaseOf(index), answered, dk, missing: M.questions.length - answered - dk, perceived: num(answers[M.overall.id]) };
  }

  function priorities(answers, n) {
    const items = [];
    M.dimensions.forEach((d, di) => d.questions.forEach((q, qi) => {
      const v = num(answers[q.id]);
      if (v != null && v < 4) items.push({ q, d, v, order: di * 10 + qi });
    }));
    items.sort((a, b) => a.v - b.v || a.order - b.order);
    return items.slice(0, n);
  }

  /* ======================= Utilities ======================= */
  const phaseVar = p => `--pc:var(--p${p});--pc-ink:var(--p${p}-ink)`;
  // Dimension colour (identity) + phase intensity. CSS: .dim-X sets --dc, .lv-N sets --lv / --tint.
  const dimOfQ = id => (M.questions.find(q => q.id === id) || {}).dimension || "";
  const dimSwatch = (dim, lv, extra) => `<i class="sw dim-${dim} lv-${lv}" ${extra || ""}></i>`;
  function dimKey() {
    return `<div class="dim-key" aria-label="Colour key: each dimension has its own colour; intensity shows the phase">
      <div class="dim-key-head"><span></span>${M.phases.map(p => `<span>Phase ${p.id}</span>`).join("")}</div>
      ${M.dimensions.map(d => `<div class="dim-key-row dim-${d.id}"><span class="nm"><b>${d.id}</b> ${esc(d.name)}</span>${M.phases.map(p => `<i class="sw lv-${p.id}" title="${esc(d.name)} · Phase ${p.id}"></i>`).join("")}</div>`).join("")}
    </div>`;
  }
  const fmt1 = v => (v == null ? "–" : (Math.round(v * 10) / 10).toFixed(1));
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  function uid() { return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function slug(s) { return (s || "organisation").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "organisation"; }

  /* ---- Record format (export / import / submit) ---- */
  // CSV column for a profile key (name/type keep their historic column names).
  const colFor = k => (k === "name" ? "org_name" : k === "type" ? "org_type" : k);
  const CSV_COLS = ["id", "date"].concat(PF.map(f => colFor(f.key))).concat(ALL_IDS);
  function toRecord(s, id) {
    const answers = {}; ALL_IDS.forEach(k => { answers[k] = s.answers[k] === "dk" ? "DK" : num(s.answers[k]); });
    const profile = {}; PF.forEach(f => (profile[f.key] = (s.profile && s.profile[f.key]) || ""));
    return { schema: "eclectic-maturity/1", id: id || s.id || uid(), date: new Date().toISOString(), profile, answers };
  }
  function normRecord(r) {
    const answers = {};
    ALL_IDS.forEach(k => {
      const v = r.answers ? r.answers[k] : undefined;
      answers[k] = (v === "DK" || v === "dk") ? "dk" : (v === "" || v == null ? undefined : num(Number(v)));
    });
    return { id: r.id || uid(), date: r.date || "", profile: Object.assign(blankProfile(), r.profile || {}), answers };
  }
  function recordsToCsv(recs) {
    const q = v => { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const rows = [CSV_COLS.join(",")];
    recs.forEach(r => {
      const p = r.profile || {};
      const base = [r.id, r.date].concat(PF.map(f => p[f.key]));
      const ans = ALL_IDS.map(k => { const v = r.answers[k]; return v === "dk" || v === "DK" ? "DK" : (v == null ? "" : v); });
      rows.push(base.concat(ans).map(q).join(","));
    });
    return rows.join("\n");
  }
  function parseCsv(text) {
    const rows = []; let row = [], cur = "", inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; } else cur += c; }
      else if (c === '"') inQ = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    const head = (rows.shift() || []).map(h => h.trim());
    const ix = k => head.indexOf(k);
    return rows.filter(r => r.some(x => x.trim() !== "")).map(r => {
      const get = k => (ix(k) >= 0 ? (r[ix(k)] || "").trim() : "");
      const answers = {}; ALL_IDS.forEach(k => { answers[k] = get(k); });
      const profile = {}; PF.forEach(f => (profile[f.key] = get(colFor(f.key))));
      return normRecord({ id: get("id"), date: get("date"), profile, answers });
    });
  }

  /* ---- Share link encoding: one character per item (Q0..Q16) ---- */
  function encodeAnswers(a) { return ALL_IDS.map(k => (a[k] === "dk" ? "x" : num(a[k]) != null ? String(a[k]) : "-")).join(""); }
  function decodeAnswers(str) {
    const a = {}; ALL_IDS.forEach((k, i) => { const c = (str || "")[i]; if (c === "x") a[k] = "dk"; else if (/[0-4]/.test(c || "")) a[k] = Number(c); });
    return a;
  }

  /* ======================= Router ======================= */
  function parseHash() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    const parts = path.split("/").filter(Boolean);
    return { name: parts[0] || "home", arg: parts[1], params: new URLSearchParams(qs || "") };
  }
  let lastRoute = "";
  function route() {
    const r = parseHash();
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === r.name));
    const views = { home, assess, results, model, dashboard, about, privacy };
    (views[r.name] || home)(r);
    const key = r.name + "/" + (r.arg || "");
    if (key !== lastRoute) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); lastRoute = key; }
    document.title = ({ assess: "Assessment", results: "Results", model: "The model", dashboard: "Dashboard", about: "About", privacy: "Privacy" }[r.name] || "Home") + " · " + C.siteTitle;
  }
  window.addEventListener("hashchange", route);

  /* ======================= Views ======================= */

  /* ---------- Home ---------- */
  function home() {
    const s = score(state.answers);
    const started = Object.keys(state.answers).length > 0;
    app.innerHTML = `
    <section class="hero"><div class="wrap">
      <div class="eyebrow">${esc(C.projectName)} · Public procurement × Life Cycle Assessment</div>
      <h1>How ready is your organisation to use procurement data for Life Cycle Assessment?</h1>
      <p class="lead">This self-assessment helps public bodies (municipalities, schools, hospitals, regional authorities and public services) find out how far their procurement information can support lifecycle-based decisions, and which steps lead to the next phase.</p>
      <div class="row">
        <a class="btn btn-primary" href="#/assess">${started ? "Continue the assessment" : "Start the assessment"} →</a>
        ${s.answered ? `<a class="btn" href="#/results">See my results</a>` : ""}
        <a class="btn btn-ghost" href="#/dashboard">Explore the government dashboard</a>
      </div>
      <p class="muted small" style="margin-top:14px">17 questions · about 15 minutes · no account needed · answers are saved in your browser only</p>
    </div></section>

    <section class="section-tight"><div class="wrap">
      <h2>Five phases towards systemic, LCA-based procurement</h2>
      <p class="muted">Your answers place you in one of five phases. Each phase builds on the previous one.</p>
      <div class="stairs">
        ${M.phases.map(p => `<div class="stair" style="${phaseVar(p.id)}">
          <div class="n">Phase ${p.id}</div><h4>${esc(p.short)}</h4><p>${esc(p.summary)}</p></div>`).join("")}
      </div>
    </div></section>

    <section class="section"><div class="wrap">
      <h2>What is assessed</h2>
      <p class="muted">16 capabilities grouped in five dimensions, from basic data availability to decision support and circular practices.</p>
      <div class="dim-list">
        ${M.dimensions.map(d => `<div class="dim-item dim-${d.id}"><span class="letter">${d.id}</span><h4>${esc(d.name)}</h4>
          <p>${d.questions.map(q => esc(q.capability)).join(" · ")}</p>
          <div class="ramp" aria-hidden="true">${[0, 1, 2, 3, 4].map(l => `<i class="lv-${l}"></i>`).join("")}</div></div>`).join("")}
      </div>
      <p class="muted small" style="margin-top:14px">Each dimension has its own colour; the stronger the colour, the higher the phase.</p>
    </div></section>

    <section class="section-tight"><div class="wrap grid grid-3">
      <div class="card"><div class="eyebrow">1 · Assess</div><h3>Answer the questionnaire</h3><p class="muted">Choose the statement that best describes your organisation today. If you are not sure, choose “Don't know”.</p></div>
      <div class="card"><div class="eyebrow">2 · Position</div><h3>See your maturity profile</h3><p class="muted">Get your overall phase, a score per dimension and your position on each row of the maturity matrix.</p></div>
      <div class="card"><div class="eyebrow">3 · Progress</div><h3>Follow your pathway</h3><p class="muted">Get prioritised next steps, export your results, and (if your government collects them) submit them for a regional overview.</p></div>
    </div></section>`;
  }

  /* ---------- Assessment ---------- */
  function assess(r) {
    let step = Math.max(0, Math.min(STEPS.length - 1, parseInt(r.arg || "0", 10) || 0));
    const stepHtml = step === 0 ? profileStep() : dimensionStep(M.dimensions[step - 1]);
    app.innerHTML = `<section class="section"><div class="wrap">
      <div class="row"><div><div class="eyebrow">Self-assessment</div><h1 style="margin:0">${step === 0 ? "About your organisation" : esc(STEPS[step].id + ". " + STEPS[step].name)}</h1></div>
      <span class="spacer"></span><button class="btn btn-sm btn-ghost no-print" id="reset">Start over</button></div>
      <nav class="stepper" aria-label="Assessment steps" id="stepper"></nav>
      <form id="form" novalidate>${stepHtml}</form>
      <div class="step-nav">
        ${step > 0 ? `<a class="btn" href="#/assess/${step - 1}">← Back</a>` : `<span></span>`}
        <span id="step-status" class="muted small"></span>
        ${step < STEPS.length - 1 ? `<a class="btn btn-primary" href="#/assess/${step + 1}">Next: ${esc(STEPS[step + 1].name)} →</a>`
          : `<span class="row">${C.submitUrl ? `<span class="muted small" style="max-width:36ch;text-align:right">Your result will be sent to ${esc((C.sharing && C.sharing.recipient) || "the research team")}.</span>` : ""}<a class="btn btn-primary" href="#/results">See my results →</a></span>`}
      </div>
    </div></section>`;
    renderStepper(step);
    const form = document.getElementById("form");
    form.addEventListener("change", e => {
      const t = e.target;
      if (t.name && t.name.startsWith("p_")) { state.profile[t.name.slice(2)] = t.value; save(); return; }
      if (t.type === "radio") { state.answers[t.name] = Number(t.value); const dk = form.querySelector(`input[data-dk="${t.name}"]`); if (dk) dk.checked = false; }
      if (t.dataset.dk) {
        const id = t.dataset.dk;
        if (t.checked) { state.answers[id] = "dk"; form.querySelectorAll(`input[name="${id}"]`).forEach(x => (x.checked = false)); }
        else delete state.answers[id];
      }
      save(); renderStepper(step);
    });
    form.addEventListener("input", e => { const t = e.target; if (t.name && t.name.startsWith("p_")) { state.profile[t.name.slice(2)] = t.value; save(); } });
    document.getElementById("reset").addEventListener("click", () => {
      if (confirm("Clear all answers and start over?")) { state = blank(); save(); location.hash = "#/assess/0"; route(); }
    });
  }

  function stepIds(i) { return i === 0 ? [M.overall.id] : M.dimensions[i - 1].questions.map(q => q.id); }
  function renderStepper(cur) {
    const el = document.getElementById("stepper"); if (!el) return;
    el.innerHTML = STEPS.map((s, i) => {
      const ids = stepIds(i), done = ids.filter(id => state.answers[id] != null).length;
      return `<button type="button" onclick="location.hash='#/assess/${i}'" ${i === cur ? 'aria-current="step"' : ""} aria-label="${esc(s.name)}: ${done} of ${ids.length} answered">
        <div class="bar ${i ? "dim-" + s.id : ""}"><i style="width:${pct(done, ids.length)}%"></i></div><span class="lbl">${i === 0 ? "Profile" : s.id + ". " + esc(s.name)}</span></button>`;
    }).join("");
    const st = document.getElementById("step-status");
    if (st) { const ids = stepIds(cur), left = ids.filter(id => state.answers[id] == null).length; st.textContent = left ? `${left} question${left > 1 ? "s" : ""} left on this page` : "All answered on this page ✓"; }
  }

  function profileStep() {
    const p = state.profile;
    const field = f => {
      const id = "p_" + f.key, v = p[f.key] || "";
      let input;
      if (f.type === "select") {
        const opts = f.options || M[f.optionsFrom] || [];
        input = `<select name="${id}" id="${id}"><option value="">Select…</option>${opts.map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
      } else if (f.type === "number") {
        input = `<input type="text" inputmode="numeric" id="${id}" name="${id}" value="${esc(v)}" placeholder="e.g. 45000">`;
      } else {
        input = `<input type="text" id="${id}" name="${id}" value="${esc(v)}" ${f.autocomplete ? `autocomplete="${f.autocomplete}"` : ""}>`;
      }
      return `<div class="field"><label for="${id}">${esc(f.label)}</label>${input}${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ""}</div>`;
    };
    return `
      <div class="card" style="margin-bottom:16px">
        <p class="muted" style="margin-bottom:18px">This questionnaire assesses how well Life Cycle Assessment (LCA) and public procurement are integrated in your organisation. Choose, for each question, the option that best describes your organisation <em>today</em>. The profile below is optional and is used to compare similar organisations.</p>
        ${C.submitUrl ? `<p class="info" style="margin-bottom:18px">${recordNotice()}</p>` : ""}
        <div class="form-grid">${PF.map(field).join("")}</div>
      </div>
      <div class="info" style="margin-bottom:16px"><b>Answer scale.</b> ${M.scale.map(s => `<b>${s.level}</b> = ${esc(s.label)}${s.hint ? ` <span class="muted">(${esc(s.hint)})</span>` : ""}`).join(" · ")}</div>
      ${questionCard({ id: M.overall.id, title: M.overall.title, question: M.overall.question, options: M.overall.options, capability: "Self-rating", definition: "This is your own overall impression. It is not counted in the maturity score; it is compared with it." })}`;
  }

  function dimensionStep(d) {
    return `<div class="dim-intro dim-${d.id}"><p>${esc(d.description)}</p></div>` + d.questions.map(q => questionCard(Object.assign({ dimension: d.id }, q))).join("");
  }

  function questionCard(q) {
    const v = state.answers[q.id];
    return `<fieldset class="q ${q.dimension ? "dim-" + q.dimension : ""}">
      <legend class="sr-only" style="position:absolute;left:-9999px">${esc(q.id + " " + q.title)}</legend>
      <div class="q-head"><span class="q-id">${esc(q.id)}</span>${q.capability ? `<span class="q-cap">${esc(q.capability)}</span>` : ""}</div>
      <h3>${esc(q.title)}</h3>
      ${q.definition ? `<p class="def">${esc(q.definition)}</p>` : ""}
      <p class="ask">${esc(q.question)}</p>
      <div class="opts">${q.options.map((o, i) => `<div class="opt lv-${i}">
        <input type="radio" name="${q.id}" id="${q.id}_${i}" value="${i}" ${v === i ? "checked" : ""}>
        <label for="${q.id}_${i}"><span class="lv"><i></i>Level ${i}</span>${esc(o)}</label></div>`).join("")}</div>
      <label class="dk"><input type="checkbox" data-dk="${q.id}" ${v === "dk" ? "checked" : ""}> Don't know / not applicable</label>
    </fieldset>`;
  }

  /* ---------- Results ---------- */
  function results(r) {
    const shared = r.params.get("a");
    const answers = shared ? decodeAnswers(shared) : state.answers;
    const profile = shared ? { name: r.params.get("n") || "", type: r.params.get("t") || "" } : state.profile;
    const s = score(answers);

    if (!s.answered) {
      app.innerHTML = `<section class="section"><div class="wrap"><h1>No results yet</h1>
        <p class="muted">Answer at least a few questions to see your maturity profile.</p>
        <a class="btn btn-primary" href="#/assess">Start the assessment →</a></div></section>`;
      return;
    }
    const ph = M.phases[s.phase];
    const sortedDims = s.dims.filter(d => d.mean != null).slice().sort((a, b) => a.mean - b.mean);
    const weakest = sortedDims[0], strongest = sortedDims[sortedDims.length - 1];
    const prio = priorities(answers, 5);
    const gap = s.perceived != null ? s.perceived - s.index : null;
    const perception = gap == null ? "" : gap > 0.75
      ? `You rated your overall digital readiness at <b>${s.perceived}</b>, higher than the measured index of <b>${fmt1(s.index)}</b>. Specific capabilities may be less developed than they appear from the outside.`
      : gap < -0.75
        ? `You rated your overall digital readiness at <b>${s.perceived}</b>, lower than the measured index of <b>${fmt1(s.index)}</b>. Your organisation may be more capable than it believes.`
        : `Your self-rated digital readiness (<b>${s.perceived}</b>) is consistent with the measured index (<b>${fmt1(s.index)}</b>).`;

    app.innerHTML = `<section class="section"><div class="wrap">
      ${shared ? `<div class="banner demo no-print">You are viewing a shared result.&nbsp;<a href="#" id="adopt">Load it into my assessment</a></div>` : ""}
      <div class="row"><div><div class="eyebrow">Maturity profile${profile.name ? " · " + esc(profile.name) : ""}${profile.type ? " · " + esc(profile.type) : ""}</div>
        <h1 style="margin:0">Your results</h1></div><span class="spacer"></span>
        <div class="row no-print">
          ${shared ? "" : `<a class="btn btn-sm" href="#/assess">Edit answers</a>`}
          <button class="btn btn-sm" id="print">Print / PDF</button>
        </div></div>
      ${s.missing || s.dk ? `<p class="notice" style="margin-top:16px">${s.answered} of ${M.questions.length} capabilities scored${s.dk ? ` · ${s.dk} marked “Don't know” (excluded from scores)` : ""}${s.missing ? ` · ${s.missing} not answered yet. <a href="#/assess">Complete the assessment</a>` : ""}.</p>` : ""}

      <div class="result-hero" style="margin-top:20px">
        <div class="phase-badge">
          <div><div class="idx">Overall phase</div><div class="big">Phase ${s.phase}</div><div class="name">${esc(ph.short)}</div></div>
          <div><div class="idx">Maturity index <b class="tnum">${fmt1(s.index)}</b> / 4</div>
            <div class="phase-track">${M.phases.map(p => `<span class="${p.id <= s.phase ? "on" : ""}" style="--pc:var(--p${p.id})"></span>`).join("")}</div></div>
        </div>
        <div class="card">
          <h3>${esc(ph.name)}</h3>
          <p class="muted">${esc(ph.summary)}</p>
          ${s.phase < 4 ? `<p><b>Next: ${esc(M.phases[s.phase + 1].name)}.</b> <span class="muted">${esc(M.phases[s.phase + 1].summary)}</span></p>` : `<p><b>You are at the highest phase.</b> Focus on keeping capabilities up to date and sharing practice with other organisations.</p>`}
          <div class="stat-row" style="margin-top:12px">
            <div class="stat"><div class="k">Strongest dimension</div><div class="v" style="font-size:1.1rem">${esc(strongest.name)}</div><div class="s tnum">${fmt1(strongest.mean)} / 4</div></div>
            <div class="stat"><div class="k">Bottleneck</div><div class="v" style="font-size:1.1rem">${esc(weakest.name)}</div><div class="s tnum">${fmt1(weakest.mean)} / 4</div></div>
          </div>
        </div>
      </div>

      <div class="grid grid-2" style="margin-top:20px">
        <div class="card"><div class="card-head"><h3>Profile across the five dimensions</h3><span class="muted small">0 = not implemented · 4 = advanced</span></div>
          ${CH.radar(s.dims.map(d => ({ label: d.name, value: d.mean, color: `var(--d${d.id})`, tip: `<b>${esc(d.name)}</b><br>Score ${fmt1(d.mean)} / 4 · Phase ${d.phase ?? "–"}<br>${d.answered}/${d.total} answered` })), { label: "Maturity score per dimension", size: 440 })}
        </div>
        <div class="card"><div class="card-head"><h3>Score per dimension</h3></div>
          <div class="dimbars">${s.dims.map(d => dimBar(d.name, d.mean, `${d.answered}/${d.total} answered${d.dk ? `, ${d.dk} don't know` : ""}`, null, d.id)).join("")}</div>
          ${perception ? `<hr class="sep"><h4 style="margin-bottom:6px">Self-perception check</h4><p class="muted small" style="margin:0">${perception}</p>` : ""}
        </div>
      </div>

      <h2 style="margin-top:40px">Your pathway: priority next steps</h2>
      <p class="muted">These are your lowest-scoring capabilities. When scores are equal, the foundational dimensions (data readiness and data management) come first, because LCA-based procurement depends on them. Each step shows where you are now and what the next phase looks like.</p>
      ${prio.length ? `<div class="actions">${prio.map(it => `<div class="action dim-${it.d.id}"><div>
        <h4>${esc(it.q.capability)} <span class="muted small" style="font-weight:400">· ${esc(it.d.name)}</span></h4>
        <div class="fromto">
          <div class="from lv-${it.v}"><span class="lab">${dimSwatch(it.d.id, it.v)}Now · Phase ${it.v}</span>${esc(it.q.matrix[it.v])}</div>
          <div class="arrow" aria-hidden="true">→</div>
          <div class="to lv-${it.v + 1}"><span class="lab">${dimSwatch(it.d.id, it.v + 1)}Next · Phase ${it.v + 1}</span>${esc(it.q.matrix[it.v + 1])}</div>
        </div></div></div>`).join("")}</div>` : `<p>All answered capabilities are at the highest level.</p>`}

      <h2 style="margin-top:40px">Your position in the maturity matrix</h2>
      <p class="muted">Each row is a capability. The outlined cell is where you are now; the hatched cell is the next step.</p>
      ${matrixTable(answers)}

      ${C.submitUrl && !shared ? `<div class="card no-print" style="margin-top:32px" id="record-card">
        <div class="row"><span id="record-status" class="small" aria-live="polite">Sending your result…</span><span class="spacer"></span>
        <button class="btn btn-sm" id="record-retry" hidden>Try again</button></div>
        <p class="muted small" style="margin:8px 0 0">${recordNotice()}</p></div>` : ""}

      <div class="card no-print" style="margin-top:20px">
        <h3>Save your result</h3>
        <p class="muted small">Keep a copy, send it by email, or open it later in the dashboard.</p>
        <div class="row">
          <button class="btn" id="exp-json">Download JSON</button>
          <button class="btn" id="exp-csv">Download CSV</button>
          <button class="btn" id="share">Copy share link</button>
          <span id="share-msg" class="muted small" aria-live="polite"></span>
        </div>
      </div>
    </div></section>`;

    const rec = () => toRecord({ id: shared ? undefined : state.id, profile, answers });
    document.getElementById("print").onclick = () => window.print();
    document.getElementById("exp-json").onclick = () => download(`maturity-${slug(profile.name)}.json`, JSON.stringify(rec(), null, 2), "application/json");
    document.getElementById("exp-csv").onclick = () => download(`maturity-${slug(profile.name)}.csv`, recordsToCsv([normRecord(rec())]), "text/csv");
    document.getElementById("share").onclick = async () => {
      const url = location.href.split("#")[0] + "#/results?a=" + encodeAnswers(answers) + (profile.type ? "&t=" + encodeURIComponent(profile.type) : "");
      const msg = document.getElementById("share-msg");
      try { await navigator.clipboard.writeText(url); msg.textContent = "Link copied. It contains your answers but not your organisation name."; }
      catch (e) { prompt("Copy this link:", url); }
    };
    if (C.submitUrl && !shared) recordResult(rec);
    const adopt = document.getElementById("adopt");
    if (adopt) adopt.onclick = e => {
      e.preventDefault();
      if (Object.keys(state.answers).length && !confirm("Replace your current answers with this shared result?")) return;
      state.answers = answers; if (profile.type) state.profile.type = profile.type; save(); location.hash = "#/results";
    };
  }

  // Text shown wherever respondents are told their result is recorded.
  function recordNotice() {
    const sh = C.sharing || {};
    return `When you open your results, your answers and organisation profile are sent to ${esc(sh.recipient || "the research team")} and stored securely. ${esc(sh.purpose || "")} Leave the organisation name empty to stay anonymous.${sh.privacyUrl ? ` ${privacyLink("Read the privacy notice")}.` : ""}`;
  }
  function privacyLink(label) {
    const u = (C.sharing && C.sharing.privacyUrl) || "";
    if (!u) return "";
    return u.startsWith("#") ? `<a href="${esc(u)}">${esc(label)}</a>` : `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  }

  /* Send the result to the Google Sheet when results are opened.
   * - Same browser = same id → the sheet updates that row instead of adding a new one.
   * - Nothing is re-sent if answers and profile have not changed since the last successful send. */
  async function recordResult(rec) {
    const statusEl = () => document.getElementById("record-status");
    const retry = document.getElementById("record-retry");
    const r = rec(); r.consent = true; r.anonymous = !r.profile.name;
    const fingerprint = JSON.stringify([r.profile, r.answers]);
    const show = html => { const el = statusEl(); if (el) el.innerHTML = html; };
    if (state.sentFingerprint === fingerprint) {
      show(`<b style="color:var(--good)">✓ Your result has been recorded.</b> <span class="muted">Reference: <code>${esc(r.id)}</code></span>`);
      return;
    }
    if (retry) { retry.hidden = true; retry.onclick = () => recordResult(rec); }
    show("Sending your result…");
    const body = JSON.stringify(r);
    try {
      const res = await fetch(C.submitUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "rejected");
      state.submitted = new Date().toISOString(); state.sentFingerprint = fingerprint; save();
      show(`<b style="color:var(--good)">✓ Your result has been recorded.</b>${out.updated ? " Your earlier result was updated." : " Thank you."} <span class="muted">Reference: <code>${esc(r.id)}</code></span>`);
    } catch (e) {
      try {
        // Some networks block reading the reply: send anyway without confirmation.
        await fetch(C.submitUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
        state.submitted = new Date().toISOString(); state.sentFingerprint = fingerprint; save();
        show("Your result was sent, but receipt could not be confirmed.");
      } catch (e2) {
        show("Your result could not be sent (no connection?).");
        if (retry) retry.hidden = false;
      }
    }
  }

  function dimBar(name, v, sub, tip, dim) {
    const ph = phaseOf(v);
    return `<div class="dimbar ${dim ? "dim-" + dim : ""}" ${tip ? `tabindex="0" data-tip="${esc(tip)}"` : ""}>
      <div class="top"><b>${dim ? `<span class="dl">${dim}</span>` : ""}${esc(name)}</b><span class="tnum">${fmt1(v)}${v != null ? ` · <span class="chip lv-${ph}">Phase ${ph}</span>` : ""}</span></div>
      <div class="track"><div class="fill" style="width:${v == null ? 0 : (v / 4) * 100}%"></div><div class="ticks"><i></i><i></i><i></i><i></i></div></div>
      <div class="scale"><span>${esc(sub || "")}</span><span>0 · 1 · 2 · 3 · 4</span></div></div>`;
  }

  /* ---------- Matrix (shared by Model and Results) ---------- */
  function matrixTable(answers) {
    let h = `<div class="matrix-wrap"><table class="matrix"><thead><tr><th colspan="2"></th>
      ${M.phases.map(p => `<th style="${phaseVar(p.id)}"><span class="bar"></span>${esc(p.name)}</th>`).join("")}</tr></thead><tbody>`;
    M.dimensions.forEach(d => {
      d.questions.forEach((q, i) => {
        const v = answers ? num(answers[q.id]) : null;
        const dk = answers && answers[q.id] === "dk";
        h += `<tr class="dim-${d.id} ${i === d.questions.length - 1 ? "grp-end" : ""}">`;
        if (i === 0) h += `<th class="dim" rowspan="${d.questions.length}" scope="rowgroup">${esc(d.matrixName)}</th>`;
        h += `<th class="cap" scope="row">${esc(q.capability)}${dk ? `<br><span class="muted small" style="font-weight:400">Don't know</span>` : ""}</th>`;
        q.matrix.forEach((txt, p) => {
          const cls = v === p ? "here" : v != null && p === v + 1 ? "next" : "";
          const tag = v === p ? `<span class="tag">You are here</span>` : v != null && p === v + 1 ? `<span class="tag">Next step</span>` : "";
          h += `<td class="lv-${p} ${cls}">${tag}${esc(txt)}</td>`;
        });
        h += `</tr>`;
      });
    });
    return h + `</tbody></table></div>`;
  }

  /* ---------- Model ---------- */
  function model() {
    app.innerHTML = `<section class="section"><div class="wrap">
      <div class="eyebrow">Reference</div><h1>The maturity model</h1>
      <p class="muted">The model describes five phases of integrating procurement information with Life Cycle Assessment. It covers 16 capabilities in five dimensions. Each questionnaire item corresponds to one row of the matrix, and the answer level (0–4) corresponds to the phase column.</p>
      <h2 style="margin-top:36px">Dimensions</h2>
      <div class="grid grid-2">
        ${M.dimensions.map(d => `<div class="card dim-card dim-${d.id}"><div class="eyebrow">Dimension ${d.id}</div><h3>${esc(d.name)}</h3><p class="muted small">${esc(d.description)}</p>
          <p class="small" style="margin:0"><b>Capabilities:</b> ${d.questions.map(q => `${esc(q.id)} ${esc(q.capability)}`).join(" · ")}</p></div>`).join("")}
      </div>
      <h2 style="margin-top:40px">Phases</h2>
      <div class="grid grid-5">
        ${M.phases.map(p => `<div class="stair" style="${phaseVar(p.id)}"><div class="n">Phase ${p.id}</div><h4>${esc(p.short)}</h4><p>${esc(p.summary)}</p></div>`).join("")}
      </div>
      <h2 style="margin-top:40px">Maturity matrix</h2>
      <div class="row" style="align-items:flex-start;gap:24px;margin-bottom:20px">${dimKey()}
        <p class="muted small" style="max-width:40ch;margin:0">Each dimension has its own colour. Within a dimension, the colour gets stronger as the phase increases.</p></div>
      ${matrixTable(null)}
      <h2 style="margin-top:40px">How scores are calculated</h2>
      <div class="card"><ul style="margin:0;padding-left:20px">
        <li>Each capability is rated from <b>0</b> (not implemented) to <b>4</b> (advanced / optimised). “Don't know” answers are left out of the calculation.</li>
        <li>A <b>dimension score</b> is the average of its capabilities.</li>
        <li>The <b>maturity index</b> is the average of the five dimension scores, so each dimension counts equally whatever its number of questions.</li>
        <li>The <b>overall phase</b> is the whole level the index has reached (for example, an index of 2.0–2.99 is Phase 2).</li>
        <li>The overall digital readiness question (Q0) is a self-rating. It is compared with the index but not counted in it.</li>
      </ul></div>
    </div></section>`;
  }

  /* ---------- Dashboard ---------- */
  let dash = { source: "demo", filters: {}, groupBy: "type" };
  // Dashboard filters = profile fields marked `filter`, plus a population band derived from the population number.
  const FILTERS = [];
  PF.filter(f => f.filter).forEach(f => {
    FILTERS.push({ key: f.key, short: f.short || f.label, order: f.options || M[f.optionsFrom] });
    if (f.key === "region") FILTERS.push({ key: "population_band", short: "Population", order: M.populationBands.map(b => b.label) });
  });
  const valOf = (r, k) => (k === "population_band" ? M.populationBand(r.profile.population) : (r.profile[k] || ""));
  const valuesOf = (recs, f) => {
    const set = [...new Set(recs.map(r => valOf(r, f.key)).filter(Boolean))];
    return f.order ? f.order.filter(x => set.includes(x)).concat(set.filter(x => !f.order.includes(x)).sort()) : set.sort();
  };
  function loadedRecords() { try { return (JSON.parse(localStorage.getItem(DASH_STORE)) || []).map(normRecord); } catch (e) { return []; } }
  function saveLoaded(recs) { try { localStorage.setItem(DASH_STORE, JSON.stringify(recs)); } catch (e) {} }

  function demoRecords() {
    // Illustrative synthetic data – NOT real responses. Deterministic (seeded) so the demo is stable.
    let seed = 20240611;
    const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const norm = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const types = [["Municipality", 22, 0], ["School / education", 14, -0.45], ["Hospital / health care", 8, 0.25], ["Regional / national authority", 6, 0.5], ["Public utility / municipal service", 10, 0.15]];
    const regions = [["Italy", "Region 1", 0.2], ["Portugal", "Region 2", -0.1], ["Sweden", "Region 3", 0.05], ["Lithuania", "Region 4", -0.3]];
    const pick = (arr, t) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(t)))];
    const dimOff = { A: 0.45, B: 0.25, C: -0.05, D: -0.55, E: -0.45 };
    const recs = []; let k = 0;
    types.forEach(([type, n, toff]) => {
      for (let i = 0; i < n; i++) {
        const [country, region, roff] = regions[(k + i) % regions.length];
        const base = 1.45 + toff + roff + norm() * 0.75;
        const answers = {};
        M.questions.forEach(q => {
          if (rnd() < 0.04) { answers[q.id] = "dk"; return; }
          answers[q.id] = Math.max(0, Math.min(4, Math.round(base + dimOff[q.dimension] + norm() * 0.6)));
        });
        answers.Q0 = Math.max(0, Math.min(4, Math.round(base + 0.55 + norm() * 0.6)));
        const pop = Math.round(Math.exp(10.2 + norm() * 1.1 + (type.startsWith("Regional") ? 2 : 0)));
        const spendIx = Math.log10(pop) - 3.6 + norm() * 0.4;
        const profile = {
          name: `${type.split(" ")[0]} ${i + 1}`, type, country, region, population: String(pop),
          procurement_spend: pick(["Under €1 million", "€1–10 million", "€10–50 million", "€50–250 million", "Over €250 million"], spendIx),
          procurement_staff: pick(["Less than 1", "1–5", "6–20", "More than 20"], spendIx * 0.9 + 0.3),
          procurement_model: pick(["Centralised (one procurement unit)", "Decentralised (each department buys)", "Mixed", "Mainly through a central purchasing body / joint procurement"], rnd() * 4),
          eprocurement: pick(["None (spreadsheets, paper)", "National or regional e-procurement platform", "Own e-procurement / ERP system", "Both"], base + norm() * 0.8),
          gpp_strategy: pick(["No", "In preparation", "Adopted"], base * 0.9 + norm() * 0.7),
          role: ""
        };
        recs.push({ id: "demo-" + (++k), date: "", profile, answers });
      }
    });
    return recs;
  }

  function dashboard() {
    // The research team's sheet loader is only shown on the unlisted address #/dashboard?admin (it still needs the READ_KEY).
    const isAdmin = parseHash().params.has("admin");
    const loaded = loadedRecords();
    // Example data can be removed by the user; the choice is remembered in this browser.
    let hideDemo = false; try { hideDemo = localStorage.getItem("eclectic-hide-demo") === "1"; } catch (e) {}
    if (hideDemo && dash.source === "demo" && loaded.length) dash.source = "loaded";
    if (dash.source === "loaded" && !loaded.length) dash.source = "demo";
    const all = dash.source === "demo" ? (hideDemo ? [] : demoRecords()) : loaded;
    const activeFilters = FILTERS.filter(f => dash.filters[f.key]);
    const recs = all.filter(r => activeFilters.every(f => valOf(r, f.key) === dash.filters[f.key]));
    const scored = recs.map(r => Object.assign({ s: score(r.answers) }, r)).filter(r => r.s.index != null);
    const n = scored.length;
    const opt = (v, list) => `<option value="">All</option>` + list.map(x => `<option ${x === v ? "selected" : ""}>${esc(x)}</option>`).join("");

    let body = "";
    if (!n) {
      body = !all.length
        ? `<div class="card"><h3>No data loaded</h3><p class="muted">Load result files below to see the dashboard.${hideDemo ? ` Or <a href="#" id="show-demo">show the example data again</a>.` : ""}</p></div>`
        : `<div class="card"><h3>No results to show</h3><p class="muted">No results match the filters.</p></div>`;
    } else {
      const avgIdx = mean(scored.map(r => r.s.index));
      const phaseCounts = [0, 0, 0, 0, 0]; scored.forEach(r => phaseCounts[r.s.phase]++);
      const modal = phaseCounts.indexOf(Math.max(...phaseCounts));
      const p2plus = scored.filter(r => r.s.phase >= 2).length;
      const dimMeans = M.dimensions.map((d, i) => mean(scored.map(r => r.s.dims[i].mean)));
      const weakestDim = M.dimensions[dimMeans.indexOf(Math.min(...dimMeans.filter(v => v != null)))];
      const withQ0 = scored.filter(r => r.s.perceived != null);
      const over = withQ0.filter(r => r.s.perceived - r.s.index > 0.75).length;
      const under = withQ0.filter(r => r.s.perceived - r.s.index < -0.75).length;

      // Capability × phase distribution
      const capRows = M.questions.map(q => {
        const c = [0, 0, 0, 0, 0]; let tot = 0, dk = 0;
        recs.forEach(r => { const v = num(r.answers[q.id]); if (v != null) { c[v]++; tot++; } else if (r.answers[q.id] === "dk") dk++; });
        return { q, c, tot, dk, avg: tot ? c.reduce((s, x, i) => s + x * i, 0) / tot : null };
      });

      // Group × dimension
      const gf = FILTERS.find(f => f.key === dash.groupBy) || FILTERS[0];
      const notSet = scored.filter(r => !valOf(r, gf.key)).length;
      const typeRows = valuesOf(scored, gf).map(t => {
        const rs = scored.filter(r => valOf(r, gf.key) === t);
        return { t, n: rs.length, dims: M.dimensions.map((d, i) => mean(rs.map(r => r.s.dims[i].mean))), idx: mean(rs.map(r => r.s.index)) };
      }).filter(x => x.n);

      const heatCell = (v, max, label, tip, dim) => {
        if (v == null) return `<td class="na">–</td>`;
        const c = CH.seq(v / max, dim);
        return `<td style="background:${c.bg};color:${c.ink}" tabindex="0" data-tip="${esc(tip)}">${label}</td>`;
      };

      body = `
      <div class="stat-row">
        <div class="stat"><div class="k">Organisations</div><div class="v tnum">${n}</div><div class="s">${activeFilters.length ? "matching filters" : "in this dataset"}</div></div>
        <div class="stat"><div class="k">Average maturity index</div><div class="v tnum">${fmt1(avgIdx)}<span class="muted" style="font-size:1rem"> / 4</span></div><div class="s">Phase ${phaseOf(avgIdx)} · ${esc(M.phases[phaseOf(avgIdx)].short)}</div></div>
        <div class="stat"><div class="k">Most common phase</div><div class="v">Phase ${modal}</div><div class="s">${phaseCounts[modal]} organisations (${pct(phaseCounts[modal], n)}%)</div></div>
        <div class="stat"><div class="k">At Phase 2 or higher</div><div class="v tnum">${pct(p2plus, n)}%</div><div class="s">Standardised data and formal criteria in place</div></div>
        <div class="stat"><div class="k">Main bottleneck</div><div class="v" style="font-size:1.15rem">${esc(weakestDim.name)}</div><div class="s tnum">average ${fmt1(Math.min(...dimMeans.filter(v => v != null)))} / 4</div></div>
      </div>

      <div class="grid grid-2" style="margin-top:20px">
        <div class="card"><div class="card-head"><h3>Organisations by overall phase</h3><span class="muted small">count</span></div>
          ${CH.bars(phaseCounts.map((c, i) => ({ label: "Phase " + i, sub: M.phases[i].short, value: c, color: `var(--p${i})`,
            tip: `<b>Phase ${i} – ${esc(M.phases[i].short)}</b><br>${c} organisations (${pct(c, n)}%)` })), { label: "Number of organisations per phase" })}
        </div>
        <div class="card"><div class="card-head"><h3>Average score per dimension</h3><span class="muted small">0–4</span></div>
          <div class="dimbars">${M.dimensions.map((d, i) => {
            const dist = [0, 0, 0, 0, 0]; scored.forEach(r => { const p = r.s.dims[i].phase; if (p != null) dist[p]++; });
            return dimBar(d.name, dimMeans[i], "", `<b>${esc(d.name)}</b><br>Average ${fmt1(dimMeans[i])} / 4<br>${dist.map((c, p) => `Phase ${p}: ${c}`).join(" · ")}`, d.id);
          }).join("")}</div>
        </div>
      </div>

      <div class="card" style="margin-top:20px">
        <div class="card-head"><h3>Where organisations stand on each capability</h3><span class="muted small">share of organisations at each phase</span></div>
        <p class="muted small">Read each row from left to right: the stronger the colour, the more organisations are at that phase. Use it to spot where support or regional programmes would help the most.</p>
        <div class="heat-wrap"><table class="heat">
          <thead><tr><th></th><th></th>${M.phases.map(p => `<th>Phase ${p.id}<br><span style="font-weight:400">${esc(p.short)}</span></th>`).join("")}<th>Avg</th></tr></thead>
          <tbody>${capRows.map((row, i) => `<tr>
            ${i === 0 || capRows[i - 1].q.dimension !== row.q.dimension ? `<th rowspan="${M.dimensions.find(d => d.id === row.q.dimension).questions.length}" class="dim-${row.q.dimension}" style="vertical-align:top"><span class="dl">${row.q.dimension}</span></th>` : ""}
            <th scope="row">${esc(row.q.capability)}</th>
            ${row.c.map((c, p) => heatCell(row.tot ? c / row.tot : null, 0.7, pct(c, row.tot) + "%",
              `<b>${esc(row.q.capability)}</b> · Phase ${p}<br>${esc(row.q.matrix[p])}<br><br>${c} of ${row.tot} organisations (${pct(c, row.tot)}%)${row.dk ? `<br>${row.dk} answered “Don't know”` : ""}`, row.q.dimension)).join("")}
            <td class="tnum" style="font-weight:600">${fmt1(row.avg)}</td></tr>`).join("")}</tbody>
        </table></div>
        <div class="scale-legend">${M.dimensions.map(d => `<span class="dim-${d.id}" style="display:inline-flex;align-items:center;gap:6px;margin-right:10px"><span class="grad" style="width:60px;background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 6%,var(--page)),var(--dc))"></span>${d.id}</span>`).join("")}<span>· colour = dimension, from 0% to 70%+ of organisations</span></div>
      </div>

      <div class="card" style="margin-top:20px">
        <div class="card-head"><h3>Compare groups</h3>
          <div class="row"><label for="f-group" class="muted small">Compare by</label>
          <select id="f-group" style="width:auto">${FILTERS.map(f => `<option value="${f.key}" ${f.key === gf.key ? "selected" : ""}>${esc(f.short)}</option>`).join("")}</select>
          <span class="muted small">· average score, 0–4</span></div></div>
        <div class="heat-wrap"><table class="heat">
          <thead><tr><th>${esc(gf.short)}</th><th>n</th>${M.dimensions.map(d => `<th>${d.id}. ${esc(d.name)}</th>`).join("")}<th>Index</th></tr></thead>
          <tbody>${typeRows.map(t => `<tr><th scope="row">${esc(t.t)}</th><td class="na tnum">${t.n}</td>
            ${t.dims.map((v, i) => heatCell(v, 4, fmt1(v), `<b>${esc(t.t)}</b><br>${esc(M.dimensions[i].name)}: ${fmt1(v)} / 4 (n=${t.n})`, M.dimensions[i].id)).join("")}
            ${heatCell(t.idx, 4, fmt1(t.idx), `<b>${esc(t.t)}</b><br>Maturity index ${fmt1(t.idx)} · Phase ${phaseOf(t.idx)}`)}</tr>`).join("")}</tbody>
        </table></div>
        ${typeRows.length ? "" : `<p class="muted small">No organisation in this selection has filled in “${esc(gf.short)}”.</p>`}
        <div class="scale-legend">0<span class="grad" style="background:${CH.seqGradient()}"></span>4${notSet ? `<span style="margin-left:12px">${notSet} organisation${notSet > 1 ? "s" : ""} without “${esc(gf.short)}” not shown</span>` : ""}</div>
      </div>

      ${withQ0.length ? `<div class="card" style="margin-top:20px">
        <div class="card-head"><h3>Self-perception vs. measured maturity</h3><span class="muted small">Q0 self-rating compared with the maturity index</span></div>
        <div class="stat-row">
          <div class="stat"><div class="k">Overestimate</div><div class="v tnum">${pct(over, withQ0.length)}%</div><div class="s">self-rating more than 0.75 above the index</div></div>
          <div class="stat"><div class="k">Consistent</div><div class="v tnum">${pct(withQ0.length - over - under, withQ0.length)}%</div><div class="s">within ±0.75</div></div>
          <div class="stat"><div class="k">Underestimate</div><div class="v tnum">${pct(under, withQ0.length)}%</div><div class="s">self-rating more than 0.75 below the index</div></div>
        </div></div>` : ""}

      <details class="card" style="margin-top:20px">
        <summary>Data table (${n} organisations)</summary>
        <div class="heat-wrap"><table class="data">
          <thead><tr><th>Organisation</th><th>Type</th><th>Region</th>${M.dimensions.map(d => `<th>${d.id}</th>`).join("")}<th>Index</th><th>Phase</th></tr></thead>
          <tbody>${scored.slice().sort((a, b) => b.s.index - a.s.index).map(r => `<tr><td>${esc(r.profile.name || "–")}</td><td>${esc(r.profile.type || "–")}</td><td>${esc(r.profile.region || "–")}</td>
            ${r.s.dims.map(d => `<td class="n">${fmt1(d.mean)}</td>`).join("")}<td class="n"><b>${fmt1(r.s.index)}</b></td><td><span class="chip" style="${phaseVar(r.s.phase)}">${r.s.phase}</span></td></tr>`).join("")}</tbody>
        </table></div>
      </details>`;
    }

    app.innerHTML = `<section class="section"><div class="wrap">
      <div class="eyebrow">For governments and coordinating bodies</div>
      <h1>Maturity dashboard</h1>
      <p class="muted">Combine the results of many organisations to see how mature a region or sector is at integrating procurement with LCA, and where support is needed.</p>

      <div class="toolbar no-print">
        <div class="field"><label>Data source</label><div class="seg" role="group" aria-label="Data source">
          <button type="button" data-src="demo" aria-pressed="${dash.source === "demo"}">${hideDemo ? "No data" : "Example data"}</button>
          <button type="button" data-src="loaded" aria-pressed="${dash.source === "loaded"}" ${loaded.length ? "" : "disabled"}>Loaded results (${loaded.length})</button>
        </div></div>
        ${FILTERS.map(f => { const vals = valuesOf(all, f); return vals.length ? `<div class="field"><label for="f-${f.key}">${esc(f.short)}</label><select id="f-${f.key}" data-filter="${f.key}">${opt(dash.filters[f.key] || "", vals)}</select></div>` : ""; }).join("")}
        ${activeFilters.length ? `<button class="btn btn-sm btn-ghost" id="f-clear">Clear filters</button>` : ""}
        <span class="spacer"></span>
        <button class="btn btn-sm" id="d-export" ${n ? "" : "disabled"}>Export CSV</button>
      </div>

      ${dash.source === "demo" && all.length ? `<div class="banner demo" role="note" style="align-items:center">
        <span><b>Example data.</b>&nbsp;These ${all.length} organisations are synthetic, generated to show what the dashboard could look like. They are not real survey results.</span>
        <span class="spacer"></span><button class="btn btn-sm no-print" id="hide-demo" type="button">Delete example data</button></div>` : ""}

      ${body}

      <h2 style="margin-top:40px" class="no-print">Load real results</h2>
      <div class="no-print">
        <div>
          <label class="drop" id="drop" for="file-in">
            <input type="file" id="file-in" accept=".json,.csv,application/json,text/csv" multiple>
            <b>Drop result files here</b> or click to choose<br><span class="small">JSON or CSV files exported from the results page. Several files at once are fine.</span>
          </label>
          <div class="row" style="margin-top:12px">
            ${C.submitUrl && isAdmin ? `<button class="btn btn-sm btn-primary" id="load-remote">Load shared results (Google Sheet)</button>` : ""}
            <button class="btn btn-sm" id="add-mine" ${score(state.answers).answered ? "" : "disabled"}>Add my own result</button>
            <button class="btn btn-sm btn-ghost" id="clear-loaded" ${loaded.length ? "" : "disabled"}>Clear loaded results</button>
            <span id="load-msg" class="muted small" aria-live="polite"></span>
          </div>
        </div>
      </div>
    </div></section>`;

    app.querySelectorAll("[data-src]").forEach(b => b.onclick = () => { dash.source = b.dataset.src; dash.filters = {}; dashboard(); });
    const setDemo = hide => { try { localStorage.setItem("eclectic-hide-demo", hide ? "1" : "0"); } catch (e) {} dash.filters = {}; dashboard(); };
    const hd = document.getElementById("hide-demo"); if (hd) hd.onclick = () => setDemo(true);
    const sd = document.getElementById("show-demo"); if (sd) sd.onclick = e => { e.preventDefault(); dash.source = "demo"; setDemo(false); };
    app.querySelectorAll("[data-filter]").forEach(el => el.onchange = () => { dash.filters[el.dataset.filter] = el.value; dashboard(); });
    const fg = document.getElementById("f-group"); if (fg) fg.onchange = () => { dash.groupBy = fg.value; dashboard(); };
    const fc = document.getElementById("f-clear"); if (fc) fc.onclick = () => { dash.filters = {}; dashboard(); };
    const ex = document.getElementById("d-export");
    if (ex) ex.onclick = () => download(`maturity-results-${dash.source}.csv`, recordsToCsv(recs), "text/csv");

    const msg = t => { const el = document.getElementById("load-msg"); if (el) el.textContent = t; };
    const addRecords = (newRecs, label) => {
      const byId = new Map(loadedRecords().map(r => [r.id, r]));
      let added = 0, updated = 0;
      newRecs.forEach(r => { if (byId.has(r.id)) updated++; else added++; byId.set(r.id, r); });
      saveLoaded([...byId.values()]); dash.source = "loaded"; dash.filters = {};
      dashboard(); msg(`${added} result${added === 1 ? "" : "s"} added${updated ? `, ${updated} updated` : ""} from ${label}.`);
    };
    const readFiles = async files => {
      const out = []; const errors = [];
      for (const f of files) {
        try {
          const text = await f.text();
          if (/\.csv$/i.test(f.name) || /^\s*id,/.test(text)) out.push(...parseCsv(text));
          else { const j = JSON.parse(text); (Array.isArray(j) ? j : [j]).forEach(r => out.push(normRecord(r))); }
        } catch (e) { errors.push(f.name); }
      }
      addRecords(out, `${files.length} file${files.length > 1 ? "s" : ""}`);
      if (errors.length) msg(`Could not read: ${errors.join(", ")}`);
    };
    const fin = document.getElementById("file-in"); fin.onchange = () => readFiles([...fin.files]);
    const drop = document.getElementById("drop");
    ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", e => readFiles([...e.dataTransfer.files]));
    const mine = document.getElementById("add-mine");
    if (mine) mine.onclick = () => addRecords([normRecord(toRecord(state, "my-result"))], "your assessment");
    const clr = document.getElementById("clear-loaded");
    if (clr) clr.onclick = () => { if (confirm("Remove all loaded results from this browser?")) { saveLoaded([]); dash.source = "demo"; dashboard(); } };
    const rem = document.getElementById("load-remote");
    if (rem) rem.onclick = async () => {
      msg("Loading…");
      let key = sessionStorage.getItem("eclectic-read-key");
      if (!key) { key = prompt("Access key for the shared results (the READ_KEY set in the Google Apps Script):"); if (!key) { msg(""); return; } }
      try {
        const res = await fetch(C.submitUrl + "?key=" + encodeURIComponent(key));
        const out = await res.json();
        if (!out.ok) { sessionStorage.removeItem("eclectic-read-key"); throw new Error(out.error || "refused"); }
        sessionStorage.setItem("eclectic-read-key", key);
        addRecords(out.records.map(normRecord), "the Google Sheet");
      } catch (e) { msg("Could not load shared results (" + e.message + ")."); }
    };
  }

  /* ---------- About ---------- */
  function about() {
    app.innerHTML = `<section class="section"><div class="wrap">
      <div class="eyebrow">About</div><h1>About this tool</h1>
      <p>This self-assessment was developed within the <a href="${esc(C.projectUrl)}" target="_blank" rel="noopener">${esc(C.projectName)}</a> project. It turns a capability maturity model into a practical instrument that public bodies can use to assess how far their procurement information can feed Life Cycle Assessment (LCA), and what pathway leads to systemic, lifecycle-based and circular procurement.</p>
      <p class="muted">The instrument covers both technical and organisational aspects: data infrastructure, governance, methodological sophistication, and how far environmental information is embedded in procurement decisions. It can be used by schools, hospitals, municipal services and other public organisations.</p>

      ${C.authors && C.authors.length ? `<h2 style="margin-top:32px">Authors</h2><div class="people">${C.authors.map(a => `<div class="person"><b>${esc(a.name)}</b><span>${esc(a.affiliation || "")}</span>${a.orcid ? `<br><a class="small" href="https://orcid.org/${esc(a.orcid)}" target="_blank" rel="noopener">ORCID ${esc(a.orcid)}</a>` : ""}</div>`).join("")}</div>` : ""}

      ${C.citation ? `<h2 style="margin-top:32px">How to cite</h2>
      <div class="card"><p style="margin:0">${esc(C.citation.text)} <a href="https://doi.org/${esc(C.citation.doi)}" target="_blank" rel="noopener">https://doi.org/${esc(C.citation.doi)}</a></p>
      <p class="muted small" style="margin:8px 0 0">The instrument is published under <a href="${esc(C.citation.licenseUrl)}" target="_blank" rel="noopener">${esc(C.citation.license)}</a>.</p></div>` : ""}

      <h2 style="margin-top:32px">Project partners</h2>
      <div class="people">${C.partners.map(p => `<div class="person"><b>${esc(p.name)}</b><span>${esc(p.country)}${p.role ? " · " + esc(p.role) : ""}</span></div>`).join("")}</div>

      <h2 style="margin-top:32px">Funding</h2>
      <p class="small">${linkify(esc(C.funding))}</p>

      <h2 style="margin-top:32px">Privacy</h2>
      <p class="muted">While you fill in the assessment, your answers are saved only in your own browser, so you can come back later. </p>
      <p class="muted">${C.submitUrl ? `When you open <b>My results</b>, your answers and organisation profile are sent to ${esc((C.sharing && C.sharing.recipient) || "the research team")} and stored in a protected Google Sheet that only the team can read. If you change your answers later, the same entry is updated. Leave the organisation name empty to stay anonymous. ${esc((C.sharing && C.sharing.purpose) || "")}` : "Nothing is sent anywhere unless you download a file."}${C.sharing && C.sharing.privacyUrl ? ` ${privacyLink("Read the full privacy notice")}.` : ""}</p>
      <p class="muted">Share links (“Copy share link”) contain your answers and organisation type, but not your organisation name.</p>

      <h2 style="margin-top:32px">Data format</h2>
      <p class="muted">Exported CSV files have one row per organisation with these columns: <code>${CSV_COLS.join(", ")}</code>. Answers are 0–4, <code>DK</code> means “Don't know”, and an empty cell means not answered.</p>
    </div></section>`;
  }
  /* ---------- Privacy notice ---------- */
  function privacy() {
    const P = C.privacy || {}, sh = C.sharing || {};
    const contact = P.contactEmail
      ? `by email to <a href="mailto:${esc(P.contactEmail)}">${esc(P.contactEmail)}</a>`
      : `through the contact details on the <a href="${esc(P.contactUrl || C.projectUrl)}" target="_blank" rel="noopener">ECLECTIC project page</a>`;
    const fields = "organisation name, type of organisation, country, region, population, procurement spend, procurement staff, how procurement is organised, e-procurement system, green procurement / circular economy strategy, and your role";
    app.innerHTML = `<section class="section"><div class="wrap" style="max-width:780px">
      <div class="eyebrow">Privacy notice · last updated ${esc(P.lastUpdated || "")}</div>
      <h1>How we handle your data</h1>
      <p class="muted">This notice explains what happens to the information you enter in the ${esc(C.siteTitle)}.</p>

      <h2 style="margin-top:32px">Who is responsible</h2>
      <p>${esc(P.controller || "The research team")} is responsible for the data collected through this tool. You can contact the team ${contact}.</p>

      <h2 style="margin-top:32px">What we collect</h2>
      <p>When you open <b>My results</b>, the following is sent to the research team:</p>
      <ul style="max-width:70ch;padding-left:20px">
        <li>your answers to the 17 questions (including “Don't know”);</li>
        <li>the organisation profile you filled in: ${fields}. All profile fields are optional. If you leave the organisation name empty, your result is stored without it;</li>
        <li>a random reference number created by your browser, and the date and time of submission.</li>
      </ul>
      <p>We do not ask for your name or email address, and the tool does not use cookies, tracking or analytics. The questionnaire is about your organisation, not about you as a person. Your role and organisation name are the only fields that could relate to an individual, and both are optional.</p>

      <h2 style="margin-top:32px">Why we collect it</h2>
      <p>${esc(sh.purpose || "")}</p>
      <p>The legal basis is ${esc(P.legalBasis || "scientific research in the public interest")}.</p>

      <h2 style="margin-top:32px">Where it is stored and who can see it</h2>
      <p>Results are stored in a Google Sheet (Google Workspace) that is not public. Only members of the research team with the access key can read it. Google acts as a service provider and may process data outside the EU under the EU–US Data Privacy Framework.</p>
      <p>Results are analysed and published only in aggregate (for example, averages by region or type of organisation). Individual organisations are not named in publications.</p>

      <h2 style="margin-top:32px">Data kept in your browser</h2>
      <p>While you fill in the assessment, your answers are saved in your own browser (local storage) so you can continue later. This stays on your device. You can delete it at any time with <b>Start over</b> on the assessment page, or by clearing your browser data.</p>

      <h2 style="margin-top:32px">How long we keep it</h2>
      <p>Results are kept ${esc(P.retention || "for the duration of the research")}.</p>

      <h2 style="margin-top:32px">Your rights</h2>
      <p>You can ask to see, correct or delete your submitted result, or object to its use. Contact the team ${contact}, and quote the <b>reference number</b> shown on your results page so we can find your entry. You also have the right to lodge a complaint with your national data protection authority.</p>

      <p class="muted small" style="margin-top:40px">${esc(C.projectName)} · ${linkify(esc(C.funding))}</p>
    </div></section>`;
  }

  function linkify(s) { return s.replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }

  /* ======================= Boot ======================= */
  document.getElementById("footer-funding").innerHTML =
    (C.authors && C.authors.length ? `${esc(C.authors.map(a => a.name).join(", "))}${C.citation ? ` · <a href="https://doi.org/${esc(C.citation.doi)}" target="_blank" rel="noopener">doi:${esc(C.citation.doi)}</a>` : ""}<br>` : "") +
    `${esc(C.projectName)} · <b>Funding:</b> ${linkify(esc(C.funding))}`;
  // Light / dark toggle (choice remembered; default follows the OS). Printing always uses light.
  const rootEl = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  if (toggle) toggle.addEventListener("click", () => {
    const next = CH.isDark() ? "light" : "dark";
    rootEl.setAttribute("data-theme", next);
    try { localStorage.setItem("eclectic-theme", next); } catch (e) {}
  });
  let themeBeforePrint = null;
  window.addEventListener("beforeprint", () => { themeBeforePrint = rootEl.getAttribute("data-theme"); rootEl.setAttribute("data-theme", "light"); });
  window.addEventListener("afterprint", () => { if (themeBeforePrint) rootEl.setAttribute("data-theme", themeBeforePrint); else rootEl.removeAttribute("data-theme"); });
  route();
})();
