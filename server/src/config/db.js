import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { env, redactMongoUri } from "./env.js";

let memoryServer = null;

/**
 * Connect to MongoDB. If no local/remote database is reachable and
 * USE_MEMORY_DB is enabled (development only by default), boot a real
 * embedded MongoDB so the demo works with zero external setup.
 *
 * In production the memory fallback is disabled and MONGODB_URI must point at
 * MongoDB Atlas (or another reachable MongoDB).
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return { mode: memoryServer ? "embedded" : "external" };
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: env.mongoServerSelectionTimeoutMs,
      // Serverless containers should keep a small pool and reconnect lazily.
      maxPoolSize: 5,
      autoIndex: true,
    });
    console.log(`✅ MongoDB connected: ${redactMongoUri(env.mongoUri)}`);
    return { mode: "external" };
  } catch (error) {
    if (!env.useMemoryDb) {
      console.error(
        `❌ MongoDB connection failed at ${redactMongoUri(env.mongoUri)}:`,
        error.message
      );
      throw error;
    }

    console.warn(
      `⚠️  MongoDB not reachable at ${redactMongoUri(env.mongoUri)}. Starting embedded MongoDB...`
    );

    await mongoose.disconnect().catch(() => {});

    // Loaded lazily and through a variable specifier so the large memory-server
    // package is never bundled into the Netlify Function (production uses Atlas).
    const memoryServerPackage = "mongodb-memory-server";
    const { MongoMemoryServer } = await import(memoryServerPackage);

    const dbPath = path.resolve(process.cwd(), ".mongo-data");
    fs.mkdirSync(dbPath, { recursive: true });

    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: "vkmart",
        dbPath,
        storageEngine: "wiredTiger",
      },
    });

    await mongoose.connect(memoryServer.getUri("vkmart"), {
      maxPoolSize: 5,
    });
    console.log("✅ Embedded MongoDB running (persisted in server/.mongo-data)");
    return { mode: "embedded" };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect().catch(() => {});
  if (memoryServer) {
    await memoryServer.stop().catch(() => {});
    memoryServer = null;
  }
}
