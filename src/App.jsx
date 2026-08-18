import { useState, useRef, useCallback, useMemo } from "react";
import { useTheme } from "./hooks/useTheme.js";
import { parseDjango } from "./lib/parser.js";
import { CARD_W, cardHeight, gridLayout } from "./lib/geometry.js";
import { buildMermaid } from "./lib/mermaid.js";
import { SAMPLE } from "./lib/sample.js";
import Header from "./components/Header.jsx";
import EditorPanel from "./components/EditorPanel.jsx";
import Canvas from "./components/Canvas.jsx";
import MermaidModal from "./components/MermaidModal.jsx";

const App = () => {
  const { theme, toggleTheme } = useTheme();

  const [src, setSrc] = useState(SAMPLE);
  const [nodes, setNodes] = useState([]); // { name, base, fields, ghost, x, y, h }
  const [edges, setEdges] = useState([]);
  const [view, setView] = useState({ x: 60, y: 60, k: 0.85 });
  const [panelOpen, setPanelOpen] = useState(true);
  const [mermaidOpen, setMermaidOpen] = useState(false);
  const [error, setError] = useState(null);

  const canvasRef = useRef(null);
  const dragRef = useRef(null); // { name, sx, sy, ox, oy }
  const panRef = useRef(null);

  const nodeMap = useMemo(() => Object.fromEntries(nodes.map((n) => [n.name, n])), [nodes]);

  const fit = useCallback(
    (list) => {
      const ns = list || nodes;
      if (!ns.length || !canvasRef.current) return;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      ns.forEach((n) => {
        minX = Math.min(minX, n.x);
        minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x + CARD_W);
        maxY = Math.max(maxY, n.y + n.h);
      });
      const r = canvasRef.current.getBoundingClientRect();
      const pad = 80;
      const k = Math.min(1.1, Math.min((r.width - pad) / (maxX - minX || 1), (r.height - pad) / (maxY - minY || 1)));
      setView({ k, x: (r.width - (maxX - minX) * k) / 2 - minX * k, y: (r.height - (maxY - minY) * k) / 2 - minY * k });
    },
    [nodes]
  );

  const generate = useCallback(
    (source) => {
      try {
        const { entities, edges: parsedEdges } = parseDjango(source);
        if (!entities.length) {
          setError("No Django models found. Paste class definitions like `class Foo(models.Model):`");
          setNodes([]);
          setEdges([]);
          return;
        }
        setError(null);
        const pos = gridLayout(entities);
        const built = entities.map((e) => ({ ...e, h: cardHeight(e), x: pos[e.name].x, y: pos[e.name].y }));
        setNodes(built);
        setEdges(parsedEdges);
        requestAnimationFrame(() => fit(built));
      } catch (e) {
        setError("Parse error: " + e.message);
      }
    },
    [fit]
  );

  // ---- pan ----
  const onCanvasDown = (e) => {
    if (e.target.closest("[data-node]")) return;
    panRef.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y };
    const mv = (ev) =>
      setView((v) => ({ ...v, x: panRef.current.ox + (ev.clientX - panRef.current.sx), y: panRef.current.oy + (ev.clientY - panRef.current.sy) }));
    const up = () => {
      document.removeEventListener("mousemove", mv);
      document.removeEventListener("mouseup", up);
    };
    document.addEventListener("mousemove", mv);
    document.addEventListener("mouseup", up);
  };

  const onWheel = (e) => {
    e.preventDefault();
    const r = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    setView((v) => {
      const k = Math.max(0.25, Math.min(2.2, v.k * (e.deltaY < 0 ? 1.1 : 0.9)));
      const wx = (mx - v.x) / v.k;
      const wy = (my - v.y) / v.k;
      return { k, x: mx - wx * k, y: my - wy * k };
    });
  };

  // ---- node drag ----
  const onNodeDown = (e, name) => {
    e.stopPropagation();
    const n = nodeMap[name];
    dragRef.current = { name, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y };
    const mv = (ev) => {
      const d = dragRef.current;
      const nx = d.ox + (ev.clientX - d.sx) / view.k;
      const ny = d.oy + (ev.clientY - d.sy) / view.k;
      setNodes((list) => list.map((m) => (m.name === d.name ? { ...m, x: nx, y: ny } : m)));
    };
    const up = () => {
      document.removeEventListener("mousemove", mv);
      document.removeEventListener("mouseup", up);
    };
    document.addEventListener("mousemove", mv);
    document.addEventListener("mouseup", up);
  };

  const mermaid = useMemo(() => buildMermaid(nodes, edges), [nodes, edges]);

  const stats = useMemo(
    () => ({
      entities: nodes.filter((n) => !n.ghost).length,
      ghosts: nodes.filter((n) => n.ghost).length,
      rels: edges.length,
    }),
    [nodes, edges]
  );

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-bg font-mono text-ink">
      <Header
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((o) => !o)}
        stats={stats}
        hasNodes={nodes.length > 0}
        onFit={() => fit()}
        onExport={() => setMermaidOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="flex min-h-0 flex-1">
        <EditorPanel
          open={panelOpen}
          src={src}
          onChange={setSrc}
          onGenerate={() => generate(src)}
          onClear={() => setSrc("")}
          onResetSample={() => setSrc(SAMPLE)}
          error={error}
        />
        <Canvas
          canvasRef={canvasRef}
          nodes={nodes}
          edges={edges}
          nodeMap={nodeMap}
          view={view}
          setView={setView}
          onCanvasDown={onCanvasDown}
          onWheel={onWheel}
          onNodeDown={onNodeDown}
        />
      </div>

      <MermaidModal open={mermaidOpen} mermaid={mermaid} onClose={() => setMermaidOpen(false)} />
    </div>
  );
};

export default App;
