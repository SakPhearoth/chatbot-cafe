import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";
import base from "./vitest.config.mts";

// The 40 questions, asked to the real model in .env.local. They use the project's own menu file, so the answers stay the same.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
process.env.DATA_SOURCE = "file";

export default defineConfig({ ...base, test: { include: ["tests/assistant/**/*.test.ts"], testTimeout: 600_000 } });
