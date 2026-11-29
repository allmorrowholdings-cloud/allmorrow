import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const publicRoot = fileURLToPath(new URL("../public/", import.meta.url));
const catalog = JSON.parse(await readFile(path.join(publicRoot, "products.json"), "utf8"));
const folders = new Set(["apps", ...catalog.map(product => product.name)]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json"
};

const server = http.createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, "http://localhost").pathname;
    const route = pathname.slice(1).replace(/\/$/, "");
    const filename = folders.has(route) ? route + "/index.html" : pathname.slice(1) || "index.html";
    let status = 200;
    let body;
    let extension = path.extname(filename);
    try {
      if (!/^(?:[a-zA-Z0-9_-]+\/)?[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(filename)) {
        throw Object.assign(new Error("Unknown route"), { code: "ENOENT" });
      }
      body = await readFile(path.join(publicRoot, filename));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      status = 404;
      extension = ".html";
      body = await readFile(path.join(publicRoot, "404.html"));
    }
    response.writeHead(status, {
      "Content-Type": contentTypes[extension] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    response.end(body);
  } catch {
    response.writeHead(500);
    response.end("Unable to serve the page.");
  }
});

const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
server.listen(port, host, () => console.log(`ALLMORROW preview: http://${host}:${port}`));
