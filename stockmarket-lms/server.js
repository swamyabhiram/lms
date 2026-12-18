"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const db = require("./api/models/db");
db.loadEnv(path.join(__dirname, ".env"));

const User = require("./api/models/User");
const Progress = require("./api/models/Progress");
const Curriculum = require("./api/models/Curriculum");

const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || "0.0.0.0";
const SESSION_SECRET = process.env.SESSION_SECRET || "dev-stockpath-secret-change-in-env";
const TOKEN_TTL_MS = (Number(process.env.TOKEN_TTL_HOURS) || 168) * 3600 * 1000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const BLOCKED_PREFIXES = [
  "/api/models",
  "/database",
  "/data/db",
  "/.env",
  "/server.js",
  "/package.json",
  "/nginx.conf",
  "/docker",
  "/.git"
];

function createToken(email) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: email,
      exp: Date.now() + TOKEN_TTL_MS
    })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.sub || Date.now() > data.exp) return null;
    return data.sub;
  } catch (_err) {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = decodeURIComponent(part.slice(idx + 1).trim());
    out[k] = v;
  });
  return out;
}

async function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const cookieToken = parseCookies(req).sp_token || "";
  const email = verifyToken(bearer || cookieToken);
  if (!email) return null;
  return User.findByEmail(email);
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, Object.assign({
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  }, extraHeaders));
  res.end(body);
}

function readJsonBody(req, limitBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (_err) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function setAuthCookie(res, token, remember) {
  const maxAge = remember ? `; Max-Age=${Math.floor(TOKEN_TTL_MS / 1000)}` : "";
  res.setHeader("Set-Cookie", `sp_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${maxAge}`);
}

function clearAuthCookie(res) {
  res.setHeader("Set-Cookie", "sp_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
}

function serveStaticFile(reqPath, res) {
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath;
  if (BLOCKED_PREFIXES.some((prefix) => cleanPath.toLowerCase().startsWith(prefix))) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  const rootDir = path.resolve(__dirname);
  const fullPath = path.resolve(rootDir, "." + cleanPath);
  if (!fullPath.startsWith(rootDir)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      sendJson(res, 404, { error: "Not found" });
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Length": stats.size
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method;

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, {
      status: "ok",
      app: "StockPath India",
      database: db.getActiveClient(),
      time: new Date().toISOString()
    });
  }

  if (pathname === "/api/auth/register" && method === "POST") {
    const body = await readJsonBody(req);
    const result = await User.create(body);
    if (!result.ok) return sendJson(res, result.status, { error: result.error });
    const token = createToken(result.user.email);
    setAuthCookie(res, token, true);
    const progress = await Progress.getByEmail(result.user.email, result.user.name);
    return sendJson(res, 201, { account: result.user, progress });
  }

  if (pathname === "/api/auth/login" && method === "POST") {
    const body = await readJsonBody(req);
    const result = await User.authenticate(body.email, body.password);
    if (!result.ok) return sendJson(res, result.status, { error: result.error });
    const token = createToken(result.user.email);
    setAuthCookie(res, token, body.remember !== false);
    const progress = await Progress.getByEmail(result.user.email, result.user.name);
    return sendJson(res, 200, { account: result.user, progress });
  }

  if (pathname === "/api/auth/logout" && method === "POST") {
    clearAuthCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === "/api/auth/me" && method === "GET") {
    const user = await getAuthenticatedUser(req);
    if (!user) return sendJson(res, 401, { error: "Not authenticated" });
    return sendJson(res, 200, { account: User.toPublic(user) });
  }

  if (pathname === "/api/curriculum" && method === "GET") {
    return sendJson(res, 200, {
      modules: Curriculum.getModules(),
      quizzes: Curriculum.getQuizzes(false),
      stocks: Curriculum.getSimStocks()
    });
  }

  if (pathname === "/api/glossary" && method === "GET") {
    const cat = urlObj.searchParams.get("category") || "All";
    const q = urlObj.searchParams.get("q") || "";
    return sendJson(res, 200, { items: Curriculum.getGlossary(cat, q) });
  }

  const gradeMatch = pathname.match(/^\/api\/quizzes\/([^/]+)\/grade$/);
  if (gradeMatch && method === "POST") {
    const body = await readJsonBody(req);
    const graded = Curriculum.gradeQuiz(gradeMatch[1], body.answers || {});
    if (!graded) return sendJson(res, 404, { error: "Quiz not found" });
    return sendJson(res, 200, graded);
  }

  const user = await getAuthenticatedUser(req);
  if (!user) return sendJson(res, 401, { error: "Authentication required" });

  if (pathname === "/api/progress" && method === "GET") {
    const progress = await Progress.getByEmail(user.email, user.name);
    return sendJson(res, 200, { progress });
  }

  if (pathname === "/api/progress" && method === "PUT") {
    const body = await readJsonBody(req);
    if (body.learnerName) await User.updateName(user.email, body.learnerName);
    const saved = await Progress.saveByEmail(user.email, body, user.name);
    return sendJson(res, 200, { progress: saved });
  }

  if (pathname === "/api/progress/reset" && method === "POST") {
    const fresh = await Progress.resetByEmail(user.email, user.name);
    return sendJson(res, 200, { progress: fresh });
  }

  if (pathname === "/api/trading/order" && method === "POST") {
    const body = await readJsonBody(req);
    const result = await Progress.executePaperOrder(user.email, body, user.name);
    if (!result.ok) return sendJson(res, result.status, { error: result.error });
    return sendJson(res, 200, { progress: result.progress });
  }

  if (pathname === "/api/trading/step" && method === "POST") {
    const updated = await Progress.stepMarket(user.email, user.name);
    return sendJson(res, 200, { progress: updated });
  }

  return sendJson(res, 404, { error: "API route not found" });
}

async function start() {
  const client = await db.initDatabase();
  await User.ensureDemoUser();

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      if (urlObj.pathname.startsWith("/api/")) {
        await handleApi(req, res, urlObj);
        return;
      }
      serveStaticFile(urlObj.pathname, res);
    } catch (err) {
      sendJson(res, 400, { error: err.message || "Bad request" });
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`StockPath India LMS listening on http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT} (db: ${client})`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
