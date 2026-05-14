const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

const envPath = path.resolve(__dirname, "../.env");
const envLoadResult = dotenv.config({ path: envPath });

const app = require("./app");
const connectDb = require("./config/db");

const PORT = process.env.PORT || 5000;
const requiredEnvVars = ["MONGO_URI", "JWT_SECRET"];

const validateEnv = () => {
  if (envLoadResult.error) {
    if (envLoadResult.error.code === "ENOENT") {
      throw new Error(`Environment file not found at ${envPath}. Create it from .env.example.`);
    }
    throw new Error(`Failed to load environment variables from ${envPath}: ${envLoadResult.error.message}`);
  }

  if (!fs.existsSync(envPath)) {
    throw new Error(`Environment file missing at ${envPath}. Create it from .env.example.`);
  }

  const missingVars = requiredEnvVars.filter((key) => !process.env[key]);
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missingVars.join(", ")}.`);
  }
};

const startServer = async () => {
  try {
    validateEnv();
    await connectDb();
    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
