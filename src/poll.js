// src/poll.js
import { getRepo } from "./api";
import { prepareRepo } from "./prepare";

/**
 * Poll the repo status until it becomes "cloned" or "error" or times out.
 * When cloned, call prepareRepo automatically.
 *
 * onUpdate(repo) will be called every poll with current repo object (optional UI update).
 * onProgress(status) receives textual progress messages from prepareRepo.
 */
export async function pollRepoUntilCloned(repoId, {
  pollInterval = 3000,
  timeoutMs = 1000 * 60 * 10, // 10 minutes default
  onUpdate = () => {},
  onProgress = () => {},
} = {}) {
  const start = Date.now();

  // Poll loop
  while (true) {
    const repo = await getRepo(repoId);
    onUpdate(repo);

    if (!repo) throw new Error("repo not found");

    if (repo.status === "cloned") {
      onProgress("Repo cloned. Starting indexing pipeline...");
      // call prepare
      const res = await prepareRepo(repoId, onProgress);
      return res;
    }

    if (repo.status === "error") {
      throw new Error("Repo clone failed (status=error)");
    }

    if (Date.now() - start > timeoutMs) {
      throw new Error("Timeout waiting for repo to clone");
    }

    await new Promise((r) => setTimeout(r, pollInterval));
  }
}