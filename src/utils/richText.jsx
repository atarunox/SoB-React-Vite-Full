// src/utils/richText.jsx
// Lightweight inline-markdown renderer for card/service text.
// Renders **bold** and *italic* safely (no dangerouslySetInnerHTML) and leaves
// everything else as plain text. Card data authored with markdown emphasis
// (e.g. "Draw a **Low Threat** card") then shows bold instead of literal `**`.
import React from 'react';

export function RichText({ text, className }) {
  // Legacy Town handlers use emphasis tags. Translate only these markers and
  // leave all other markup as ordinary React text.
  const s = String(text ?? '')
    .replace(/<\/?(?:b|strong)>/gi, '**')
    .replace(/<\/?(?:i|em)>/gi, '*');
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

// For strings already rendered via dangerouslySetInnerHTML (keeps existing HTML,
// just converts **bold**/*italic* markdown to <strong>/<em>).
export function mdToHtml(text) {
  let s = String(text ?? '');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  return s;
}

export default RichText;
