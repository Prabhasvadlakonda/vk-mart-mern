import app from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { ensureSeed } from "./seed/seed.js";

async function start() {
  try {
    await connectDB();
    await ensureSeed();

    const server = app.listen(env.port, () => {
      console.log("");
      console.log("  🥕 VK MART API");
      console.log(`  ➜  http://localhost:${env.port}/api/health`);
      console.log(`  ➜  Admin: ${env.adminEmail} / ${env.adminPassword}`);
      console.log("");
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("❌ Failed to start VK MART API:", error);
    process.exit(1);
  }
}

start();
