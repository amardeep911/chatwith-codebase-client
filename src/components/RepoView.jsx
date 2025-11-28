// src/components/RepoView.jsx
import React, { useEffect, useState } from "react";
import { queryRepo, fetchFileSnippet, getRepo } from "../api";
import { pollRepoUntilCloned } from "../poll";
import CodeViewer from "./CodeViewer";

export default function RepoView({ repo: initialRepo, onBack, onUpdateRepo }) {
  const [repo, setRepo] = useState(initialRepo);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [citations, setCitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snippet, setSnippet] = useState(null);
  const [localProgress, setLocalProgress] = useState(repo._progress || null);

  useEffect(() => {
    setRepo(initialRepo);
  }, [initialRepo]);

  // If repo is cloned (but not ready), auto-run prepare when opening the view
  useEffect(() => {
    const id = repo.id || repo.repo_id;
    if (!id) return;

    // If already 'cloned' and not 'ready', start auto-index.
    if (repo.status === "cloned" || repo.status === "indexed") {
      // start poll+prepare but only once
      pollRepoUntilCloned(id, {
        pollInterval: 3000,
        timeoutMs: 1000 * 60 * 20,
        onUpdate: (r) => {
          setRepo(r);
          onUpdateRepo && onUpdateRepo(r);
        },
        onProgress: (msg) => {
          setLocalProgress(msg);
          setRepo((p) => ({ ...p, _progress: msg }));
        },
      })
        .then((res) => {
          if (res.ok) {
            setRepo((p) => ({ ...p, status: "ready" }));
          } else {
            setRepo((p) => ({ ...p, status: "error" }));
          }
        })
        .catch((e) => {
          setRepo((p) => ({ ...p, status: "error", _progress: String(e) }));
        });
    }
  }, [repo.id, repo.repo_id]);

  async function ask() {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    setCitations([]);
    try {
      const id = repo.id || repo.repo_id;
      const res = await queryRepo(id, question, 5);
      setAnswer(res.answer || JSON.stringify(res));
      setCitations(res.citations || []);
    } catch (e) {
      setAnswer("Error: " + String(e));
    } finally {
      setLoading(false);
    }
  }

  async function viewCitation(c) {
    try {
      const id = repo.id || repo.repo_id;
      const s = await fetchFileSnippet(
        id,
        c.file_path,
        c.start_line,
        c.end_line
      );
      setSnippet(s);
    } catch (e) {
      alert("Failed to fetch snippet: " + e);
    }
  }

  async function refreshRepo() {
    try {
      const id = repo.id || repo.repo_id;
      const fresh = await getRepo(id);
      setRepo(fresh);
      onUpdateRepo && onUpdateRepo(fresh);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      <div className="top-bar">
        <button onClick={onBack}>⬅ Back</button>
        <div className="title">
          Repo: {repo.id || repo.repo_id} — {repo.name || ""}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <button onClick={refreshRepo} className="small">
            Refresh
          </button>
        </div>
      </div>

      <div className="meta">
        <div>
          Status: {repo.status}{" "}
          {repo._progress
            ? `• ${repo._progress}`
            : localProgress
            ? `• ${localProgress}`
            : ""}
        </div>
      </div>

      <div className="ask" style={{ marginTop: 12 }}>
        <input
          placeholder="Ask about this repo (e.g. where is authentication?)"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
        />
        <button onClick={ask} disabled={loading || repo.status !== "ready"}>
          {loading ? "…" : "Ask"}
        </button>
      </div>

      <div className="answer">
        <h3>Answer</h3>
        <pre className="answer-box">{answer}</pre>
      </div>

      <div className="citations">
        <h3>Citations</h3>
        {citations.length === 0 && (
          <div className="muted">No citations yet</div>
        )}
        {citations.map((c, i) => (
          <div key={i} className="citation">
            <div className="c-meta">
              {c.file_path} : {c.start_line}-{c.end_line}
            </div>
            <pre className="c-preview">{c.preview}</pre>
            <button onClick={() => viewCitation(c)}>View snippet</button>
          </div>
        ))}
      </div>

      {snippet && (
        <div className="snippet-modal">
          <div className="snippet-head">
            <div>
              {snippet.repo_id} — {snippet.file_path} ({snippet.start_line}-
              {snippet.end_line})
            </div>
            <button onClick={() => setSnippet(null)}>Close</button>
          </div>
          <CodeViewer
            content={snippet.content}
            startLine={snippet.start_line || 1}
            highlightFrom={snippet.start_line}
            highlightTo={snippet.end_line}
          />
        </div>
      )}
    </div>
  );
}
