const API_BASE = (import.meta.env.VITE_API_BASE_URL) || "http://localhost:8000";

async function toJson(res){
    const text = await res.text();
    try{
        return JSON.parse(text || "{}");
    }
    catch{
        return text;
    }
}

export async function fetchRepos(){
    const res = await fetch(`${API_BASE}/repos`);
    if(!res.ok){
        throw new Error(await toJson(res))
    }
    return toJson(res)
}

export async function createRepo(name, github_url){
  const res = await fetch(`${API_BASE}/repos`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},   // <- fixed
      body: JSON.stringify({name, github_url})
  });
  if(!res.ok){
      // better to throw stringified message
      const err = await toJson(res);
      throw new Error(typeof err === "string" ? err : JSON.stringify(err));
  }
  return toJson(res);
}

export async function scanRepo(repoId) {
  const res = await fetch(`${API_BASE}/repos/${repoId}/scan`);
  if (!res.ok) throw new Error(await toJson(res));
  return toJson(res);
}

export async function chunkRepo(repoId, chunk_size = 50, overlap = 10) {
  const res = await fetch(`${API_BASE}/repos/${repoId}/index`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // chunk_size & overlap are query params in earlier code; if they are function args you can pass via URL
  });
  if (!res.ok) throw new Error(await toJson(res));
  return toJson(res);
}

export async function embedRepo(repoId) {
  const res = await fetch(`${API_BASE}/repos/${repoId}/index/embeddings`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(await toJson(res));
  return toJson(res);
}

export async function getRepo(repoId) {
  const res = await fetch(`${API_BASE}/repos/${repoId}`);
  if (!res.ok) throw new Error(await toJson(res));
  return toJson(res);
}

export async function queryRepo(repoId, question, top_k = 5) {
  const res = await fetch(`${API_BASE}/repos/${repoId}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, top_k }),
  });
  if (!res.ok) throw new Error(await toJson(res));
  return toJson(res);
}

export async function fetchFileSnippet(repoId, path, start, end) {
  const url = new URL(`${API_BASE}/repos/${repoId}/file`);
  url.searchParams.set("path", path);
  if (start !== undefined) url.searchParams.set("start", String(start));
  if (end !== undefined) url.searchParams.set("end", String(end));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(await toJson(res));
  return toJson(res);
}