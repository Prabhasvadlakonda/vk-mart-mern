const serverless = require("serverless-http");
const mongoose = require("mongoose");

/**
 * Netlify Function entry point for the VK MART Express API.
 *
 * This file is CommonJS (.cjs) on purpose: the Express/Mongoose stack is
 * CommonJS, and a CommonJS entry lets the bundler keep native `require()`
 * calls for Node built-ins (http, crypto, ...). An ESM entry breaks those
 * dependencies at runtime with "Dynamic require ... is not supported".
 */

const FUNCTION_PREFIX = "/.netlify/functions/api";

let apiApp = null;
let serverlessHandler = null;
let modulesPromise = null;
let readyPromise = null;

async function loadModules() {
  if (!modulesPromise) {
    modulesPromise = (async () => {
      const [appModule, dbModule, envModule, errorModule, seedModule] =
        await Promise.all([
          import("../../server/src/api-app.js"),
          import("../../server/src/config/db.js"),
          import("../../server/src/config/env.js"),
          import("../../server/src/middleware/error.js"),
          import("../../server/src/seed/seed.js"),
        ]);

      apiApp = appModule.default;
      // API-only app: no static files and no SPA fallback, so an unknown API
      // route returns JSON 404 instead of index.html.
      apiApp.use(errorModule.errorHandler);
      serverlessHandler = serverless(apiApp);

      return {
        connectDB: dbModule.connectDB,
        env: envModule.env,
        ensureSeed: seedModule.ensureSeed,
      };
    })().catch((error) => {
      modulesPromise = null;
      throw error;
    });
  }

  return modulesPromise;
}

/**
 * Connect once per warm function container and reuse the Mongoose connection.
 * A dropped/failed connection is retried on the next invocation.
 */
async function ensureReady() {
  const modules = await loadModules();

  if (mongoose.connection.readyState !== 1) {
    readyPromise = null;
  }

  if (!readyPromise) {
    readyPromise = (async () => {
      await modules.connectDB();
      if (modules.env.seedOnBoot) {
        await modules.ensureSeed();
      }
    })().catch((error) => {
      readyPromise = null;
      throw error;
    });
  }

  await readyPromise;
  return modules;
}

const rewritePath = (pathname = "/") => {
  if (pathname === FUNCTION_PREFIX) return "/api";
  if (pathname.startsWith(`${FUNCTION_PREFIX}/`)) {
    return `/api${pathname.slice(FUNCTION_PREFIX.length)}`;
  }
  return pathname;
};

/**
 * Keep the Express routes identical whether Netlify hands us `/api/products`
 * (rewrite applied) or `/.netlify/functions/api/products` (direct invocation).
 */
function normalizeEvent(event) {
  const normalized = { ...event, path: rewritePath(event.path || "/") };

  if (event.rawUrl) {
    try {
      const url = new URL(event.rawUrl, "https://netlify.local");
      url.pathname = rewritePath(url.pathname);
      normalized.rawUrl = url.toString();
    } catch {
      normalized.rawUrl = event.rawUrl;
    }
  }

  if (event.rawPath) {
    normalized.rawPath = rewritePath(event.rawPath);
  }

  return normalized;
}

exports.handler = async (event, context) => {
  if (context) {
    // Keep the Mongo connection alive between warm invocations.
    context.callbackWaitsForEmptyEventLoop = false;
  }

  try {
    const modules = await ensureReady();
    return await serverlessHandler(normalizeEvent(event), context || {});
  } catch (error) {
    console.error("❌ VK MART Netlify Function failed:", error);

    return {
      statusCode: 500,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        message:
          "The store API could not start. Check the Netlify function logs and MongoDB Atlas settings.",
        ...(process.env.NODE_ENV !== "production" &&
        !process.env.AWS_LAMBDA_FUNCTION_NAME &&
        !process.env.LAMBDA_TASK_ROOT
          ? { detail: error.message }
          : {}),
      }),
    };
  }
};
