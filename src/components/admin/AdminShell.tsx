"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ClipboardList, LogOut, MapPin } from "lucide-react";

const NAV = [
  { href: "/admin/dates", label: "Pickup dates", icon: CalendarDays },
  { href: "/admin/locations", label: "Locations", icon: MapPin },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
] as const;

export function AdminShell({
  footer,
  children,
}: {
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="flex h-screen flex-col bg-cream font-sans text-ink lg:flex-row">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-shell px-4 py-3 lg:hidden">
        <p className="truncate font-display text-base leading-tight tracking-wide">Abbotsford Farm</p>
        <button type="button" onClick={logout} className="text-xs font-semibold text-ink-soft">
          <LogOut className="mr-1 inline h-3.5 w-3.5" />
          Out
        </button>
      </header>

      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-shell lg:flex">
        <div className="px-6 pt-7 pb-6">
          <p className="font-display text-lg leading-tight tracking-wide">Abbotsford Farm</p>
          <p className="text-sm text-ink-soft">Business admin</p>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {NAV.map((n) => {
            const on = pathname === n.href;
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2 font-semibold whitespace-nowrap transition-colors ${
                  on ? "bg-ink text-cream" : "text-ink-soft hover:bg-cream hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t border-line p-4">
          <Link href="/" className="text-sm font-semibold text-ink-soft hover:text-ink">
            ← Customer shop
          </Link>
          <button type="button" onClick={logout} className="inline-flex items-center gap-2 text-left text-sm font-semibold text-ink-soft hover:text-ink">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>

      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</div>

      {footer && <div className="shrink-0 border-t border-line bg-paper px-4 py-3 lg:hidden">{footer}</div>}

      <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-shell pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map((n) => {
          const on = pathname === n.href;
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={on ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-semibold sm:text-xs ${
                on ? "text-ink" : "text-ink-soft"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  on ? "bg-ink text-cream" : ""
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="truncate px-1">{n.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}