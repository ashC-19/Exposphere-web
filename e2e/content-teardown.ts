import { execFileSync } from "node:child_process";

/** Deletes the Our Work test content (see content-setup.mts). */
export default function teardown() {
  execFileSync(process.execPath, ["e2e/content-setup.mts", "remove"], { stdio: "inherit" });
}
