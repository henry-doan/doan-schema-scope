/* Builds a Mermaid erDiagram string from parsed nodes + edges. */

const buildMermaid = (nodes, edges) => {
  if (!nodes.length) return "";
  const L = ["erDiagram"];
  nodes
    .filter((n) => !n.ghost && n.fields.length)
    .forEach((n) => {
      L.push(`  ${n.name} {`);
      n.fields.forEach((f) => L.push(`    ${(f.type || "field").replace(/[^A-Za-z0-9_]/g, "")} ${f.name}`));
      L.push("  }");
    });
  edges.forEach((e) => {
    const label = e.relatedName || e.fieldName;
    if (e.kind === "OneToOneField") L.push(`  ${e.to} ||--|| ${e.from} : "${label}"`);
    else if (e.kind === "ManyToManyField") L.push(`  ${e.from} }o--o{ ${e.to} : "${label}"`);
    else L.push(`  ${e.to} ||--o{ ${e.from} : "${label}"`); // FK
  });
  return L.join("\n");
};

export { buildMermaid };
