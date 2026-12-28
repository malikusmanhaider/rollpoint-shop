'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyButton({ value, label = 'Copy', ariaLabel, className = '', style }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const text = String(value ?? '').trim();
    if (!text) return;

    let ok = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`kv-copy-btn ${copied ? 'copied' : ''} ${className}`.trim()}
      aria-label={ariaLabel || (copied ? 'Copied' : `Copy ${textPreview(value)}`)}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
      style={style}
    >
      {copied ? (
        <>
          <Check style={{ width: 13, height: 13 }} aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy style={{ width: 13, height: 13 }} aria-hidden="true" />
          {label ? <span>{label}</span> : null}
        </>
      )}
    </button>
  );
}

function textPreview(value) {
  const s = String(value ?? '');
  return s.length > 24 ? `${s.slice(0, 24)}…` : s;
}

