// خادم ملفات محلي للتجربة فقط. لا يتطلب أي حزم إضافية.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };
const pages = new Set(["index.html", "checkout.html", "admin.html", "style.css", "products.js", "icons.js", "core.js", "ui.js", "script.js", "checkout.js", "admin.js", "assets/coffee-hero.jpg"]);
for (const file of fs.readdirSync(path.join(root, "assets"), { recursive: true, withFileTypes: true })) {
  if (file.isFile()) pages.add(path.relative(root, path.join(file.parentPath, file.name)).split(path.sep).join("/"));
}
http.createServer((req, res) => {
  const name = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  if (!pages.has(name)) { res.writeHead(404); res.end("Not found"); return; }
  fs.readFile(path.join(root, name), (err, body) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(name)] || "application/octet-stream" });
    res.end(body);
  });
}).listen(Number(process.env.PORT || 8000), "127.0.0.1", () => console.log(`ALLAM COFFEE: http://localhost:${process.env.PORT || 8000}`));
