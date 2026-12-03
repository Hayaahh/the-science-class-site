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

  /* Streak days are Tuesday and Friday on the Asia/Colombo calendar, not the device clock. */
  const STREAK_WEEKDAYS = [2, 5];
  const WEEKDAY_NAME = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function colomboKey(d) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
    const g = type => parts.find(p => p.type === type).value;
    return g("year") + "-" + g("month").padStart(2, "0") + "-" + g("day").padStart(2, "0");
  }
  const weekdayOfKey = key => { const [y, m, d] = key.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const shiftKey = (key, days) => {
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
  };
  const dayGap = (a, b) => {
    const [y1, m1, d1] = a.split("-").map(Number), [y2, m2, d2] = b.split("-").map(Number);
    return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  };
  /* A missed streak day is a Tuesday or Friday strictly after the last check-in and strictly before today. */
  function missedStreakDay(last, today) {
    if (!last || last >= today) return false;
    if (dayGap(last, today) >= 7) return true;
    for (let k = shiftKey(last, 1); k < today; k = shiftKey(k, 1)) {
      if (STREAK_WEEKDAYS.includes(weekdayOfKey(k))) return true;
    }
    return false;
  }
  function nextStreakName(today, checkedToday) {
    const wd = weekdayOfKey(today);
    const start = STREAK_WEEKDAYS.includes(wd) && !checkedToday ? 0 : 1;
    for (let i = start; i < start + 7; i++) {
      const n = (wd + i) % 7;
      if (STREAK_WEEKDAYS.includes(n)) return WEEKDAY_NAME[n];
    }
    return "Tuesday";
  }
  function storedStreak(userId) {
    const s = ls.get("streak." + userId, {}) || {};
    const current = Math.max(0, Math.floor(+s.current || 0));
    const best = Math.max(current, Math.floor(+s.best || 0));
    const last = typeof s.last === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.last) ? s.last : null;
    return { current, best, last };
  }
  function streakView(s, now) {
    const today = colomboKey(now);
    return { current: s.current, best: s.best, last: s.last, next: nextStreakName(today, s.last === today) };
  }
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

    /* streak: { current, best, last }. last is the Colombo date (YYYY-MM-DD) of the last Tuesday or Friday visit. best never falls. */
    async getStreak(userId, now = new Date()) { return streakView(storedStreak(userId), now); },
    async recordStreak(userId, now = new Date()) {
      const s = storedStreak(userId);
      const today = colomboKey(now);
      let checkedIn = false, changed = false;
      if (missedStreakDay(s.last, today) && s.current !== 0) { s.current = 0; changed = true; }
      if (STREAK_WEEKDAYS.includes(weekdayOfKey(today)) && s.last !== today) {
        s.current += 1;
        s.last = today;
        if (s.current > s.best) s.best = s.current;
        checkedIn = true;
        changed = true;
      }
      if (changed) ls.set("streak." + userId, { current: s.current, best: s.best, last: s.last });
      return Object.assign(streakView(s, now), { checkedIn });
    },

    async logActivity(userId, text) {
      const a = ls.get("activity", []); a.unshift({ userId, text, at: Date.now() });
      ls.set("activity", a.slice(0, 200));
    },
    async recentActivity(limit = 20) { return ls.get("activity", []).slice(0, limit); },

    /* teacher views */
    async listStudents() {
      const users = ls.get("users", []).filter(u => u.role === "student");
      return Promise.all(users.map(async u => ({ user: u, progress: await local.getProgress(u.id), rewards: await local.getRewards(u.id), streak: await local.getStreak(u.id) })));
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

  window.TSC = window.TSC || {};
  window.TSC.store = local;
})();
