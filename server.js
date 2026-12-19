// Chạy: node server.js   (cần Node.js 16+, không cần cài thêm gì)
// Câu trả lời được lưu vào data/responses.json
const http = require("http"), fs = require("fs"), path = require("path");
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "doi-mat-khau-nay";
const ROOT = __dirname, DATA_DIR = path.join(ROOT, "data"), DATA_FILE = path.join(DATA_DIR, "responses.json");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".jpg": "image/jpeg" };
const PAGES = new Set(["index.html", "sorry.html", "free.html", "done.html", "style.css", "main.js"]);

function load() { try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch (e) { return []; } }
function clip(v) { return String(v == null ? "" : v).slice(0, 500); }
function send(res, code, body, type) { res.writeHead(code, { "Content-Type": type || "text/plain; charset=utf-8", "Cache-Control": "no-store" }); res.end(body); }

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "POST" && url.pathname === "/api/save") {
    let raw = "";
    req.on("data", c => { raw += c; if (raw.length > 10000) req.destroy(); });
    req.on("end", () => {
      try {
        const d = JSON.parse(raw);
        const list = load();
        list.push({ thoiGian: new Date().toISOString(), ngayRanh: clip(d.days), buoi: clip(d.time), nhanThem: clip(d.note) });
        fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
        send(res, 200, '{"success":true}', "application/json");
      } catch (e) { send(res, 400, '{"success":false}', "application/json"); }
    });
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/responses") {
    if (url.searchParams.get("key") !== ADMIN_KEY) return send(res, 403, "Sai key");
    return send(res, 200, JSON.stringify(load(), null, 2), "application/json; charset=utf-8");
  }
  if (req.method === "GET") {
    const p = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
    const ok = PAGES.has(p) || /^images\/[\w-]+\.jpg$/.test(p);
    if (!ok) return send(res, 404, "Không tìm thấy");
    fs.readFile(path.join(ROOT, p), (err, buf) => err ? send(res, 404, "Không tìm thấy") : send(res, 200, buf, TYPES[path.extname(p)]));
    return;
  }
  send(res, 405, "Method not allowed");
}).listen(PORT, () => {
  console.log("Web:        http://localhost:" + PORT);
  console.log("Xem kết quả: http://localhost:" + PORT + "/api/responses?key=" + ADMIN_KEY);
  console.log("File lưu:    " + DATA_FILE);
  if (ADMIN_KEY === "doi-mat-khau-nay") console.log("(Nhớ đổi key: ADMIN_KEY=matkhaucuaban node server.js)");
});
