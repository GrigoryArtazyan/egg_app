/** Brown egg mark from Magic Patterns Compare And Order. */
export function EggIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 50" className={className} aria-hidden>
      <defs>
        <radialGradient id="eggShade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#e0a374" />
          <stop offset="70%" stopColor="#bf7a4a" />
          <stop offset="100%" stopColor="#9a5c33" />
        </radialGradient>
      </defs>
      <path
        d="M20 2C9 2 2 20 2 31c0 10 8 17 18 17s18-7 18-17C38 20 31 2 20 2z"
        fill="url(#eggShade)"
      />
    </svg>
  );
}