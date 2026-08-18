/* ============================================================
   Django model parser (browser-side, no Python runtime).
   Pure: takes source text, returns { entities, edges }.
   ============================================================ */

// net unclosed-paren depth, ignoring parens inside quotes
const scanDepth = (s) => {
  let depth = 0;
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === q && s[i - 1] !== "\\") q = null;
      continue;
    }
    if (c === '"' || c === "'") {
      q = c;
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")") depth--;
  }
  return depth;
};

// content between the first '(' and its matching ')'
const parenBlock = (s) => {
  const start = s.indexOf("(");
  if (start < 0) return "";
  let depth = 0;
  let q = null;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === q && s[i - 1] !== "\\") q = null;
      continue;
    }
    if (c === '"' || c === "'") {
      q = c;
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth === 0) return s.slice(start + 1, i);
    }
  }
  return s.slice(start + 1);
};

// first top-level comma-separated argument
const firstArg = (args) => {
  let depth = 0;
  let q = null;
  for (let i = 0; i < args.length; i++) {
    const c = args[i];
    if (q) {
      if (c === q && args[i - 1] !== "\\") q = null;
      continue;
    }
    if (c === '"' || c === "'") {
      q = c;
      continue;
    }
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") depth--;
    else if (c === "," && depth === 0) return args.slice(0, i).trim();
  }
  return args.trim();
};

const USER_TOKENS = ["USER", "User", "get_user_model()", "settings.AUTH_USER_MODEL", "AUTH_USER_MODEL"];

const resolveTarget = (arg, selfName) => {
  let t = arg.trim().replace(/^['"]|['"]$/g, "");
  if (t === "self") return { name: selfName, self: true };
  if (USER_TOKENS.includes(arg.trim()) || USER_TOKENS.includes(t)) return { name: "User", user: true };
  if (t.includes(".")) t = t.split(".").pop(); // "orders.Order" -> "Order"
  return { name: t || "?", self: false };
};

const REL_RE = /(?:models\.)?(ForeignKey|OneToOneField|ManyToManyField)\s*\(/;
const TYPE_RE = /models\.(\w+)/;
const TYPE_RE2 = /(\w+Field)\s*\(/;

const classifyField = (name, rhs) => {
  const rel = REL_RE.exec(rhs);
  let type = "field";
  const tm = TYPE_RE.exec(rhs) || TYPE_RE2.exec(rhs);
  if (tm) type = tm[1];
  const isRel = !!rel;
  let kind = null;
  let target = null;
  let relatedName = null;
  let onDelete = null;
  let nullable = false;
  if (isRel) {
    kind = rel[1]; // ForeignKey | OneToOneField | ManyToManyField
    const args = parenBlock(rhs);
    target = firstArg(args);
    const rn = /related_name\s*=\s*['"]([^'"]+)['"]/.exec(rhs);
    if (rn) relatedName = rn[1];
    const od = /on_delete\s*=\s*(?:models\.)?(\w+)/.exec(rhs);
    if (od) onDelete = od[1];
    nullable = /\bnull\s*=\s*True\b/.test(rhs);
  }
  return { name, type, isRel, kind, targetArg: target, relatedName, onDelete, nullable };
};

const parseDjango = (src) => {
  const lines = src.replace(/\t/g, "    ").split("\n");
  const classes = [];
  let i = 0;
  while (i < lines.length) {
    const m = /^class\s+(\w+)\s*\(([^)]*)\)\s*:/.exec(lines[i]);
    if (m) {
      const name = m[1];
      const base = (m[2].split(",")[0] || "").trim();
      const body = [];
      let j = i + 1;
      while (j < lines.length) {
        if (/^\S/.test(lines[j]) && lines[j].trim() !== "") break; // back to col 0 = next top-level thing
        body.push(lines[j]);
        j++;
      }
      classes.push({ name, base, body });
      i = j;
    } else i++;
  }

  const entities = [];
  const edges = [];
  const knownNames = new Set(classes.map((c) => c.name));
  const externals = new Map(); // name -> { user?: bool }

  for (const cls of classes) {
    const fields = [];
    let inMeta = false;
    let metaIndent = 0;
    let k = 0;
    while (k < cls.body.length) {
      const line = cls.body[k];
      // skip nested class Meta block fields
      const cm = /^(\s+)class\s+Meta\s*:/.exec(line);
      if (cm) {
        inMeta = true;
        metaIndent = cm[1].length;
        k++;
        continue;
      }
      if (inMeta) {
        if (line.trim() === "" || (/^\s/.test(line) && line.length - line.trimStart().length > metaIndent)) {
          k++;
          continue;
        } else inMeta = false; // dedented out of Meta
      }
      const fm = /^(\s+)(\w+)\s*=\s*(.*)$/.exec(line);
      if (fm) {
        let rhs = fm[3];
        let depth = scanDepth(rhs);
        while (depth > 0 && k + 1 < cls.body.length) {
          k++;
          rhs += "\n" + cls.body[k];
          depth = scanDepth(rhs);
        }
        const looksField = /(?:models\.)?\w+Field\s*\(/.test(rhs) || REL_RE.test(rhs) || /models\.\w+\(/.test(rhs);
        if (looksField) fields.push(classifyField(fm[2], rhs));
      }
      k++;
    }
    entities.push({ name: cls.name, base: cls.base, fields, ghost: false });

    for (const f of fields) {
      if (!f.isRel) continue;
      const res = resolveTarget(f.targetArg, cls.name);
      if (!knownNames.has(res.name) && !res.self) externals.set(res.name, { user: !!res.user });
      edges.push({
        from: cls.name,
        to: res.name,
        self: res.self,
        kind: f.kind,
        relatedName: f.relatedName,
        onDelete: f.onDelete,
        fieldName: f.name,
        nullable: f.nullable,
      });
    }
  }

  for (const [name, meta] of externals) {
    if (knownNames.has(name)) continue;
    entities.push({ name, base: meta.user ? "AUTH_USER_MODEL" : "external", fields: [], ghost: true });
  }

  return { entities, edges };
};

export { parseDjango, scanDepth, parenBlock, firstArg, resolveTarget, classifyField };
