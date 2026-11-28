/* The Science Class: data layer.
 *
 * Every read and write in the app goes through TSC.store. This version keeps
 * everything in localStorage on ONE device (demo mode). To move to a real
 * backend (for example Supabase), replace the functions in `local` below with
 * calls to the backend and keep the same names, arguments and return shapes.
 * All functions return Promises so a network backend can drop in unchanged.
 *
 * Personal data kept: display name, grade, and a hashed password. Nothing else.
 */
(function () {
  "use strict";
  const NS = "tsc.v1.";
  const mem = {};
  let memOnly = false; /* preview pages run on an in-memory demo class and never touch storage */
  const ls = {
    get(k, d) {
      if (memOnly) return k in mem ? mem[k] : d;
      try { const v = localStorage.getItem(NS + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set(k, v) { mem[k] = v; if (memOnly) return; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* private mode: memory only */ } },
    del(k) { delete mem[k]; if (memOnly) return; try { localStorage.removeItem(NS + k); } catch (e) {} }
  };

  async function hash(text) {
    const s = "tsc-salt:" + text;
    try {
      if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) {}
    let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return "d" + (h >>> 0).toString(16);
  }
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const norm = n => String(n || "").trim().replace(/\s+/g, " ");
  const monthKey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  /* Built-in admin. The password lives in this file because accounts are stored in the browser, not on a server. */
  const ADMIN_NAME = "Admin";
  const ADMIN_PASSWORD = "science10";

  /* ---------- localStorage implementation ---------- */
  const local = {
    mode: "local-demo",

    async signUp({ displayName, grade, password, role }) {
      displayName = norm(displayName);
      if (displayName.length < 2) throw new Error("Pick a display name with at least 2 letters.");
      if (displayName.toLowerCase() === ADMIN_NAME.toLowerCase()) throw new Error("That name is reserved. Pick another display name.");
      if (!password || password.length < 4) throw new Error("Use a password with at least 4 characters.");
      const users = ls.get("users", []);
      if (users.some(u => u.displayName.toLowerCase() === displayName.toLowerCase()))
        throw new Error("That name is taken on this device. Try adding a number or a nickname.");
      const user = { id: uid(), displayName, grade: grade || "10", role: role || "student", created: Date.now(), avatar: Math.floor(Math.random() * 6) };
      users.push(user); ls.set("users", users);
      const pw = ls.get("pw", {}); pw[user.id] = await hash(password); ls.set("pw", pw);
      ls.set("session", user.id);
      return user;
    },

    async logIn({ displayName, password }) {
      const name = norm(displayName).toLowerCase();
      const users = ls.get("users", []);
      const u = users.find(x => x.builtin && x.displayName.toLowerCase() === name)
        || users.find(x => x.displayName.toLowerCase() === name);
      if (!u) throw new Error("No account with that name on this device. Check the spelling or sign up.");
      const pw = ls.get("pw", {});
      if (pw[u.id] !== await hash(password)) throw new Error("That password does not match. Try again.");
      ls.set("session", u.id);
      return u;
    },

    async logOut() { ls.del("session"); },

    async currentUser() {
      const id = ls.get("session", null); if (!id) return null;
      return ls.get("users", []).find(u => u.id === id) || null;
    },

    async updateProfile(userId, patch) {
      const users = ls.get("users", []);
      const u = users.find(x => x.id === userId); if (!u) throw new Error("Account not found.");
      if (patch.displayName != null) {
        const n = norm(patch.displayName);
        if (u.builtin) {
          if (n.toLowerCase() !== u.displayName.toLowerCase()) throw new Error("The admin name stays Admin.");
        } else {
          if (n.length < 2) throw new Error("Pick a display name with at least 2 letters.");
          if (n.toLowerCase() === ADMIN_NAME.toLowerCase()) throw new Error("That name is reserved. Pick another display name.");
          if (users.some(x => x.id !== userId && x.displayName.toLowerCase() === n.toLowerCase())) throw new Error("That name is taken on this device.");
          u.displayName = n;
        }
      }
      if (patch.grade != null) u.grade = String(patch.grade);
      if (patch.avatar != null) u.avatar = patch.avatar;
      ls.set("users", users); return u;
    },

    async teacherExists() { return ls.get("users", []).some(u => u.role === "teacher"); },

    /* Creates the admin account on this device so the admin log in always works. */
    async ensureAdmin() {
      if (memOnly) return null;
      const users = ls.get("users", []);
      let u = users.find(x => x.id === "admin");
      if (!u) {
        u = { id: "admin", displayName: ADMIN_NAME, grade: "10", role: "teacher", created: Date.now(), avatar: 3, builtin: true };
        users.push(u);
        ls.set("users", users);
      }
      const pw = ls.get("pw", {});
      pw[u.id] = await hash(ADMIN_PASSWORD);
      ls.set("pw", pw);
      return u;
    },

    /* progress: { [lessonId]: { notes:{done,pct}, short:{done}, past:{done,revealed}, bank:{done,...}, flash:{boxes:{}, done}, game:{best, plays}, quiz:{best, last, attempts} } } */
    async getProgress(userId) { return ls.get("progress." + userId, {}); },
    async savePart(userId, lessonId, part, data) {
      const all = ls.get("progress." + userId, {});
      all[lessonId] = all[lessonId] || {};
      all[lessonId][part] = Object.assign({}, all[lessonId][part] || {}, data, { at: Date.now() });
      ls.set("progress." + userId, all);
      return all[lessonId][part];
    },

    /* rewards: { flowers:[{id, reason, at}], stickers:[{id, at}], badges:[{id, at}], points:{[month]:n} } */
    async getRewards(userId) { return ls.get("rewards." + userId, { flowers: [], stickers: [], badges: [], points: {} }); },
    async addReward(userId, kind, item) {
      const r = await local.getRewards(userId);
      r[kind] = r[kind] || [];
      r[kind].push(Object.assign({ at: Date.now() }, item));
      ls.set("rewards." + userId, r); return r;
    },
    async addPoints(userId, n) {
      const r = await local.getRewards(userId);
      const m = monthKey(); r.points = r.points || {}; r.points[m] = (r.points[m] || 0) + n;
      ls.set("rewards." + userId, r); return r.points[m];
    },

    async logActivity(userId, text) {
      const a = ls.get("activity", []); a.unshift({ userId, text, at: Date.now() });
      ls.set("activity", a.slice(0, 200));
    },
    async recentActivity(limit = 20) { return ls.get("activity", []).slice(0, limit); },

    /* teacher views */
    async listStudents() {
      const users = ls.get("users", []).filter(u => u.role === "student");
      return Promise.all(users.map(async u => ({ user: u, progress: await local.getProgress(u.id), rewards: await local.getRewards(u.id) })));
    },
    async leaderboard(month = monthKey()) {
      const rows = await local.listStudents();
      return rows.map(r => ({ user: r.user, points: (r.rewards.points || {})[month] || 0 }))
        .sort((a, b) => b.points - a.points);
    },
    async listAnnouncements() { return ls.get("announcements", []); },
    async postAnnouncement(authorId, text) {
      text = String(text || "").trim(); if (!text) throw new Error("Write something before posting.");
      const a = ls.get("announcements", []); a.unshift({ id: uid(), authorId, text, at: Date.now() });
      ls.set("announcements", a); return a[0];
    },
    async deleteAnnouncement(id) { ls.set("announcements", ls.get("announcements", []).filter(a => a.id !== id)); },

    /* used only by preview pages: seed a demo class in memory */
    _seed(data) { memOnly = true; Object.keys(data).forEach(k => { mem[k] = data[k]; }); },
    _monthKey: monthKey
  };

  /* When the page is served with the class API, every phone shares one class.
     Opening the file directly, or the sample class, stays on this browser. */
  const TOKEN = "tsc.v1.token";
  let API = "";
  let remoteOn = false;
  let decided = false;
  function authToken() { try { return localStorage.getItem(TOKEN) || ""; } catch (e) { return ""; } }
  function setAuthToken(t) { try { if (t) localStorage.setItem(TOKEN, t); else localStorage.removeItem(TOKEN); } catch (e) {} }
  async function ready() {
    if (memOnly || decided) return;
    decided = true;
    const base = window.TSC_API || (location.protocol !== "file:" ? location.origin + "/api" : "");
    if (!base) return;
    try {
      const r = await fetch(base + "/health", { cache: "no-store" });
      if (r.ok) { API = base; remoteOn = true; }
    } catch (e) {}
  }
  async function call(op, args) {
    const headers = { "Content-Type": "application/json" };
    const t = authToken();
    if (t) headers.Authorization = "Bearer " + t;
    let r, data;
    try {
      r = await fetch(API, { method: "POST", headers, body: JSON.stringify({ op, args: args || {} }) });
      data = await r.json();
    } catch (e) { throw new Error("Could not reach the class. Check your connection and try again."); }
    if (!r.ok || data.error) throw new Error(data.error || "Could not reach the class.");
    if (Object.prototype.hasOwnProperty.call(data, "token")) setAuthToken(data.token || "");
    return data.result;
  }
  const remote = {
    ensureAdmin: () => call("ensureAdmin"),
    teacherExists: () => call("teacherExists"),
    signUp: body => call("signUp", body),
    logIn: body => call("logIn", body),
    logOut: async () => { try { await call("logOut"); } finally { setAuthToken(""); } },
    currentUser: () => call("currentUser"),
    updateProfile: (userId, patch) => call("updateProfile", Object.assign({ userId }, patch)),
    getProgress: userId => call("getProgress", { userId }),
    savePart: (userId, lessonId, part, data) => call("savePart", { userId, lessonId, part, data }),
    getRewards: userId => call("getRewards", { userId }),
    addReward: (userId, kind, item) => call("addReward", { userId, kind, item }),
    addPoints: (userId, n) => call("addPoints", { userId, n }),
    logActivity: (userId, text) => call("logActivity", { userId, text }),
    recentActivity: limit => call("recentActivity", { limit }),
    listStudents: () => call("listStudents"),
    leaderboard: month => call("leaderboard", { month }),
    listAnnouncements: () => call("listAnnouncements"),
    postAnnouncement: (authorId, text) => call("postAnnouncement", { authorId, text }),
    deleteAnnouncement: id => call("deleteAnnouncement", { id })
  };

  const store = new Proxy(local, {
    get(target, prop) {
      if (prop === "mode") return remoteOn && !memOnly ? "class" : "local-demo";
      const value = target[prop];
      if (prop === "_seed" || prop === "_monthKey" || typeof value !== "function") return value;
      return async function (...args) {
        await ready();
        if (remoteOn && !memOnly && remote[prop]) return remote[prop](...args);
        return value.apply(target, args);
      };
    }
  });

  window.TSC = window.TSC || {};
  window.TSC.store = store;
})();
