import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

import apiApp from "./api-app.js";
import { errorHandler } from "./middleware/error.js";

/**
 * Production Express app (local `npm start`).
 *
 * All API routes live in api-app.js so the exact same routes can also run as a
 * Netlify Function. This file only adds the built React SPA on top.
 */
const app = apiApp;

// Serve the built React app when available (single-service deployment).
const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, "../../client/dist");

if (fs.existsSync(path.join(clientDist, "index.html"))) {
  // redirect:false keeps /products (a React route) from being redirected to
  // /products/ just because client/public/products is also a static directory.
  app.use(express.static(clientDist, { redirect: false }));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      name: "VK MART API",
      message: "API is running. Start the React app with `npm run dev`.",
      docs: "/api/health",
    });
  });
}

app.use(errorHandler);

export default app;
