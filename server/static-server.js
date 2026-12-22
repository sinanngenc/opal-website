// OPAL web sitesi için küçük statik sunucu (bağımlılık yok, Node 24+).
// Derlenmiş _site klasörünü sunar ve güvenlik başlıklarını ekler.
// Harici nginx (TLS) arkasında çalışmak üzere tasarlandı; HSTS nginx'te verilir.
//
// Small dependency-free static server for the OPAL website (Node 24+).
// Serves the built _site folder and adds security headers.
// Meant to run behind an external TLS-terminating nginx; HSTS belongs there.

"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(process.env.SITE_ROOT || "_site");
const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 8080);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
    "font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; " +
    "form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  "Permissions-Policy":
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), " +
    "microphone=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function send(res, status, body, extra = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...extra,
  });
  res.end(res.req.method === "HEAD" ? undefined : body);
}

// URL yolunu _site içinde bir dosyaya çevirir; dışarı çıkmaya çalışırsa null döner.
function resolveFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;
  // Gizli dosya/klasörleri (.git, .env vb.) asla sunma
  if (decoded.split("/").some((seg) => seg.startsWith("."))) return null;

  let file = path.resolve(ROOT, "." + path.posix.normalize("/" + decoded));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;

  try {
    const st = fs.statSync(file);
    if (st.isDirectory()) file = path.join(file, "index.html");
  } catch {
    return null;
  }
  try {
    const st = fs.statSync(file);
    return st.isFile() ? { file, size: st.size } : null;
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "Method Not Allowed", { Allow: "GET, HEAD" });
  }

  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    return send(res, 400, "Bad Request");
  }

  // "/en" gibi klasör adreslerini "/en/" adresine yönlendir (göreli bağlantılar için)
  const pathname = url.pathname;
  const found = resolveFile(pathname);
  if (!found) return send(res, 404, "Not Found");
  if (!pathname.endsWith("/") && found.file.endsWith(path.sep + "index.html") &&
      !pathname.endsWith("index.html")) {
    return send(res, 301, "Moved Permanently", { Location: pathname + "/" + url.search });
  }

  const ext = path.extname(found.file).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  // HTML her seferinde kontrol edilir; diğer dosyalar 1 gün önbellekte kalır
  // (CSS/JS adresleri her derlemede ?v= ile değiştiği için güvenli).
  const cache = ext === ".html" ? "no-cache" : "public, max-age=86400";

  res.writeHead(200, {
    ...SECURITY_HEADERS,
    "Content-Type": type,
    "Content-Length": found.size,
    "Cache-Control": cache,
  });
  if (req.method === "HEAD") return res.end();

  const stream = fs.createReadStream(found.file);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
});

server.headersTimeout = 10_000;
server.requestTimeout = 15_000;
server.keepAliveTimeout = 5_000;

server.listen(PORT, HOST, () => {
  console.log(`OPAL site: http://${HOST}:${PORT} (root: ${ROOT})`);
});

for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
