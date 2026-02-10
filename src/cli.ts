#!/usr/bin/env node

/**
 * Unified CLI for running vercel-ai and mastra-ai scripts
 * Usage:
 *   pnpm run cli vercel-ai generate-joke
 *   pnpm run cli vercel-ai improve-joke
 *   pnpm run cli mastra-ai <script-name>
 */

import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const [projectName, scriptName] = process.argv.slice(2);

if (!projectName || !scriptName) {
  console.error("Usage: pnpm run cli <project-name> <script-name> [args...]");
  console.error("\nExamples:");
  console.error("  pnpm run cli vercel-ai generate-joke");
  console.error("  pnpm run cli vercel-ai improve-joke");
  process.exit(1);
}

// Resolve the script path relative to the src directory
const scriptPath = resolve(__dirname, `${projectName}/${scriptName}/index.ts`);

// Dynamically import and run the script
// The scripts already call main() at module level, so they'll execute automatically
import(scriptPath).catch((error) => {
  console.error(`Failed to run script: ${scriptPath}`);
  console.error(error.message || error);
  process.exit(1);
});
