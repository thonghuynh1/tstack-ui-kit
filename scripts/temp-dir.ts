import { rmSync } from "node:fs";

const RM_MAX_RETRIES = 20;
const RM_RETRY_DELAY_MS = 100;

function removeTempDirSync(dirPath: string): void {
  rmSync(dirPath, {
    force: true,
    maxRetries: RM_MAX_RETRIES,
    recursive: true,
    retryDelay: RM_RETRY_DELAY_MS,
  });
}

export { removeTempDirSync };
