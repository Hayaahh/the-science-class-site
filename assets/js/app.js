/* The Science Class: the app (router, screens, rewards). Data goes through TSC.store only. */
(function () {
  "use strict";
  const S = TSC.store, F = TSC.flowers, Rn = TSC.render, esc = Rn.esc;
  const CAT = window.TSC_CATALOG, LESSONS = window.TSC_LESSONS || {};
  const PARTS = CAT.parts;
  /* a unit is ready as soon as its data file (data/pX-uNN.js) is loaded in index.html */
  CAT.books.forEach(b => b.units.forEach(u => { const id = `p${b.id}-u${String(u.n).padStart(2, "0")}`; if (LESSONS[id]) { u.id = id; u.ready = true; } }));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app");
  const GAME_T = [800, 2000, 3500];
  const POINTS = { notes: 50, short: 30, past: 60, bank: 80, flash: 60 };
  let ME = null, streakBannerFor = null;

  /* ---------- preview / demo flags (hash query: ?demo=student|teacher|new&still=1) ---------- */
  const hq = () => new URLSearchParams((location.hash.split("?")[1] || ""));
  const FLAGS = hq();
  if (FLAGS.get("still") === "1") document.documentElement.classList.add("still");

  /* ---------- icons ---------- */
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>',
    learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5z"/></svg>',
    flower: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="2.2"/><path d="M12 5.8c0-3 3.6-3 3.6-.4 0 1.8-2 2.6-3.6 2.6m0-2.2c0-3-3.6-3-3.6-.4 0 1.8 2 2.6 3.6 2.6m0 2.2c0 3 3.6 3 3.6.4 0-1.8-2-2.6-3.6-2.6m0 2.2c0 3-3.6 3-3.6.4 0-1.8 2-2.6 3.6-2.6"/><path d="M12 10.5V21M12 17c-2.5 0-4-1.5-4.5-3.5 2.5 0 4 1.3 4.5 3.5Z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6M7 17h4"/></svg>',
    notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h6"/></svg>',
    short: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5" r="2"/><circle cx="19.5" cy="5" r="2"/><circle cx="4.5" cy="19" r="2"/><circle cx="19.5" cy="19" r="2"/><path d="m6 6.5 3.7 3.5M18 6.5 14.3 10M6 17.5l3.7-3.5M18 17.5 14.3 14"/></svg>',
    past: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 8 1.5 1.5L12 7M8 14l1.5 1.5L12 13M14 8.5h3M14 14.5h3"/></svg>',
    flash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/></svg>',
    game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.3 1.9L15 14H9l-1.7 1.9A3 3 0 0 1 2 14v-1a4 4 0 0 1 4-4Z"/><path d="M7 11v3M5.5 12.5h3M16 12h.01M18 13.5h.01"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M13 3 5 13h6l-1 8 8-10h-6z"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2s-1 4-4 6c-2 1.4-3 3.2-3 5.2C5 17.4 8.1 21 12 21s7-3.6 7-7.8c0-2.2-1-4-2.4-5.6C14.8 9.2 13 8 13 5.5 13 4 12.6 3 12 2Z"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>',
    print: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6M7 17H4v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6h-3"/><rect x="7" y="14" width="10" height="7"/></svg>'
  };
  const partIcon = id => I[id];
  const toneOf = id => (PARTS.find(p => p.id === id) || {}).tone || "teal";

  /* ---------- stickers and badges ---------- */
  const STICKERS = [
    { id: "first", name: "First step", color: "#0f8a8c", glyph: '<path d="M-8 6c-4 0-6-4-5-9s5-7 7-4-1 13-2 13Zm12 4c-3 0-4-3-3-7s4-6 6-3-1 10-3 10Z" fill="#fff"/>' },
    { id: "bookworm", name: "Bookworm", color: "#2f6fd6", glyph: '<path d="M-14 -8h12v18h-12zM2 -8h12v18H2z" fill="#fff"/><path d="M-11 -3h6M-11 2h6M5 -3h6M5 2h6" stroke="#2f6fd6" stroke-width="2"/>' },
    { id: "explorer", name: "Map explorer", color: "#7a5af8", glyph: '<circle r="5" fill="#fff"/><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M0 -6v-8M0 6v8M-6 0h-8M6 0h8"/></g>' },
    { id: "combo", name: "Combo x5", color: "#ff7a1a", glyph: '<path d="M2 -16c2 6 10 9 10 17A12 12 0 0 1 -12 1c0-5 3-8 5-10 0 5 3 7 5 7-2-6 0-12 4-14Z" fill="#fff"/>' },
    { id: "streak10", name: "10 in a row", color: "#e09b00", glyph: '<text y="7" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="22" fill="#fff">10</text>' },
    { id: "flashpro", name: "Card master", color: "#1f9d55", glyph: '<rect x="-12" y="-9" width="18" height="20" rx="3" fill="#fff" transform="rotate(-10)"/><rect x="-4" y="-11" width="18" height="20" rx="3" fill="#fff" opacity=".8" transform="rotate(12)"/>' },
    { id: "perfect", name: "Perfect score", color: "#e8457a", glyph: '<path d="m0 -15 4.4 9 9.9 1.4-7.2 7 1.7 9.8L0 7.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4Z" fill="#fff"/>' },
    { id: "owl", name: "Night owl", color: "#2a3d73", glyph: '<circle cx="-6" cy="-2" r="6" fill="#fff"/><circle cx="6" cy="-2" r="6" fill="#fff"/><circle cx="-6" cy="-2" r="2.5" fill="#2a3d73"/><circle cx="6" cy="-2" r="2.5" fill="#2a3d73"/><path d="m-3 6 3 4 3-4Z" fill="#ffc233"/>' }
  ];
  const stickerSVG = s => `<svg viewBox="-30 -30 60 60" aria-hidden="true"><circle r="27" fill="#fff"/><circle r="23" fill="${s.color}"/>${s.glyph}</svg>`;
  const BADGES = [
    { id: "lesson", name: "Lesson complete", desc: "Finish all seven parts of a lesson" },
    { id: "bouquet10", name: "Bouquet builder", desc: "Collect 10 flowers" },
    { id: "rarehunter", name: "Rare hunter", desc: "Collect a legendary or mythic flower" },
    { id: "bsm", name: "Best student of the month", desc: "Top of the class leaderboard for a month" },
    { id: "streak4", name: "4-day streak", desc: "Reach a streak of 4" },
    { id: "streak8", name: "8-day streak", desc: "Reach a streak of 8" },
    { id: "streak12", name: "12-day streak", desc: "Reach a streak of 12" }
  ];
  const BADGE_NUM = { bouquet10: "10", streak4: "4", streak8: "8", streak12: "12" };
  const STREAK_BADGES = [[4, "streak4", "4-day streak"], [8, "streak8", "8-day streak"], [12, "streak12", "12-day streak"]];
  const badgeSVG = (kind, n) => `<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M17 34 11 52l9-4 5 7 3-17M39 34l6 18-9-4-5 7-3-17" fill="${kind === "bsm" ? "#ffc233" : "#b9a8ff"}"/><circle cx="28" cy="24" r="20" fill="${kind === "bsm" ? "#7a5af8" : "#9a82fb"}"/><circle cx="28" cy="24" r="15" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>${kind === "bsm" ? '<path d="M18 28 16 17l6 5 6-8 6 8 6-5-2 11Z" fill="#ffc233"/>' : `<text x="28" y="31" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="${n && n.length > 2 ? 14 : 19}" fill="#fff">${n || ""}</text>`}</svg>`;

  /* ---------- helpers ---------- */
  function toast(msg) {
    let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2400);
  }
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const initials = n => (n || "?").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const avatar = (u, cls = "") => `<a class="avatar av${(u && u.avatar) || 0} ${cls}" href="#/me" aria-label="Your profile">${esc(initials(u && u.displayName))}</a>`;
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return "just now"; if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 24) return h + " h ago"; const d = Math.round(h / 24); return d === 1 ? "yesterday" : d + " days ago"; };
  const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
  const allUnits = () => CAT.books.flatMap(b => b.units.map(u => Object.assign({ book: b.id }, u)));
  const readyUnits = () => allUnits().filter(u => u.ready && LESSONS[u.id]);
  const unitLabel = id => { const u = allUnits().find(x => x.id === id); return u ? `Part ${u.book}, Unit ${u.n}` : ""; };
  /* the lesson to continue: the first one started but not finished, else the first not finished */
  function currentLesson(prog) {
    const r = readyUnits(), pct = u => lessonPct(LESSONS[u.id], prog);
    const u = r.find(x => pct(x) > 0 && pct(x) < 1) || r.find(x => pct(x) < 1) || r[0];
    return LESSONS[u.id];
  }
  const ring = (pct, size = 44, label) => {
    const r = 18, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
    return `<svg class="ring" viewBox="0 0 44 44" width="${size}" height="${size}" aria-label="${Math.round(pct * 100)}% done"><circle class="bg" cx="22" cy="22" r="${r}"/><circle class="fg" cx="22" cy="22" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 22 22)"/><text x="22" y="26.5" text-anchor="middle">${label != null ? label : Math.round(pct * 100)}</text></svg>`;
  };

  /* part completion, 0..1 */
  function partPct(lesson, part, p) {
    p = p || {};
    switch (part) {
      case "notes": return p.done ? 1 : Math.min(.95, p.pct || 0);
      case "short": return p.done ? 1 : (Object.keys(p.seen || {}).length / lesson.short.branches.length) * .95;
      case "past": return p.done ? 1 : Math.min(.95, (Object.keys(p.revealed || {}).length) / (lesson.past.questions.length + lesson.past.textbook.length));
      case "bank": return p.done ? 1 : Math.min(.95, (Object.keys(p.revealed || {}).length) / 60);
      case "flash": { const b = p.boxes || {}; const known = Object.values(b).filter(v => v >= 1).length; return p.done ? 1 : known / lesson.flashcards.length; }
      case "game": return p.best >= GAME_T[0] ? 1 : Math.min(.95, (p.best || 0) / GAME_T[0]);
      case "quiz": return (p.best || 0) >= 50 ? 1 : (p.best || 0) / 50;
    }
    return 0;
  }
  const partDone = (lesson, part, p) => partPct(lesson, part, p) >= 1;
  function lessonPct(lesson, prog) { const lp = prog[lesson.id] || {}; return PARTS.reduce((a, pt) => a + partPct(lesson, pt.id, lp[pt.id]), 0) / PARTS.length; }
  function partSummary(lesson, part, p) {
    p = p || {};
    switch (part) {
      case "notes": return p.done ? "Read" : p.pct ? Math.round(p.pct * 100) + "% read" : "Not started";
      case "short": return `${Object.keys(p.seen || {}).length} of ${lesson.short.branches.length} topics opened`;
      case "past": return p.done ? "Worked through" : `${Object.keys(p.revealed || {}).length} answers checked`;
      case "bank": return p.done ? "Paper finished" : `${Object.keys(p.revealed || {}).length} answers checked`;
      case "flash": { const k = Object.values(p.boxes || {}).filter(v => v >= 1).length; return `${k} of ${lesson.flashcards.length} cards known`; }
      case "game": return p.best ? `Best ${p.best}` : "Not played yet";
      case "quiz": return p.best != null ? `Best ${p.best}%` : "Not taken yet";
    }
  }

  /* ---------- rewards engine ---------- */
  const RULES = [
    { key: "notes", flower: "daisy", test: (L, p) => partDone(L, "notes", p.notes) },
    { key: "short", flower: "sunflower", test: (L, p) => partDone(L, "short", p.short) },
    { key: "past", flower: "tulip", test: (L, p) => partDone(L, "past", p.past) },
    { key: "quiz60", flower: "tulip", test: (L, p) => ((p.quiz || {}).best || 0) >= 60 },
    { key: "game1", flower: "hibiscus", test: (L, p) => ((p.game || {}).best || 0) >= GAME_T[0] },
    { key: "flash", flower: "rose", test: (L, p) => partDone(L, "flash", p.flash) },
    { key: "quiz80", flower: "lily", test: (L, p) => ((p.quiz || {}).best || 0) >= 80 },
    { key: "bank", flower: "lotus", test: (L, p) => partDone(L, "bank", p.bank) },
    { key: "game2", flower: "nilmanel", test: (L, p) => ((p.game || {}).best || 0) >= GAME_T[1] },
    { key: "complete", flower: "ghost", test: (L, p) => PARTS.every(pt => partDone(L, pt.id, p[pt.id])) },
    { key: "quiz100", flower: "jade", test: (L, p) => ((p.quiz || {}).best || 0) >= 100 },
    { key: "perfect", flower: "kadupul", test: (L, p) => PARTS.every(pt => partDone(L, pt.id, p[pt.id])) && ((p.quiz || {}).best || 0) >= 100 && ((p.game || {}).best || 0) >= GAME_T[2] }
  ];
  async function checkRewards(lessonId, extra = {}) {
    if (!ME || ME.role !== "student") return;
    const L = LESSONS[lessonId], prog = (await S.getProgress(ME.id))[lessonId] || {};
    let rw = await S.getRewards(ME.id); const got = [];
    const has = (kind, id) => (rw[kind] || []).some(x => x.reason === id || x.id === id);
    for (const r of RULES) {
      const reason = lessonId + ":" + r.key;
      if (!has("flowers", reason) && r.test(L, prog)) { rw = await S.addReward(ME.id, "flowers", { id: r.flower, reason }); got.push({ type: "flower", id: r.flower }); }
    }
    const stick = async id => { if (!(rw.stickers || []).some(s => s.id === id)) { rw = await S.addReward(ME.id, "stickers", { id }); got.push({ type: "sticker", id }); } };
    if (PARTS.some(pt => partDone(L, pt.id, prog[pt.id]))) await stick("first");
    if (partDone(L, "notes", prog.notes)) await stick("bookworm");
    if (partDone(L, "short", prog.short)) await stick("explorer");
    if (partDone(L, "flash", prog.flash)) await stick("flashpro");
    if (((prog.quiz || {}).best || 0) >= 100) await stick("perfect");
    if (extra.combo5) await stick("combo");
    if (extra.streak10) await stick("streak10");
    const hr = new Date().getHours(); if (hr >= 21 || hr < 4) await stick("owl");
    const badge = async (id, name) => { if (!(rw.badges || []).some(b => b.id === id)) { rw = await S.addReward(ME.id, "badges", { id, name }); got.push({ type: "badge", id, name }); } };
    if (PARTS.every(pt => partDone(L, pt.id, prog[pt.id]))) await badge("lesson:" + lessonId, "Lesson complete: " + L.title);
    if ((rw.flowers || []).length >= 10) await badge("bouquet10", "Bouquet builder");
    if ((rw.flowers || []).some(f => ["legendary", "mythic"].includes(F.list.find(x => x.id === f.id).tier))) await badge("rarehunter", "Rare hunter");
    for (const g of got) {
      if (g.type === "flower") { await S.addPoints(ME.id, 20 * (F.tierIndex(F.list.find(x => x.id === g.id).tier) + 1)); await S.logActivity(ME.id, `earned a ${F.list.find(x => x.id === g.id).name}`); }
    }
    showRewards(got);
  }
  async function checkMonthly() { // best student of last month gets the badge and a middlemist red
    if (!ME || ME.role !== "student") return;
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1);
    const mk = S._monthKey(d), rows = await S.leaderboard(mk);
    if (rows[0] && rows[0].points > 0 && rows[0].user.id === ME.id) {
      const rw = await S.getRewards(ME.id), id = "bsm-" + mk;
      if (!(rw.badges || []).some(b => b.id === id)) {
        await S.addReward(ME.id, "badges", { id, name: "Best student of the month (" + monthName(mk) + ")" });
        await S.addReward(ME.id, "flowers", { id: "middlemist", reason: id });
        showRewards([{ type: "badge", id, name: "Best student of the month" }, { type: "flower", id: "middlemist" }]);
      }
    }
  }
  const monthName = mk => { const [y, m] = mk.split("-"); return new Date(+y, +m - 1, 1).toLocaleString("en-GB", { month: "long", year: "numeric" }); };
  async function addPts(n) { if (ME && ME.role === "student" && n > 0) await S.addPoints(ME.id, Math.round(n)); }

  let rewardQueue = [], rewardOpen = false;
  function showRewards(list) { rewardQueue.push(...list); if (!rewardOpen) nextReward(); }
  function nextReward() {
    const g = rewardQueue.shift(); if (!g) { rewardOpen = false; return; }
    rewardOpen = true;
    let art, title, tier = "", sub;
    if (g.type === "flower") {
      const f = F.list.find(x => x.id === g.id), t = F.tiers.find(x => x.id === f.tier);
      art = F.card(g.id); title = "You earned a " + f.name; sub = f.fact; tier = `<span class="tier" style="background:${t.color}">${t.name} flower</span>`;
    } else if (g.type === "sticker") {
      const s = STICKERS.find(x => x.id === g.id); art = stickerSVG(s); title = "New sticker: " + s.name; sub = "Stuck on your sticker page.";
    } else { art = badgeSVG(g.id.startsWith("bsm") ? "bsm" : "b", g.id.startsWith("lesson") ? "1" : (BADGE_NUM[g.id] || "")); title = g.name; sub = "A new badge for your profile."; }
    const el = document.createElement("div"); el.className = "reward"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = `<div class="box">${art}<div>${tier}</div><h2>${esc(title)}</h2><p>${esc(sub)}</p><button class="btn primary" style="width:100%">${rewardQueue.length ? "Next" : "Add to my collection"}</button></div>`;
    document.body.appendChild(el);
    const close = () => { el.remove(); nextReward(); };
    el.querySelector("button").onclick = close; el.querySelector("button").focus();
    el.addEventListener("click", e => { if (e.target === el) close(); });
  }

  /* ---------- shell ---------- */
  function navItems() {
    if (ME && ME.role === "teacher") return [["#/admin", "Class", I.admin, "t-iris"], ["#/learn", "Learn", I.learn, "t-teal"], ["#/leaderboard", "Leaders", I.chart, "t-iris"], ["#/me", "Me", I.me, "t-teal"]];
    return [["#/home", "Home", I.home, "t-teal"], ["#/learn", "Learn", I.learn, "t-teal"], ["#/bouquet", "Bouquet", I.flower, "t-sun"], ["#/progress", "Progress", I.chart, "t-leaf"], ["#/me", "Me", I.me, "t-iris"]];
  }
  async function shell(active, inner) {
    const rw = ME && ME.role === "student" ? await S.getRewards(ME.id) : null;
    const nav = navItems();
    app.innerHTML = `<div class="shell">
      <header class="topbar"><a class="brandmark" href="${ME && ME.role === "teacher" ? "#/admin" : "#/home"}">The Science Class<span class="dots">.!!</span></a><div class="grow"></div>
        ${rw ? `<a class="pill" href="#/bouquet" aria-label="${rw.flowers.length} flowers collected">${F.chip("tulip")}${rw.flowers.length}</a>` : ""}
        ${ME ? avatar(ME) : ""}</header>
      <nav class="siderail" aria-label="Main">${nav.map(([h, l, ic, t]) => `<a class="${t}${active === h ? " on" : ""}" href="${h}">${ic}${l}</a>`).join("")}<div class="foot">Grade 10 Science</div></nav>
      <main id="main" tabindex="-1">${ME && streakBannerFor === ME.id ? `<div class="streak-banner" role="status">It's a streak day! You're checked in.</div>` : ""}${inner}</main>
      <nav class="bottomnav" aria-label="Main" style="grid-template-columns:repeat(${nav.length},1fr)">${nav.map(([h, l, ic, t]) => `<a class="${t}${active === h ? " on" : ""}" href="${h}"><span class="ic">${ic}</span>${l}</a>`).join("")}</nav>
    </div>`;
  }

  /* ---------- welcome and accounts ---------- */
  function welcome() {
    const demo = ["daisy", "tulip", "sunflower", "rose", "lily", "hibiscus", "nilmanel", "lotus", "kadupul"];
    app.innerHTML = `<div class="welcome"><header class="topbar"><span class="brandmark">The Science Class<span class="dots">.!!</span></span></header>
      <div class="inner"><div>
        <h1>Learn a lesson. Grow a bouquet.<small>Grade 10 Science, lesson by lesson: notes, short notes, past papers, flashcards, a game and quizzes. Every part you finish adds a flower.</small></h1>
        <div class="cta"><a class="btn teal" href="#/signup">Create a student account</a><a class="btn ghost" href="#/login">Log in</a></div>
        <p class="teacher"><a class="btn small ghost" href="#/home?demo=student" onclick="location.hash='#/home?demo=student';location.reload();return false">Just look around</a></p>
        <p class="teacher muted"><a href="#/teacher">Admin log in</a> · <a href="#/admin?demo=teacher" onclick="location.hash='#/admin?demo=teacher';location.reload();return false">Sample class</a></p>
      </div><div class="art">${F.bouquet(demo, { animate: true })}</div></div></div>`;
  }
  function authForm(kind) {
    const isUp = kind === "signup", isT = kind === "teacher";
    return S.teacherExists().then(tExists => {
      const tSetup = isT && !tExists;
      app.innerHTML = `<div class="welcome"><header class="topbar"><a class="brandmark" href="#/">The Science Class<span class="dots">.!!</span></a></header>
      <div class="panel authcard">
        <h1>${isT ? (tSetup ? "Set up the class view" : "Admin log in") : isUp ? "Create your account" : "Welcome back"}</h1>
        <p class="muted" style="margin:0">${isT ? (tSetup ? "Make the teacher account for this class." : "Log in to see your class.") : isUp ? "Pick a display name. A nickname is fine." : "Log in with your display name."}</p>
        <div class="note">${isUp || tSetup ? "Only a display name and grade are kept. Do not use your full name, phone number or email." : "This demo keeps accounts on this device only."}</div>
        <form id="f" novalidate>
          <label class="field"><span>Display name</span><input name="displayName" autocomplete="username" maxlength="24" required></label>
          ${isUp ? `<label class="field"><span>Grade</span><select name="grade"><option value="10" selected>Grade 10</option><option value="11">Grade 11</option></select></label>` : ""}
          <label class="field"><span>Password</span><input name="password" type="password" autocomplete="${isUp || tSetup ? "new-password" : "current-password"}" required></label>
          ${isUp || tSetup ? `<label class="field"><span>Type the password again</span><input name="password2" type="password" autocomplete="new-password" required></label>` : ""}
          <p class="err" id="err" role="alert"></p>
          <button class="btn ${isT ? "iris" : "teal"}" style="width:100%">${isT ? (tSetup ? "Create teacher account" : "Log in") : isUp ? "Create account" : "Log in"}</button>
        </form>
        <p class="tiny" style="text-align:center;margin-top:14px">${isUp ? `Have an account? <a href="#/login">Log in</a>` : isT ? `<a href="#/">Back</a>` : `New here? <a href="#/signup">Create an account</a> · <a href="#/teacher">Admin log in</a>`}</p>
      </div></div>`;
      $("#f").onsubmit = async e => {
        e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); const er = $("#err");
        try {
          if ((isUp || tSetup) && fd.password !== fd.password2) throw new Error("The two passwords do not match.");
          if (isUp || tSetup) ME = await S.signUp({ displayName: fd.displayName, grade: fd.grade || "10", password: fd.password, role: tSetup ? "teacher" : "student" });
          else {
            ME = await S.logIn(fd);
            if (isT && ME.role !== "teacher") { await S.logOut(); ME = null; throw new Error("That is a student account. Use the student log in."); }
          }
          if (ME.role === "student" && (isUp)) await S.logActivity(ME.id, "joined the class");
          location.hash = ME.role === "teacher" ? "#/admin" : "#/home";
        } catch (x) { er.textContent = x.message; }
      };
    });
  }

  /* ---------- home ---------- */
  async function home() {
    const prog = await S.getProgress(ME.id), rw = await S.getRewards(ME.id), ann = await S.listAnnouncements(), st = await S.getStreak(ME.id);
    const L = currentLesson(prog), lp = prog[L.id] || {};
    const nextPart = PARTS.find(p => !partDone(L, p.id, lp[p.id])) || PARTS[0];
    const pct = lessonPct(L, prog);
    const rarest = [...rw.flowers].sort((a, b) => F.tierIndex(F.list.find(x => x.id === b.id).tier) - F.tierIndex(F.list.find(x => x.id === a.id).tier))[0];
    const lb = await S.leaderboard(), myRank = lb.findIndex(r => r.user.id === ME.id) + 1;
    const pts = (rw.points || {})[S._monthKey()] || 0;
    const doneLessons = Object.values(LESSONS).filter(l => lessonPct(l, prog) >= 1).length;
    await shell("#/home", `
      <section class="hello">
        <div class="greet"><h1>${greet()}, ${esc(ME.displayName)}</h1><p>${pct >= 1 ? "Lesson finished. Your bouquet thanks you." : "Pick up where you stopped."}</p></div>
        <div class="streakcard"><div class="flame" aria-hidden="true">${I.flame}</div><div><div class="v">${st.current}</div><div class="k">Current streak</div><div class="k">Best streak: ${st.best}</div><div class="next">Next streak day: ${esc(st.next)}</div></div></div>
        <a class="continue" href="#/lesson/${L.id}/${nextPart.id}">
          <svg class="mol" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="5"><circle cx="30" cy="30" r="12"/><circle cx="72" cy="40" r="10"/><circle cx="45" cy="76" r="14"/><path d="M40 36 62 40M36 41l6 22M66 49 55 65"/></g></svg>
          <div class="k">${unitLabel(L.id)}</div><h2>${esc(L.title)}</h2>
          <div class="bar" aria-hidden="true"><i style="width:${Math.round(pct * 100)}%"></i></div>
          <div class="tiny" style="color:#fff;opacity:.85;margin-top:6px">${Math.round(pct * 100)}% of the lesson done</div>
          <span class="parts-row">${PARTS.map(pt => `<span class="pchip${partDone(L, pt.id, lp[pt.id]) ? " ok" : ""}">${partDone(L, pt.id, lp[pt.id]) ? I.tick : ""}${pt.label}</span>`).join("")}</span>
          <span class="go">${pct >= 1 ? "Review the lesson" : "Continue with " + nextPart.label.toLowerCase()}</span>
        </a>
        <a class="vase" href="#/bouquet">${F.bouquet(rw.flowers.map(f => f.id), { animate: true })}<div><div class="n">${rw.flowers.length}</div><div class="l">flower${rw.flowers.length === 1 ? "" : "s"} in your bouquet</div><div class="rar">${rarest ? "Rarest: " + esc(F.list.find(x => x.id === rarest.id).name) : "Finish the notes for your first daisy"}</div></div></a>
      </section>
      <div class="home-cols">
        <section class="section"><h2>This month</h2><div class="statgrid">
          <div class="stat leaf"><div class="v">${doneLessons}</div><div class="k">Lessons completed</div></div>
          <div class="stat sun"><div class="v">${pts}</div><div class="k">Points this month</div></div>
          <div class="stat iris"><div class="v">${myRank ? "#" + myRank : "-"}</div><div class="k">Class rank</div></div>
          <div class="stat teal"><div class="v">${(() => { const b = Object.values(prog).map(x => (x.quiz || {}).best).filter(v => v != null); return b.length ? Math.max(...b) + "%" : "-"; })()}</div><div class="k">Best quiz score</div></div>
        </div></section>
        <section class="section"><h2>From your teacher</h2>${ann.length ? ann.slice(0, 3).map(a => `<div class="news"><div class="when">${ago(a.at)}</div>${esc(a.text)}</div>`).join("") : `<div class="empty">No announcements yet.</div>`}</section>
        <section class="section"><h2>Your books</h2><div class="minibooks">${CAT.books.map(b => { const ready = b.units.filter(u => u.ready); const pc = ready.reduce((a, u) => a + lessonPct(LESSONS[u.id], prog), 0) / b.units.length; return `<a class="minibook" href="#/book/${b.id}"><span class="spine" style="background:${b.id === 1 ? "var(--teal)" : "var(--blue)"}">${b.id}</span><span><b>Science ${esc(b.name)}</b><span class="tiny">Units ${b.units[0].n} to ${b.units[b.units.length - 1].n}, ${ready.length} of ${b.units.length} ready</span><span class="bar" style="display:block;margin-top:6px"><i style="width:${Math.round(pc * 100)}%"></i></span></span></a>`; }).join("")}</div></section>
        <section class="section"><h2>Top of the class</h2><div class="lb">${lb.slice(0, 3).map((r, i) => `<div class="lbrow${i === 0 && r.points > 0 ? " top" : ""}${r.user.id === ME.id ? " me" : ""}"><span class="rk">${i + 1}</span><span class="avatar av${r.user.avatar || 0}" style="width:36px;height:36px">${esc(initials(r.user.displayName))}</span><span class="who">${esc(r.user.displayName)}${i === 0 && r.points > 0 ? "<small>Best student of the month so far</small>" : ""}</span><span class="pts">${r.points}</span></div>`).join("")}</div><p style="margin:10px 0 0"><a href="#/leaderboard">See everyone</a></p></section>
      </div>`);
  }

  /* ---------- learn: grade, books, lessons ---------- */
  async function learn() {
    const prog = ME.role === "student" ? await S.getProgress(ME.id) : {};
    const books = CAT.books.map(b => {
      const ready = b.units.filter(u => u.ready).length;
      return `<a class="book" href="#/book/${b.id}"><div class="cover" style="background:${b.id === 1 ? "var(--teal)" : "var(--blue)"}"><small>Grade 10</small>Science<br>${esc(b.name)}</div>
        <div><h2>${esc(b.name)}</h2><p>Units ${b.units[0].n} to ${b.units[b.units.length - 1].n}. ${ready ? (ready === b.units.length ? "All " + ready + " lessons ready." : ready + (ready === 1 ? " lesson" : " lessons") + " ready, more coming soon.") : "Lessons coming soon."}</p>
        ${ready ? `<div class="bar"><i style="width:${Math.round(b.units.filter(u => u.ready).reduce((a, u) => a + lessonPct(LESSONS[u.id], prog), 0) / b.units.length * 100)}%"></i></div>` : ""}</div></a>`;
    }).join("");
    await shell("#/learn", `<div class="pagehead"><div class="crumbs"><span>Grade 10</span></div><h1>Grade 10 Science</h1><p>Choose a textbook.</p></div><div class="books">${books}</div>`);
  }
  async function book(id) {
    const b = CAT.books.find(x => x.id === +id); if (!b) return notFound();
    const prog = ME.role === "student" ? await S.getProgress(ME.id) : {};
    const rows = b.units.map(u => u.ready ? (() => { const p = lessonPct(LESSONS[u.id], prog); return `<a class="unit" href="#/lesson/${u.id}/notes"><div class="num">${u.n}</div><div><h3>${esc(u.title)}</h3><div class="meta">${esc(u.subject)}, 7 parts</div></div>${ring(p)}</a>`; })()
      : `<div class="unit soon" aria-disabled="true"><div class="num">${u.n}</div><div><h3>${esc(u.title)}</h3><div class="meta">${esc(u.subject)}</div></div><span class="soonchip">Coming soon</span></div>`).join("");
    await shell("#/learn", `<div class="pagehead"><div class="crumbs"><a href="#/learn">Grade 10</a><span>/</span><span>${esc(b.name)}</span></div><h1>Science ${esc(b.name)}</h1><p>${b.units.length} units from the textbook.</p></div><div class="units">${rows}</div>`);
  }

  /* ---------- lesson ---------- */
  async function lesson(id, part) {
    const L = LESSONS[id]; if (!L) return notFound();
    part = PARTS.some(p => p.id === part) ? part : "notes";
    const prog = ME.role === "student" ? await S.getProgress(ME.id) : {}, lp = prog[id] || {};
    const tabs = PARTS.map(p => `<a class="tab t-${p.tone}${p.id === part ? " on" : ""}" href="#/lesson/${id}/${p.id}" ${p.id === part ? 'aria-current="page"' : ""}><span class="dot">${partIcon(p.id)}</span>${p.label}${partDone(L, p.id, lp[p.id]) ? `<span class="tick" aria-label="done">${I.tick}</span>` : ""}</a>`).join("");
    await shell("#/learn", `<div class="crumbs"><a href="#/learn">Grade 10</a><span>/</span><a href="#/book/${L.book}">Part ${L.book}</a><span>/</span><span>Unit ${L.unit}</span></div>
      <div class="lessonhead"><h1>${esc(L.title)}</h1><div class="tiny">${esc(L.subject)}. ${esc(L.pages)}.</div></div>
      <nav class="tabs" aria-label="Lesson parts">${tabs}</nav><section id="pane" class="t-${toneOf(part)}"></section>`);
    const on = $(".tab.on"); if (on && on.scrollIntoView) on.scrollIntoView({ inline: "center", block: "nearest" });
    const pane = $("#pane");
    const save = async (data) => { if (ME.role === "student") return S.savePart(ME.id, id, part, data); };
    ({ notes: paneNotes, short: paneShort, past: panePast, bank: paneBank, flash: paneFlash, game: paneGame, quiz: paneQuiz })[part](pane, L, lp[part] || {}, save);
  }
  const pdfLink = (L, name, label) => `<a class="btn small ghost" href="lessons/${L.id}/${L.id}-${name}.pdf" download>${I.download}${label || "Download PDF"}</a>`;
  const printLink = (L, name) => `<a class="btn small ghost" href="lessons/${L.id}/${name}.html?print=1" target="_blank" rel="noopener">${I.print}Print or save as PDF</a>`;

  function paneNotes(pane, L, p, save) {
    pane.innerHTML = `<div class="toolbar">${pdfLink(L, "notes")}${printLink(L, "notes")}</div>
      <div class="docwrap">${Rn.notesDoc(L)}</div>
      <div class="donebar"><span class="muted">${p.done ? "You have read these notes." : "Read to the end, or mark the notes as read."}</span><button class="btn small teal" id="markread" ${p.done ? "disabled" : ""}>${p.done ? "Read" : "Mark as read"}</button></div>`;
    const meter = document.createElement("div"); meter.className = "readmeter"; document.body.appendChild(meter);
    let best = p.pct || 0, saved = best, finished = !!p.done;
    const finish = async () => { if (finished) return; finished = true; await save({ done: true, pct: 1 }); await addPts(POINTS.notes); $("#markread").disabled = true; $("#markread").textContent = "Read"; toast("Notes marked as read"); checkRewards(L.id); };
    const onScroll = () => {
      if (!document.body.contains(pane)) { removeEventListener("scroll", onScroll); meter.remove(); return; }
      const doc = $(".docwrap"), r = doc.getBoundingClientRect(), h = r.height - innerHeight * .6;
      const pct = Math.max(0, Math.min(1, -r.top / Math.max(1, h))); meter.style.width = (pct * 100) + "%";
      if (pct > best) best = pct;
      if (best - saved > .1) { saved = best; save({ pct: best }); }
      if (best >= .98) finish();
    };
    addEventListener("scroll", onScroll, { passive: true });
    $("#markread").onclick = finish;
  }

  function paneShort(pane, L, p, save) {
    const seen = Object.assign({}, p.seen || {});
    pane.innerHTML = `<div class="toolbar">${pdfLink(L, "short-notes")}${printLink(L, "short-notes")}</div>
      <div class="notice">${esc(L.short.intro)} Tap each topic on the map to open it.</div>
      <div class="shortgrid" style="align-items:start"><div class="mapwrap">${Rn.mindmap(L, seen)}</div><div id="bc"><div class="empty">Tap a topic on the map. ${Object.keys(seen).length} of ${L.short.branches.length} opened.</div></div></div>
      ${(L.short.tests || []).length ? `<section class="section"><h2>${esc(L.short.testsTitle || "Tests and reactions")}</h2>${L.short.testsKind === "formula" ? "" : `<p class="muted" style="margin-top:-6px">Tap each one to see the change.</p>`}${Rn.testsBlock(L)}</section>` : ""}
      <section class="section"><h2>Key terms</h2>${Rn.termsBlock(L)}</section>`;
    const open = async (bid, user = true) => {
      const b = L.short.branches.find(x => x.id === bid);
      $$(".mindmap .node").forEach(n => n.classList.toggle("open", n.dataset.branch === bid));
      $("#bc").innerHTML = Rn.branchCard(b) + `<p class="tiny" style="margin-top:8px">${Object.keys(seen).length + (seen[bid] ? 0 : 1)} of ${L.short.branches.length} topics opened</p>`;
      if (!seen[bid]) {
        seen[bid] = 1; const n = $(`.mindmap .node[data-branch="${bid}"]`); $$(".seen-dot", n).forEach(d => d.setAttribute("opacity", 1));
        const done = Object.keys(seen).length >= L.short.branches.length;
        await save({ seen, done }); if (done) { await addPts(POINTS.short); toast("Short notes done"); checkRewards(L.id); }
      }
      if (user && innerWidth < 720) $("#bc").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    };
    $$(".mindmap .node").forEach(n => { n.onclick = () => open(n.dataset.branch); n.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(n.dataset.branch); } }; });
    $$(".runtest").forEach(b => b.onclick = () => { const t = L.short.tests[+b.dataset.test]; const liq = b.closest(".testrow").querySelector(".liq"); const on = b.dataset.on === "1"; liq.setAttribute("fill", on ? t.from : t.to); b.dataset.on = on ? "0" : "1"; b.textContent = on ? "Run the test" : "Reset"; });
    if (FLAGS.get("open")) open(FLAGS.get("open"), false);
  }

  function qCard(q, i, revealed, kind) {
    const ansText = q.answer ? (q.type === "mcq" ? `Answer: option ${esc(q.answer)}` : esc(q.answer)) : "";
    return `<article class="qcard" data-qid="${esc(q.id)}"><div class="src">${esc(q.source)}</div><div class="qt">${i + 1}. ${esc(q.q).replace(/\n/g, "<br>")}</div>
      ${q.options ? `<ol class="op">${q.options.map(o => `<li>${esc(o)}</li>`).join("")}</ol>` : ""}
      ${(q.parts || []).length ? `<ul class="parts">${q.parts.map(pt => `<li>${esc(pt.q)} ${pt.marks ? `<span class="mk">(${pt.marks})</span>` : ""}</li>`).join("")}</ul>` : ""}
      <div class="reveal">${revealed ? (q.answer ? `<div class="answer"><b>${ansText}</b><div class="tiny">From the ${esc(q.answer_source || "paper")}</div></div>` : `<div class="answer none">${kind === "tb" ? "The textbook does not print answers. Check the notes." : "This paper was published without answers. Check the notes."}</div>`)
        : `<button class="btn small soft show" data-qid="${esc(q.id)}">Show answer</button>`}</div></article>`;
  }
  function panePast(pane, L, p, save) {
    const rev = Object.assign({}, p.revealed || {}), P = L.past;
    const counts = {}; P.questions.forEach(q => { const k = q.source.split(",").slice(0, 3).join(","); counts[k] = 1; });
    pane.innerHTML = `<div class="toolbar">${pdfLink(L, "past-papers")}${printLink(L, "past-papers")}</div>
      <div class="notice">Real questions from ${P.papers.length} past papers (provincial, school and O/L), copied as printed, with the source on each. Answers are shown only where the paper published them.</div>
      <div class="segment" role="tablist"><button class="on" data-s="pp">Past papers (${P.questions.length})</button><button data-s="tb">Textbook (${P.textbook.length})</button></div>
      <div id="ql"></div>
      <div class="donebar"><span class="muted">${p.done ? "You have worked through these." : "Try each one on paper first, then check."}</span><button class="btn small" style="background:var(--blue);color:#fff" id="pdone" ${p.done ? "disabled" : ""}>${p.done ? "Done" : "I worked through these"}</button></div>`;
    let seg = "pp";
    const draw = () => {
      const list = seg === "pp" ? P.questions : P.textbook;
      $("#ql").innerHTML = list.map((q, i) => qCard(q, i, rev[q.id], seg)).join("");
      $$("#ql .show").forEach(b => b.onclick = async () => { rev[b.dataset.qid] = 1; await save({ revealed: rev }); draw(); });
    };
    $$(".segment button").forEach(b => b.onclick = () => { seg = b.dataset.s; $$(".segment button").forEach(x => x.classList.toggle("on", x === b)); draw(); });
    draw();
    $("#pdone").onclick = async () => { await save({ done: true, revealed: rev }); await addPts(POINTS.past); $("#pdone").disabled = true; $("#pdone").textContent = "Done"; toast("Past papers done"); checkRewards(L.id); };
  }

  function paneBank(pane, L, p, save) {
    const rev = Object.assign({}, p.revealed || {}), M = L.bank.mcq, St = L.bank.structured;
    pane.innerHTML = `<div class="toolbar">${pdfLink(L, "question-bank", "Download the paper (PDF)")}${printLink(L, "question-bank")}</div>
      <div class="notice">Every question this lesson can ask: ${M.length} MCQs and ${St.length} structured questions, written from the textbook. Answers and the marking scheme are in the PDF too.</div>
      <div class="segment"><button class="on" data-s="m">MCQ (${M.length})</button><button data-s="s">Structured (${St.length})</button></div>
      <div id="ql"></div>
      <div class="donebar"><span class="muted">${p.done ? "Paper finished." : "Finish the paper on your own, then mark it done."}</span><button class="btn small" style="background:var(--blue);color:#fff" id="bdone" ${p.done ? "disabled" : ""}>${p.done ? "Done" : "I finished the paper"}</button></div>`;
    let seg = "m";
    const draw = () => {
      if (seg === "m") $("#ql").innerHTML = M.map((q, i) => `<article class="qcard"><div class="qt">${i + 1}. ${esc(q.q)}</div><ol class="op">${q.options.map((o, k) => `<li>(${k + 1}) ${esc(o)}</li>`).join("")}</ol>
        <div class="reveal">${rev[q.id] ? `<div class="answer"><b>(${q.answer + 1}) ${esc(q.options[q.answer])}</b><div>${esc(q.why)}</div></div>` : `<button class="btn small soft show" data-qid="${q.id}">Show answer</button>`}</div></article>`).join("");
      else $("#ql").innerHTML = St.map((s, i) => `<article class="qcard"><div class="qt">${i + 1}. ${esc(s.stem)}</div><ul class="parts">${s.parts.map(pt => `<li>${esc(pt.q)} <span class="mk">(${pt.marks})</span></li>`).join("")}</ul>
        <div class="reveal">${rev[s.id] ? `<div class="answer">${s.parts.map(pt => `<div><b>${esc(pt.q.split(")")[0])})</b> ${esc(pt.answer)} <span class="mk">[${pt.marks}]</span></div>`).join("")}</div>` : `<button class="btn small soft show" data-qid="${s.id}">Show marking scheme</button>`}</div></article>`).join("");
      $$("#ql .show").forEach(b => b.onclick = async () => { rev[b.dataset.qid] = 1; await save({ revealed: rev }); const y = scrollY; draw(); scrollTo(0, y); });
    };
    $$(".segment button").forEach(b => b.onclick = () => { seg = b.dataset.s; $$(".segment button").forEach(x => x.classList.toggle("on", x === b)); draw(); });
    draw();
    $("#bdone").onclick = async () => { await save({ done: true, revealed: rev }); await addPts(POINTS.bank); $("#bdone").disabled = true; $("#bdone").textContent = "Done"; toast("Question bank done"); checkRewards(L.id); };
  }

  /* flashcards: Leitner boxes. Got it moves a card up a box; Again sends it back to box 0 and repeats it soon. */
  function paneFlash(pane, L, p, save) {
    const cards = L.flashcards, boxes = Object.assign({}, p.boxes || {});
    let queue = shuffle(cards.map((_, i) => i)).sort((a, b) => (boxes[a] || 0) - (boxes[b] || 0));
    const sessionTarget = queue.length; let doneN = 0, again = 0;
    const render = () => {
      const known = cards.filter((_, i) => (boxes[i] || 0) >= 1).length, strong = cards.filter((_, i) => (boxes[i] || 0) >= 2).length;
      if (!queue.length) {
        pane.innerHTML = `<div class="panel result"><div class="big">${known}/${cards.length}</div><h2>Deck finished</h2><p class="muted">${again ? `You pressed Again ${again} time${again > 1 ? "s" : ""}. Those cards come first next time.` : "Clean run."}</p><button class="btn leaf" id="restart">Go again</button></div>`;
        $("#restart").onclick = () => paneFlash(pane, L, { boxes }, save); return;
      }
      const i = queue[0], [front, back] = cards[i];
      pane.innerHTML = `<div class="flashstage">
        <div class="boxes" aria-label="Your progress"><span><b>${cards.length - known}</b>learning</span><span><b>${known - strong}</b>known</span><span><b>${strong}</b>strong</span></div>
        <button class="flip" id="card" aria-label="Flip card"><div class="in"><div class="face front"><span class="lbl">Card ${doneN + 1} of ${sessionTarget}</span><div class="txt">${esc(front)}</div><span class="hint">Tap to flip</span></div><div class="face back"><span class="lbl">Answer</span><div class="txt">${esc(back)}</div></div></div></button>
        <div class="judge"><button class="btn again" id="again">Again</button><button class="btn leaf" id="got">Got it</button></div>
        <div class="tiny">Got it moves a card up. Again brings it back in a few cards.</div></div>`;
      const card = $("#card"); card.onclick = () => card.classList.toggle("turned");
      $("#got").onclick = async () => {
        boxes[i] = Math.min(3, (boxes[i] || 0) + 1); queue.shift(); doneN++;
        const allKnown = cards.every((_, k) => (boxes[k] || 0) >= 1);
        const wasDone = !!p.done; await save({ boxes, done: allKnown || wasDone });
        if (allKnown && !wasDone) { p.done = true; await addPts(POINTS.flash); toast("Every card known"); checkRewards(L.id); }
        render();
      };
      $("#again").onclick = async () => { boxes[i] = 0; again++; queue.shift(); queue.splice(Math.min(3, queue.length), 0, i); await save({ boxes }); render(); };
    };
    render();
    if (FLAGS.get("flip")) $("#card") && $("#card").classList.add("turned");
  }

  /* game: Molecule Sort Rush */
  function paneGame(pane, L, p, save) {
    const G = L.game; let best = p.best || 0, plays = p.plays || 0;
    const startScreen = (last) => {
      pane.innerHTML = `<div class="game start"><div class="splash">
        <h2>${esc(G.name)}</h2>
        <p>Sort each card into the right group before time runs out. Three right in a row builds a combo, up to five times the points. Golden cards score double.</p>
        <div class="rules"><span><i></i>Right answer: points times your combo</span><span><i></i>Wrong answer: lose 3 seconds and the combo</span><span><i></i>${GAME_T[0]} for a hibiscus, ${GAME_T[1]} for a blue water lily</span></div>
        ${last ? `<div class="best">Score ${last.score}. ${last.score >= best && last.score > 0 ? "New best." : "Best " + best + "."} ${last.right} right, ${last.wrong} wrong.</div>
          ${last.missed.length ? `<div class="missed"><b>Check these:</b><ul style="margin:4px 0 0;padding-left:18px">${last.missed.slice(0, 5).map(m => `<li>${esc(m[0])} is a ${esc(G.bins.find(b => b.id === m[1]).label.toLowerCase())}</li>`).join("")}</ul></div>` : ""}`
          : `<div class="best">${best ? "Your best: " + best : "60 seconds. Ready?"}</div>`}
        <button class="btn" id="go">${last ? "Play again" : "Start"}</button></div></div>`;
      $("#go").onclick = play;
    };
    const play = () => {
      const T = 60; let time = T, score = 0, streak = 0, maxStreak = 0, right = 0, wrong = 0, missed = [], deck = shuffle(G.items), idx = 0, cur, gold = false, over = false, last = performance.now();
      pane.innerHTML = `<div class="game"><div class="hud"><div class="sc"><small>Score</small><span id="sc">0</span></div>
        <svg class="tm" viewBox="0 0 62 62"><circle cx="31" cy="31" r="26" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="6"/><circle id="tmr" cx="31" cy="31" r="26" fill="none" stroke="#ffc233" stroke-width="6" stroke-linecap="round" stroke-dasharray="163.4" transform="rotate(-90 31 31)"/><text id="tmt" x="31" y="38" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="20" fill="#fff">60</text></svg>
        <div class="cb"><small>Combo</small><span id="cb">x1</span></div></div>
        <div class="arena" id="arena"></div>
        <div class="bins">${G.bins.map(b => `<button class="bin" data-bin="${b.id}" style="--bc:${b.color}">${esc(b.label)}</button>`).join("")}</div></div>`;
      const mult = () => Math.min(5, 1 + Math.floor(streak / 3));
      const next = () => { if (idx >= deck.length) { deck = shuffle(G.items); idx = 0; } cur = deck[idx++]; gold = Math.random() < .12; $("#arena").innerHTML = `<div class="card${gold ? " gold" : ""}" id="cardg">${esc(cur[0])}</div>`; };
      const float = (txt) => { const f = document.createElement("div"); f.className = "float"; f.textContent = txt; f.style.left = "50%"; f.style.top = "30%"; f.style.transform = "translateX(-50%)"; $("#arena").appendChild(f); setTimeout(() => f.remove(), 800); };
      const hud = () => { $("#sc").textContent = score; $("#cb").textContent = "x" + mult(); };
      $$(".bin").forEach(b => b.onclick = () => {
        if (over) return;
        if (b.dataset.bin === cur[1]) {
          streak++; maxStreak = Math.max(maxStreak, streak); right++;
          const pts = 50 * mult() * (gold ? 2 : 1); score += pts; float("+" + pts);
          b.classList.add("flash-good"); setTimeout(() => b.classList.remove("flash-good"), 180);
          $("#cardg").classList.add("good"); setTimeout(next, 160);
        } else {
          wrong++; streak = 0; time = Math.max(0, time - 3); missed.push(cur);
          b.classList.add("flash-bad"); setTimeout(() => b.classList.remove("flash-bad"), 300);
          $("#cardg").classList.add("bad"); float("-3s");
          setTimeout(next, 380);
        }
        hud();
      });
      const tick = (now) => {
        if (over || !document.body.contains(pane.querySelector(".game"))) return;
        time -= (now - last) / 1000; last = now;
        const t = Math.max(0, time); $("#tmt").textContent = Math.ceil(t); $("#tmr").setAttribute("stroke-dashoffset", (163.4 * (1 - t / T)).toFixed(1));
        if (t <= 10) $("#tmr").setAttribute("stroke", "#ff6b6b");
        if (t <= 0) return end();
        requestAnimationFrame(tick);
      };
      const end = async () => {
        over = true; plays++;
        const isBest = score > best; best = Math.max(best, score);
        if (ME.role === "student") { await save({ best, plays, last: score }); await addPts(score / 20); await S.logActivity(ME.id, `scored ${score} in ${G.name}`); }
        startScreen({ score, right, wrong, missed });
        if (isBest) toast("New best score");
        checkRewards(L.id, { combo5: maxStreak >= 12 });
      };
      next(); hud(); requestAnimationFrame(t => { last = t; requestAnimationFrame(tick); });
      if (FLAGS.get("frozen")) { over = true; score = 1450; streak = 7; right = 11; $("#sc").textContent = score; $("#cb").textContent = "x3"; $("#tmt").textContent = "34"; $("#tmr").setAttribute("stroke-dashoffset", (163.4 * (1 - 34 / 60)).toFixed(1)); }
    };
    if (FLAGS.get("play")) play(); else startScreen(null);
  }

  /* quiz: 30 MCQs drawn from the bank */
  function paneQuiz(pane, L, p, save) {
    const N = Math.min(30, L.bank.mcq.length);
    const intro = () => {
      pane.innerHTML = `<div class="panel result"><div class="big" style="color:#8a5d00">${N}</div><h2>Quick quiz</h2><p class="muted">${N} questions picked at random from the question bank. You see the answer straight after each one.</p>
        ${p.best != null ? `<p><b>Your best: ${p.best}%</b> over ${p.attempts || 1} attempt${(p.attempts || 1) > 1 ? "s" : ""}</p>` : ""}
        <p class="tiny">60% earns a tulip, 80% a lily, 100% a jade vine.</p><button class="btn" style="background:#e09b00;color:#fff" id="qs">Start the quiz</button></div>`;
      $("#qs").onclick = run;
    };
    const run = () => {
      const qs = shuffle(L.bank.mcq).slice(0, N).map(q => { const order = shuffle([0, 1, 2, 3]); return { q, order }; });
      let i = 0, score = 0, streak = 0, maxStreak = 0;
      const show = () => {
        if (i >= qs.length) return finish();
        const { q, order } = qs[i];
        pane.innerHTML = `<div class="quiz"><div class="qtop"><span>Question ${i + 1} of ${qs.length}</span><span class="chip">${score} right${streak >= 3 ? `, <span class="streak">${streak} in a row</span>` : ""}</span></div>
          <div class="bar" style="margin-bottom:12px"><i style="width:${(i / qs.length) * 100}%;background:#e09b00"></i></div>
          <div class="qbox"><h2>${esc(q.q)}</h2><div class="opts">${order.map((k, n) => `<button class="opt" data-k="${k}"><span class="n">${"ABCD"[n]}</span><span>${esc(q.options[k])}</span></button>`).join("")}</div><div id="fb"></div></div></div>`;
        $$(".opt").forEach(b => b.onclick = () => {
          if (pane.querySelector(".opt[disabled]")) return;
          const k = +b.dataset.k, ok = k === q.answer;
          $$(".opt").forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add("right"); });
          if (!ok) b.classList.add("wrong");
          if (ok) { score++; streak++; maxStreak = Math.max(maxStreak, streak); } else streak = 0;
          $(".qtop .chip").innerHTML = `${score} right${streak >= 3 ? `, <span class="streak">${streak} in a row</span>` : ""}`;
          $("#fb").innerHTML = `<div class="why ${ok ? "ok" : "no"}"><b>${ok ? (streak >= 3 ? streak + " in a row." : "Right.") : "Not quite."}</b> ${esc(q.why)}</div><button class="btn primary next" id="nx">${i + 1 < qs.length ? "Next question" : "See my score"}</button>`;
          $("#nx").onclick = () => { i++; show(); }; $("#nx").focus({ preventScroll: true });
        });
        if (FLAGS.get("answer") && i === 0) { const b = $$(".opt").find(x => +x.dataset.k === q.answer); b && b.click(); }
      };
      const finish = async () => {
        const pct = Math.round(score / qs.length * 100), best = Math.max(p.best || 0, pct), attempts = (p.attempts || 0) + 1;
        p = Object.assign(p, { best, attempts, last: pct });
        if (ME.role === "student") { await save({ best, attempts, last: pct }); await addPts(score * 10); await S.logActivity(ME.id, `scored ${pct}% in the quiz`); }
        pane.innerHTML = `<div class="panel result"><div class="big">${pct}%</div><h2>${pct >= 80 ? "Excellent work" : pct >= 60 ? "Good going" : "Keep practising"}</h2><p class="muted">${score} of ${qs.length} right. Best ${best}%.</p><button class="btn" style="background:#e09b00;color:#fff" id="qa">Try a new set</button></div>`;
        $("#qa").onclick = run;
        checkRewards(L.id, { streak10: maxStreak >= 10 });
      };
      show();
    };
    if (FLAGS.get("play")) run(); else intro();
  }

  /* ---------- bouquet ---------- */
  async function bouquetPage() {
    const rw = await S.getRewards(ME.id);
    const counts = {}; rw.flowers.forEach(f => counts[f.id] = (counts[f.id] || 0) + 1);
    const tiers = F.tiers.map(t => {
      const fl = F.list.filter(f => f.tier === t.id);
      return `<div class="tierhead"><i style="background:${t.color}"></i>${t.name}</div><div class="flowergrid">${fl.map(f => `<div class="fcard${counts[f.id] ? "" : " locked"}${f.id === "ghost" || f.id === "kadupul" ? " dark" : ""}">${counts[f.id] > 1 ? `<span class="x">x${counts[f.id]}</span>` : ""}${F.card(f.id, !counts[f.id])}<h4>${counts[f.id] ? esc(f.name) : "Locked"}</h4><div class="how">${esc(f.how)}</div></div>`).join("")}</div>`;
    }).join("");
    const st = STICKERS.map(s => { const has = (rw.stickers || []).some(x => x.id === s.id); return `<div class="sticker${has ? "" : " locked"}">${stickerSVG(s)}${esc(s.name)}</div>`; }).join("");
    const bd = BADGES.map(b => {
      const has = (rw.badges || []).filter(x => x.id === b.id || x.id.startsWith(b.id + ":") || x.id.startsWith(b.id + "-"));
      return `<div class="badge${has.length ? "" : " locked"}">${badgeSVG(b.id === "bsm" ? "bsm" : "b", b.id === "lesson" ? String(has.length || "") : (BADGE_NUM[b.id] || ""))}<div><h4>${esc(has[0] ? has[0].name : b.name)}</h4><p>${esc(b.desc)}</p></div></div>`;
    }).join("");
    await shell("#/bouquet", `<div class="pagehead"><h1>Your bouquet</h1><p>Every flower is a part of a lesson you finished. Rare ones take your best work.</p></div>
      <div class="bqhero" style="margin-top:14px"><div class="count"><b>${rw.flowers.length}</b>flowers</div>${F.bouquet(rw.flowers.map(f => f.id), { animate: true })}</div>
      <section class="section"><h2>Collection</h2><p class="muted" style="margin-top:-6px">${Object.keys(counts).length} of ${F.list.length} kinds found.</p>${tiers}</section>
      <section class="section"><h2>Stickers</h2><div class="stickers">${st}</div></section>
      <section class="section"><h2>Badges</h2><div class="badges">${bd}</div></section>`);
  }

  /* ---------- progress dashboard ---------- */
  async function progressPage() {
    const prog = await S.getProgress(ME.id), rw = await S.getRewards(ME.id);
    const units = allUnits(), ready = units.filter(u => u.ready);
    const done = ready.filter(u => lessonPct(LESSONS[u.id], prog) >= 1).length;
    const pts = (rw.points || {})[S._monthKey()] || 0;
    const blocks = ready.map(u => {
      const L = LESSONS[u.id], lp = prog[u.id] || {};
      return `<section class="section"><div class="lessonprog"><div><h2 style="font-size:22px">Unit ${u.n}: ${esc(u.title)}</h2><div class="tiny">Part ${u.book}</div></div>${ring(lessonPct(L, prog), 56)}</div>
        <div class="partgrid" style="margin-top:12px">${PARTS.map(pt => { const pc = partPct(L, pt.id, lp[pt.id]); return `<a class="partcell t-${pt.tone}" href="#/lesson/${u.id}/${pt.id}"><div class="top"><span class="nm">${pt.label}</span>${pc >= 1 ? `<span style="color:var(--leaf);width:18px;height:18px;display:inline-block">${I.tick}</span>` : ""}</div><div class="bar"><i style="width:${Math.round(pc * 100)}%"></i></div><div class="sv">${esc(partSummary(L, pt.id, lp[pt.id]))}</div></a>`; }).join("")}</div></section>`;
    }).join("");
    await shell("#/progress", `<div class="pagehead"><h1>Your progress</h1><p>${done} of ${units.length} lessons completed. ${units.length - ready.length} lessons are coming soon.</p></div>
      <div class="statgrid" style="margin-top:16px">
        <div class="stat leaf"><div class="v">${done}/${units.length}</div><div class="k">Lessons completed</div></div>
        <div class="stat sun"><div class="v">${pts}</div><div class="k">Points this month</div></div>
        <div class="stat teal"><div class="v">${rw.flowers.length}</div><div class="k">Flowers</div></div>
        <div class="stat iris"><div class="v">${(rw.badges || []).length}</div><div class="k">Badges</div></div></div>
      ${blocks}
      <section class="section"><h2>Class leaderboard</h2>${await leaderboardBlock(5)}<p style="margin-top:10px"><a href="#/leaderboard">See the full leaderboard</a></p></section>`);
  }
  async function leaderboardBlock(limit) {
    const rows = (await S.leaderboard()).slice(0, limit || 50);
    if (!rows.length) return `<div class="empty">No students yet.</div>`;
    const top = rows[0];
    return `${top.points > 0 ? `<div class="bsm" style="margin-bottom:12px">${badgeSVG("bsm")}<div><div class="tiny" style="color:#fff;opacity:.85">Best student of the month, so far</div><h2>${esc(top.user.displayName)}</h2><p>${top.points} points in ${monthName(S._monthKey())}. The leader on the last day wins a middlemist red.</p></div></div>` : ""}
      <div class="lb">${rows.map((r, i) => `<div class="lbrow${i === 0 && r.points > 0 ? " top" : ""}${ME && r.user.id === ME.id ? " me" : ""}"><span class="rk">${i + 1}</span><span class="avatar av${r.user.avatar || 0}" style="width:36px;height:36px">${esc(initials(r.user.displayName))}</span><span class="who">${esc(r.user.displayName)}${i === 0 && r.points > 0 ? "<small>Best student of the month</small>" : ""}</span><span class="pts">${r.points}</span></div>`).join("")}</div>`;
  }
  async function leaderboardPage() {
    await shell("#/leaderboard", `<div class="pagehead"><h1>Leaderboard</h1><p>Points earned in ${monthName(S._monthKey())}. Finishing lesson parts, game scores, quiz answers and flowers all count.</p></div><section class="section">${await leaderboardBlock(50)}</section>`);
  }

  /* ---------- profile ---------- */
  async function me() {
    const rw = ME.role === "student" ? await S.getRewards(ME.id) : null;
    await shell("#/me", `<div class="pagehead"><h1>Your profile</h1></div>
      <div class="panel" style="max-width:520px;margin-top:16px">
        <div class="row" style="margin-bottom:16px"><span class="avatar av${ME.avatar || 0}" style="width:64px;height:64px;font-size:26px">${esc(initials(ME.displayName))}</span><div><h2 style="font-size:24px">${esc(ME.displayName)}</h2><div class="tiny">${ME.role === "teacher" ? (ME.builtin ? "Admin" : "Teacher") : "Grade " + esc(ME.grade)}${rw ? ", " + rw.flowers.length + " flowers" : ""}</div></div></div>
        <form id="pf">
          <label class="field"><span>Display name</span><input name="displayName" value="${esc(ME.displayName)}" maxlength="24"></label>
          ${ME.role === "student" ? `<label class="field"><span>Grade</span><select name="grade"><option value="10"${ME.grade === "10" ? " selected" : ""}>Grade 10</option><option value="11"${ME.grade === "11" ? " selected" : ""}>Grade 11</option></select></label>` : ""}
          <div class="field"><span>Colour</span><div class="row">${[0, 1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="avatar" value="${n}" class="sr"${(ME.avatar || 0) === n ? " checked" : ""}><span class="avatar av${n}" style="width:38px;height:38px;outline:${(ME.avatar || 0) === n ? "3px solid var(--ink)" : "none"};outline-offset:2px"></span></label>`).join("")}</div></div>
          <p class="err" id="err" role="alert"></p>
          <button class="btn teal">Save changes</button>
        </form>
        <p class="tiny" style="margin-top:16px">We keep only your display name and grade. In this version they stay on this device.</p>
        <button class="btn ghost" id="lo" style="margin-top:8px">Log out</button>
      </div>`);
    $$('input[name="avatar"]').forEach(r => r.onchange = () => $$('input[name="avatar"]').forEach(x => x.nextElementSibling.style.outline = x.checked ? "3px solid var(--ink)" : "none"));
    $("#pf").onsubmit = async e => { e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); try { ME = await S.updateProfile(ME.id, { displayName: fd.displayName, grade: fd.grade, avatar: +fd.avatar }); toast("Changes saved"); me(); } catch (x) { $("#err").textContent = x.message; } };
    $("#lo").onclick = async () => { await S.logOut(); ME = null; location.hash = "#/"; };
  }

  /* ---------- teacher view ---------- */
  async function admin() {
    if (ME.role !== "teacher") return notFound();
    const rows = await S.listStudents(), ann = await S.listAnnouncements(), act = await S.recentActivity(8), lb = await S.leaderboard();
    const ids = readyUnits().map(u => u.id), want = hq().get("u"), L = LESSONS[ids.includes(want) ? want : ids[0]], mk = S._monthKey(), UL = "Unit " + L.unit;
    const stu = rows.length ? rows.map(r => {
      const lp = r.progress[L.id] || {}, pct = lessonPct(L, r.progress);
      return `<details class="sturow" style="display:block"><summary style="display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:center;list-style:none;cursor:pointer">
        <span class="avatar av${r.user.avatar || 0}" style="width:40px;height:40px">${esc(initials(r.user.displayName))}</span>
        <div><div class="nm">${esc(r.user.displayName)}</div><div class="sub">Grade ${esc(r.user.grade)}, ${r.rewards.flowers.length} flowers, ${UL} ${Math.round(pct * 100)}%, streak ${(r.streak || {}).current || 0}, best ${(r.streak || {}).best || 0}</div>
        <div class="mini" aria-label="${UL} parts">${PARTS.map(pt => { const pc = partPct(L, pt.id, lp[pt.id]); return `<i class="${pc >= 1 ? "on" : pc > 0 ? "half" : ""}" title="${pt.label}"></i>`; }).join("")}</div></div>
        <div class="pts">${(r.rewards.points || {})[mk] || 0}<small>points</small></div></summary>
        <div class="partgrid" style="margin-top:12px">${PARTS.map(pt => `<div class="partcell t-${pt.tone}" style="box-shadow:none;background:var(--paper)"><span class="nm">${pt.label}</span><div class="bar"><i style="width:${Math.round(partPct(L, pt.id, lp[pt.id]) * 100)}%"></i></div><span class="sv">${esc(partSummary(L, pt.id, lp[pt.id]))}</span></div>`).join("")}</div></details>`;
    }).join("") : `<div class="empty">No students on this device yet. Students sign up from the first screen.</div>`;
    const top = lb[0];
    await shell("#/admin", `<div class="demo-banner" role="note">${I.info}<span>Demo on this device. Student accounts, progress and announcements are saved in this browser only. Students on other phones will not show here until the site is connected to a real backend.</span></div>
      <div class="pagehead"><h1>Your class</h1><p>${rows.length} student${rows.length === 1 ? "" : "s"}. Tap a student to see each part.</p>
        ${ids.length > 1 ? `<label class="field" style="max-width:420px;margin-top:12px"><span>Showing</span><select id="unitpick">${ids.map(id => `<option value="${id}"${id === L.id ? " selected" : ""}>${esc(unitLabel(id))}: ${esc(LESSONS[id].title)}</option>`).join("")}</select></label>` : ""}</div>
      <div class="statgrid" style="margin-top:16px">
        <div class="stat teal"><div class="v">${rows.length}</div><div class="k">Students</div></div>
        <div class="stat leaf"><div class="v">${rows.filter(r => lessonPct(L, r.progress) >= 1).length}</div><div class="k">Finished ${UL}</div></div>
        <div class="stat sun"><div class="v">${rows.length ? Math.round(rows.reduce((a, r) => a + (((r.progress[L.id] || {}).quiz || {}).best || 0), 0) / rows.length) + "%" : "-"}</div><div class="k">Average best quiz</div></div>
        <div class="stat iris"><div class="v">${rows.reduce((a, r) => a + r.rewards.flowers.length, 0)}</div><div class="k">Flowers earned</div></div></div>
      <div class="admingrid section">
        <section><h2 style="font-size:22px;margin-bottom:12px">Students</h2>${stu}</section>
        <div>
          <section><h2 style="font-size:22px;margin-bottom:12px">Post an announcement</h2>
            <form id="af" class="panel"><label class="field"><span>Message to the class</span><textarea name="text" maxlength="400" placeholder="Unit 1 quiz on Monday. Finish the flashcards first."></textarea></label><p class="err" id="err" role="alert"></p><button class="btn iris">Post announcement</button></form>
            <div style="margin-top:12px">${ann.map(a => `<div class="news"><div class="row"><div style="flex:1"><div class="when">${ago(a.at)}</div>${esc(a.text)}</div><button class="btn small ghost del" data-id="${a.id}" aria-label="Delete announcement">Delete</button></div></div>`).join("")}</div></section>
          <section class="section"><h2 style="font-size:22px;margin-bottom:12px">Best student of the month</h2>${top && top.points > 0 ? `<div class="bsm">${badgeSVG("bsm")}<div><h2>${esc(top.user.displayName)}</h2><p>${top.points} points so far in ${monthName(mk)}.</p></div></div>` : `<div class="empty">No points yet this month.</div>`}</section>
          <section class="section"><h2 style="font-size:22px;margin-bottom:12px">Recent activity</h2>${act.length ? act.map(a => { const u = rows.find(r => r.user.id === a.userId); return `<div class="tiny" style="padding:6px 0;border-bottom:1px solid var(--line)"><b style="color:var(--ink)">${esc(u ? u.user.displayName : "A student")}</b> ${esc(a.text)}, ${ago(a.at)}</div>`; }).join("") : `<div class="empty">Nothing yet.</div>`}</section>
        </div></div>`);
    const up = $("#unitpick"); if (up) up.onchange = () => { location.hash = "#/admin?u=" + up.value; };
    $("#af").onsubmit = async e => { e.preventDefault(); try { await S.postAnnouncement(ME.id, new FormData(e.target).get("text")); toast("Announcement posted"); admin(); } catch (x) { $("#err").textContent = x.message; } };
    $$(".del").forEach(b => b.onclick = async () => { await S.deleteAnnouncement(b.dataset.id); toast("Announcement deleted"); admin(); });
  }

  function notFound() { return shell("", `<div class="empty">That page does not exist. <a href="#/home">Go home</a></div>`); }

  /* One visit on a Tuesday or Friday in Colombo adds 1. A missed streak day resets to 0 on the next visit, then that visit counts if it is itself a streak day. */
  async function syncStreak() {
    if (!ME || ME.role !== "student") return;
    const st = await S.recordStreak(ME.id);
    if (!st.checkedIn) return;
    streakBannerFor = ME.id;
    let rw = await S.getRewards(ME.id), got = [];
    for (const [n, id, name] of STREAK_BADGES) {
      if (st.current >= n && !(rw.badges || []).some(b => b.id === id)) {
        rw = await S.addReward(ME.id, "badges", { id, name });
        got.push({ type: "badge", id, name });
      }
    }
    if (got.length) showRewards(got);
  }

  /* ---------- router ---------- */
  async function route() {
    const path = (location.hash.replace(/^#/, "").split("?")[0] || "/").split("/").filter(Boolean);
    ME = await S.currentUser();
    if (ME && ME.role === "student") await syncStreak();
    const open = ["signup", "login", "teacher"];
    if (!ME && !open.includes(path[0])) return welcome();
    if (!path.length) { location.replace(ME.role === "teacher" ? "#/admin" : "#/home"); return; }
    window.scrollTo(0, 0);
    switch (path[0]) {
      case "signup": case "login": case "teacher": return authForm(path[0]);
      case "home": return ME.role === "teacher" ? admin() : (await home(), checkMonthly());
      case "learn": return learn();
      case "book": return book(path[1]);
      case "lesson": return lesson(path[1], path[2]);
      case "bouquet": return bouquetPage();
      case "progress": return progressPage();
      case "leaderboard": return leaderboardPage();
      case "me": return me();
      case "admin": return admin();
    }
    return notFound();
  }
  addEventListener("hashchange", () => { $$(".readmeter").forEach(m => m.remove()); route(); });

  /* ---------- demo class for previews (memory only, never saved) ---------- */
  async function seedDemo(kind) {
    const now = Date.now(), mk = S._monthKey(), names = ["Comet", "Pixel", "Mango", "Orbit", "Sunbeam", "Quark"];
    const users = names.map((n, i) => ({ id: "u" + i, displayName: n, grade: "10", role: "student", created: now - 864e5 * (10 - i), avatar: i % 6 }));
    users.push({ id: "t0", displayName: "Class teacher", grade: "10", role: "teacher", created: now - 864e6, avatar: 3 });
    const L = LESSONS["p1-u01"], fc = L.flashcards.length;
    const box = n => Object.fromEntries(Array.from({ length: fc }, (_, i) => [i, i < n ? (i % 3 ? 2 : 1) : 0]));
    const P = [
      { notes: { done: true, pct: 1 }, short: { seen: Object.fromEntries(L.short.branches.map(b => [b.id, 1])), done: true }, past: { revealed: { pp01: 1, pp02: 1, pp03: 1 }, done: false }, flash: { boxes: box(38) }, game: { best: 2350, plays: 6 }, quiz: { best: 83, attempts: 3 } },
      { notes: { done: true, pct: 1 }, short: { seen: Object.fromEntries(L.short.branches.map(b => [b.id, 1])), done: true }, past: { revealed: {}, done: true }, bank: { done: true }, flash: { boxes: box(fc), done: true }, game: { best: 3900, plays: 11 }, quiz: { best: 100, attempts: 4 } },
      { notes: { pct: .6 }, short: { seen: { elements: 1, carbs: 1, proteins: 1 } }, flash: { boxes: box(12) }, game: { best: 950, plays: 2 }, quiz: { best: 63, attempts: 1 } },
      { notes: { done: true, pct: 1 }, game: { best: 1700, plays: 4 }, quiz: { best: 70, attempts: 2 } },
      { notes: { pct: .25 } },
      {}
    ];
    const prog = {}, rew = {};
    P.forEach((p, i) => {
      prog["progress.u" + i] = { "p1-u01": p };
      const fl = []; RULES.forEach(r => { if (r.test(L, p)) fl.push({ id: r.flower, reason: "p1-u01:" + r.key, at: now }); });
      rew["rewards.u" + i] = { flowers: fl, stickers: ["first", "bookworm", "explorer", "combo", "streak10", "flashpro", "perfect"].slice(0, Math.max(0, 7 - i * 2)).map(id => ({ id })), badges: i === 1 ? [{ id: "lesson:p1-u01", name: "Lesson complete: Chemical basis of life" }, { id: "bouquet10", name: "Bouquet builder" }, { id: "rarehunter", name: "Rare hunter" }] : i === 0 ? [{ id: "rarehunter", name: "Rare hunter" }] : [], points: { [mk]: [1180, 1460, 520, 610, 90, 0][i] } };
    });
    const me = kind === "teacher" ? "t0" : kind === "new" ? "u5" : "u0";
    S._seed(Object.assign({ users, pw: {}, session: me,
      announcements: [{ id: "a1", authorId: "t0", text: "Unit 1 test on Monday. Finish the flashcards and try the 30 question quiz at least twice.", at: now - 36e5 * 3 }, { id: "a2", authorId: "t0", text: "Bring the textbook Part 1 for the food test practical on Thursday.", at: now - 864e5 * 2 }],
      activity: [{ userId: "u1", text: "scored 100% in the quiz", at: now - 6e5 }, { userId: "u0", text: "earned a Lily", at: now - 18e5 }, { userId: "u2", text: "scored 950 in Molecule Sort Rush", at: now - 54e5 }, { userId: "u3", text: "joined the class", at: now - 864e5 }] }, prog, rew));
  }
  const demo = FLAGS.get("demo");
  (demo ? seedDemo(demo) : S.ensureAdmin()).then(route);
})();
