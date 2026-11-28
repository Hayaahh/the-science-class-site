/* The Science Class: document renderers shared by the site and the print pages.
   TSC.render.notesDoc(lesson)      full notes in the house style
   TSC.render.shortDoc(lesson, o)   short notes (mind map, tests, terms)
   TSC.render.bankDoc(lesson, o)    question bank paper (100 MCQ + 50 structured, answers at the end)
   TSC.render.pastDoc(lesson)       past paper questions with sources
   TSC.render.mindmap(lesson, seen) the interactive mind map SVG */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const head = (title, sub) => `<header class="tsc"><div class="brand">The Science Class.!!</div><div class="rule"></div><h1>${esc(title)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ""}<div class="rule"></div></header>`;
  const foot = `<footer class="tsc-end"><div class="rule"></div><div class="brand">The Science Class.!!</div></footer>`;
  const L = "ABCD";

  function notesDoc(lesson) {
    return `<article class="tsc-doc">${head(lesson.title)}${lesson.notesHTML}${foot}</article>`;
  }

  function wrapLabel(t, max) {
    const words = t.split(" "), lines = []; let cur = "";
    words.forEach(w => { if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) lines.push(cur); return lines;
  }

  function mindmap(lesson, seen = {}, opts = {}) {
    // Pills are sized to their label (long labels wrap to two lines), placed on an ellipse,
    // then nudged apart so none overlap each other or the centre, whatever the branch count.
    const B = lesson.short.branches, W = 400, cx = 200, cy = 250, rx = 132, ry = 178, R = 62;
    const nodes = B.map((b, i) => {
      const a = -Math.PI / 2 + (i / B.length) * Math.PI * 2;
      const lines = b.label.length > 15 ? wrapLabel(b.label, 16) : [b.label];
      const w = Math.min(150, Math.max(84, Math.max(...lines.map(l => l.length)) * 7.6 + 24)), h = lines.length * 17 + 23;
      return { b, lines, w, h, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
    });
    for (let it = 0; it < 120; it++) {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j], ox = (n.w + m.w) / 2 + 6 - Math.abs(n.x - m.x), oy = (n.h + m.h) / 2 + 6 - Math.abs(n.y - m.y);
          if (ox > 0 && oy > 0) {
            moved = true;
            if (ox < oy) { const d = (n.x < m.x ? -1 : 1) * ox / 2; n.x += d; m.x -= d; }
            else { const d = (n.y < m.y ? -1 : 1) * oy / 2; n.y += d; m.y -= d; }
          }
        }
        const ox = n.w / 2 + R + 4 - Math.abs(n.x - cx), oy = n.h / 2 + R + 4 - Math.abs(n.y - cy);
        if (ox > 0 && oy > 0) { moved = true; if (ox < oy) n.x += (n.x < cx ? -1 : 1) * ox; else n.y += (n.y < cy ? -1 : 1) * oy; }
        n.x = Math.min(W - n.w / 2 - 4, Math.max(n.w / 2 + 4, n.x));
      }
      if (!moved) break;
    }
    const top = Math.min(cy - R, ...nodes.map(n => n.y - n.h / 2)) - 8, bot = Math.max(cy + R, ...nodes.map(n => n.y + n.h / 2)) + 8;
    const links = nodes.map(({ b, x, y }) => {
      const mx = (cx + x) / 2 + (y - cy) * 0.12, my = (cy + y) / 2 - (x - cx) * 0.12;
      return `<path d="M${cx} ${cy} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${b.color}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/>`;
    }).join("");
    const nd = nodes.map(({ b, lines, w, h, x, y }) => {
      const on = !!seen[b.id];
      const txt = lines.map((l, k) => `<text y="${(k - (lines.length - 1) / 2) * 17 + 5}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="15" font-weight="600" fill="#fff">${esc(l)}</text>`).join("");
      return `<g class="node${on ? " seen" : ""}" data-branch="${b.id}" tabindex="${opts.static ? -1 : 0}" role="button" aria-label="${esc(b.label)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
        <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(21, h / 2)}" fill="${b.color}"/>
        ${txt}
        ${opts.static ? "" : `<g transform="translate(${w / 2 - 6} ${-h / 2 + 4})"><circle class="seen-dot" r="8" fill="#fff" stroke="${b.color}" stroke-width="2" opacity="${on ? 1 : 0}"/><path d="M-4 0 l3 3 l5 -6" stroke="${b.color}" stroke-width="2" fill="none" opacity="${on ? 1 : 0}" class="seen-dot"/></g>`}
      </g>`;
    }).join("");
    const ttl = wrapLabel(lesson.title, 11);
    const centre = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#15283a"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 7" opacity=".35"/>
      ${ttl.map((t, i) => `<text x="${cx}" y="${cy + (i - (ttl.length - 1) / 2) * 21 + 7}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="${ttl.length > 2 ? 17 : 20}" font-weight="700" fill="#fff">${esc(t)}</text>`).join("")}`;
    return `<svg class="mindmap" viewBox="0 ${top.toFixed(0)} ${W} ${(bot - top).toFixed(0)}" role="group" aria-label="Mind map of ${esc(lesson.title)}">${links}${centre}${nd}</svg>`;
  }

  function soft(hex) { // a pale tint of a colour for card backgrounds
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = v => Math.round(v + (255 - v) * 0.88);
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }
  function branchCard(b) {
    return `<div class="branchcard" style="--bc:${b.color};--bc-soft:${soft(b.color)}"><h3>${esc(b.label)}</h3><ul>${b.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>`;
  }
  function tube(t, done) {
    const c = done ? t.to : t.from;
    return `<svg class="tube" viewBox="0 0 34 64" aria-hidden="true"><path d="M7 2 H27 V50 a10 10 0 0 1 -20 0 Z" fill="#fff" stroke="#9fb0bf" stroke-width="2"/><path class="liq" d="M9 26 H25 V50 a8 8 0 0 1 -16 0 Z" fill="${c}" style="transition:fill 1.2s ease"/><rect x="4" y="0" width="26" height="5" rx="2" fill="#9fb0bf"/></svg>`;
  }
  function testsBlock(lesson, opts = {}) {
    /* formula units (physics) show plain cards: name, the formula, its unit. No test tube. */
    if (lesson.short.testsKind === "formula") return `<div class="shortgrid">${lesson.short.tests.map(t => `<div class="testrow formula" style="display:block;border-left:6px solid ${esc(t.to || "#0f8a8c")}"><h4>${esc(t.name)}</h4><p style="font-size:1.15em;margin:6px 0"><b>${esc(t.reagent)}</b></p><p class="small" style="margin:0">${esc(t.result)}</p></div>`).join("")}</div>`;
    return `<div class="shortgrid">${lesson.short.tests.map((t, i) => `<div class="testrow" data-test="${i}">${tube(t, opts.static)}<div><h4>${esc(t.name)}</h4><p>${esc(t.reagent)}: <b>${esc(t.result)}</b></p>${opts.static ? "" : `<button class="btn small soft runtest" data-test="${i}">Run the test</button>`}</div></div>`).join("")}</div>`;
  }
  function termsBlock(lesson) {
    return `<div class="terms">${lesson.short.terms.map(([a, b]) => `<div class="term"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>`;
  }
  function shortDoc(lesson) {
    return `<article class="tsc-doc short-print">${head(lesson.title, "Short notes")}
      <p style="text-align:center;margin:0 0 6px">${esc(lesson.short.intro)}</p>
      <div class="fig">${mindmap(lesson, {}, { static: true })}</div>
      <div class="shortgrid">${lesson.short.branches.map(branchCard).join("")}</div>
      ${(lesson.short.tests || []).length ? `<h2>${esc(lesson.short.testsTitle || "Tests and reactions")} at a glance</h2>${testsBlock(lesson, { static: true })}` : ""}
      <h2>Key terms</h2>${termsBlock(lesson)}${foot}</article>`;
  }

  /* question bank paper */
  function mcqItem(q, i) {
    return `<div class="q"><div class="qn">${i + 1}.</div><div class="qb"><div>${esc(q.q)}</div><div class="opts">${q.options.map((o, k) => `<div>(${k + 1}) ${esc(o)}</div>`).join("")}</div></div></div>`;
  }
  function structItem(s, i) {
    const tot = s.parts.reduce((a, p) => a + (p.marks || 0), 0);
    return `<div class="q"><div class="qn">${i + 1}.</div><div class="qb"><div>${esc(s.stem)}</div>${s.parts.map(p => `<div class="part">${esc(p.q)} <span class="mk">(${p.marks} mark${p.marks > 1 ? "s" : ""})</span></div>`).join("")}<div class="src">Total ${tot} marks</div></div></div>`;
  }
  function bankDoc(lesson) {
    const M = lesson.bank.mcq, S = lesson.bank.structured;
    return `<article class="tsc-doc">${head(lesson.title, "Question bank: " + M.length + " MCQs and " + S.length + " structured questions")}
      <div class="instr">Part I: choose the correct answer for each question. Part II: answer every part in the space your teacher gives. All questions come from this lesson only. Answers and marking scheme are at the end.</div>
      <h2>Part I: Multiple choice questions</h2>${M.map(mcqItem).join("")}
      <h2 class="page">Part II: Structured questions</h2>${S.map(structItem).join("")}
      <h2 class="page">Answers: Part I</h2>
      <ol class="ans">${M.map((q, i) => `<li><b>${i + 1}. (${q.answer + 1})</b> ${esc(q.options[q.answer])}. <span class="small">${esc(q.why)}</span></li>`).join("")}</ol>
      <h2 class="page">Marking scheme: Part II</h2>
      ${S.map((s, i) => `<div class="q"><div class="qn">${i + 1}.</div><div class="qb">${s.parts.map(p => `<div class="part"><b>${esc(p.q.split(")")[0])})</b> ${esc(p.answer)} <span class="mk">[${p.marks}]</span></div>`).join("")}</div></div>`).join("")}
      ${foot}</article>`;
  }

  function pastDoc(lesson) {
    const P = lesson.past;
    const block = (list, title, note) => list.length ? `<h2>${esc(title)}</h2>${note ? `<p class="small">${esc(note)}</p>` : ""}${list.map((q, i) => `<div class="q"><div class="qn">${i + 1}.</div><div class="qb"><div>${esc(q.q)}</div>${q.options ? `<div class="opts">${q.options.map(o => `<div>${esc(o)}</div>`).join("")}</div>` : ""}${(q.parts || []).map(p => `<div class="part">${esc(p.q)}${p.marks ? ` <span class="mk">(${p.marks} mark${p.marks > 1 ? "s" : ""})</span>` : ""}</div>`).join("")}<div class="src">(${esc(q.source)})</div></div></div>`).join("")}` : "";
    const answered = [...P.questions, ...P.textbook].filter(q => q.answer);
    return `<article class="tsc-doc">${head(lesson.title, "Past paper questions")}
      ${block(P.questions, "Past paper questions", "Copied as printed in each paper. The source is under every question.")}
      ${block(P.textbook, "Textbook exercises", `From the end of the unit in the Grade 10 Science Part ${lesson.book === 2 ? "II" : "I"} textbook.`)}
      ${block(P.practice || [], "Practice questions", "Practice questions written from this lesson. These are not from past papers.")}
      ${answered.length ? `<h2 class="page">Answers given by the papers</h2><ol class="ans">${answered.map(q => `<li><b>${esc(q.source)}:</b> ${esc(q.answer)} <span class="small">(${esc(q.answer_source || "")})</span></li>`).join("")}</ol>` : ""}
      ${foot}</article>`;
  }

  window.TSC = window.TSC || {};
  window.TSC.render = { esc, notesDoc, shortDoc, bankDoc, pastDoc, mindmap, branchCard, testsBlock, termsBlock, tube, soft, L };
})();
