const EditorPanel = ({ open, src, onChange, onGenerate, onClear, onResetSample, error }) => (
  <aside
    className={
      "flex w-[380px] flex-none flex-col border-r border-line bg-panel transition-[margin] duration-200 " +
      (open ? "" : "ml-[-380px]")
    }
  >
    <div className="flex items-center justify-between border-b border-line px-3.5 py-3">
      <span className="text-[11px] uppercase tracking-[0.12em] text-dim">Django models</span>
      <button
        type="button"
        onClick={onResetSample}
        className="rounded-[7px] border border-line2 bg-card px-2.5 py-1 font-mono text-[11px] text-ink transition-colors hover:border-accent"
      >
        Reset sample
      </button>
    </div>

    <textarea
      value={src}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      placeholder={"Paste your Django models here…\n\nclass Order(models.Model):\n    customer = models.ForeignKey('Customer', on_delete=models.CASCADE)"}
      className="w-full flex-1 resize-none bg-transparent p-3.5 font-mono text-[12.5px] leading-[1.55] text-ink outline-none placeholder:text-faint"
      style={{ tabSize: 4 }}
    />

    {error && (
      <div className="mx-3.5 mb-3 rounded-[7px] border border-fk/40 bg-fk/10 px-3 py-2 text-[11.5px] text-fk">
        {error}
      </div>
    )}

    <div className="flex gap-2 border-t border-line px-3.5 py-3">
      <button
        type="button"
        onClick={onGenerate}
        className="flex-1 justify-center rounded-[7px] border border-accent bg-accent px-3 py-2 font-mono text-[12px] font-bold text-bg transition hover:brightness-110"
      >
        Generate ERD →
      </button>
      <button
        type="button"
        onClick={onClear}
        className="rounded-[7px] border border-line2 bg-card px-3 py-2 font-mono text-[12px] text-ink transition-colors hover:border-accent hover:bg-cardh"
      >
        Clear
      </button>
    </div>
  </aside>
);

export default EditorPanel;
