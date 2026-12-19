import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const root = resolve("dist");
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};
createServer(async (request, response) => {
  const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
  if (!pathname.startsWith("/WorkbookV2/")) {
    response.writeHead(404).end();
    return;
  }
  const path = resolve(
    root,
    `.${pathname.slice("/WorkbookV2".length)}`,
    pathname.endsWith("/") ? "index.html" : "",
  );
  if (!path.startsWith(root + sep)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(path);
    response
      .writeHead(200, {
        "Content-Type": types[extname(path)] ?? "application/octet-stream",
      })
      .end(data);
  } catch {
    response.writeHead(404).end();
  }
}).listen(4323, "127.0.0.1");
