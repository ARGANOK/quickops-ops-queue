
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globals: false,
    fileParallelism: false,
    testTimeout: 10000,
    hookTimeout: 10000,
  },
});
