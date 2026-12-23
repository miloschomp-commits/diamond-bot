// Start file for the bot. Hosts run this with: node index.js
// It loads the bot token from a .env file if there is one (on your own PC),
// then runs the TypeScript code in src/ directly.

if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(".env");
  } catch {
    // No .env file: that's fine on a host that uses environment variables
  }
}

require("tsx/cjs");
require("./src/index.ts");
