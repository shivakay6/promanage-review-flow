// Zero-dependency server:  node local-server.js   (Node 18 or newer)
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "public");
const APIS = { "/api/generate-review": require("./api/generate-review"), "/api/feedback": require("./api/feedback") };
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };

http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split("?")[0]); } catch (e) { res.statusCode = 400; return res.end(); }

  if (APIS[url]) {
    let body = "";
    req.on("data", d => { body += d; if (body.length > 20000) req.destroy(); });
    req.on("end", () => {
      try { req.body = JSON.parse(body || "{}"); } catch (e) { req.body = {}; }
      APIS[url](req, res);
    });
    return;
  }

  const file = path.join(ROOT, url.endsWith("/") ? url + "index.html" : url);
  if (!file.startsWith(ROOT + path.sep)) { res.statusCode = 403; return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.statusCode = 404; return res.end("Not found"); }
    res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
    res.end(data);
  });
}).listen(process.env.PORT || 3000, () => console.log("Running on http://localhost:" + (process.env.PORT || 3000)));
