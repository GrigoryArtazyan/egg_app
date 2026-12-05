import Link from "next/link";

type Props = {
  subtitle: string;
  total: number;
  href?: string;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
};

export function StickyBar({ subtitle, total, href, label, disabled, onClick }: Props) {
  const btnClass =
    "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange px-6 py-3 font-bold whitespace-nowrap text-white transition-colors hover:bg-orange-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft";

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-ink bg-shell">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <p className="text-sm text-ink-soft">{subtitle}</p>
          <p className="font-display text-2xl leading-tight">${total}</p>
        </div>
        {href && !disabled ? (
          <Link href={href} className={`${btnClass} sm:w-auto`}>
            {label}
          </Link>
        ) : (
          <button type="button" className={`${btnClass} sm:w-auto`} disabled={disabled} onClick={onClick}>
            {label}
          </button>
        )}
      </div>
    </div>
  );
}