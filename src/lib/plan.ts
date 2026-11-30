// Το «Πρόγραμμα»: 4 ώρες τη μέρα, κάθε μέρα λίγο από όλα.
// Κάθε track έχει μια ουρά (μαθήματα, ασκήσεις με tests, labs, projects) και ένα
// καθημερινό χρονικό όριο. Το buildPlan() γεμίζει τις μέρες με τη σειρά· ένα μεγάλο
// μάθημα σπάει σε «μέρος 1 από 2» όταν δεν χωράει. Αλλάζεις τη σειρά ή τα λεπτά
// στις ουρές πιο κάτω και το πρόγραμμα ξαναϋπολογίζεται μόνο του.

import { getLessonBySlug, lessonDurationsMinutes } from "./curriculum";

export type TrackId = "fe" | "be" | "ops" | "ai";
export type ItemKind = "lesson" | "practice" | "lab" | "ai" | "project" | "review";

export type Practice = {
  /** φάκελος μέσα στο «web developing-training» */
  folder: string;
  test: string;
  reset: string;
};

type QueueItem = {
  key: string;
  kind: ItemKind;
  title: string;
  minutes: number;
  href?: string;
  external?: boolean;
  lessonId?: string;
  practice?: Practice;
  note?: string;
};

export type PlanItem = QueueItem & {
  id: string;
  part: number;
  parts: number;
  /** λεπτά ΑΥΤΟΥ του κομματιού */
  slice: number;
};

export type PlanBlock = { track: TrackId; items: PlanItem[]; minutes: number };
export type PlanDay = { n: number; week: number; blocks: PlanBlock[] };

export const TRACKS: Record<TrackId, { title: string; short: string; minutes: number; color: string }> = {
  fe: { title: "Frontend: TypeScript, React", short: "Frontend", minutes: 75, color: "blue" },
  be: { title: "Backend: Python, FastAPI, SQL, Express", short: "Backend", minutes: 75, color: "green" },
  ops: { title: "DevOps: Linux, Git, Docker, CI/CD, παραγωγή", short: "DevOps", minutes: 45, color: "violet" },
  ai: { title: "AI Engineer: LLM API, tools, agents, RAG, evals", short: "AI Engineer", minutes: 45, color: "amber" },
};
export const TRACK_ORDER: TrackId[] = ["fe", "be", "ops", "ai"];

// ---------- βοηθοί για τις ουρές ----------

function L(id: string, minutes?: number): QueueItem {
  const lesson = getLessonBySlug(id);
  if (!lesson) throw new Error(`plan: δεν υπάρχει μάθημα «${id}»`);
  return {
    key: id,
    kind: "lesson",
    title: lesson.title,
    minutes: minutes ?? lessonDurationsMinutes[id] ?? 60,
    href: lesson.href,
    lessonId: id,
  };
}

/** Ασκήσεις με αληθινά tests στο epanekkinisi-gr (Vitest). */
function EP(file: string, title: string, minutes: number): QueueItem {
  return {
    key: `ep-${file}`,
    kind: "practice",
    title,
    minutes,
    practice: {
      folder: "epanekkinisi-gr",
      test: `npx vitest run ${file.split("-")[0]}`,
      reset: `npm run reset -- ${file}`,
    },
  };
}

/** Ασκήσεις Python/FastAPI με pytest στον φάκελο python. */
function PY(day: string, title: string, minutes: number): QueueItem {
  return {
    key: `py-${day}`,
    kind: "practice",
    title,
    minutes,
    practice: { folder: "python", test: `.\\TEST.bat ${day}`, reset: `.\\RESET.bat ${day}` },
  };
}

function LAB(id: string, title: string, minutes = 30): QueueItem {
  return { key: `lab-${id}`, kind: "lab", title: `Lab ${id}: ${title}`, minutes, href: `/plan/labs#lab-${id}` };
}

function AI(block: string, title: string, minutes: number): QueueItem {
  return {
    key: `ai-${block}`,
    kind: "ai",
    title: `${block} ${title}`,
    minutes,
    href: `/ai-engineer/${block.replace(".", "-")}.html`,
    external: true,
  };
}

function PROJECT(key: string, title: string, minutes: number, note: string): QueueItem {
  return { key, kind: "project", title, minutes, note };
}

function REVIEW(key: string, title: string, minutes: number, note: string): QueueItem {
  return { key, kind: "review", title, minutes, note };
}

// ---------- οι ουρές ----------

const FRONTEND: QueueItem[] = [
  L("typescript-foundations"),
  L("typescript-unions-narrowing"),
  L("typescript-functions"),
  EP("w3/d1-ts-basics", "TypeScript βασικά: 17 ασκήσεις + type tests", 75),
  L("typescript-generics"),
  L("typescript-utility-types"),
  EP("w3/d2-ts-generics", "Generics: 16 ασκήσεις + type tests", 75),
  L("react-rendering-model"),
  L("react-components-props"),
  L("react-state-events"),
  EP("w3/d3-react-basics", "React βασικά: 10 components με Testing Library", 100),
  L("react-effects"),
  EP("w3/d4-react-forms-effects", "Φόρμες & effects: 10 components", 100),
  L("react-hooks-in-depth"),
  EP("w3/d5-react-hooks", "Custom hooks: 10 hooks", 100),
  L("react-context-state"),
  EP("w4/d1-reducer-context", "Reducer & context: 17 ασκήσεις", 120),
  L("react-data-fetching"),
  L("react-forms-validation"),
  L("react-routing"),
  EP("w4/d2-routing-forms", "Routing & φόρμες: 13 ασκήσεις", 100),
  L("react-performance"),
  EP("w4/d3-performance", "Performance: 9 ασκήσεις", 75),
  L("frontend-testing"),
  PROJECT(
    "proj-fe-notes",
    "Project: Notes UI σε React + TypeScript",
    240,
    "Νέο project με `npm create vite@latest notes-ui -- --template react-ts`. Λίστα, φόρμα, φίλτρο, loading/error, σύνδεση με το δικό σου Notes API από το backend, 3 tests με Testing Library.",
  ),
  L("react-state-libraries"),
  L("react-styling-ui"),
  L("react-patterns-production"),
  REVIEW(
    "rev-fe",
    "Επανάληψη: ξαναγράφεις από το μηδέν",
    150,
    "RESET σε w3/d3, w3/d5 και w4/d1 (`npm run reset -- <αρχείο>`) και ξαναγράψε 6 ασκήσεις χωρίς να κοιτάξεις τις λύσεις.",
  ),
  PROJECT(
    "proj-final-fe",
    "Τελικό project «Task manager»: το frontend",
    360,
    "React + TypeScript: routing, λίστες, φόρμες με validation, login, protected σελίδες, tests. Μιλάει με το API του τελικού project.",
  ),
];

const BACKEND: QueueItem[] = [
  L("python-foundations"),
  PY("d1", "Python βασικά: strings, lists, dicts (8 ασκήσεις)", 45),
  L("python-collections"),
  PY("d2", "Functions: closures, *args, **kwargs, lambda (9)", 45),
  PY("d4", "Δεδομένα: Counter, json, ημερομηνίες, σελίδες (8)", 45),
  L("python-iterators-generators"),
  L("python-oop-typing"),
  PY("d3", "Classes, dataclasses, exceptions (7)", 45),
  L("python-decorators-context-managers"),
  PY("d5", "Προβλήματα τύπου live coding (8)", 60),
  L("python-fastapi"),
  PY("d6", "FastAPI: routes, path & query params, 404", 45),
  PY("d7", "FastAPI: CRUD με Pydantic, 201/204/404/422", 60),
  PY("d8", "FastAPI: Depends, API key 401, 409, response_model", 60),
  L("db-sql-queries"),
  EP("w1/d6-sql", "SQL: SELECT, WHERE, JOIN, GROUP BY", 60),
  L("python-sqlalchemy"),
  PY("d9", "FastAPI + SQLAlchemy + SQLite", 60),
  L("rest-apis"),
  L("python-async-jobs"),
  PROJECT(
    "proj-be-notes",
    "Project: Notes API σε FastAPI",
    240,
    "CRUD, SQLite με SQLAlchemy, φίλτρα και σελίδες, 8+ tests με pytest. Αυτό το API θα χρησιμοποιήσει το Notes UI του frontend.",
  ),
  L("node-runtime-modules"),
  EP("w5/d1-node-core", "Node core: αρχεία, streams, logger (8)", 60),
  L("node-express"),
  L("node-express-typescript"),
  EP("w5/d2-express", "Express: Notes app με supertest", 45),
  L("node-middleware-errors"),
  L("node-validation-security"),
  EP("w5/d3-validation-rest", "Validation & REST: σελίδες, cursor, rate limit (9)", 90),
  L("node-express-database"),
  EP("w5/d4-sql-repo", "SQL repository: CRUD, transaction, JOIN (8)", 75),
  L("node-auth"),
  EP("w5/d5-auth", "Auth: hash, JWT, ρόλοι (7)", 75),
  L("node-testing"),
  PROJECT(
    "proj-be-express",
    "Project: το Notes API σε Express + TypeScript",
    240,
    "Ίδια endpoints με το FastAPI, login με JWT, tests με supertest. Το Notes UI πρέπει να δουλεύει και με τα δύο, αλλάζοντας μόνο το URL.",
  ),
  PROJECT(
    "proj-final-be",
    "Τελικό project «Task manager»: το API",
    300,
    "FastAPI ή Express (διαλέγεις). Postgres, users + projects + tasks, φίλτρα, σελίδες, auth, 15+ tests.",
  ),
];

const DEVOPS: QueueItem[] = [
  L("linux-command-line"),
  LAB("L1", "φάκελοι, αρχεία, ακριβές περιεχόμενο"),
  LAB("L2", "διαβάζω logs με grep, pipes, sort, uniq"),
  L("linux-processes-logs-services"),
  LAB("L3", "δικαιώματα + bash script"),
  LAB("L4", "processes, ports, μεταβλητές περιβάλλοντος"),
  LAB("L5", "πακέτα, services, logs"),
  L("git-github"),
  LAB("G1", "init, commit, diff, .gitignore"),
  LAB("G2", "branches και merge"),
  LAB("G3", "merge conflict"),
  LAB("G4", "διορθώνω λάθη: amend, revert, reset, stash"),
  LAB("G5", "remote, push, pull --rebase, tags"),
  L("docker-foundations"),
  LAB("D1", "run, ps, logs, exec"),
  L("docker-images-dockerfile"),
  LAB("D2", "Dockerfile για FastAPI"),
  LAB("D3", "Dockerfile για Express + .dockerignore"),
  LAB("D4", "multi-stage: React build σε Nginx"),
  L("docker-running-containers"),
  L("docker-compose"),
  LAB("D5", "Docker Compose: API + Postgres"),
  LAB("D6", "containerize ένα API με βάση, από το μηδέν"),
  L("docker-production"),
  L("ci-cd"),
  LAB("A1", "η ανατομία ενός workflow"),
  LAB("A2", "CI για Node: tests σε 2 εκδόσεις"),
  LAB("A3", "CI για Python με αληθινή Postgres"),
  LAB("A4", "build και push Docker image + secrets"),
  LAB("A5", "CD: deploy job, environments, rollback"),
  L("deployment"),
  LAB("P1", "Nginx: React + reverse proxy για /api"),
  LAB("P2", "config και secrets από το περιβάλλον"),
  L("observability"),
  LAB("P3", "health checks, logs, monitoring"),
  LAB("P4", "HTTP από το terminal: curl, DNS, HTTPS"),
  LAB("P6", "Dockerfile + compose + nginx από το μηδέν"),
  L("deployment-strategies"),
  L("infrastructure-as-code"),
  LAB("P5", "cloud χάρτης: Azure, GCP, AWS"),
  LAB("T1", "Terraform: variables, outputs, plan"),
  L("containers-orchestration"),
  LAB("K1", "Kubernetes: pods, deployments, services"),
  LAB("K2", "Kubernetes: YAML, apply, rollout, undo"),
  LAB("F1", "Docker Compose + CI για το τελικό project", 60),
  LAB("R2", "συνέντευξη: εξήγησε το pipeline σου"),
];

// Το μάθημα AI Engineer (ενότητες 1–5). Τα λεπτά είναι από το build.py του μαθήματος.
const AI_ENGINEER: QueueItem[] = [
  AI("1.1", "Τι κάνει ένας AI engineer", 25),
  AI("1.2", "Πώς δουλεύει ένα LLM: tokens, context, κόστος", 60),
  AI("1.3", "Στήσιμο και η πρώτη κλήση", 45),
  AI("1.4", "Messages API σε βάθος", 75),
  AI("1.5", "Streaming, errors και retries", 60),
  AI("1.6", "Quiz Ενότητας 1", 25),
  AI("2.1", "Prompt engineering", 90),
  AI("2.2", "Structured outputs και validation", 75),
  AI("2.3", "Prompt chaining και templates", 60),
  AI("2.4", "Prompt caching, effort και κόστος", 60),
  AI("2.5", "Quiz Ενότητας 2", 25),
  AI("3.1", "Tool use: το πρώτο tool", 60),
  AI("3.2", "Το tool loop με το χέρι", 90),
  AI("3.3", "Καλά tools και Tool Runner", 60),
  AI("3.4", "Workflows: routing, chaining, orchestrator", 75),
  AI("3.5", "Agents: όρια, context, εγκρίσεις", 90),
  AI("3.6", "MCP: σύνδεση και δικός σου server", 75),
  AI("3.7", "Claude Agent SDK και Managed Agents", 45),
  AI("3.8", "Quiz Ενότητας 3", 25),
  AI("4.1", "Embeddings και cosine similarity", 60),
  AI("4.2", "Chunking", 60),
  AI("4.3", "Vector search με pgvector", 90),
  AI("4.4", "Hybrid search και reranking", 75),
  AI("4.5", "Contextual retrieval και citations", 60),
  AI("4.6", "Quiz Ενότητας 4", 25),
  AI("5.1", "Γιατί evals και golden dataset", 60),
  AI("5.2", "Code graders και LLM judges", 75),
  AI("5.3", "Eval runner: συγκρίνεις δύο prompts", 75),
  AI("5.4", "Regression gate στο CI και hill-climbing", 60),
  AI("5.5", "Quiz Ενότητας 5", 25),
];

const QUEUES: Record<TrackId, QueueItem[]> = { fe: FRONTEND, be: BACKEND, ops: DEVOPS, ai: AI_ENGINEER };

/** Πόσο μπορεί να ξεχειλίσει ένα μπλοκ για να μη σπάσει ένα μάθημα σε μικρό κομμάτι. */
const OVERFLOW = 15;
/** Κάτω από τόσα λεπτά δεν ξεκινάμε καινούριο κομμάτι. */
const MIN_SLICE = 20;

function fillTrack(queue: QueueItem[], capacity: number): { item: QueueItem; slice: number }[][] {
  const days: { item: QueueItem; slice: number }[][] = [];
  let index = 0;
  let left = queue[0]?.minutes ?? 0;
  while (index < queue.length) {
    const day: { item: QueueItem; slice: number }[] = [];
    let cap = capacity;
    while (index < queue.length && cap > 0) {
      if (left <= cap + OVERFLOW) {
        day.push({ item: queue[index], slice: left });
        cap -= left;
        index += 1;
        left = queue[index]?.minutes ?? 0;
      } else if (cap >= MIN_SLICE) {
        // Μην αφήνεις ουρά κάτω από MIN_SLICE για την επόμενη μέρα.
        const slice = left - cap < MIN_SLICE ? left - MIN_SLICE : cap;
        day.push({ item: queue[index], slice });
        left -= slice;
        cap = 0;
      } else {
        break;
      }
    }
    days.push(day);
  }
  return days;
}

function buildPlan(): PlanDay[] {
  const perTrack = Object.fromEntries(
    TRACK_ORDER.map((t) => [t, fillTrack(QUEUES[t], TRACKS[t].minutes)]),
  ) as Record<TrackId, { item: QueueItem; slice: number }[][]>;

  // Πόσα κομμάτια έχει κάθε item (για το «μέρος 1 από 2»).
  const partsCount = new Map<string, number>();
  for (const t of TRACK_ORDER)
    for (const day of perTrack[t]) for (const { item } of day) partsCount.set(item.key, (partsCount.get(item.key) ?? 0) + 1);

  const total = Math.max(...TRACK_ORDER.map((t) => perTrack[t].length));
  const seen = new Map<string, number>();
  const days: PlanDay[] = [];
  for (let d = 0; d < total; d += 1) {
    const n = d + 1;
    const blocks: PlanBlock[] = TRACK_ORDER.map((track) => {
      const slices = perTrack[track][d] ?? [];
      const items: PlanItem[] = slices.map(({ item, slice }) => {
        const part = (seen.get(item.key) ?? 0) + 1;
        seen.set(item.key, part);
        return { ...item, id: `plan:${item.key}:${part}`, part, parts: partsCount.get(item.key) ?? 1, slice };
      });
      return { track, items, minutes: items.reduce((s, i) => s + i.slice, 0) };
    });
    days.push({ n, week: Math.floor(d / 5) + 1, blocks });
  }
  return days;
}

export const PLAN: PlanDay[] = buildPlan();
export const PLAN_WEEKS = Math.ceil(PLAN.length / 5);

/** Τι έχει κάθε εβδομάδα, για τον πίνακα «Οι εβδομάδες». */
export function weekSummary(week: number): Record<TrackId, string[]> {
  const out = { fe: [], be: [], ops: [], ai: [] } as Record<TrackId, string[]>;
  for (const day of PLAN.filter((d) => d.week === week))
    for (const block of day.blocks)
      for (const item of block.items) {
        const label = item.title;
        if (!out[block.track].includes(label)) out[block.track].push(label);
      }
  return out;
}
