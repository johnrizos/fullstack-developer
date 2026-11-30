"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useProgress } from "@/hooks/useProgress";
import { PLAN, PLAN_WEEKS, TRACKS, TRACK_ORDER, weekSummary, type PlanDay, type PlanItem, type TrackId } from "@/lib/plan";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const TRACK_STYLE: Record<TrackId, { bar: string; chip: string; text: string }> = {
  fe: { bar: "bg-blue-600", chip: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300", text: "text-blue-700 dark:text-blue-400" },
  be: { bar: "bg-green-600", chip: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300", text: "text-green-700 dark:text-green-400" },
  ops: { bar: "bg-violet-600", chip: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300", text: "text-violet-700 dark:text-violet-400" },
  ai: { bar: "bg-amber-500", chip: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300", text: "text-amber-700 dark:text-amber-400" },
};

const KIND_LABEL: Record<PlanItem["kind"], string> = {
  lesson: "Μάθημα",
  practice: "Ασκήσεις με tests",
  lab: "DevOps lab",
  ai: "Μάθημα AI",
  project: "Project",
  review: "Επανάληψη",
};

// Η ώρα που ξεκινάς, κρατιέται στον browser.
const HOUR_KEY = "planStartHour";
const HOUR_EVENT = "plan-start-hour";
function subscribeStartHour(cb: () => void) {
  window.addEventListener(HOUR_EVENT, cb);
  return () => window.removeEventListener(HOUR_EVENT, cb);
}
function readStartHour(): number | null {
  try {
    const h = Number(localStorage.getItem(HOUR_KEY));
    return h >= 6 && h <= 20 ? h : null;
  } catch {
    return null;
  }
}
function writeStartHour(h: number) {
  try {
    localStorage.setItem(HOUR_KEY, String(h));
  } catch {}
  window.dispatchEvent(new Event(HOUR_EVENT));
}

function startTime(offsetMin: number, startHour: number) {
  const total = startHour * 60 + offsetMin;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function ItemLink({ item }: { item: PlanItem }) {
  const cls =
    "inline-flex shrink-0 items-center rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200";
  if (!item.href) return null;
  if (item.external) {
    return (
      <a href={BASE + item.href} target="_blank" rel="noreferrer" className={cls}>
        Άνοιξε ↗
      </a>
    );
  }
  return (
    <Link href={item.href} className={cls}>
      Άνοιξε →
    </Link>
  );
}

function ItemRow({ item, done, onToggle }: { item: PlanItem; done: boolean; onToggle: () => void }) {
  return (
    <li className="flex gap-3 py-3">
      <input
        type="checkbox"
        checked={done}
        onChange={onToggle}
        aria-label={`Έγινε: ${item.title}`}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-green-600"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`font-semibold ${done ? "text-gray-400 line-through dark:text-gray-500" : "text-gray-900 dark:text-gray-100"}`}>
              {item.title}
            </p>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              {KIND_LABEL[item.kind]} · {item.slice}′
              {item.parts > 1 && (
                <>
                  {" "}
                  · μέρος {item.part} από {item.parts}
                  {item.part < item.parts ? " (συνεχίζεις αύριο)" : ""}
                </>
              )}
            </p>
          </div>
          <ItemLink item={item} />
        </div>
        {item.practice && (
          <div className="mt-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800/60 dark:text-gray-300">
            <p>
              Φάκελος: <code className="font-mono">web developing-training\{item.practice.folder}</code>
            </p>
            <p className="mt-1">
              Tests: <code className="font-mono">{item.practice.test}</code> · Από το μηδέν:{" "}
              <code className="font-mono">{item.practice.reset}</code>
            </p>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Τελείωσε όταν όλα τα tests είναι πράσινα.</p>
          </div>
        )}
        {item.note && <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{item.note}</p>}
      </div>
    </li>
  );
}

export default function PlanPage() {
  const { isCompleted, toggleCompleted, isLoaded } = useProgress();
  const [sel, setSel] = useState<number | null>(null);
  const storedHour = useSyncExternalStore(subscribeStartHour, readStartHour, () => null);
  const startHour = storedHour ?? 9;

  const itemDone = (item: PlanItem) =>
    isCompleted(item.id) || (!!item.lessonId && item.part === item.parts && isCompleted(item.lessonId));
  const dayItems = (day: PlanDay) => day.blocks.flatMap((b) => b.items);
  const dayDoneCount = (day: PlanDay) => dayItems(day).filter(itemDone).length;
  const isDayDone = (day: PlanDay) => dayDoneCount(day) === dayItems(day).length;
  const todayIndex = (() => {
    const i = PLAN.findIndex((d) => !isDayDone(d));
    return i === -1 ? PLAN.length - 1 : i;
  })();

  const current = sel ?? (isLoaded ? todayIndex : 0);
  const day = PLAN[current];
  const allItems = PLAN.flatMap(dayItems);
  const doneTotal = isLoaded ? allItems.filter(itemDone).length : 0;

  // Ώρα έναρξης κάθε μπλοκ· μετά το backend μπαίνει διάλειμμα 15′.
  const blocks = day.blocks.map((block, i) => ({
    ...block,
    start: day.blocks.slice(0, i).reduce((sum, b) => sum + b.minutes + (b.track === "be" ? 15 : 0), 0),
  }));

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">Πρόγραμμα 8 εβδομάδων</h1>
        <p className="mt-3 max-w-3xl text-lg text-gray-600 dark:text-gray-400">
          4 ώρες τη μέρα, 5 μέρες την εβδομάδα. Κάθε μέρα έχει λίγο από όλα: Frontend 75′, Backend 75′, διάλειμμα, DevOps 45′, AI
          Engineer 45′. Πατάς «Άνοιξε» και πας κατευθείαν στο μάθημα, στο lab ή στις ασκήσεις.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
          <span>
            <b className="text-2xl text-gray-900 dark:text-white">{isLoaded ? todayIndex + 1 : "–"}</b> μέρα που τρέχει
          </span>
          <span>
            <b className="text-2xl text-gray-900 dark:text-white">
              {doneTotal}/{allItems.length}
            </b>{" "}
            κομμάτια έγιναν
          </span>
        </div>
      </header>

      <section className="mb-10 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-amber-50 px-5 py-4 dark:border-gray-800 dark:bg-amber-950/30">
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Εβδομάδα {day.week} · {current === todayIndex ? "σήμερα" : current < todayIndex ? "έχει περάσει" : "επόμενη"}
            </p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Μέρα {day.n} από {PLAN.length}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
              Ξεκινάω
              <select
                value={startHour}
                onChange={(e) => {
                  writeStartHour(Number(e.target.value));
                }}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 dark:border-gray-700 dark:bg-gray-900"
              >
                {Array.from({ length: 13 }, (_, i) => i + 7).map((h) => (
                  <option key={h} value={h}>
                    {h}:00
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => setSel(Math.max(0, current - 1))} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold dark:border-gray-700" aria-label="Προηγούμενη μέρα">
              ‹
            </button>
            <button onClick={() => setSel(Math.min(PLAN.length - 1, current + 1))} className="rounded-lg border border-gray-300 px-3 py-1.5 font-semibold dark:border-gray-700" aria-label="Επόμενη μέρα">
              ›
            </button>
            {current !== todayIndex && (
              <button onClick={() => setSel(null)} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-gray-900">
                Σήμερα
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-800">
          {blocks.map((block) => {
            const style = TRACK_STYLE[block.track];
            return (
              <div key={block.track} className="grid gap-2 px-5 py-4 md:grid-cols-[150px_minmax(0,1fr)]">
                <div>
                  <p className="font-mono text-lg font-semibold text-gray-900 dark:text-white">{startTime(block.start, startHour)}</p>
                  <p className={`text-sm font-bold ${style.text}`}>{TRACKS[block.track].short}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{block.minutes}′</p>
                  {block.track === "be" && <p className="mt-1 text-xs text-gray-400">μετά: διάλειμμα 15′</p>}
                </div>
                {block.items.length ? (
                  <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                    {block.items.map((item) => (
                      <ItemRow key={item.id} item={item} done={isLoaded && itemDone(item)} onToggle={() => toggleCompleted(item.id)} />
                    ))}
                  </ul>
                ) : (
                  <p className="py-3 text-gray-600 dark:text-gray-400">Τελείωσε το {TRACKS[block.track].short}. Αυτόν τον χρόνο τον δίνεις στο τελικό project.</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">Όλες οι μέρες</h2>
        <div className="grid gap-2">
          {Array.from({ length: PLAN_WEEKS }, (_, w) => (
            <div key={w} className="grid grid-cols-[90px_repeat(5,minmax(0,1fr))] items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Εβδ. {w + 1}</span>
              {PLAN.slice(w * 5, w * 5 + 5).map((d) => {
                const i = d.n - 1;
                const n = isLoaded ? dayDoneCount(d) : 0;
                const tot = dayItems(d).length;
                const full = n === tot;
                return (
                  <button
                    key={d.n}
                    onClick={() => setSel(i)}
                    aria-label={`Μέρα ${d.n}, ${n} από ${tot}`}
                    className={`relative h-11 overflow-hidden rounded-lg border text-sm font-bold ${
                      full ? "border-green-600 bg-green-600 text-white" : "border-gray-300 bg-white text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                    } ${i === current ? "ring-4 ring-amber-400" : ""}`}
                  >
                    {d.n}
                    {!full && n > 0 && <span className="absolute bottom-0 left-0 h-1 bg-green-500" style={{ width: `${(n / tot) * 100}%` }} />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">Τι έχει κάθε εβδομάδα</h2>
        <div className="space-y-2">
          {Array.from({ length: PLAN_WEEKS }, (_, w) => {
            const sum = weekSummary(w + 1);
            return (
              <details key={w} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900" open={w + 1 === day.week}>
                <summary className="cursor-pointer font-bold text-gray-900 dark:text-white">Εβδομάδα {w + 1}</summary>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  {TRACK_ORDER.map((t) => (
                    <div key={t}>
                      <p className={`mb-1 text-sm font-bold ${TRACK_STYLE[t].text}`}>{TRACKS[t].title}</p>
                      <ul className="list-disc pl-5 text-sm text-gray-700 dark:text-gray-300">
                        {sum[t].length ? sum[t].map((s) => <li key={s}>{s}</li>) : <li>τελικό project</li>}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">Πώς δουλεύει</h2>
        <ul className="list-disc space-y-2 pl-5 text-gray-700 dark:text-gray-300">
          <li>
            <b>Μάθημα:</b> το διαβάζεις και λύνεις τις ασκήσεις που έχει μέσα. Στο τέλος πατάς «Ολοκλήρωση μαθήματος» και τσεκάρεται μόνο του εδώ.
          </li>
          <li>
            <b>Ασκήσεις με tests:</b> γράφεις κώδικα στον υπολογιστή σου και τρέχεις την εντολή tests. Τελείωσε όταν όλα είναι πράσινα.
          </li>
          <li>
            <b>DevOps lab:</b> 30′ στο terminal (Git Bash ή Killercoda). Η λύση είναι κρυμμένη, την ανοίγεις μόνο αν κολλήσεις.
          </li>
          <li>
            <b>Μάθημα AI:</b> ανοίγει σε νέα καρτέλα. Ο κώδικας είναι TypeScript με το Anthropic SDK.
          </li>
          <li>
            <b>Μεγάλο μάθημα;</b> Σπάει σε «μέρος 1 από 2» και συνεχίζεις την επόμενη μέρα.
          </li>
          <li>
            <b>Χάνεις μέρα;</b> Συνεχίζεις από εκεί που έμεινες. «Σήμερα» είναι πάντα η πρώτη μέρα που δεν έχει τελειώσει.
          </li>
          <li>
            <b>AI κλειστό στον editor</b> όταν λύνεις ασκήσεις. Κόλλησες 20′; Δες τη λύση, κλείσ’ τη και γράψ’ τη μόνος σου.
          </li>
        </ul>
      </section>
    </div>
  );
}
