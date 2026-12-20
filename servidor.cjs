const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = __dirname;
const wishesFile = path.join(root, "deseos.json");
const port = Number(process.env.PORT || 3000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg"
};
let writes = Promise.resolve();

function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": types[".json"], "Cache-Control": "no-store" });
  res.end(JSON.stringify(value));
}

async function readWishes() {
  const data = JSON.parse(await fs.readFile(wishesFile, "utf8"));
  if (!Array.isArray(data)) throw new Error("Formato de deseos incorrecto");
  return data;
}

async function saveWish(wish) {
  const operation = writes.then(async () => {
    const list = await readWishes();
    const existing = list.find((item) => item.id === wish.id);
    if (existing) return existing;
    list.unshift(wish);
    const temporaryFile = wishesFile + ".tmp";
    await fs.writeFile(temporaryFile, JSON.stringify(list, null, 2) + "\n", "utf8");
    await fs.rename(temporaryFile, wishesFile);
    return wish;
  });
  writes = operation.catch(() => {});
  return operation;
}

http.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/api/wishes" && req.method === "GET") {
      await writes;
      return sendJson(res, 200, await readWishes());
    }
    if (pathname === "/api/wishes" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 10000) return sendJson(res, 413, { error: "Deseo demasiado largo" });
      }
      let input;
      try { input = JSON.parse(body); } catch { return sendJson(res, 400, { error: "JSON incorrecto" }); }
      if (!input || typeof input.text !== "string" || !input.text.trim() || input.text.trim().length > 500) {
        return sendJson(res, 400, { error: "Escribe un deseo de hasta 500 caracteres" });
      }
      const wish = {
        id: typeof input.id === "string" && input.id ? input.id : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        text: input.text.trim(),
        createdAt: typeof input.createdAt === "string" ? input.createdAt : new Date().toISOString()
      };
      return sendJson(res, 201, await saveWish(wish));
    }
    if (req.method !== "GET") return sendJson(res, 405, { error: "Método no disponible" });
    const name = pathname === "/" ? "index.html" : decodeURIComponent(pathname.slice(1));
    const publicFile = ["index.html", "styles.css", "app.js", "data.js", "manifest.json", "deseos.json"].includes(name) || name.startsWith("assets/");
    const file = path.resolve(root, name);
    if (!publicFile || !file.startsWith(root + path.sep)) return sendJson(res, 404, { error: "Archivo no encontrado" });
    let content = await fs.readFile(file);
    if (name === "index.html") {
      content = Buffer.from(content.toString("utf8").replace(
        '<script src="data.js"></script>',
        '<script>window.WISH_JSON_SERVER = true;</script>\n  <script src="data.js"></script>'
      ));
    }
    const headers = { "Content-Type": types[path.extname(file)] || "application/octet-stream" };
    if (name === "deseos.json") headers["Cache-Control"] = "no-store";
    res.writeHead(200, headers);
    res.end(content);
  } catch (error) {
    sendJson(res, error.code === "ENOENT" ? 404 : 500, { error: "No se pudo completar la operación" });
  }
}).listen(port, "0.0.0.0", () => {
  console.log(`Calendario disponible en http://localhost:${port}`);
});
