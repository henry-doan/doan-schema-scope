import { useState } from "react";

const MermaidModal = ({ open, mermaid, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const fallbackCopy = (text, done) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      /* noop */
    }
    document.body.removeChild(ta);
    done();
  };

  const copyMermaid = () => {
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(mermaid).then(done).catch(() => fallbackCopy(mermaid, done));
    else fallbackCopy(mermaid, done);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center backdrop-blur-[3px]"
      style={{ background: "var(--scrim)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[min(640px,92vw)] overflow-hidden rounded-[13px] border border-line2 bg-panel shadow-[0_30px_80px_var(--shadow)]">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h3 className="font-disp text-[16px] font-bold text-ink">Mermaid erDiagram</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[7px] border border-line2 bg-card px-3 py-1.5 font-mono text-[12px] text-ink transition-colors hover:border-accent"
          >
            Close
          </button>
        </div>
        <textarea
          readOnly
          value={mermaid}
          onFocus={(e) => e.target.select()}
          className="h-[300px] w-full resize-none border-none bg-bg p-3.5 font-mono text-[12px] leading-[1.5] text-ink outline-none"
        />
        <div className="flex items-center gap-2 border-t border-line px-4 py-3">
          <span className="mr-auto text-[11px] text-dim">Paste into GitHub, Notion, or mermaid.live</span>
          <button
            type="button"
            onClick={copyMermaid}
            className="rounded-[7px] border border-accent bg-accent px-3.5 py-2 font-mono text-[12px] font-bold text-bg transition hover:brightness-110"
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MermaidModal;
