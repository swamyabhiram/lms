"use strict";

const db = require("./db");
const User = require("./User");
const Curriculum = require("./Curriculum");

const COLLECTION = "progress";

function getStartingCash() {
  const envCash = Number(process.env.INITIAL_VIRTUAL_CASH);
  return Number.isFinite(envCash) && envCash > 0 ? envCash : 100000;
}

function buildInitialMarketState() {
  const market = {};
  Curriculum.getSimStocks().forEach((s) => {
    market[s.symbol] = {
      price: s.price,
      history: s.history.slice()
    };
  });
  return market;
}

function createDefaultProgress(name) {
  const startingCash = getStartingCash();
  return {
    learnerName: name || "Rohan Sharma",
    completedLessons: [],
    quizResults: {},
    notes: {},
    activeLessonId: "m1-l1",
    portfolio: {
      startingCash,
      cash: startingCash,
      positions: {},
      trades: [],
      market: buildInitialMarketState()
    },
    updatedAt: new Date().toISOString()
  };
}

function sanitizeProgress(raw, fallbackName) {
  const defaults = createDefaultProgress(fallbackName);
  if (!raw || typeof raw !== "object") return defaults;

  const merged = Object.assign({}, defaults, raw);
  merged.completedLessons = Array.isArray(raw.completedLessons) ? raw.completedLessons : [];
  merged.quizResults = raw.quizResults && typeof raw.quizResults === "object" ? raw.quizResults : {};
  merged.notes = raw.notes && typeof raw.notes === "object" ? raw.notes : {};

  const rawPort = raw.portfolio && typeof raw.portfolio === "object" ? raw.portfolio : {};
  merged.portfolio = {
    startingCash: defaults.portfolio.startingCash,
    cash: typeof rawPort.cash === "number" ? rawPort.cash : defaults.portfolio.cash,
    positions: rawPort.positions && typeof rawPort.positions === "object" ? rawPort.positions : {},
    trades: Array.isArray(rawPort.trades) ? rawPort.trades : [],
    market: Object.assign({}, defaults.portfolio.market, rawPort.market || {})
  };
  return merged;
}

async function getByEmailMySQL(email, fallbackName) {
  const user = await User.findByEmail(email);
  if (!user) return createDefaultProgress(fallbackName);

  const pool = db.getPool();
  const [stateRows] = await pool.query(
    "SELECT learner_name, active_lesson_id, starting_cash, virtual_cash, market_json, updated_at FROM user_state WHERE user_id = ?",
    [user.id]
  );

  if (stateRows.length === 0) {
    const def = createDefaultProgress(user.name || fallbackName);
    await pool.query(
      "INSERT INTO user_state (user_id, learner_name, active_lesson_id, starting_cash, virtual_cash, market_json) VALUES (?, ?, ?, ?, ?, ?)",
      [user.id, def.learnerName, def.activeLessonId, def.portfolio.startingCash, def.portfolio.cash, JSON.stringify(def.portfolio.market)]
    );
    return def;
  }

  const st = stateRows[0];
  const [lessonRows] = await pool.query("SELECT lesson_id FROM lesson_completions WHERE user_id = ?", [user.id]);
  const [quizRows] = await pool.query("SELECT quiz_id, score, total, pct, passed FROM quiz_results WHERE user_id = ?", [user.id]);
  const [noteRows] = await pool.query("SELECT lesson_id, note_text FROM lesson_notes WHERE user_id = ?", [user.id]);
  const [holdingRows] = await pool.query("SELECT symbol, shares, avg_cost FROM paper_holdings WHERE user_id = ?", [user.id]);
  const [tradeRows] = await pool.query(
    "SELECT side, symbol, shares, price, total, executed_at FROM paper_trades WHERE user_id = ? ORDER BY id DESC LIMIT 50",
    [user.id]
  );

  const quizResults = {};
  quizRows.forEach((r) => {
    quizResults[r.quiz_id] = { score: r.score, total: r.total, pct: r.pct, passed: Boolean(r.passed) };
  });

  const notes = {};
  noteRows.forEach((r) => {
    notes[r.lesson_id] = r.note_text;
  });

  const positions = {};
  holdingRows.forEach((r) => {
    positions[r.symbol] = { shares: r.shares, avgCost: Number(r.avg_cost) };
  });

  const market = typeof st.market_json === "string" ? JSON.parse(st.market_json) : st.market_json;

  return sanitizeProgress({
    learnerName: st.learner_name,
    activeLessonId: st.active_lesson_id,
    completedLessons: lessonRows.map((r) => r.lesson_id),
    quizResults,
    notes,
    portfolio: {
      startingCash: Number(st.starting_cash),
      cash: Number(st.virtual_cash),
      positions,
      trades: tradeRows.map((t) => ({
        side: t.side,
        symbol: t.symbol,
        shares: t.shares,
        price: Number(t.price),
        total: Number(t.total),
        executedAt: t.executed_at
      })),
      market
    },
    updatedAt: st.updated_at
  }, fallbackName);
}

async function saveByEmailMySQL(email, payload, fallbackName) {
  const user = await User.findByEmail(email);
  const next = sanitizeProgress(payload, fallbackName);
  if (!user) return next;

  const conn = await db.getPool().getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO user_state (user_id, learner_name, active_lesson_id, starting_cash, virtual_cash, market_json)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         learner_name = VALUES(learner_name),
         active_lesson_id = VALUES(active_lesson_id),
         virtual_cash = VALUES(virtual_cash),
         market_json = VALUES(market_json)`,
      [
        user.id,
        next.learnerName,
        next.activeLessonId,
        next.portfolio.startingCash,
        next.portfolio.cash,
        JSON.stringify(next.portfolio.market)
      ]
    );

    await conn.query("DELETE FROM lesson_completions WHERE user_id = ?", [user.id]);
    if (next.completedLessons.length > 0) {
      const values = next.completedLessons.map((lid) => [user.id, lid]);
      await conn.query("INSERT INTO lesson_completions (user_id, lesson_id) VALUES ?", [values]);
    }

    await conn.query("DELETE FROM quiz_results WHERE user_id = ?", [user.id]);
    const quizEntries = Object.entries(next.quizResults);
    if (quizEntries.length > 0) {
      const qValues = quizEntries.map(([qid, r]) => [user.id, qid, r.score || 0, r.total || 0, r.pct || 0, r.passed ? 1 : 0]);
      await conn.query("INSERT INTO quiz_results (user_id, quiz_id, score, total, pct, passed) VALUES ?", [qValues]);
    }

    await conn.query("DELETE FROM lesson_notes WHERE user_id = ?", [user.id]);
    const noteEntries = Object.entries(next.notes).filter(([, txt]) => String(txt || "").trim().length > 0);
    if (noteEntries.length > 0) {
      const nValues = noteEntries.map(([lid, txt]) => [user.id, lid, String(txt)]);
      await conn.query("INSERT INTO lesson_notes (user_id, lesson_id, note_text) VALUES ?", [nValues]);
    }

    await conn.query("DELETE FROM paper_holdings WHERE user_id = ?", [user.id]);
    const posEntries = Object.entries(next.portfolio.positions).filter(([, p]) => p && p.shares > 0);
    if (posEntries.length > 0) {
      const pValues = posEntries.map(([sym, p]) => [user.id, sym, p.shares, p.avgCost]);
      await conn.query("INSERT INTO paper_holdings (user_id, symbol, shares, avg_cost) VALUES ?", [pValues]);
    }

    await conn.query("DELETE FROM paper_trades WHERE user_id = ?", [user.id]);
    if (next.portfolio.trades.length > 0) {
      const tValues = next.portfolio.trades
        .slice(0, 50)
        .reverse()
        .map((t) => [user.id, t.side, t.symbol, t.shares, t.price, t.total]);
      await conn.query("INSERT INTO paper_trades (user_id, side, symbol, shares, price, total) VALUES ?", [tValues]);
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return next;
}

async function getByEmail(email, fallbackName) {
  if (db.isMySQL()) {
    return getByEmailMySQL(email, fallbackName);
  }
  const all = db.readCollection(COLLECTION, {});
  const key = String(email || "").trim().toLowerCase();
  if (!all[key]) {
    all[key] = createDefaultProgress(fallbackName);
    db.writeCollection(COLLECTION, all);
  }
  return sanitizeProgress(all[key], fallbackName);
}

async function saveByEmail(email, payload, fallbackName) {
  if (db.isMySQL()) {
    return saveByEmailMySQL(email, payload, fallbackName);
  }
  const all = db.readCollection(COLLECTION, {});
  const key = String(email || "").trim().toLowerCase();
  const next = sanitizeProgress(payload, fallbackName);
  next.updatedAt = new Date().toISOString();
  all[key] = next;
  db.writeCollection(COLLECTION, all);
  return next;
}

async function resetByEmail(email, fallbackName) {
  return saveByEmail(email, createDefaultProgress(fallbackName), fallbackName);
}

async function executePaperOrder(email, { side, symbol, shares }, fallbackName) {
  const state = await getByEmail(email, fallbackName);
  const qty = parseInt(shares, 10);
  const sym = String(symbol || "").trim().toUpperCase();
  const mkt = state.portfolio.market[sym];

  if (!mkt) return { ok: false, status: 404, error: "Unknown stock symbol." };
  if (!Number.isFinite(qty) || qty <= 0) return { ok: false, status: 400, error: "Quantity must be positive." };
  if (side !== "BUY" && side !== "SELL") return { ok: false, status: 400, error: "Order side must be BUY or SELL." };

  const price = mkt.price;
  const total = Number((qty * price).toFixed(2));

  if (side === "BUY") {
    if (total > state.portfolio.cash) {
      return { ok: false, status: 400, error: "Insufficient virtual cash for this order." };
    }
    state.portfolio.cash = Number((state.portfolio.cash - total).toFixed(2));
    const existing = state.portfolio.positions[sym];
    if (existing) {
      const totalShares = existing.shares + qty;
      const avgCost = (existing.shares * existing.avgCost + total) / totalShares;
      state.portfolio.positions[sym] = { shares: totalShares, avgCost };
    } else {
      state.portfolio.positions[sym] = { shares: qty, avgCost: price };
    }
  } else {
    const existing = state.portfolio.positions[sym];
    if (!existing || existing.shares < qty) {
      return { ok: false, status: 400, error: `Insufficient holdings of ${sym}.` };
    }
    state.portfolio.cash = Number((state.portfolio.cash + total).toFixed(2));
    const rem = existing.shares - qty;
    if (rem === 0) delete state.portfolio.positions[sym];
    else existing.shares = rem;
  }

  state.portfolio.trades.unshift({
    side,
    symbol: sym,
    shares: qty,
    price,
    total,
    executedAt: new Date().toISOString()
  });

  const saved = await saveByEmail(email, state, fallbackName);
  return { ok: true, progress: saved };
}

async function stepMarket(email, fallbackName) {
  const state = await getByEmail(email, fallbackName);
  Curriculum.getSimStocks().forEach((meta) => {
    const mkt = state.portfolio.market[meta.symbol];
    if (!mkt) return;
    const movePct = (Math.random() * 2 - 0.96) * 0.018;
    const next = Math.max(20, Number((mkt.price * (1 + movePct)).toFixed(2)));
    mkt.price = next;
    mkt.history.push(next);
    if (mkt.history.length > 36) mkt.history.shift();
  });
  return saveByEmail(email, state, fallbackName);
}

module.exports = {
  createDefaultProgress,
  getByEmail,
  saveByEmail,
  resetByEmail,
  executePaperOrder,
  stepMarket
};
