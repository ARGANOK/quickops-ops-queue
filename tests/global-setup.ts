import { execFileSync } from "node:child_process";

const TEST_DATABASE_URL = "file:./tests/test.db";

export default function setup() {
  const args = ["exec", "prisma", "migrate", "deploy", "--config", "prisma7.config.ts"];
  const options = {
    env: {
      ...process.env,
      DATABASE_URL: TEST_DATABASE_URL,
    },
    stdio: "inherit" as const,
  };

  if (process.platform === "win32") {
    execFileSync("cmd.exe", ["/c", "pnpm.cmd", ...args], options);
    return;
  }

  execFileSync("pnpm", args, options);
}
