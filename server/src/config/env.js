import "dotenv/config";

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV || "development";

// Netlify Functions run inside AWS Lambda. Detect it explicitly so a missing
// NODE_ENV never enables the embedded-MongoDB fallback in the cloud.
const isServerless =
  Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
  Boolean(process.env.LAMBDA_TASK_ROOT) ||
  process.env.NETLIFY === "true";

const isProduction = nodeEnv === "production" || isServerless;

const splitUrls = (value) =>
  String(value || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

const configuredClientUrls = [
  process.env.CLIENT_URL,
  // Netlify provides these automatically at runtime.
  process.env.URL,
  process.env.DEPLOY_PRIME_URL,
].flatMap(splitUrls);

const clientUrls = configuredClientUrls.length
  ? [...new Set(configuredClientUrls)]
  : ["http://localhost:5173"];

const configuredMongoUri = (
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  ""
).trim();

const mongoUri = configuredMongoUri || (isProduction ? "" : "mongodb://127.0.0.1:27017/vkmart");

// Fail loudly instead of silently falling back to an embedded/local database
// when a production deployment is misconfigured.
if (isProduction && !mongoUri) {
  throw new Error(
    "MONGODB_URI (or MONGO_URI) is required for production/serverless deployments. " +
      "Set it in Netlify: Site configuration → Environment variables."
  );
}
if (isProduction && !process.env.JWT_SECRET) {
  throw new Error(
    "JWT_SECRET is required for production/serverless deployments. " +
      "Set it in Netlify: Site configuration → Environment variables."
  );
}

const useMemoryDb =
  !isServerless &&
  (process.env.USE_MEMORY_DB !== undefined
    ? process.env.USE_MEMORY_DB === "true"
    : !isProduction);

export const env = {
  nodeEnv,
  isProduction,
  isServerless,
  port: toNumber(process.env.PORT, 5050),
  clientUrls,
  mongoUri,
  mongoServerSelectionTimeoutMs: toNumber(
    process.env.MONGODB_TIMEOUT_MS,
    isProduction ? 8000 : 3000
  ),
  useMemoryDb,
  seedOnBoot: process.env.SEED_ON_BOOT !== "false",
  jwtSecret: process.env.JWT_SECRET || "vk-mart-dev-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
  adminName: process.env.ADMIN_NAME || "VK MART Admin",
  adminEmail: process.env.ADMIN_EMAIL || "admin@vkmart.in",
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@123",
  freeDeliveryThreshold: toNumber(process.env.FREE_DELIVERY_THRESHOLD, 199),
  deliveryFee: toNumber(process.env.DELIVERY_FEE, 25),
  handlingFee: toNumber(process.env.HANDLING_FEE, 4),
};

export const redactMongoUri = (uri) =>
  String(uri || "").replace(/\/\/([^:@/]+):([^@/]+)@/, "//***:***@");
