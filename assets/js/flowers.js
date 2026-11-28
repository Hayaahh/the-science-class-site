/* The Science Class: collectable flowers.
 * Flowers are real photographs (assets/flowers/<id>.webp, transparent background).
 * The older drawn flowers stay as the fallback if a photo cannot load.
 * TSC.flowers.list  - the catalogue with rarity
 * TSC.flowers.card(id, locked) - a photo card for the collection and reward pop-ups
 * TSC.flowers.chip(id) - a small photo for the flower count chip
 * TSC.flowers.bouquet(ids, opts) - a wrapped, hand-tied bouquet as one SVG
 * TSC.flowers.head(id) / cardSVG(id, locked) - the drawn fallback flowers
 */
(function () {
  "use strict";
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i, (360 / n) * i));

  const TIERS = [
    { id: "common", name: "Common", color: "#5f8f6b" },
    { id: "uncommon", name: "Uncommon", color: "#1f8f8c" },
    { id: "rare", name: "Rare", color: "#2f6fd6" },
    { id: "epic", name: "Epic", color: "#7a5af8" },
    { id: "legendary", name: "Legendary", color: "#d9831f" },
    { id: "mythic", name: "Mythic", color: "#d23a6a" }
  ];

  const LIST = [
    { id: "daisy", name: "Daisy", tier: "common", how: "Read the full notes", fact: "A daisy head is really many tiny flowers packed together." },
    { id: "sunflower", name: "Sunflower", tier: "common", how: "Open the short notes", fact: "Young sunflowers turn to follow the sun." },
    { id: "tulip", name: "Tulip", tier: "uncommon", how: "Score 60% or more in the quiz", fact: "Tulips keep growing a little after they are cut." },
    { id: "hibiscus", name: "Hibiscus", tier: "uncommon", how: "Score 400 or more in the game", fact: "The shoe flower: seen in gardens all over Sri Lanka." },
    { id: "rose", name: "Rose", tier: "rare", how: "Master every flashcard", fact: "There are more than 300 kinds of wild rose." },
    { id: "lily", name: "Lily", tier: "rare", how: "Score 80% or more in the quiz", fact: "Lilies grow from bulbs that store food underground." },
    { id: "lotus", name: "Lotus", tier: "epic", how: "Work through the question bank paper", fact: "Lotus leaves stay dry because water rolls off them." },
    { id: "nilmanel", name: "Blue water lily", tier: "epic", how: "Score 900 or more in the game", fact: "Nil manel, the national flower of Sri Lanka." },
    { id: "ghost", name: "Ghost orchid", tier: "legendary", how: "Finish all seven parts of a lesson", fact: "It has no leaves and seems to float in the air." },
    { id: "jade", name: "Jade vine", tier: "legendary", how: "Score 100% in the quiz", fact: "Its claw-shaped flowers are a rare turquoise colour." },
    { id: "middlemist", name: "Middlemist red", tier: "mythic", how: "Be best student of the month", fact: "Only a couple of these plants are known in the world." },
    { id: "kadupul", name: "Kadupul", tier: "mythic", how: "Finish a lesson with 100% quiz and 1500+ in the game", fact: "Blooms at night and fades before sunrise." }
  ];

  const petal = (rx, ry, fill, rot, dy, extra = "") =>
    `<ellipse cx="0" cy="${dy}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${rot})" ${extra}/>`;

  const HEADS = {
    daisy: () => `
      ${R(18, (i, a) => petal(5.2, 19, i % 2 ? "#ffffff" : "#f4f6fb", a, -21, 'stroke="#d9dee8" stroke-width=".8"')).join("")}
      <circle r="12" fill="#ffc531"/><circle r="12" fill="url(#tscDot)" opacity=".5"/>
      <circle r="12" fill="none" stroke="#e7a414" stroke-width="1.4"/>`,
    sunflower: () => `
      ${R(22, (i, a) => `<path d="M0 -44 C7 -34 7 -24 0 -18 C-7 -24 -7 -34 0 -44Z" fill="${i % 2 ? "#ffb81f" : "#ffcd38"}" transform="rotate(${a + 8})"/>`).join("")}
      ${R(22, (i, a) => `<path d="M0 -38 C6 -30 6 -22 0 -17 C-6 -22 -6 -30 0 -38Z" fill="#f59e0b" transform="rotate(${a})"/>`).join("")}
      <circle r="19" fill="#6b3b17"/><circle r="19" fill="url(#tscSeeds)"/>`,
    tulip: () => `
      <path d="M-22 -6 C-26 -30 -14 -42 -6 -40 C-2 -28 -4 -12 0 8 C-10 12 -20 8 -22 -6Z" fill="#e2365b"/>
      <path d="M22 -6 C26 -30 14 -42 6 -40 C2 -28 4 -12 0 8 C10 12 20 8 22 -6Z" fill="#c9244b"/>
      <path d="M0 -46 C12 -34 14 -10 0 10 C-14 -10 -12 -34 0 -46Z" fill="#f2557a"/>
      <path d="M0 -40 C5 -30 6 -14 0 2" stroke="#ff8aa6" stroke-width="2" fill="none" opacity=".7"/>`,
    hibiscus: () => `
      ${R(5, (i, a) => `<path d="M0 0 C-22 -12 -26 -40 -8 -44 C0 -48 4 -44 8 -44 C26 -40 22 -12 0 0Z" fill="${["#e8314f", "#f04460", "#e02a48", "#f04460", "#e8314f"][i]}" transform="rotate(${a})"/>`).join("")}
      ${R(5, (i, a) => `<path d="M0 0 L0 -20" stroke="#a3102b" stroke-width="2" transform="rotate(${a + 4})" opacity=".6"/>`).join("")}
      <circle r="6" fill="#9c0f2a"/>
      <path d="M0 0 C6 -12 14 -22 22 -30" stroke="#ffd43b" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      ${[[18, -27], [22, -30], [20, -33], [24, -26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffb703"/>`).join("")}`,
    rose: () => `
      <circle r="36" fill="#c81d4e"/>
      ${R(6, (i, a) => `<path d="M0 -36 C18 -36 30 -22 26 -8 C18 -20 8 -24 0 -24Z" fill="#e0315f" transform="rotate(${a})"/>`).join("")}
      <circle r="24" fill="#d42658"/>
      ${R(5, (i, a) => `<path d="M0 -24 C12 -24 20 -14 17 -4 C12 -12 6 -15 0 -15Z" fill="#ef4a76" transform="rotate(${a + 20})"/>`).join("")}
      <circle r="13" fill="#e5386a"/>
      <path d="M-7 -2 C-8 -10 2 -12 6 -6 C9 -1 5 6 -1 5 C-5 4 -6 0 -3 -2 C0 -4 3 -1 1 1" stroke="#a5143d" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    lily: () => `
      ${R(6, (i, a) => `<path d="M0 0 C-10 -14 -9 -34 0 -46 C9 -34 10 -14 0 0Z" fill="${i % 2 ? "#fff3f6" : "#ffe4ec"}" stroke="#f2a7bd" stroke-width="1" transform="rotate(${a + 30})"/>
        <path d="M0 -4 L0 -30" stroke="#f06a92" stroke-width="3" opacity=".55" transform="rotate(${a + 30})" stroke-linecap="round"/>
        <circle cx="-3" cy="-18" r="1.2" fill="#c2185b" transform="rotate(${a + 30})"/><circle cx="3" cy="-23" r="1.2" fill="#c2185b" transform="rotate(${a + 30})"/>`).join("")}
      ${R(6, (i, a) => `<g transform="rotate(${a})"><path d="M0 0 L0 -24" stroke="#7aa35a" stroke-width="1.2"/><ellipse cy="-25" rx="2" ry="3.6" fill="#b4541b"/></g>`).join("")}
      <circle r="4" fill="#b8d97a"/>`,
    lotus: () => `
      ${[-70, -40, 40, 70].map(a => `<path d="M0 8 C-12 -6 -12 -28 0 -40 C12 -28 12 -6 0 8Z" fill="#f7a8c4" stroke="#e06f9c" stroke-width="1" transform="rotate(${a})"/>`).join("")}
      ${[-22, 22].map(a => `<path d="M0 6 C-13 -8 -12 -32 0 -46 C12 -32 13 -8 0 6Z" fill="#f48fb4" stroke="#d95c8d" stroke-width="1" transform="rotate(${a})"/>`).join("")}
      <path d="M0 6 C-14 -10 -12 -36 0 -50 C12 -36 14 -10 0 6Z" fill="#fbc3d7" stroke="#e06f9c" stroke-width="1"/>
      <path d="M0 -6 L0 -40" stroke="#f06a9b" stroke-width="1.4" opacity=".6"/>
      <ellipse cx="0" cy="10" rx="24" ry="6" fill="#ffd166" opacity=".0"/>`,
    nilmanel: () => `
      ${R(12, (i, a) => `<path d="M0 0 C-7 -16 -6 -32 0 -44 C6 -32 7 -16 0 0Z" fill="#8fa7ff" stroke="#5b6fe0" stroke-width=".8" transform="rotate(${a + 15})"/>`).join("")}
      ${R(10, (i, a) => `<path d="M0 0 C-6 -12 -5 -26 0 -36 C5 -26 6 -12 0 0Z" fill="#7189f5" stroke="#4d5fd1" stroke-width=".8" transform="rotate(${a})"/>`).join("")}
      ${R(14, (i, a) => `<path d="M0 0 L0 -13" stroke="#ffc531" stroke-width="2.4" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}
      <circle r="6" fill="#f59e0b"/>`,
    ghost: () => `
      <path d="M0 -6 C-10 -14 -30 -18 -40 -10 C-30 -12 -16 -8 -4 0Z" fill="#f4f8f1" stroke="#cfd9c8" stroke-width="1"/>
      <path d="M0 -6 C10 -14 30 -18 40 -10 C30 -12 16 -8 4 0Z" fill="#f4f8f1" stroke="#cfd9c8" stroke-width="1"/>
      <path d="M0 -4 C-4 -16 -2 -30 0 -38 C2 -30 4 -16 0 -4Z" fill="#f7faf4" stroke="#cfd9c8" stroke-width="1"/>
      <path d="M0 0 C-14 2 -18 14 -10 18 C-4 20 0 14 0 14 C0 14 4 20 10 18 C18 14 14 2 0 0Z" fill="#ffffff" stroke="#cfd9c8" stroke-width="1"/>
      <path d="M-9 17 C-16 30 -26 40 -32 48 M-30 46 C-34 44 -36 40 -33 38" stroke="#e6eee0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M9 17 C16 30 26 40 32 48 M30 46 C34 44 36 40 33 38" stroke="#e6eee0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-2" r="2.4" fill="#c9d8a8"/>`,
    jade: () => `
      <path d="M0 -44 C2 -20 0 10 -2 44" stroke="#5d7f3d" stroke-width="2.4" fill="none"/>
      ${[[-1, -34, -30], [1, -24, 30], [-1, -14, -34], [1, -4, 34], [-1, 6, -36], [1, 16, 36], [-1, 26, -30], [1, 34, 28]].map(([s, y, r]) =>
        `<g transform="translate(0 ${y}) rotate(${r})"><path d="M0 0 C${s * 6} -2 ${s * 18} 2 ${s * 22} 12 C${s * 18} 8 ${s * 10} 8 ${s * 4} 6Z" fill="#43d6b8" stroke="#1f9e8a" stroke-width="1"/></g>`).join("")}`,
    middlemist: () => `
      <circle r="38" fill="#b0123f"/>
      ${R(9, (i, a) => `<circle cx="0" cy="-27" r="13" fill="#d81b5a" stroke="#a10f3a" stroke-width="1" transform="rotate(${a})"/>`).join("")}
      ${R(8, (i, a) => `<circle cx="0" cy="-17" r="10" fill="#e7336f" stroke="#b5174a" stroke-width="1" transform="rotate(${a + 22})"/>`).join("")}
      ${R(6, (i, a) => `<circle cx="0" cy="-8" r="7" fill="#f04f84" stroke="#c22256" stroke-width="1" transform="rotate(${a + 10})"/>`).join("")}
      <circle r="5" fill="#f86f9d"/>`,
    kadupul: () => `
      <circle r="44" fill="url(#tscGlow)"/>
      ${R(9, (i, a) => `<path d="M0 0 C-4 -16 -4 -38 0 -48 C4 -38 4 -16 0 0Z" fill="#f6d7c8" stroke="#e5b49c" stroke-width=".8" transform="rotate(${a + 20})"/>`).join("")}
      ${R(10, (i, a) => `<path d="M0 0 C-9 -12 -9 -30 0 -38 C9 -30 9 -12 0 0Z" fill="#ffffff" stroke="#e8e3f3" stroke-width="1" transform="rotate(${a})"/>`).join("")}
      ${R(16, (i, a) => `<path d="M0 0 C1 -6 1 -12 0 -16" stroke="#f3e6a6" stroke-width="1.2" fill="none" transform="rotate(${a})"/>`).join("")}
      <circle r="4" fill="#efe3a0"/>`
  };

  const DEFS = `
    <radialGradient id="tscDot" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#f0a500"/></radialGradient>
    <pattern id="tscSeeds" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#3e200a"/></pattern>
    <radialGradient id="tscGlow"><stop offset="0" stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".6" stop-color="#e9e4ff" stop-opacity=".5"/><stop offset="1" stop-color="#e9e4ff" stop-opacity="0"/></radialGradient>`;

  const tierOf = id => LIST.find(f => f.id === id).tier;
  const tierIndex = t => TIERS.findIndex(x => x.id === t);

  function head(id) { return HEADS[id] ? HEADS[id]() : ""; }

  /* ---------- the drawn flowers: kept as the fallback when a photo does not load ---------- */
  function cardSVG(id, locked) {
    const body = locked
      ? `<g opacity=".16" filter="url(#tscMono)">${head(id)}</g>`
      : head(id);
    return `<svg viewBox="-55 -55 110 110" role="img" aria-label="${locked ? "Locked flower" : LIST.find(f => f.id === id).name}">
      <defs>${DEFS}<filter id="tscMono"><feColorMatrix type="saturate" values="0"/></filter></defs>${body}</svg>`;
  }

  /* ---------- the photographs ----------
     Every photo is 600px tall with a transparent background: one bloom on its stem.
     w: width in px; hx, hy: centre of the bloom (share of width, height); r: bloom radius (share of height);
     bx, by: where the stem ends (for the ghost orchid, where its roots start, so the roots stay hidden). */
  const PHOTO = {};
  [["daisy", 301, .50, .21, .20, .519, .99], ["sunflower", 318, .48, .24, .20, .513, .99], ["tulip", 254, .53, .20, .18, .524, .99],
   ["hibiscus", 339, .53, .30, .22, .534, .99], ["rose", 343, .62, .19, .18, .569, .99], ["lily", 361, .50, .26, .23, .481, .99],
   ["lotus", 378, .49, .22, .22, .514, .99], ["nilmanel", 349, .50, .22, .20, .505, .99], ["ghost", 235, .46, .22, .20, .51, .72],
   ["jade", 209, .44, .20, .20, .44, .99], ["middlemist", 376, .54, .22, .21, .508, .99], ["kadupul", 300, .55, .17, .19, .602, .99]
  ].forEach(([id, w, hx, hy, r, bx, by]) => { PHOTO[id] = { w, h: 600, hx, hy, r, bx, by }; });
  /* florist fillers that sit behind the blooms: [width at 600 tall, stem base x] */
  const FILL = { "fill-ruscus": [207, .539], "fill-euca": [204, .523], "fill-gyp": [352, .542] };
  const STEM = { ghost: "#a7b88a", kadupul: "#7a6a3a", jade: "#5b4a6e", lotus: "#6f9a3a", nilmanel: "#6f9a3a" };

  const SCRIPT = document.currentScript;
  const BASE = (() => { try { return SCRIPT && SCRIPT.src ? new URL("../flowers/", SCRIPT.src).href : "assets/flowers/"; } catch (e) { return "assets/flowers/"; } })();
  /* the single-file mockup puts the photos in window.TSC_FLOWER_IMG as data URIs */
  const src = id => (window.TSC_FLOWER_IMG && window.TSC_FLOWER_IMG[id]) || BASE + id + ".webp";
  const nameOf = id => (LIST.find(f => f.id === id) || {}).name || "Flower";

  /* a photo card for the collection and the reward pop-up */
  function card(id, locked) {
    if (!PHOTO[id]) return cardSVG(id, locked);
    return `<span class="fphoto${id === "ghost" || id === "kadupul" ? " night" : ""}${locked ? " locked" : ""}"><img src="${src(id)}" alt="${locked ? "Locked flower" : nameOf(id)}" data-f="${id}" draggable="false" onerror="TSC.flowers.miss(this)"></span>`;
  }
  /* a small bloom for the flower count chip */
  function chip(id) {
    return `<img class="fchip" src="${src(id)}" alt="" data-f="${id}" data-chip="1" onerror="TSC.flowers.miss(this)">`;
  }
  /* a photo failed to load: put the drawn flower in its place */
  function miss(el) {
    try {
      const id = el.getAttribute("data-f");
      if (el.tagName.toLowerCase() === "img") {
        const t = document.createElement("span");
        t.innerHTML = el.hasAttribute("data-chip")
          ? `<svg viewBox="-55 -55 110 110" aria-hidden="true"><defs>${DEFS}</defs>${head(id)}</svg>`
          : cardSVG(id, !!el.closest(".fphoto.locked"));
        el.replaceWith(t.firstElementChild);
      } else {
        const art = el.closest(".bq-art");
        art.innerHTML = `<g transform="scale(${(+art.getAttribute("data-r") / 46).toFixed(3)})">${head(id)}</g>`;
      }
    } catch (e) { /* leave it */ }
  }

  /* ---------- the bouquet ----------
     A hand-tied bouquet seen from the front and a little above. The stems all meet at the tie under the ribbon.
     Blooms sit on a dome (sunflower-spiral packing); the rarest take the middle and are a little larger.
     A jade vine hangs over the side of the wrap the way florists use trailing flowers. */
  const rnd = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const f1 = v => v.toFixed(1);
  let uid = 0;

  /* a paper edge that is softly crinkled, from (x0,y0) to (x1,y1) */
  function crinkle(x0, y0, x1, y1, bulge, seed, steps = 9, amp = 3.2) {
    let d = "";
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, tm = (i - .5) / steps;
      const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1;
      const b = Math.sin(Math.PI * t) * bulge, bm = Math.sin(Math.PI * tm) * bulge;
      const j = (rnd(seed + i) - .5) * amp * 2;
      const px = x0 + (x1 - x0) * t + nx / L * (b + j * .4), py = y0 + (y1 - y0) * t + ny / L * (b + j * .4);
      const qx = x0 + (x1 - x0) * tm + nx / L * (bm + j), qy = y0 + (y1 - y0) * tm + ny / L * (bm + j);
      d += ` Q${f1(qx)} ${f1(qy)} ${f1(px)} ${f1(py)}`;
    }
    return d;
  }

  function bouquet(ids, opts = {}) {
    const u = "b" + (++uid);
    const items = ids.map((id, k) => ({ id, k })).filter(o => PHOTO[o.id]);
    items.sort((a, b) => tierIndex(tierOf(b.id)) - tierIndex(tierOf(a.id)) || a.k - b.k);
    const hang = items.filter(o => o.id === "jade").slice(0, 2);
    const dome = items.filter(o => !hang.includes(o));
    const n = dome.length, N = items.length;
    const P = { x: 200, y: 402 };                                   // the tie
    const Rh = Math.max(23, Math.min(64, 150 / Math.sqrt(Math.max(n, 1) + 3)));   // bloom radius
    const c = Rh * 1.08, SQ = .66;
    const Rd = c * Math.sqrt(Math.max(n, 1.6));                        // dome radius
    const mouthY = 318;
    const cy = mouthY - Rh * .5 - Rd * SQ * .82;                       // dome centre
    const Wm = Math.max(140, Math.min(300, Rd * 1.9 + Rh * .6));        // width of the wrap's mouth

    /* place the blooms */
    /* spiral slots, then the rarest blooms take the slots nearest the front middle */
    const slots = dome.map((o, i) => {
      const rr = i === 0 ? (n > 1 ? c * .25 : 0) : c * Math.sqrt(i + .35), t = i * 2.39996 + .6;
      return { x: 200 + Math.cos(t) * rr * 1.1 + (rnd(i * 3 + 1) - .5) * Rh * .25, y: cy + Math.sin(t) * rr * SQ + (rnd(i * 3 + 2) - .5) * Rh * .2 };
    });
    const fy = cy + Rd * SQ * .3;
    const order = slots.map((_, i) => i).sort((a, b) => Math.hypot(slots[a].x - 200, (slots[a].y - fy) * 1.4) - Math.hypot(slots[b].x - 200, (slots[b].y - fy) * 1.4));
    const BIG = { ghost: 1.4, kadupul: 1.08 };
    const placed = dome.map((o, i) => {
      const p = PHOTO[o.id], ti = tierIndex(tierOf(o.id));
      const { x, y } = slots[order[i]];
      const depth = Math.max(0, Math.min(1, (y - (cy - Rd * SQ)) / (2 * Rd * SQ + 1)));
      const size = Rh * (1 + ti * .05) * (BIG[o.id] || 1) * (.9 + .14 * depth) * (.95 + rnd(i * 7) * .1);
      const s = size / (p.r * p.h), fs = (i % 2 ? -1 : 1);
      const lean = Math.atan2(x - P.x, P.y - y) * 180 / Math.PI + (rnd(i * 5) - .5) * 10;
      const ux = (p.hx - p.bx) * p.w * fs, uy = (p.hy - p.by) * p.h;   // stem end to bloom, in the photo
      const own = Math.atan2(ux, -uy) * 180 / Math.PI;
      const th = lean - own, R = th * Math.PI / 180;
      const vx = (p.bx - p.hx) * p.w * fs * s, vy = (p.by - p.hy) * p.h * s;
      const bx = x + vx * Math.cos(R) - vy * Math.sin(R), by = y + vx * Math.sin(R) + vy * Math.cos(R);
      return { ...o, p, x, y, s, fs, th, bx, by, z: y + ti * Rh * .4 + (o.id === "ghost" ? Rh * 3 : 0), i };
    });

    const art = (o, s, fs, th, cls, delay) => {
      const p = o.p;
      return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) rotate(${f1(th)}) scale(${(fs * s).toFixed(4)} ${s.toFixed(4)})"><g class="${cls}"${delay}><g class="bq-sway"><g class="bq-art" data-r="${f1(p.r * p.h)}" filter="url(#${u}sh)">` +
        `<svg x="${f1(-p.hx * p.w)}" y="${f1(-p.hy * p.h)}" width="${p.w}" height="${f1(p.by * p.h + 2)}" overflow="hidden"><image href="${src(o.id)}" width="${p.w}" height="${p.h}" data-f="${o.id}" onerror="TSC.flowers.miss(this)"/></svg></g></g></g></g>`;
    };
    const dly = i => opts.animate ? ` style="animation-delay:${i * 70}ms"` : "";

    /* stems from each photo's stem end down to the tie (mostly hidden by the wrap) */
    const stems = placed.map(o => {
      if (o.by > P.y - 6) return "";
      const R = o.th * Math.PI / 180, dx = -Math.sin(R), dy = Math.cos(R);
      const w = Math.max(2, Math.min(5.5, o.s * 13));
      const sx = o.bx - dx * 2, sy = o.by - dy * 2;
      return `<path d="M${f1(sx)} ${f1(sy)} C${f1(o.bx + dx * 40)} ${f1(o.by + dy * 40)} ${f1(P.x + (o.bx - P.x) * .12)} ${f1(P.y - 46)} ${f1(P.x + (o.bx - P.x) * .05)} ${P.y + 30}" stroke="${STEM[o.id] || "#557f2f"}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>`;
    }).join("");
    /* greenery and baby's breath fanned out behind the blooms, stems to the tie */
    const sprig = (fid, tx, ty, k, over) => {
      const [w, bxf] = FILL[fid], L = Math.hypot(tx - P.x, P.y + 20 - ty), s = L / 585;
      const th = Math.atan2(tx - P.x, P.y + 20 - ty) * 180 / Math.PI + (rnd(k + 400) - .5) * 8, fs = k % 2 ? -1 : 1;
      return `<g transform="translate(${P.x} ${P.y + 20}) rotate(${f1(th)}) scale(${(fs * s).toFixed(4)} ${s.toFixed(4)})"><g class="bq-art fill"${over ? ' opacity=".96"' : ""}><image href="${src(fid)}" x="${f1(-bxf * w)}" y="-595" width="${w}" height="600" data-f="${fid}" onerror="this.remove()"/></g></g>`;
    };
    let green = "", gyp = "";
    if (N) {
      /* a full ring of foliage round the dome so even a small bunch reads round and abundant */
      const G = Math.max(8, Math.min(17, Math.round(8 + n * .75)));
      for (let k = 0; k < G; k++) {
        const a = Math.PI * (.98 + 1.04 * (k + .5) / G) + (rnd(k + 300) - .5) * .1;   // from the left side, over the top, to the right side
        const rx = Rd * 1.08 + Rh * (.8 + rnd(k + 320) * .35), ry = Rd * SQ + Rh * (.9 + rnd(k + 340) * .3);
        green += sprig(k % 3 === 1 ? "fill-ruscus" : "fill-euca", 200 + Math.cos(a) * rx, cy + Math.sin(a) * ry, k);
      }
      /* foliage tucked between the blooms: only the tips show in the gaps */
      const I = Math.max(4, Math.min(12, Math.round(3 + n * .9)));
      for (let k = 0; k < I; k++) {
        const r = Math.sqrt(.15 + rnd(k + 600) * .85) * .95, a = (k / I) * Math.PI * 2 + rnd(k + 620) * 1.2;
        green += sprig(k % 2 ? "fill-ruscus" : "fill-euca", 200 + Math.cos(a) * Rd * r, cy - Rh * .25 + Math.sin(a) * Rd * SQ * r, k + 40);
      }
      const Y = Math.max(3, Math.min(8, Math.round(2 + n * .45)));
      for (let k = 0; k < Y; k++) {
        const a = Math.PI * (1.02 + .96 * (k + .5) / Y) + (rnd(k + 500) - .5) * .2;
        const rx = Rd * (.9 + rnd(k + 520) * .25) + Rh * .55, ry = Rd * SQ * (.95 + rnd(k + 540) * .2) + Rh * .6;
        gyp += sprig("fill-gyp", 200 + Math.cos(a) * rx, cy + Math.sin(a) * ry, k + 7);
      }
    }
    const depthShade = N ? `<ellipse cx="200" cy="${f1(cy)}" rx="${f1(Rd * 1.1 + Rh * .5)}" ry="${f1(Rd * SQ + Rh * .5)}" fill="url(#${u}fo)"/>` : "";
    const heads = [...placed].sort((a, b) => a.z - b.z).map((o, k) => art(o, o.s, o.fs, o.th, "bq-flower", dly(k))).join("");

    /* jade vine hanging over the side */
    const hangs = hang.map((o, j) => {
      const p = PHOTO.jade, side = j ? -1 : 1;
      const L = Math.min(Rh * 3.6, 200), s = L / ((p.by - p.hy) * p.h);
      const x = 200 + side * (Wm * .5 - Rh * .1), y = cy + Rd * SQ * .35;
      return art({ ...o, p, x, y }, s, side, -side * 7, "bq-flower bq-hang", dly(placed.length + j));
    }).join("");

    /* paper and ribbon: ivory matte florist paper, three sheets rising behind the flowers like an opening cone
       and two wrapped round the stems in front, tied with a cream satin bow with long tails */
    const wc = opts.wrap || "#f7f3ec";
    const D = Math.PI / 180, hw = Wm / 2, tieW = 16;
    const shade = t => mix(wc, "#6b5e4e", t), lite = t => mix(wc, "#ffffff", t);
    const rxR = hw + Rh * .8 + 16, ryR = Rd * SQ + Rh * 1.3 + 14, cyR = cy + Rh * .35;
    const bb = { x0: 200, x1: 200, y0: mouthY - 80 };
    const keep = ([x, y]) => { bb.x0 = Math.min(bb.x0, x); bb.x1 = Math.max(bb.x1, x); bb.y0 = Math.min(bb.y0, y); };
    const P2 = p => `${f1(p[0])} ${f1(p[1])}`;
    /* a smooth curve through points (Catmull-Rom), continuing a path that already stands at pts[0] */
    const thru = pts => {
      let d = "";
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${P2(p2)}`;
      }
      return d;
    };
    /* the top edge of one back sheet: a soft lobe along the cone's opening with a gentle ripple */
    const rim = (ex, ey, ax, ay, a0, a1, seed, K = 16) => Array.from({ length: K + 1 }, (_, k) => {
      const t = k / K, a = (a0 + (a1 - a0) * t) * D;
      const f = 1 + .025 * Math.sin(t * Math.PI * 3.4 + seed) + (rnd(seed * 31 + k) - .5) * .014;
      const p = [ex + Math.cos(a) * ax * f, ey + Math.sin(a) * ay * f]; keep(p); return p;
    });
    const inward = (pts, dd) => pts.map(([x, y], k) => { const d = typeof dd === "function" ? dd(k / (pts.length - 1)) : dd; const vx = 200 - x, vy = cy + Rh * .6 - y, L = Math.hypot(vx, vy) || 1; return [x + vx / L * d, y + vy / L * d]; });
    const down = (pts, d) => pts.map(([x, y]) => [x, y + d]);
    const band = (a, b) => { const r = [...b].reverse(); return `M${P2(a[0])}${thru(a)} L${P2(r[0])}${thru(r)}Z`; };
    const lipW = 3 + Rh * .05;
    const sheet = (pts, A, B, bulge) => {
      const o = pts[0], e = pts[pts.length - 1];
      return `M${P2(A)} Q${f1(o[0] + (A[0] - o[0]) * .22 + bulge)} ${f1((o[1] + A[1]) / 2)} ${P2(o)}${thru(pts)} Q${f1((e[0] + B[0]) / 2)} ${f1(e[1] + (B[1] - e[1]) * .3)} ${P2(B)}Z`;
    };

    /* back sheets: left and right lobes rise high and lean out, a lower one fills the middle */
    const W1 = hw + Rh * .6 + 12, AY = Rd * SQ + Rh * 1.15 + 8;
    const rimL = rim(200 - W1 * .4, cy - Rh * .1, W1 * .65, AY, 174, 290, 1), rimR = rim(200 + W1 * .4, cy - Rh * .2, W1 * .65, AY * 1.05, 366, 250, 2);
    const rimC = rim(200, cy, W1 * .58, AY * 1.0, 208, 332, 3, 12);
    const sL = sheet(rimL, [P.x - 10, P.y - 4], [P.x + 6, P.y - 40], -16);
    const sR = sheet(rimR, [P.x + 10, P.y - 4], [P.x - 6, P.y - 40], 16);
    const sC = sheet(rimC, [P.x - 24, P.y - 40], [P.x + 24, P.y - 40], 0);
    /* soft pleats fanning up from the tie, so each sheet has volume */
    const pleats = (pts, seed) => pts.filter((_, k) => k % 3 === 1).map((q, k) => {
      const dk = (rnd(seed + k) - .5) * 8, light = k % 2;
      return `<path d="M${P.x + dk * .3} ${P.y - 6} Q${f1((P.x + q[0]) / 2 + dk)} ${f1((P.y + q[1]) / 2)} ${P2(q)}" stroke="${light ? "#fff" : "#4a3d2f"}" stroke-opacity="${light ? .75 : .2}" stroke-width="${light ? 6 : 12}" fill="none" filter="url(#${u}pf)"/>`;
    }).join("");
    let sid = 0;
    /* the paper edge curls outward along part of each sheet: widest in the middle of the curl, tapering to nothing */
    const curl = (t, seed) => { const a = .1 + rnd(seed) * .15, b = .7 + rnd(seed + 1) * .25, x = (t - a) / (b - a); return x <= 0 || x >= 1 ? 0 : lipW * 1.5 * Math.pow(Math.sin(Math.PI * x), 1.4); };
    const backSheet = (d, pts, tone, cast, seed, side) => { const c = `${u}c${++sid}`; return `
      <clipPath id="${c}"><path d="${d}"/></clipPath>
      ${cast ? `<path d="${d}" fill="#3a2c22" opacity=".14" transform="translate(${cast} 3)" filter="url(#${u}soft)"/>` : ""}
      <path d="${d}" fill="url(#${u}in)"/>${tone ? `<path d="${d}" fill="${shade(.6)}" opacity="${tone}"/>` : ""}<path d="${d}" fill="url(#${u}${side})"/>
      <g clip-path="url(#${c})">${pleats(pts, seed)}
        <path d="${band(inward(pts, t => curl(t, seed) * 1.15), inward(pts, t => curl(t, seed) * 3.2 + 1))}" fill="#3a2c22" opacity=".16" filter="url(#${u}bl)"/>
        <path d="${band(inward(pts, -1), inward(pts, t => curl(t, seed)))}" fill="${lite(.7)}"/></g>${grain(d)}`; };

    /* front: two sheets wrapped round the stems, lower in the middle so the blooms show */
    const FL = [200 - hw - 8, mouthY - 18 - Rh * .3], FR = [200 + hw + 8, mouthY - 14 - Rh * .3];
    const C1 = [200 + hw * .26, mouthY + 14], C0 = [200 - hw * .14, mouthY + 9];
    const edge = (a, b, ease, seed, K = 9) => Array.from({ length: K + 1 }, (_, k) => {
      const t = k / K, e = ease(t);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * e + (k && k < K ? (rnd(seed + k) - .5) * 2.2 : 0)];
    });
    const topL = edge(FL, C1, t => 1 - (1 - t) * (1 - t), 81), topR = edge(C0, FR, t => t * t, 91);
    topL.forEach(keep); topR.forEach(keep);
    const cL = [f1(FL[0] + (P.x - tieW - FL[0]) * .26), f1((FL[1] + P.y) / 2 + 4)], cR = [f1(FR[0] + (P.x + tieW - FR[0]) * .26), f1((FR[1] + P.y) / 2 + 4)];
    const panelL = `M${P2(FL)}${thru(topL)} Q${f1(C1[0] - 6)} ${f1((C1[1] + P.y) / 2)} ${P.x + 7} ${P.y + 2} L${P.x - tieW} ${P.y + 1} Q${cL[0]} ${cL[1]} ${P2(FL)}Z`;
    const panelR = `M${P2(C0)}${thru(topR)} Q${cR[0]} ${cR[1]} ${P.x + tieW} ${P.y + 1} L${P.x - 6} ${P.y + 2}Z`;
    const cone = `M${P2(FL)} L${P2(FR)} Q${cR[0]} ${cR[1]} ${P.x + tieW} ${P.y} L${P.x - tieW} ${P.y} Q${cL[0]} ${cL[1]} ${P2(FL)}Z`;
    const crease = (p, k, light) => `<path d="M${P2(p)} Q${f1((p[0] + P.x + k) / 2 + (p[0] - P.x) * .12)} ${f1((p[1] + P.y) / 2)} ${P.x + k} ${P.y - 2}" stroke="${light ? "#fff" : "#4a3d2f"}" stroke-opacity="${light ? .6 : .11}" stroke-width="${light ? 2 : 3.2}" fill="none" filter="url(#${u}bl)"/>`;
    const creasesL = crease(topL[2], -9, 0) + crease([topL[2][0] + 3, topL[2][1] + 1], -7, 1) + crease(topL[5], -2, 0) + crease([topL[5][0] + 3, topL[5][1]], 0, 1);
    const creasesR = crease(topR[5], 5, 0) + crease([topR[5][0] - 3, topR[5][1]], 3, 1) + crease(topR[8], 10, 0);

    /* below the tie: the paper flares a little, the cut stems show beneath */
    const sk0 = P.y + 2, skB = P.y + 58 + Rh * .12;
    const skirt = `M${P.x - tieW + 3} ${sk0} Q${P.x - tieW - 3} ${sk0 + 16} ${f1(P.x - tieW * 2.7)} ${f1(skB)}${crinkle(P.x - tieW * 2.7, skB, P.x + tieW * 2.6, skB - 4, 6, 131, 9, 3.5)} Q${P.x + tieW + 3} ${sk0 + 16} ${P.x + tieW - 3} ${sk0}Z`;
    let cut = "", stemEnd = skB;
    for (let k = 0; k < 0; k++) {
      const dx = (k - 5) * tieW * .22 + (rnd(k + 700) - .5) * 3, w = 3.4 + rnd(k + 730) * 1.6;
      const x1 = P.x + dx * 1.9, y1 = skB + 12 + rnd(k + 710) * 20; stemEnd = Math.max(stemEnd, y1);
      cut += `<path d="M${f1(P.x + dx * .6)} ${P.y + 8} L${f1(x1)} ${f1(y1)}" stroke="${mix("#4f7a2c", "#7a9a4a", rnd(k + 720))}" stroke-width="${f1(w)}"/><ellipse cx="${f1(x1)}" cy="${f1(y1)}" rx="${f1(w / 2)}" ry="1.1" fill="#c3d39c"/>`;
    }

    /* the cream satin bow: a photograph, with a drawn bow kept as the fallback */
    const rw = Math.max(70, Math.min(104, Wm * .44)), rh = rw * 673 / 400, rx0 = P.x - rw * 203 / 400, ry0 = P.y - rw * 116 / 400;
    const rb = opts.ribbon || "#ece2cc", rl = mix(rb, "#ffffff", .5), rd = mix(rb, "#6b5a3e", .3), rdd = mix(rb, "#6b5a3e", .5);
    const by = P.y;
    const drawnBow = `<g transform="translate(200 ${by}) scale(1.05) translate(-200 ${-by})">
      <path d="M197 ${by + 4} C190 ${by + 30} 180 ${by + 62} 168 ${by + 96} L177 ${by + 92} L180 ${by + 102} C192 ${by + 66} 199 ${by + 30} 203 ${by + 6}Z" fill="url(#${u}rt)"/>
      <path d="M203 ${by + 4} C209 ${by + 30} 220 ${by + 60} 234 ${by + 90} L224 ${by + 88} L222 ${by + 98} C210 ${by + 64} 201 ${by + 30} 197 ${by + 6}Z" fill="url(#${u}rt)"/>
      <path d="M200 ${by + 2} C188 ${by - 24} 156 ${by - 30} 152 ${by - 9} C149 ${by + 8} 172 ${by + 13} 200 ${by + 2}Z" fill="url(#${u}rl)"/>
      <path d="M200 ${by + 2} C186 ${by - 10} 168 ${by - 13} 163 ${by - 6} C175 ${by - 8} 188 ${by - 4} 200 ${by + 2}Z" fill="${rdd}" opacity=".3"/>
      <path d="M200 ${by + 2} C212 ${by - 24} 244 ${by - 30} 248 ${by - 9} C251 ${by + 8} 228 ${by + 13} 200 ${by + 2}Z" fill="url(#${u}rl)"/>
      <path d="M200 ${by + 2} C214 ${by - 10} 232 ${by - 13} 237 ${by - 6} C225 ${by - 8} 212 ${by - 4} 200 ${by + 2}Z" fill="${rdd}" opacity=".3"/>
      <rect x="193" y="${by - 6}" width="14" height="15" rx="4" fill="url(#${u}rk)"/></g>`;
    const ribbon = `
      <path d="M${P.x - tieW - 3} ${P.y - 6} Q${P.x} ${P.y - 1} ${P.x + tieW + 3} ${P.y - 6} L${P.x + tieW + 2} ${P.y + 5} Q${P.x} ${P.y + 10} ${P.x - tieW - 2} ${P.y + 5}Z" fill="url(#${u}rb)"/>
      <ellipse cx="${P.x + 2}" cy="${P.y + 6}" rx="${f1(rw * .42)}" ry="9" fill="#3a2c22" opacity=".16" filter="url(#${u}soft)"/>
      <g display="none">${drawnBow}</g><image href="${src("ribbon")}" x="${f1(rx0)}" y="${f1(ry0)}" width="${f1(rw)}" height="${f1(rh)}" filter="url(#${u}rs)" onerror="this.previousElementSibling.removeAttribute('display');this.remove()"/>`;
    const endY = Math.max(ry0 + rh, stemEnd) + 6;

    const defs = `${DEFS}
      <filter id="${u}sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-color="#3b2030" flood-opacity=".3"/></filter>
      <filter id="${u}rs" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-color="#3a2c22" flood-opacity=".22"/></filter>
      <filter id="${u}gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .36  0 0 0 0 .32  0 0 0 0 .27  0 0 0 .42 -.15"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <radialGradient id="${u}fo"><stop offset="0" stop-color="#1f3a1c" stop-opacity=".85"/><stop offset=".7" stop-color="#2b4a24" stop-opacity=".55"/><stop offset="1" stop-color="#2b4a24" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}mg" gradientUnits="userSpaceOnUse" x1="0" y1="${mouthY - 6}" x2="0" y2="${mouthY + 34}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <mask id="${u}mk" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1400" height="1400"><rect x="-600" y="-600" width="1400" height="1400" fill="url(#${u}mg)"/><path d="${cone}" fill="#fff"/><path d="${sL}" fill="#fff"/><path d="${sR}" fill="#fff"/><path d="${sC}" fill="#fff"/></mask>
      <clipPath id="${u}cs"><path d="${skirt}"/></clipPath><clipPath id="${u}cl"><path d="${panelL}"/></clipPath><clipPath id="${u}cr"><path d="${panelR}"/></clipPath>
      <filter id="${u}soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="${u}pf" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1200" height="1200"><feGaussianBlur stdDeviation="4.5"/></filter>
      <filter id="${u}bl" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1200" height="1200"><feGaussianBlur stdDeviation="1.8"/></filter>
      <radialGradient id="${u}in" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(200 ${f1(cyR)}) scale(${f1(rxR * 1.1)} ${f1(ryR * 1.1)})"><stop offset="0" stop-color="${shade(.6)}"/><stop offset=".5" stop-color="${shade(.34)}"/><stop offset=".74" stop-color="${shade(.15)}"/><stop offset=".88" stop-color="${lite(.15)}"/><stop offset="1" stop-color="${lite(.6)}"/></radialGradient>
      <linearGradient id="${u}xl" gradientUnits="userSpaceOnUse" x1="${f1(200 - W1 * 1.05)}" y1="0" x2="200" y2="${f1(AY * .2)}"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#4a3d2f" stop-opacity=".16"/></linearGradient>
      <linearGradient id="${u}xr" gradientUnits="userSpaceOnUse" x1="${f1(200 + W1 * 1.05)}" y1="0" x2="200" y2="${f1(AY * .2)}"><stop offset="0" stop-color="#4a3d2f" stop-opacity=".1"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#4a3d2f" stop-opacity=".18"/></linearGradient>
      <linearGradient id="${u}xc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#4a3d2f" stop-opacity=".1"/></linearGradient>
      <linearGradient id="${u}pl" gradientUnits="userSpaceOnUse" x1="${f1(FL[0])}" y1="0" x2="${f1(C1[0] + 10)}" y2="0"><stop offset="0" stop-color="${lite(.6)}"/><stop offset=".55" stop-color="${wc}"/><stop offset="1" stop-color="${shade(.12)}"/></linearGradient>
      <linearGradient id="${u}pr" gradientUnits="userSpaceOnUse" x1="${f1(C0[0])}" y1="0" x2="${f1(FR[0])}" y2="0"><stop offset="0" stop-color="${shade(.22)}"/><stop offset=".55" stop-color="${shade(.13)}"/><stop offset="1" stop-color="${shade(.24)}"/></linearGradient>
      <linearGradient id="${u}vd" gradientUnits="userSpaceOnUse" x1="0" y1="${mouthY}" x2="0" y2="${P.y}"><stop offset="0" stop-color="#5a4c3c" stop-opacity="0"/><stop offset="1" stop-color="#5a4c3c" stop-opacity=".2"/></linearGradient>
      <linearGradient id="${u}sv" gradientUnits="userSpaceOnUse" x1="0" y1="${sk0}" x2="0" y2="${f1(skB)}"><stop offset="0" stop-color="#3a2c22" stop-opacity=".25"/><stop offset=".35" stop-color="#3a2c22" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(.16)}"/><stop offset=".4" stop-color="${lite(.3)}"/><stop offset="1" stop-color="${shade(.3)}"/></linearGradient>
      <linearGradient id="${u}rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rd}"/><stop offset=".45" stop-color="${rl}"/><stop offset="1" stop-color="${rd}"/></linearGradient>
      <linearGradient id="${u}rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rl}"/><stop offset=".55" stop-color="${rb}"/><stop offset="1" stop-color="${rd}"/></linearGradient>
      <linearGradient id="${u}rt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${rd}"/><stop offset=".5" stop-color="${rb}"/><stop offset="1" stop-color="${rl}"/></linearGradient>
      <linearGradient id="${u}rk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rb}"/><stop offset="1" stop-color="${rd}"/></linearGradient>`;

    function grain(d) { return `<path d="${d}" fill="#000" filter="url(#${u}gr)"/>`; }
    const back = `
      <g opacity=".22" filter="url(#${u}soft)" transform="translate(2 7)"><path d="${sC}" fill="#3a2c22"/><path d="${sL}" fill="#3a2c22"/><path d="${sR}" fill="#3a2c22"/></g>
      ${backSheet(sC, rimC, .14, 0, 11, "xc")}${backSheet(sR, rimR, .06, -4, 22, "xr")}${backSheet(sL, rimL, 0, 4, 33, "xl")}
      <ellipse cx="200" cy="${f1(mouthY - 4)}" rx="${f1(hw * .95)}" ry="${f1(Rh * .55 + 6)}" fill="${shade(.75)}" opacity=".55" filter="url(#${u}soft)"/>`;
    const front = `
      ${cut}
      <path d="${skirt}" fill="url(#${u}sk)"/>${grain(skirt)}
      <path d="${skirt}" fill="url(#${u}sv)"/>
      <g clip-path="url(#${u}cs)">${[[-1.9, 0], [-1.1, 1], [-.5, 0], [.3, 1], [.9, 0], [1.6, 1], [2.1, 0]].map(([f, l]) => `<path d="M${P.x + f * 2} ${sk0 + 4} L${f1(P.x + f * tieW)} ${f1(skB + 4)}" stroke="${l ? "#fff" : "#4a3d2f"}" stroke-opacity="${l ? .7 : .16}" stroke-width="${l ? 2.6 : 3.4}" fill="none" filter="url(#${u}bl)"/>`).join("")}</g>
      <path d="${panelR}" fill="url(#${u}pr)"/>${grain(panelR)}<path d="${panelR}" fill="url(#${u}vd)"/>
      <g clip-path="url(#${u}cr)">${creasesR}
        <path d="${band(down(topR, lipW * 1.1), down(topR, lipW * 3.4))}" fill="#3a2c22" opacity=".13" filter="url(#${u}bl)"/>
        <path d="${band(topR, down(topR, lipW * .8))}" fill="${lite(.2)}"/></g>
      <path d="${panelL}" fill="#3a2c22" opacity=".2" transform="translate(4 2)" filter="url(#${u}soft)"/>
      <path d="${panelL}" fill="url(#${u}pl)"/>${grain(panelL)}<path d="${panelL}" fill="url(#${u}vd)"/>
      <g clip-path="url(#${u}cl)">${creasesL}
        <path d="${band(down(topL, lipW * 1.1), down(topL, lipW * 3.4))}" fill="#3a2c22" opacity=".16" filter="url(#${u}bl)"/>
        <path d="${band(topL, down(topL, lipW * .8))}" fill="${lite(.45)}"/></g>`;

    const empty = N === 0 ? `<text x="200" y="${f1(cy)}" text-anchor="middle" font-family="Oswald, sans-serif" font-size="20" fill="#7b8a99">Your bouquet starts here</text>` : "";
    const top = Math.min(cy - Rd * SQ - Rh * 1.35, bb.y0);
    const half = Math.max(152, 200 - bb.x0 + 10, bb.x1 - 200 + 10, Rd * 1.1 + Rh * 1.2 + 8, hang.length ? Wm / 2 + Rh * 1.4 + 10 : 0);
    const vt = Math.floor(top - 8);
    return `<svg class="bouquet-svg" viewBox="${f1(200 - half)} ${vt} ${f1(half * 2)} ${f1(endY - vt)}" role="img" aria-label="A bouquet of ${N} flower${N === 1 ? "" : "s"}"><defs>${defs}</defs>${back}<g mask="url(#${u}mk)">${depthShade}${green}${gyp}${stems}${heads}</g>${front}${ribbon}${hangs}${empty}</svg>`;
  }

  window.TSC = window.TSC || {};
  window.TSC.flowers = { list: LIST, tiers: TIERS, head, card, cardSVG, chip, miss, src, photos: PHOTO, bouquet, defs: DEFS, tierIndex };
})();
