// Αντιγράφει το χτισμένο μάθημα AI Engineer (../ai-engineer/site) στο public/ai-engineer,
// ώστε το Πρόγραμμα να ανοίγει τα μαθήματά του (/ai-engineer/1-1.html κ.λπ.).
// Τρέξε το ξανά όποτε ξαναχτίζεις το ai-engineer (python build.py).
import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";

const src = path.resolve("..", "ai-engineer", "site");
const dest = path.resolve("public", "ai-engineer");
if (!existsSync(src)) {
  console.error(`Δεν βρέθηκε το ${src}. Χτίσε πρώτα το ai-engineer.`);
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
console.log(`OK: ${src} → ${dest}`);
