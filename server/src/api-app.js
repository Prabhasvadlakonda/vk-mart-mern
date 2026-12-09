import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import { requireAdmin } from "./middleware/auth.js";
import { notFoundHandler } from "./middleware/error.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import productRoutes from "./routes/product.routes.js";
import orderRoutes from "./routes/order.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { storeRules } from "./utils/pricing.js";

/**
 * The API-only Express app.
 *
 * It is shared by:
 *  - server/src/index.js      (local / long-running Node server)
 *  - server/src/app.js        (production Express server + built SPA)
 *  - netlify/functions/api.cjs (Netlify Function)
 *
 * Keeping the API separate from static-file serving means the Netlify
 * Function never accidentally answers an unknown API route with index.html.
 */
const apiApp = express();

apiApp.set("trust proxy", 1);
apiApp.disable("x-powered-by");

apiApp.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: false,
  })
);

apiApp.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        env.clientUrls.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

apiApp.use(express.json({ limit: "1mb" }));
apiApp.use(express.urlencoded({ extended: true, limit: "1mb" }));

if (env.nodeEnv !== "test") {
  apiApp.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
}

apiApp.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "VK MART API",
    time: new Date().toISOString(),
  });
});

apiApp.get("/api/store-config", (_req, res) => {
  res.json({ store: storeRules });
});

apiApp.use("/api/auth", authRoutes);
apiApp.use("/api/categories", categoryRoutes);
apiApp.use("/api/products", productRoutes);
apiApp.use("/api/orders", orderRoutes);
apiApp.use("/api/admin", requireAdmin, adminRoutes);

// Unknown API route
apiApp.use("/api", notFoundHandler);

export default apiApp;
