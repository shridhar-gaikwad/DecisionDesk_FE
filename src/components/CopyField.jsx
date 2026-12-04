import { useEffect, useState } from 'react';

/** Read-only value with a Copy button; multiline for code snippets. */
export default function CopyField({ label, value, multiline = false }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setFailed(false);
      setCopied(true);
    } catch {
      setFailed(true); // clipboard blocked (e.g. non-HTTPS host): the text can still be selected manually
    }
  };

  return (
    <div className="copy-field">
      <div className="copy-field-head">
        <span className="copy-field-label">{label}</span>
        <button type="button" className="secondary" onClick={copy} disabled={!value}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      {multiline ? (
        <textarea readOnly value={value || ''} rows={4} onFocus={(e) => e.target.select()} />
      ) : (
        <input readOnly value={value || ''} onFocus={(e) => e.target.select()} />
      )}
      {failed && <p className="muted small">Copy is blocked by the browser; select the text and copy it manually.</p>}
    </div>
  );
}
