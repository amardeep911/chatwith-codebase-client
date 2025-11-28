import { scanRepo, chunkRepo, embedRepo } from "./api";
export async function prepareRepo(repoId, onProgress = (s) => {}, opts = {}) {
  const { pollDelayMs = 2000, embedRetry = 1 } = opts;
  try {
    onProgress("Starting scan...");
    const scanRes = await scanRepo(repoId);
    onProgress(`Scan complete — ${scanRes.total_files || scanRes.files?.length || "?"} files found.`);

    onProgress("Generating chunks...");
    const chunkRes = await chunkRepo(repoId, opts.chunk_size || 50, opts.overlap || 10);
    onProgress(`Chunks created: ${chunkRes.chunks_created ?? chunkRes.chunks ?? "?"}`);

    onProgress("Creating embeddings (this may take a while)...");
    let embedRes = null;
    let tries = 0;
    while (tries <= embedRetry) {
      try {
        embedRes = await embedRepo(repoId);
        break;
      } catch (e) {
        tries += 1;
        if (tries > embedRetry) throw e;
        onProgress(`Embedding failed, retrying... (${tries})`);
      }
    }
    onProgress("Embeddings & index complete.");

    return { ok: true, scanRes, chunkRes, embedRes };
  } catch (err) {
    onProgress("Error during prepare: " + String(err));
    return { ok: false, error: err };
  }
}