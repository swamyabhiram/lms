"use strict";

const fs = require("fs");
const path = require("path");

let mysqlPool = null;
let activeClient = null;

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function getDataDir() {
  const configured = process.env.DATA_DIR || path.join(__dirname, "..", "..", "data", "db");
  const resolved = path.resolve(configured);
  if (!fs.existsSync(resolved)) {
    fs.mkdirSync(resolved, { recursive: true });
  }
  return resolved;
}

function readCollection(name, fallback = {}) {
  const file = path.join(getDataDir(), `${name}.json`);
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, "utf8");
    return raw ? JSON.parse(raw) : fallback;
  } catch (_err) {
    return fallback;
  }
}

function writeCollection(name, data) {
  const file = path.join(getDataDir(), `${name}.json`);
  const tmpFile = `${file}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpFile, file);
}

async function initDatabase() {
  const preferred = (process.env.DB_CLIENT || "json").toLowerCase();
  if (preferred !== "mysql") {
    activeClient = "json";
    return activeClient;
  }

  let mysql;
  try {
    mysql = require("mysql2/promise");
  } catch (_err) {
    console.warn("mysql2 package not installed; falling back to JSON file store.");
    activeClient = "json";
    return activeClient;
  }

  mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER || "stockpath",
    password: process.env.MYSQL_PASSWORD || "stockpath_pass",
    database: process.env.MYSQL_DATABASE || "stockpath_db",
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true
  });

  await mysqlPool.query("SELECT 1");
  activeClient = "mysql";
  return activeClient;
}

function isMySQL() {
  return activeClient === "mysql" && mysqlPool !== null;
}

function getPool() {
  return mysqlPool;
}

function getActiveClient() {
  return activeClient || "json";
}

module.exports = {
  loadEnv,
  initDatabase,
  isMySQL,
  getPool,
  getActiveClient,
  getDataDir,
  readCollection,
  writeCollection
};
