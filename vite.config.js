import { existsSync, statSync } from "node:fs";
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileStore, handleCairn } from "./server/cairn.js";
import { placesApi } from "./server/places.js";

// On the dev server /api/cairn (the hidden geocache) keeps its stones in .data/. Delete that
// folder to start over. The live site runs the same code from api/cairn.js with a real database.
const cairnApi = {
  name: "cairn-api",
  apply: "serve",
  async configureServer(server) {
    const file = fileURLToPath(new URL(".data/cairn.json", import.meta.url));
    const store = await fileStore(file);
    server.middlewares.use("/api/cairn", async (req, res) => {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const request = new Request(new URL(req.originalUrl, "http://localhost"), {
        method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      if (req.method === "DELETE" && new URL(request.url).searchParams.has("all")) { await rm(file, { force: true }); res.end("{}"); return; }
      const out = await handleCairn(request, { store, ip: "local", adminKey: "dev" });
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(await out.text());
    });
  },
};

// /api/places saves what Jason adds on /places/edit into the files here.
// src/local/server.js, if there is one, is kept only on this computer. Dev server only.
const placesEditor = {
  name: "places-editor",
  apply: "serve",
  async configureServer(server) {
    server.middlewares.use("/api/places", placesApi(fileURLToPath(new URL(".", import.meta.url))));
    const local = new URL("src/local/server.js", import.meta.url);
    if (existsSync(local)) (await import(`${local.href}?v=${statSync(local).mtimeMs}`)).default(server); // ?v: a restart picks up changes
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), cairnApi, placesEditor],
  server: { watch: { ignored: ["**/.data/**"] } },
});
