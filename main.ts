import { mkdirSync, writeFileSync } from "node:fs";

// The judged artifact: source code of a Node.js 22 program that reads a
// JSON array of records from stdin, keeps the first record for each id,
// sorts survivors by ascending numeric id, and writes the JSON array to
// stdout with every field preserved.
const entry: string = `// JSON cleanup: keep the first record per id, sort ids numerically.
// Reads a JSON array from stdin; writes only the cleaned JSON array.
const { readFileSync } = require("node:fs");

// Strip a leading byte-order mark if present: JSON.parse rejects it,
// while surrounding whitespace is already accepted.
const text = readFileSync(0, "utf8").replace(/^\\uFEFF/, "");
const records = JSON.parse(text);

// One pass indexing by id: Map.has() keeps the first record seen for
// each id, so later duplicates carrying different data are dropped.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

// Compare ids numerically, never as strings: negatives and large
// safe integers order correctly, and an empty input stays empty.
const cleaned = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);

process.stdout.write(JSON.stringify(cleaned));
`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
