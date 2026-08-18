import ThemeToggle from "./ThemeToggle.jsx";

const Header = ({ panelOpen, onTogglePanel, stats, hasNodes, onFit, onExport, theme, onToggleTheme }) => (
  <header className="z-20 flex flex-none items-center gap-3.5 border-b border-line bg-bg2 px-4 py-2.5">
    <div className="flex items-center gap-2.5">
      <div className="grid h-[30px] w-[30px] place-items-center rounded-[7px] bg-gradient-to-br from-accent to-[#7c5cff] font-disp font-extrabold text-bg">
        ⌥
      </div>
      <div>
        <h1 className="font-disp text-[18px] font-bold tracking-[-0.01em] text-ink">SchemaScope</h1>
        <small className="-mt-0.5 block text-[10px] tracking-[0.05em] text-dim">django models → erd</small>
      </div>
    </div>

    <button
      type="button"
      onClick={onTogglePanel}
      className="rounded-[7px] border border-line2 bg-card px-3 py-2 font-mono text-[12px] font-medium text-ink transition-colors hover:border-accent hover:bg-cardh"
    >
      {panelOpen ? "Hide code" : "Show code"}
    </button>

    <div className="flex-1" />

    {hasNodes && (
      <span className="text-[11px] text-dim">
        <b className="font-semibold text-ink">{stats.entities}</b> models ·{" "}
        <b className="font-semibold text-ink">{stats.ghosts}</b> external ·{" "}
        <b className="font-semibold text-ink">{stats.rels}</b> relations
      </span>
    )}
    <button
      type="button"
      onClick={onFit}
      disabled={!hasNodes}
      className="rounded-[7px] border border-line2 bg-card px-3 py-2 font-mono text-[12px] font-medium text-ink transition-colors hover:border-accent hover:bg-cardh disabled:cursor-not-allowed disabled:opacity-40"
    >
      Fit
    </button>
    <button
      type="button"
      onClick={onExport}
      disabled={!hasNodes}
      className="rounded-[7px] border border-line2 bg-card px-3 py-2 font-mono text-[12px] font-medium text-ink transition-colors hover:border-accent hover:bg-cardh disabled:cursor-not-allowed disabled:opacity-40"
    >
      Export Mermaid
    </button>
    <ThemeToggle theme={theme} onToggle={onToggleTheme} />
  </header>
);

export default Header;
