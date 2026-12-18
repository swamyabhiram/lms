"use strict";

const crypto = require("crypto");
const db = require("./db");

const COLLECTION = "users";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password, storedHash) {
  const parts = String(storedHash || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function toPublic(user) {
  if (!user) return null;
  return {
    id: user.id || null,
    name: user.name,
    email: user.email,
    level: user.level || user.experience_level || "Beginner",
    createdAt: user.createdAt || user.created_at
  };
}

async function ensureDemoUser() {
  const demoEmail = "rohan@stockpath.in";
  if (db.isMySQL()) {
    const pool = db.getPool();
    const [rows] = await pool.query("SELECT id FROM users WHERE email = ?", [demoEmail]);
    if (rows.length === 0) {
      await pool.query(
        "INSERT INTO users (name, email, password_hash, experience_level) VALUES (?, ?, ?, ?)",
        ["Rohan Sharma", demoEmail, hashPassword("Nifty@123"), "Beginner"]
      );
    }
    return;
  }

  const users = db.readCollection(COLLECTION, {});
  if (!users[demoEmail]) {
    users[demoEmail] = {
      name: "Rohan Sharma",
      email: demoEmail,
      passwordHash: hashPassword("Nifty@123"),
      level: "Beginner",
      createdAt: new Date().toISOString()
    };
    db.writeCollection(COLLECTION, users);
  }
}

async function findByEmail(email) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return null;
  await ensureDemoUser();

  if (db.isMySQL()) {
    const [rows] = await db.getPool().query(
      "SELECT id, name, email, password_hash AS passwordHash, experience_level AS level, created_at AS createdAt FROM users WHERE email = ?",
      [cleanEmail]
    );
    return rows[0] || null;
  }

  const users = db.readCollection(COLLECTION, {});
  return users[cleanEmail] || null;
}

async function create({ name, email, password, level }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = normalizeEmail(email);

  if (cleanName.length < 2) {
    return { ok: false, status: 400, error: "Please enter your full name (at least 2 characters)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, status: 400, error: "Please enter a valid email address." };
  }
  if (String(password || "").length < 6) {
    return { ok: false, status: 400, error: "Password must be at least 6 characters." };
  }

  const existing = await findByEmail(cleanEmail);
  if (existing) {
    return { ok: false, status: 409, error: "This email is already registered." };
  }

  const pwHash = hashPassword(password);
  const expLevel = level || "Beginner";

  if (db.isMySQL()) {
    const [result] = await db.getPool().query(
      "INSERT INTO users (name, email, password_hash, experience_level) VALUES (?, ?, ?, ?)",
      [cleanName, cleanEmail, pwHash, expLevel]
    );
    return {
      ok: true,
      user: {
        id: result.insertId,
        name: cleanName,
        email: cleanEmail,
        level: expLevel,
        createdAt: new Date().toISOString()
      }
    };
  }

  const users = db.readCollection(COLLECTION, {});
  const user = {
    name: cleanName,
    email: cleanEmail,
    passwordHash: pwHash,
    level: expLevel,
    createdAt: new Date().toISOString()
  };
  users[cleanEmail] = user;
  db.writeCollection(COLLECTION, users);
  return { ok: true, user: toPublic(user) };
}

async function authenticate(email, password) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail || !password) {
    return { ok: false, status: 400, error: "Email and password are required." };
  }
  const user = await findByEmail(cleanEmail);
  if (!user || !verifyPasswordHash(password, user.passwordHash)) {
    return { ok: false, status: 401, error: "Incorrect email or password." };
  }
  return { ok: true, user: toPublic(user) };
}

async function updateName(email, newName) {
  const cleanEmail = normalizeEmail(email);
  const cleanName = String(newName || "").trim().slice(0, 40);
  if (!cleanName) return null;

  if (db.isMySQL()) {
    await db.getPool().query("UPDATE users SET name = ? WHERE email = ?", [cleanName, cleanEmail]);
    const updated = await findByEmail(cleanEmail);
    return toPublic(updated);
  }

  const users = db.readCollection(COLLECTION, {});
  if (!users[cleanEmail]) return null;
  users[cleanEmail].name = cleanName;
  db.writeCollection(COLLECTION, users);
  return toPublic(users[cleanEmail]);
}

module.exports = {
  normalizeEmail,
  ensureDemoUser,
  findByEmail,
  create,
  authenticate,
  updateName,
  toPublic
};
