import { useState } from 'react';

export function SummaryDialog({ text, onClose }: { text: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Health summary', text });
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    }
  };
  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-label="Summary for your doctor">
      <div className="sheet">
        <h2>Summary for your doctor</h2>
        <p className="muted">Show this at your visit, or share it before.</p>
        <pre>{text}</pre>
        <div className="actions">
          <button className="primary" onClick={share}>
            {copied ? 'Copied' : 'Share or copy'}
          </button>
          <button className="link" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
