(function (global) {
  "use strict";

  const StockPath = (global.StockPath = global.StockPath || {});
  const ACCOUNTS_KEY = "stockpath_accounts_v1";
  const SESSION_KEY = "stockpath_session_v1";
  const THEME_KEY = "stockpath_theme_v1";
  const USER_PREFIX = "stockpath_user_";

  let serverApiAvailable = false;
  let syncTimer = null;

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  StockPath.formatINR = function (amount) {
    const num = Number(amount) || 0;
    return inrFormatter.format(num);
  };

  StockPath.escapeHtml = function (str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  function hashPassword(password) {
    const input = "sp_india_2026:" + String(password || "");
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function buildInitialMarketState() {
    const market = {};
    (StockPath.DATA.SIM_STOCKS || []).forEach((s) => {
      market[s.symbol] = {
        price: s.price,
        history: s.history.slice()
      };
    });
    return market;
  }

  function getThemePreference() {
    try {
      const saved = global.localStorage.getItem(THEME_KEY);
      return saved === "dark" ? "dark" : "light";
    } catch (_err) {
      return "light";
    }
  }

  function setThemePreference(theme) {
    try {
      global.localStorage.setItem(THEME_KEY, theme === "dark" ? "dark" : "light");
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function createDefaultState(name) {
    return {
      learnerName: name || "Rohan Sharma",
      completedLessons: [],
      quizResults: {},
      notes: {},
      activeLessonId: "m1-l1",
      portfolio: {
        startingCash: 100000,
        cash: 100000,
        positions: {},
        trades: [],
        market: buildInitialMarketState()
      }
    };
  }

  function loadAccounts() {
    let accounts = {};
    try {
      const raw = global.localStorage.getItem(ACCOUNTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") accounts = parsed;
      }
    } catch (_err) {
      accounts = {};
    }

    const demoEmail = "rohan@stockpath.in";
    if (!accounts[demoEmail]) {
      accounts[demoEmail] = {
        name: "Rohan Sharma",
        email: demoEmail,
        passwordHash: hashPassword("Nifty@123"),
        level: "Beginner",
        createdAt: new Date().toISOString()
      };
      saveAccounts(accounts);
    }
    return accounts;
  }

  function saveAccounts(accounts) {
    try {
      global.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function getActiveSession() {
    let email = null;
    try {
      email = global.sessionStorage.getItem(SESSION_KEY) || global.localStorage.getItem(SESSION_KEY);
    } catch (_err) {
      email = null;
    }
    if (!email) return null;
    const accounts = loadAccounts();
    return accounts[normalizeEmail(email)] || null;
  }

  function persistSession(email, remember) {
    const clean = normalizeEmail(email);
    try {
      global.sessionStorage.setItem(SESSION_KEY, clean);
      if (remember) {
        global.localStorage.setItem(SESSION_KEY, clean);
      } else {
        global.localStorage.removeItem(SESSION_KEY);
      }
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function signOut() {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
      global.localStorage.removeItem(SESSION_KEY);
    } catch (_err) {
      // Ignore storage errors
    }
    if (serverApiAvailable) {
      apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
  }

  function registerAccount({ name, email, password, level }) {
    const cleanName = String(name || "").trim();
    const cleanEmail = normalizeEmail(email);
    if (cleanName.length < 2) {
      return { ok: false, error: "Please enter your full name (at least 2 characters)." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (String(password || "").length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const accounts = loadAccounts();
    if (accounts[cleanEmail]) {
      return { ok: false, error: "This email is already registered. Please sign in instead." };
    }

    const account = {
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      level: level || "Beginner",
      createdAt: new Date().toISOString()
    };
    accounts[cleanEmail] = account;
    saveAccounts(accounts);

    saveLocalState(createDefaultState(cleanName), cleanEmail);
    persistSession(cleanEmail, true);
    return { ok: true, account };
  }

  function authenticate(email, password, remember) {
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail || !password) {
      return { ok: false, error: "Please enter both email and password." };
    }
    const accounts = loadAccounts();
    const account = accounts[cleanEmail];
    if (!account || account.passwordHash !== hashPassword(password)) {
      return { ok: false, error: "Incorrect email or password." };
    }
    persistSession(cleanEmail, remember !== false);
    return { ok: true, account };
  }

  function updateAccountName(email, newName) {
    const cleanEmail = normalizeEmail(email);
    const accounts = loadAccounts();
    if (accounts[cleanEmail] && newName) {
      accounts[cleanEmail].name = String(newName).trim();
      saveAccounts(accounts);
    }
  }

  function loadState(email, fallbackName) {
    const defaults = createDefaultState(fallbackName);
    if (!email) return defaults;
    try {
      const raw = global.localStorage.getItem(USER_PREFIX + normalizeEmail(email));
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, defaults, parsed);
      merged.completedLessons = Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [];
      merged.quizResults = parsed.quizResults && typeof parsed.quizResults === "object" ? parsed.quizResults : {};
      merged.notes = parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {};

      const defPort = defaults.portfolio;
      const rawPort = parsed.portfolio && typeof parsed.portfolio === "object" ? parsed.portfolio : {};
      merged.portfolio = {
        startingCash: 100000,
        cash: typeof rawPort.cash === "number" ? rawPort.cash : defPort.cash,
        positions: rawPort.positions && typeof rawPort.positions === "object" ? rawPort.positions : {},
        trades: Array.isArray(rawPort.trades) ? rawPort.trades : [],
        market: Object.assign({}, defPort.market, rawPort.market || {})
      };
      return merged;
    } catch (_err) {
      return defaults;
    }
  }

  function saveLocalState(state, email) {
    if (!email) return;
    try {
      global.localStorage.setItem(USER_PREFIX + normalizeEmail(email), JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function saveState(state, email) {
    saveLocalState(state, email);
    if (serverApiAvailable && email) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        apiFetch("/api/progress", {
          method: "PUT",
          body: JSON.stringify(state)
        }).catch(() => {});
      }, 250);
    }
  }

  function resetState(email, fallbackName) {
    const fresh = createDefaultState(fallbackName);
    saveLocalState(fresh, email);
    if (serverApiAvailable && email) {
      apiFetch("/api/progress/reset", { method: "POST" }).catch(() => {});
    }
    return fresh;
  }

  // =========================================================
  // Optional Node.js REST API Integration (when served by server.js)
  // =========================================================

  async function apiFetch(url, options = {}) {
    const res = await global.fetch(url, Object.assign({
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" }
    }, options));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function detectServerApi() {
    if (!global.location || !global.location.protocol.startsWith("http") || typeof global.fetch !== "function") {
      serverApiAvailable = false;
      return false;
    }
    try {
      const data = await apiFetch("/api/health", { method: "GET" });
      serverApiAvailable = Boolean(data && data.status === "ok");
    } catch (_err) {
      serverApiAvailable = false;
    }
    return serverApiAvailable;
  }

  function cacheAccount(account, progress) {
    if (!account || !account.email) return;
    const accounts = loadAccounts();
    accounts[normalizeEmail(account.email)] = Object.assign(accounts[normalizeEmail(account.email)] || {}, account);
    saveAccounts(accounts);
    if (progress) saveLocalState(progress, account.email);
  }

  async function loginWithBackend(email, password, remember) {
    if (!serverApiAvailable) return authenticate(email, password, remember);
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, remember })
      });
      cacheAccount(data.account, data.progress);
      persistSession(data.account.email, remember !== false);
      return { ok: true, account: data.account, progress: data.progress };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async function registerWithBackend(payload) {
    if (!serverApiAvailable) return registerAccount(payload);
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      cacheAccount(data.account, data.progress);
      persistSession(data.account.email, true);
      return { ok: true, account: data.account, progress: data.progress };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async function restoreServerSession() {
    if (!serverApiAvailable) return getActiveSession();
    try {
      const me = await apiFetch("/api/auth/me", { method: "GET" });
      const prog = await apiFetch("/api/progress", { method: "GET" });
      cacheAccount(me.account, prog.progress);
      persistSession(me.account.email, true);
      return me.account;
    } catch (_err) {
      return null;
    }
  }

  StockPath.Storage = {
    getActiveSession,
    registerAccount,
    authenticate,
    signOut,
    updateAccountName,
    getThemePreference,
    setThemePreference,
    loadState,
    saveState,
    resetState,
    createDefaultState,
    detectServerApi,
    loginWithBackend,
    registerWithBackend,
    restoreServerSession,
    isServerApiActive: () => serverApiAvailable
  };
})(window);
