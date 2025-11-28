// src/components/CodeViewer.jsx
import React from "react";

export default function CodeViewer({ content = "", startLine = 1, highlightFrom, highlightTo }) {
  const lines = content.split(/\r?\n/);
  return (
    <div className="code-viewer">
      <table className="code-table">
        <tbody>
          {lines.map((line, idx) => {
            const ln = startLine + idx;
            const highlighted = highlightFrom && highlightTo && ln >= highlightFrom && ln <= highlightTo;
            return (
              <tr key={idx} className={highlighted ? "highlight" : ""}>
                <td className="ln">{ln}</td>
                <td className="code">{line === "" ? " " : line}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}