import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { distDir } from "./paths.js";

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
};

export async function startServer(port = 0): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
      let filePath = path.resolve(distDir, `.${pathname}`);
      if (!filePath.startsWith(`${path.resolve(distDir)}${path.sep}`) && filePath !== path.resolve(distDir)) {
        response.writeHead(403).end("Forbidden");
        return;
      }
      const stat = await fs.stat(filePath).catch(() => null);
      if (stat?.isDirectory() || pathname.endsWith("/")) filePath = path.join(filePath, "index.html");
      const body = await fs.readFile(filePath);
      response.writeHead(200, { "Content-Type": mime[path.extname(filePath)] ?? "application/octet-stream" }).end(body);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not start preview server");
  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))),
  };
}

export async function serveForever(port: number): Promise<void> {
  const server = await startServer(port);
  console.log(`Preview: ${server.url}`);
  await new Promise(() => undefined);
}
