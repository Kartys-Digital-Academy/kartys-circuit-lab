// Kartys Circuit Lab: browser app (hash router, lab renderer, quiz, progress).
import { LABS, getLab, defaultState } from "./labs.js";
import { drawPlot } from "./plot.js";
import { loadProgress, saveScore, resetProgress } from "./progress.js";

const main = document.getElementById("main");
let stopPage = () => {};

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kids.flat()) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return e;
}

function route() {
  stopPage();
  stopPage = () => {};
  const hash = location.hash.replace(/^#\/?/, "");
  const [page, id] = hash.split("/");
  main.replaceChildren();
  if (page === "lab" && getLab(id)) renderLab(getLab(id));
  else if (page === "about") renderAbout();
  else renderHome();
  document.title = (page === "lab" && getLab(id) ? getLab(id).title + " | " : "") + "Kartys Circuit Lab";
  window.scrollTo(0, 0);
}

function renderHome() {
  const progress = loadProgress();
  const cards = LABS.map((lab) => {
    const p = progress[lab.id];
    return el(
      "a",
      { class: "card", href: `#/lab/${lab.id}` },
      el("span", { class: "badge" + (p ? " done" : "") }, p ? `Quiz best ${p.best}/${p.total}` : lab.level),
      el("h3", {}, lab.title),
      el("p", {}, lab.tagline)
    );
  });
  main.append(
    el("h1", {}, "Touch the circuit. Understand electricity."),
    el("p", { class: "lead" }, "Nine hands-on labs for Class 6 to 12. Move a slider and watch the numbers, the graph and the circuit respond. Free, works offline and needs no sign-up."),
    el("div", { class: "grid" }, cards),
    el("h2", {}, "For teachers"),
    el("div", { class: "panel" },
      el("ul", { class: "try" },
        el("li", {}, "Project a lab on the smart board. Ask the class to predict the graph before you move the slider."),
        el("li", {}, "Each lab has three 'Try this' tasks and a three-question quiz. Students can work in pairs on phones."),
        el("li", {}, "Install it from the browser menu ('Add to Home screen') and it keeps working without internet."),
        el("li", {}, "Use Print to save a lab page and its questions as a PDF handout.")
      ),
      el("button", { class: "ghost", onclick: () => { if (confirm("Clear all saved quiz scores on this device?")) { resetProgress(); route(); } } }, "Clear saved scores")
    )
  );
}

function renderAbout() {
  main.append(
    el("h1", {}, "About Kartys Circuit Lab"),
    el("p", { class: "lead" }, "A free, open-source set of interactive electricity experiments, built for Indian classrooms and Atal Tinkering Labs."),
    el("div", { class: "panel" },
      el("p", {}, "Made by Sagar Ramula: Software Engineering, UI/UX and System Architecture. Kartys Digital Academy (CalistaKartys EdTech Private Limited), Nagaland, India."),
      el("p", {}, "All code, explanations and questions are original. The formulas are standard school physics. The project is released under the MIT licence."),
      el("p", {}, "Your quiz scores are saved only in this browser. We collect no personal data and use no trackers.")
    ),
    el("h2", {}, "Lab safety"),
    el("p", { class: "safety" }, "These are simulations. When you build the real circuit, use a battery or USB power only. Never experiment with mains sockets, and ask a teacher before connecting anything.")
  );
}

function renderLab(lab) {
  const state = defaultState(lab);
  const outs = el("div", { class: "outs", "aria-live": "polite" });
  const formula = el("div", { class: "formula" });
  const canvas = el("canvas", { class: "plot", role: "img", "aria-label": `Graph for ${lab.title}` });
  const visual = el("div");
  const valueLabels = {};

  const controls = lab.controls.map((c) => {
    const id = `ctl-${c.id}`;
    if (c.type === "select") {
      const sel = el("select", { id }, c.options.map((o) => el("option", { value: o.value }, o.label)));
      sel.value = c.value;
      sel.addEventListener("change", () => { state[c.id] = sel.value; update(); });
      return el("div", {}, el("label", { for: id }, c.label), sel);
    }
    const out = el("output", { for: id });
    valueLabels[c.id] = out;
    const input = el("input", { id, type: "range", min: c.min, max: c.max, step: c.step, value: c.value });
    input.addEventListener("input", () => { state[c.id] = Number(input.value); update(); });
    return el("div", {}, el("label", { for: id }, c.label), el("div", { class: "row" }, input, out));
  });

  function update() {
    for (const c of lab.controls) if (valueLabels[c.id]) valueLabels[c.id].textContent = `${state[c.id]} ${c.unit}`;
    const r = lab.compute(state);
    outs.replaceChildren(...r.outputs.map((o) => el("div", { class: "out" }, el("small", {}, o.label), el("strong", {}, o.value), " ", o.unit)));
    formula.textContent = r.formula;
    drawPlot(canvas, r.plot);
    canvas.setAttribute("aria-label", `Graph: ${r.plot.yLabel} against ${r.plot.xLabel}`);
    drawVisual(r.visual);
  }

  let speed = 0;
  let stopVisual = () => {};
  function drawVisual(v) {
    stopVisual();
    stopVisual = () => {};
    visual.replaceChildren();
    if (!v) return;
    if (v.type === "bulbs") {
      visual.append(el("div", { class: "bulbs" }, v.glow.map((g, i) => {
        const b = el("i");
        b.style.opacity = String(0.15 + 0.85 * Math.min(g, 1));
        b.style.boxShadow = `0 0 ${Math.round(26 * g)}px ${Math.round(8 * g)}px rgba(250,204,21,${0.7 * g})`;
        return el("div", { class: "bulb" }, b, `Bulb ${i + 1}`);
      })));
    } else if (v.type === "loop") {
      const cv = el("canvas", { class: "loop", role: "img", "aria-label": "Current flowing in a circuit loop" });
      visual.append(cv);
      speed = v.speed;
      let raf, t = 0;
      const frame = () => {
        t += 0.004 + speed * 0.03;
        const dpr = window.devicePixelRatio || 1;
        const w = cv.clientWidth || 400, h = cv.clientHeight || 130;
        cv.width = w * dpr; cv.height = h * dpr;
        const ctx = cv.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const x0 = 30, y0 = 20, x1 = w - 30, y1 = h - 20;
        ctx.strokeStyle = "#64748b"; ctx.lineWidth = 3;
        ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
        ctx.fillStyle = "#fff"; ctx.fillRect(x0 - 14, h / 2 - 16, 28, 32); // battery
        ctx.strokeRect(x0 - 14, h / 2 - 16, 28, 32);
        ctx.fillStyle = "#0f172a"; ctx.font = "12px system-ui"; ctx.textAlign = "center";
        ctx.fillText("Battery", x0 + 38, h / 2 + 4);
        ctx.fillStyle = "#fed7aa"; ctx.fillRect(w / 2 - 36, y0 - 10, 72, 20); // resistor
        ctx.strokeRect(w / 2 - 36, y0 - 10, 72, 20);
        ctx.fillStyle = "#0f172a"; ctx.fillText("Resistor", w / 2, y0 + 4);
        const per = 2 * ((x1 - x0) + (y1 - y0));
        ctx.fillStyle = "#0f766e";
        for (let i = 0; i < 18; i++) {
          let d = ((i / 18 + t) % 1) * per, x, y;
          if (d < x1 - x0) { x = x0 + d; y = y0; }
          else if ((d -= x1 - x0) < y1 - y0) { x = x1; y = y0 + d; }
          else if ((d -= y1 - y0) < x1 - x0) { x = x1 - d; y = y1; }
          else { d -= x1 - x0; x = x0; y = y1 - d; }
          ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
        }
        raf = requestAnimationFrame(frame);
      };
      frame();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) cancelAnimationFrame(raf);
      stopVisual = () => cancelAnimationFrame(raf);
    }
  }

  // quiz
  const results = new Set();
  const quizBox = el("div");
  const scoreEl = el("span", { class: "score", "aria-live": "polite" });
  lab.quiz.forEach((q, qi) => {
    const fs = el("fieldset", { class: "q" }, el("legend", {}, `Q${qi + 1}. ${q.q}`));
    const note = el("p", { class: "explain" });
    q.options.forEach((opt, oi) => {
      fs.append(el("label", {}, el("input", { type: "radio", name: `q${qi}`, value: oi }), " ", opt));
    });
    fs.append(note);
    fs.addEventListener("change", () => {
      const picked = Number(fs.querySelector("input:checked").value);
      const ok = picked === q.answer;
      fs.className = "q " + (ok ? "right" : "wrong");
      note.className = "explain " + (ok ? "right" : "wrong");
      note.textContent = (ok ? "Correct. " : "Not quite. ") + q.explain;
      ok ? results.add(qi) : results.delete(qi);
      scoreEl.textContent = `Score: ${results.size}/${lab.quiz.length}`;
      saveScore(lab.id, results.size, lab.quiz.length);
    });
    quizBox.append(fs);
  });

  const idx = LABS.findIndex((l) => l.id === lab.id);
  const next = LABS[(idx + 1) % LABS.length];
  main.append(
    el("p", { class: "crumb" }, el("a", { href: "#/" }, "← All labs")),
    el("h1", {}, lab.title),
    el("p", { class: "lead" }, lab.intro),
    el("div", { class: "lab" },
      el("section", { class: "panel controls", "aria-label": "Controls" }, el("h2", { style: "margin-top:0" }, "Controls"), controls),
      el("section", { class: "panel", "aria-label": "Results" }, visual, outs, formula, el("div", { style: "height:12px" }), canvas)
    ),
    el("h2", {}, "Try this"),
    el("ul", { class: "try" }, lab.tryThis.map((t) => el("li", {}, t))),
    el("h2", {}, "In real life"),
    el("p", {}, lab.realLife),
    el("h2", {}, "Check yourself"),
    quizBox,
    el("p", {}, scoreEl),
    el("p", {}, el("a", { class: "btn", href: `#/lab/${next.id}` }, `Next lab: ${next.title} →`), " ", el("button", { class: "ghost", onclick: () => window.print() }, "Print this page"))
  );
  update();
  const onResize = () => update();
  window.addEventListener("resize", onResize);
  stopPage = () => { stopVisual(); window.removeEventListener("resize", onResize); };
}

window.addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
