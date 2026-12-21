import fs from "node:fs";
const data = (file) => JSON.parse(fs.readFileSync(file + "/audit.json"));
const a = data("../migration-backups/baseline"),
  b = data("reports");
let total = 0,
  changed = 0;
for (const [path, r] of Object.entries(a.results)) {
  const next = b.results[path];
  if (!next) throw Error(path);
  if (next.issues.some((v) => !r.issues.includes(v))) process.exitCode = 1;
  if (String(r.issues) !== String(next.issues))
    console.log("axe", path, r.issues, next.issues);
  for (const width in r.layout) {
    total++;
    const size = next.layout[width];
    if (!size || size[0] !== Number(width) || !size[1] || !size[2]) {
      console.error("Layout failure", path, width, size);
      process.exitCode = 1;
    }
    if (String(r.layout[width]) !== String(next.layout[width])) {
      changed++;
      if (changed < 12)
        console.log(path, width, r.layout[width], next.layout[width]);
    }
  }
}
console.log({ total, changed, errors: b.errors.slice(0, 4) });

if ((changed && process.argv.includes("--migration")) || b.errors.length)
  process.exitCode = 1;
