import React from 'react';

/** A small lantern beside whoever holds the light. */
export default function LanternMark() {
  return <svg className="lantern-mark" role="img" aria-label="Lantern holder" viewBox="0 0 16 20" width="13" height="16"
    style={{ display: 'inline-block', verticalAlign: '-2px', marginLeft: 5, flex: 'none' }}>
    <title>Lantern holder</title>
    <path d="M5 5a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 6h10l-1.2 2.5v7L13 18H3l1.2-2.5v-7z" fill="#fbbf24" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>;
}
