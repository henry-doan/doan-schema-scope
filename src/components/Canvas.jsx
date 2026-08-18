import { CARD_W, HEAD_H, ROW_H, BODY_PAD, borderPoint, REL_COLOR, REL_SHORT } from "../lib/geometry.js";

const Canvas = ({ canvasRef, nodes, edges, nodeMap, view, setView, onCanvasDown, onWheel, onNodeDown }) => (
  <div
    ref={canvasRef}
    onMouseDown={onCanvasDown}
    onWheel={onWheel}
    className="ss-grid relative flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
  >
    {!nodes.length && (
      <div className="absolute inset-0 grid place-items-center text-[13px] text-faint">
        Paste models on the left, then “Generate ERD”.
      </div>
    )}

    <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `translate(${view.x}px,${view.y}px) scale(${view.k})` }}>
      <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="10" height="10">
        {edges.map((e, i) => {
          const a = nodeMap[e.from];
          const b = nodeMap[e.to];
          if (!a || !b) return null;
          const color = REL_COLOR[e.kind] || "var(--faint)";
          if (e.self) {
            // self-loop on the right side
            const x = a.x + CARD_W;
            const y = a.y + 26;
            return (
              <path
                key={i}
                d={`M ${x} ${y} C ${x + 60} ${y - 30}, ${x + 60} ${y + 50}, ${x} ${y + 40}`}
                fill="none"
                stroke={color}
                strokeWidth="1.6"
              />
            );
          }
          const ac = { x: a.x + CARD_W / 2, y: a.y + a.h / 2 };
          const bc = { x: b.x + CARD_W / 2, y: b.y + b.h / 2 };
          const p1 = borderPoint(a, bc);
          const p2 = borderPoint(b, ac);
          const dashed = b.ghost || e.nullable;
          return (
            <path
              key={i}
              d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`}
              fill="none"
              stroke={color}
              strokeWidth="1.7"
              strokeDasharray={dashed ? "5 4" : "0"}
              opacity={b.ghost ? 0.7 : 1}
            />
          );
        })}
      </svg>

      {/* cardinality + relation labels */}
      {edges.map((e, i) => {
        const a = nodeMap[e.from];
        const b = nodeMap[e.to];
        if (!a || !b || e.self) return null;
        const ac = { x: a.x + CARD_W / 2, y: a.y + a.h / 2 };
        const bc = { x: b.x + CARD_W / 2, y: b.y + b.h / 2 };
        const p1 = borderPoint(a, bc);
        const p2 = borderPoint(b, ac);
        const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
        const color = REL_COLOR[e.kind] || "var(--faint)";
        const fromCard = e.kind === "OneToOneField" ? "1" : "N";
        const toCard = e.kind === "ManyToManyField" ? "N" : "1";
        const near = (p, c) => ({ x: p.x + (c.x - p.x) * 0.16, y: p.y + (c.y - p.y) * 0.16 });
        const f1 = near(p1, mid);
        const f2 = near(p2, mid);
        return (
          <div key={i}>
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[11px] font-bold"
              style={{ left: f1.x, top: f1.y, color }}
            >
              {fromCard}
            </div>
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[11px] font-bold"
              style={{ left: f2.x, top: f2.y, color }}
            >
              {toCard}
            </div>
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[5px] border border-line2 bg-bg2 px-1.5 py-0.5 text-[9.5px] text-dim"
              style={{ left: mid.x, top: mid.y }}
            >
              <b style={{ color }}>{REL_SHORT[e.kind]}</b> {e.relatedName || e.fieldName}
              {e.onDelete ? <span className="text-faint"> · {e.onDelete}</span> : null}
            </div>
          </div>
        );
      })}

      {/* node cards */}
      {nodes.map((n) => (
        <div
          key={n.name}
          data-node
          onMouseDown={(e) => onNodeDown(e, n.name)}
          className={
            "absolute cursor-grab select-none overflow-hidden rounded-[10px] border active:cursor-grabbing " +
            (n.ghost
              ? "ss-ghost border-dashed border-faint opacity-90"
              : "border-line2 bg-card shadow-[0_8px_26px_var(--shadow)]")
          }
          style={{ left: n.x, top: n.y, width: CARD_W, height: n.h }}
        >
          <div
            className={
              "flex items-center gap-2 px-3 " + (n.ghost ? "border-b border-dashed border-faint" : "border-b border-line2 bg-cardh")
            }
            style={{ height: HEAD_H }}
          >
            {!n.ghost && <span className="h-2 w-2 flex-none rounded-full bg-accent shadow-[0_0_8px_var(--cyan)]" />}
            <div className="min-w-0">
              <h3 className="overflow-hidden text-ellipsis whitespace-nowrap font-disp text-[14px] font-bold text-ink">{n.name}</h3>
              {n.base && n.base !== "models.Model" && (
                <div className="-mt-0.5 overflow-hidden text-ellipsis whitespace-nowrap text-[9px] text-dim">
                  {n.ghost ? n.base : `: ${n.base}`}
                </div>
              )}
            </div>
          </div>
          {n.ghost ? (
            <div className="flex h-full items-center justify-center text-[10px] tracking-[0.06em] text-dim" style={{ height: n.h - HEAD_H }}>
              defined elsewhere
            </div>
          ) : (
            <div style={{ padding: `${BODY_PAD}px 0` }}>
              {n.fields.map((f, idx) => (
                <div key={idx} className="flex items-center gap-2 whitespace-nowrap px-3 text-[11.5px]" style={{ height: ROW_H }}>
                  <span
                    className={"overflow-hidden text-ellipsis " + (f.isRel ? "font-semibold" : "text-ink")}
                    style={f.isRel ? { color: REL_COLOR[f.kind] } : null}
                  >
                    {f.name}
                  </span>
                  {f.isRel ? (
                    <span className="rounded-[4px] px-[5px] py-px text-[8.5px] font-bold text-bg" style={{ background: REL_COLOR[f.kind] }}>
                      {REL_SHORT[f.kind]}
                    </span>
                  ) : (
                    <span className="ml-auto text-[10px] text-faint">{f.type.replace(/Field$/, "")}</span>
                  )}
                </div>
              ))}
              {!n.fields.length && (
                <div className="flex items-center px-3 text-[10px] text-faint" style={{ height: ROW_H }}>
                  no fields parsed
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>

    {nodes.length > 0 && (
      <>
        <div className="absolute bottom-4 left-4 rounded-[9px] border border-line bg-panel/90 px-3 py-2.5 text-[10.5px] text-dim backdrop-blur">
          <LegendItem color="var(--fk)">ForeignKey (N:1)</LegendItem>
          <LegendItem color="var(--o2o)">OneToOne (1:1)</LegendItem>
          <LegendItem color="var(--m2m)">ManyToMany (N:N)</LegendItem>
          <LegendItem color="var(--faint)" dashed>
            nullable / external
          </LegendItem>
        </div>
        <div className="absolute bottom-4 right-4 flex flex-col gap-1.5">
          <ZoomBtn onClick={() => setView((v) => ({ ...v, k: Math.min(2.2, v.k * 1.15) }))}>+</ZoomBtn>
          <ZoomBtn onClick={() => setView((v) => ({ ...v, k: Math.max(0.25, v.k * 0.87) }))}>−</ZoomBtn>
        </div>
      </>
    )}
  </div>
);

const LegendItem = ({ color, dashed, children }) => (
  <div className="my-0.5 flex items-center gap-2">
    <span className="w-[18px]" style={{ borderTop: `2px ${dashed ? "dashed" : "solid"} ${color}` }} />
    {children}
  </div>
);

const ZoomBtn = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="grid h-[38px] w-[38px] place-items-center rounded-[7px] border border-line2 bg-card text-[16px] text-ink transition-colors hover:border-accent hover:bg-cardh"
  >
    {children}
  </button>
);

export default Canvas;
