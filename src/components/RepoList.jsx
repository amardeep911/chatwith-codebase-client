// src/components/RepoList.jsx
import React, { useState } from "react";

export default function RepoList({ repos, loading, onSelect, onCreate }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!name || !url) return alert("name + github url required");
    onCreate(name, url);
    setName("");
    setUrl("");
  }

  return (
    <div>
      <form onSubmit={submit} className="create-form">
        <input placeholder="Repo name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="GitHub URL" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="submit">Create</button>
      </form>

      <div className="repo-list">
        {loading && <div>loading…</div>}
        {!loading && repos.length === 0 && <div>No repos yet</div>}
        {!loading &&
          repos.map((r) => {
            const id = r.id || r.repo_id || r.repoId;
            const name = r.name || id;
            return (
              <div key={id} className="repo-item">
                <div onClick={() => onSelect(r)} style={{ cursor: "pointer" }}>
                  <div className="repo-name">{name}</div>
                  <div className="repo-meta">id: {id} • status: {r.status} {r._progress ? `• ${r._progress}` : ""}</div>
                </div>
                <div>
                  <button onClick={() => onSelect(r)}>Open</button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}