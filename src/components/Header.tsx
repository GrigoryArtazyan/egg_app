import Link from "next/link";

export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl items-center gap-3 px-5 pt-6 sm:px-8">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange text-2xl">
        🥚
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl leading-tight tracking-wide text-ink">
          Abbotsford Farm Fresh Eggs
        </p>
        <p className="text-sm text-ink-soft">Free-range · Veggie fed · Pre-order now</p>
      </div>
      <Link
        href="/orders"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-shell"
      >
        📋 <span className="hidden sm:inline">Your orders</span>
      </Link>
    </header>
  );
}