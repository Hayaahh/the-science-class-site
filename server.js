/* Shared class store plus the static site.
   Accounts, progress and announcements live in one file so every phone sees the same class.
   The admin password is the same one the site already shows in store.js. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const DATA = process.env.DATA_PATH || path.join(ROOT, ".class-data", "class.json");
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_NAME = "Admin";
const ADMIN_PASSWORD = "science10";
const PARTS = ["notes", "short", "past", "bank", "flash", "game", "quiz"];
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const hash = text => crypto.createHash("sha256").update("tsc-salt:" + text).digest("hex");
const uid = () => crypto.randomBytes(6).toString("hex");
const norm = n => String(n || "").trim().replace(/\s+/g, " ");
const monthKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
const pub = u => u && { id: u.id, displayName: u.displayName, grade: u.grade, role: u.role, created: u.created, avatar: u.avatar, builtin: !!u.builtin };

let db = { users: [], pw: {}, sessions: {}, progress: {}, rewards: {}, activity: [], announcements: [] };

function load() {
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(DATA, "utf8"))); }
  catch (e) { /* first run */ }
  db.users = db.users || [];
  db.pw = db.pw || {};
  db.sessions = db.sessions || {};
  db.progress = db.progress || {};
  db.rewards = db.rewards || {};
  db.activity = db.activity || [];
  db.announcements = db.announcements || [];
  let u = db.users.find(x => x.id === "admin");
  if (!u) {
    u = { id: "admin", displayName: ADMIN_NAME, grade: "10", role: "teacher", created: Date.now(), avatar: 3, builtin: true };
    db.users.push(u);
  }
  u.displayName = ADMIN_NAME;
  u.role = "teacher";
  u.builtin = true;
  db.pw[u.id] = hash(ADMIN_PASSWORD);
  persist();
}
function persist() {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  const tmp = DATA + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DATA);
}

let queue = Promise.resolve();
function exclusive(fn) {
  const job = queue.then(() => fn());
  queue = job.then(() => {}, () => {});
  return job;
}

function userById(id) { return db.users.find(u => u.id === id) || null; }
function sessionUser(token) {
  if (!token) return null;
  const s = db.sessions[token];
  if (!s || s.exp < Date.now()) { if (s) delete db.sessions[token]; return null; }
  return userById(s.userId);
}
function must(user) { if (!user) throw new Error("Log in again."); return user; }
function self(user, userId) { must(user); if (user.id !== userId) throw new Error("That belongs to another account."); }
function teacher(user) { must(user); if (user.role !== "teacher") throw new Error("Only the admin can do that."); }
function blankRewards() { return { flowers: [], stickers: [], badges: [], points: {} }; }

const ops = {
  ensureAdmin() { return true; },
  teacherExists() { return db.users.some(u => u.role === "teacher"); },
  signUp(args) {
    const displayName = norm(args.displayName);
    if (displayName.length < 2) throw new Error("Pick a display name with at least 2 letters.");
    if (displayName.toLowerCase() === ADMIN_NAME.toLowerCase()) throw new Error("That name is reserved. Pick another display name.");
    if (!args.password || String(args.password).length < 4) throw new Error("Use a password with at least 4 characters.");
    if (db.users.some(u => u.displayName.toLowerCase() === displayName.toLowerCase()))
      throw new Error("That name is taken. Try adding a number or a nickname.");
    const user = { id: uid(), displayName, grade: String(args.grade || "10"), role: "student", created: Date.now(), avatar: Math.floor(Math.random() * 6), builtin: false };
    db.users.push(user);
    db.pw[user.id] = hash(String(args.password));
    const token = crypto.randomBytes(24).toString("hex");
    db.sessions[token] = { userId: user.id, exp: Date.now() + 30 * 864e5 };
    return { result: pub(user), token };
  },
  logIn(args) {
    const name = norm(args.displayName).toLowerCase();
    const u = db.users.find(x => x.builtin && x.displayName.toLowerCase() === name)
      || db.users.find(x => x.displayName.toLowerCase() === name);
    if (!u) throw new Error("No account with that name. Check the spelling or sign up.");
    if (db.pw[u.id] !== hash(String(args.password || ""))) throw new Error("That password does not match. Try again.");
    const token = crypto.randomBytes(24).toString("hex");
    db.sessions[token] = { userId: u.id, exp: Date.now() + 30 * 864e5 };
    return { result: pub(u), token };
  },
  logOut(_args, user, token) {
    if (token) delete db.sessions[token];
    return { result: true, token: null };
  },
  currentUser(_args, user) { return pub(user); },
  updateProfile(args, user) {
    must(user);
    if (args.displayName != null) {
      const n = norm(args.displayName);
      if (user.builtin) {
        if (n.toLowerCase() !== user.displayName.toLowerCase()) throw new Error("The admin name stays Admin.");
      } else {
        if (n.length < 2) throw new Error("Pick a display name with at least 2 letters.");
        if (n.toLowerCase() === ADMIN_NAME.toLowerCase()) throw new Error("That name is reserved. Pick another display name.");
        if (db.users.some(x => x.id !== user.id && x.displayName.toLowerCase() === n.toLowerCase())) throw new Error("That name is taken.");
        user.displayName = n;
      }
    }
    if (args.grade != null && user.role === "student") user.grade = String(args.grade);
    if (args.avatar != null) user.avatar = Math.max(0, Math.min(5, Number(args.avatar) || 0));
    return pub(user);
  },
  getProgress(args, user) {
    self(user, args.userId);
    return db.progress[user.id] || {};
  },
  savePart(args, user) {
    self(user, args.userId);
    if (user.role !== "student") throw new Error("Only a student saves lesson progress.");
    if (!/^p\d+-u\d{2}$/.test(args.lessonId || "")) throw new Error("Unknown lesson.");
    if (!PARTS.includes(args.part)) throw new Error("Unknown lesson part.");
    const data = args.data && typeof args.data === "object" ? args.data : {};
    const all = db.progress[user.id] = db.progress[user.id] || {};
    all[args.lessonId] = all[args.lessonId] || {};
    all[args.lessonId][args.part] = Object.assign({}, all[args.lessonId][args.part] || {}, data, { at: Date.now() });
    return all[args.lessonId][args.part];
  },
  getRewards(args, user) {
    self(user, args.userId);
    return db.rewards[user.id] || blankRewards();
  },
  addReward(args, user) {
    self(user, args.userId);
    if (!["flowers", "stickers", "badges"].includes(args.kind)) throw new Error("Unknown reward.");
    const r = db.rewards[user.id] = db.rewards[user.id] || blankRewards();
    r[args.kind] = r[args.kind] || [];
    const item = args.item && typeof args.item === "object" ? args.item : {};
    r[args.kind].push(Object.assign({ at: Date.now() }, { id: item.id, reason: item.reason, name: item.name }));
    return r;
  },
  addPoints(args, user) {
    self(user, args.userId);
    const n = Math.round(Number(args.n) || 0);
    if (n <= 0 || n > 10000) throw new Error("Those points cannot be added.");
    const r = db.rewards[user.id] = db.rewards[user.id] || blankRewards();
    const m = monthKey();
    r.points = r.points || {};
    r.points[m] = (r.points[m] || 0) + n;
    return r.points[m];
  },
  logActivity(args, user) {
    self(user, args.userId);
    const text = String(args.text || "").trim().slice(0, 200);
    if (!text) return true;
    db.activity.unshift({ userId: user.id, text, at: Date.now() });
    db.activity = db.activity.slice(0, 200);
    return true;
  },
  recentActivity(args, user) {
    teacher(user);
    const limit = Math.max(1, Math.min(50, Number(args.limit) || 20));
    return db.activity.slice(0, limit);
  },
  listStudents(_args, user) {
    teacher(user);
    return db.users.filter(u => u.role === "student").map(u => ({
      user: pub(u),
      progress: db.progress[u.id] || {},
      rewards: db.rewards[u.id] || blankRewards()
    }));
  },
  leaderboard(args) {
    const month = /^\d{4}-\d{2}$/.test(args.month || "") ? args.month : monthKey();
    return db.users.filter(u => u.role === "student").map(u => ({
      user: pub(u),
      points: ((db.rewards[u.id] || {}).points || {})[month] || 0
    })).sort((a, b) => b.points - a.points);
  },
  listAnnouncements() { return db.announcements; },
  postAnnouncement(args, user) {
    teacher(user);
    const text = String(args.text || "").trim();
    if (!text) throw new Error("Write something before posting.");
    if (text.length > 400) throw new Error("Keep the announcement under 400 characters.");
    const a = { id: uid(), authorId: user.id, text, at: Date.now() };
    db.announcements.unshift(a);
    return a;
  },
  deleteAnnouncement(args, user) {
    teacher(user);
    db.announcements = db.announcements.filter(a => a.id !== args.id);
    return true;
  }
};

function send(res, code, body, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": origin || "*",
    "Vary": "Origin",
    "Cache-Control": "no-store"
  };
  res.writeHead(code, headers);
  res.end(JSON.stringify(body));
}

function serveStatic(req, res) {
  const url = new URL(req.url, "http://localhost");
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  rel = rel.replace(/^\/+/, "");
  if (!rel || rel.includes("\0") || rel.split("/").some(p => p === ".." || p.startsWith("."))) {
    res.writeHead(404); res.end("Not found"); return;
  }
  const file = path.resolve(ROOT, rel);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(404); res.end("Not found"); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=300"
    });
    res.end(buf);
  });
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin || "";
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    });
    res.end();
    return;
  }
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/api/health") return send(res, 200, { ok: true }, origin);
  if (req.method === "POST" && url.pathname === "/api") {
    let raw = "";
    req.on("data", c => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on("end", () => {
      exclusive(async () => {
        let body = {};
        try { body = JSON.parse(raw || "{}"); } catch (e) { send(res, 400, { error: "That request was not valid." }, origin); return; }
        const op = ops[body.op];
        if (!op) { send(res, 400, { error: "Unknown request." }, origin); return; }
        const header = String(req.headers.authorization || "");
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        const user = sessionUser(token);
        try {
          const out = await op(body.args || {}, user, token);
          persist();
          if (out && Object.prototype.hasOwnProperty.call(out, "token")) send(res, 200, { result: out.result, token: out.token }, origin);
          else send(res, 200, { result: out }, origin);
        } catch (e) {
          send(res, 400, { error: e.message || "Something went wrong." }, origin);
        }
      }).catch(e => send(res, 500, { error: "The class store failed." }, origin));
    });
    return;
  }
  if (req.method === "GET") return serveStatic(req, res);
  res.writeHead(404); res.end("Not found");
});

load();
server.listen(PORT, () => console.log("The Science Class listening on " + PORT));
