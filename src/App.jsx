// src/App.jsx
import React, { useEffect, useState } from "react";
import { fetchRepos, createRepo } from "./api";
import { pollRepoUntilCloned } from "./poll";
import RepoList from "./components/RepoList";
import RepoView from "./components/RepoView";

export default function App() {
  const [repos, setRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [error, setError] = useState(null);

  async function loadRepos() {
    setLoadingRepos(true);
    try {
      const data = await fetchRepos();
      const arr = Array.isArray(data) ? data : Object.values(data || {});
      setRepos(arr);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoadingRepos(false);
    }
  }

  useEffect(() => {
    loadRepos();
  }, []);

  async function handleCreate(name, url) {
    try {
      const res = await createRepo(name, url);
      const id = res.id || res.repo_id;
      // optimistic add
      setRepos((s) => [res, ...s]);

      // start polling in background to auto-index when clone finishes
      pollRepoUntilCloned(id, {
        pollInterval: 3000,
        timeoutMs: 1000 * 60 * 20,
        onUpdate: (repo) => {
          setRepos((prev) => prev.map((r) => (r.id === repo.id || r.repo_id === repo.repo_id ? repo : r)));
        },
        onProgress: (msg) => {
          console.log("[prepare] ", msg);
          setRepos((prev) =>
            prev.map((r) => {
              if (r.id === id || r.repo_id === id) return { ...r, _progress: msg };
              return r;
            })
          );
        },
      })
        .then((result) => {
          console.log("Auto-indexing result:", result);
          setRepos((prev) => prev.map((r) => (r.id === id || r.repo_id === id ? { ...r, status: "ready" } : r)));
        })
        .catch((err) => {
          console.error("Auto-index error:", err);
          setRepos((prev) => prev.map((r) => (r.id === id || r.repo_id === id ? { ...r, status: "error", _progress: String(err) } : r)));
        });
    } catch (e) {
      alert("Create failed: " + e);
    }
  }

  return (
    <div className="app">
      <div className="left">
        <h2>Repos</h2>
        <button className="small" onClick={loadRepos}>Refresh</button>
        <RepoList repos={repos} loading={loadingRepos} onSelect={(r) => setSelectedRepo(r)} onCreate={handleCreate} />
      </div>

      <div className="right">
        {selectedRepo ? (
          <RepoView
            repo={selectedRepo}
            onBack={() => setSelectedRepo(null)}
            onUpdateRepo={(u) => setRepos((p) => p.map((r) => (r.id === u.id || r.repo_id === u.repo_id ? u : r)))}
          />
        ) : (
          <div className="empty">Select a repository to open it</div>
        )}
      </div>
    </div>
  );
}