import Link from "next/link";

const ENV_KEY = "ADMIN_PASSWORD";

export function AdminPasswordSetup() {
  return (
    <div className="min-h-screen bg-cream px-5 py-12 font-sans text-ink">
      <div className="mx-auto max-w-md rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <p className="font-display text-sm tracking-wide text-ink-soft">Abbotsford Farm</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Admin password not set</h1>
        <p className="mt-3 text-ink-soft">
          Sign-in is disabled until the server has an admin password in the environment variable{" "}
          <code className="rounded bg-shell px-1.5 py-0.5 text-sm font-semibold text-ink">{ENV_KEY}</code>.
        </p>

        <section className="mt-6 space-y-4 text-sm">
          <div>
            <h2 className="font-bold">Local development</h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-ink-soft">
              <li>
                Copy{" "}
                <code className="text-ink">.env.example</code> to{" "}
                <code className="text-ink">.env.local</code>
              </li>
              <li>
                Set <code className="text-ink">{ENV_KEY}=your-secret</code>
              </li>
              <li>Restart <code className="text-ink">npm run dev</code></li>
            </ol>
          </div>
          <div>
            <h2 className="font-bold">Vercel production</h2>
            <p className="mt-2 text-ink-soft">
              Project → Settings → Environment Variables → add{" "}
              <span className="font-semibold text-ink">{ENV_KEY}</span>, then redeploy.
            </p>
          </div>
        </section>

        <p className="mt-6 text-xs text-ink-soft">
          After setting the variable, reload this page to see the sign-in form.
        </p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-moss hover:text-moss-dark">
          ← Back to shop
        </Link>
      </div>
    </div>
  );
}