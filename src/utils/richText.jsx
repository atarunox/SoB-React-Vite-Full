// src/utils/richText.jsx
// Lightweight inline-markdown renderer for card/service text.
// Renders **bold** and *italic* safely (no dangerouslySetInnerHTML) and leaves
// everything else as plain text. Card data authored with markdown emphasis
// (e.g. "Draw a **Low Threat** card") then shows bold instead of literal `**`.
import React from 'react';

export function RichText({ text, className }) {
  const s = String(text ?? '');
  if (!s) return null;
  // Split, keeping the **bold** / *italic* delimiters as their own chunks.
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  const nodes = parts.map((p, i) => {
    if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
  return className ? <span className={className}>{nodes}</span> : <>{nodes}</>;
}

export default RichText;
