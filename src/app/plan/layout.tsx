import Link from "next/link";

export default function PlanLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:py-10">
      <nav className="mb-6 flex flex-wrap gap-2 text-sm font-medium print:hidden">
        <Link href="/plan" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
          Πρόγραμμα
        </Link>
        <Link href="/plan/labs" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
          DevOps labs
        </Link>
        <a href="/ai-engineer/index.html" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
          Μάθημα AI Engineer
        </a>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
