/* ============================================================
   Geometry — card sizing, grid layout, edge anchor points.
   Relation colors are CSS variables so they re-theme.
   ============================================================ */

const CARD_W = 250;
const HEAD_H = 46;
const ROW_H = 26;
const BODY_PAD = 9;

const cardHeight = (e) => (e.ghost ? 62 : HEAD_H + e.fields.length * ROW_H + BODY_PAD * 2);

const gridLayout = (entities) => {
  const cols = Math.max(1, Math.ceil(Math.sqrt(entities.length)));
  const GAP_X = 130;
  const GAP_Y = 70;
  const pos = {};
  let x = 0;
  let rowH = 0;
  let col = 0;
  let rowStartY = 0;
  entities.forEach((e) => {
    const h = cardHeight(e);
    pos[e.name] = { x, y: rowStartY };
    rowH = Math.max(rowH, h);
    col++;
    x += CARD_W + GAP_X;
    if (col >= cols) {
      col = 0;
      x = 0;
      rowStartY += rowH + GAP_Y;
      rowH = 0;
    }
  });
  return pos;
};

// point on rect border in the direction of `to`
const borderPoint = (node, to) => {
  const cx = node.x + CARD_W / 2;
  const cy = node.y + node.h / 2;
  const dx = to.x - cx;
  const dy = to.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const hw = CARD_W / 2;
  const hh = node.h / 2;
  const tx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
  const ty = dy !== 0 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty);
  return { x: cx + dx * t, y: cy + dy * t };
};

const REL_COLOR = {
  ForeignKey: "var(--fk)",
  OneToOneField: "var(--o2o)",
  ManyToManyField: "var(--m2m)",
};
const REL_SHORT = { ForeignKey: "FK", OneToOneField: "1:1", ManyToManyField: "M2M" };

export { CARD_W, HEAD_H, ROW_H, BODY_PAD, cardHeight, gridLayout, borderPoint, REL_COLOR, REL_SHORT };
