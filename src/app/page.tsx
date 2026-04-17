import { auth, signIn, signOut } from "@/auth";

export default async function Home() {
  const session = await auth();

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-linear-to-b from-violet-50 to-white px-4 py-16 dark:from-zinc-950 dark:to-black">
      <main className="w-full max-w-md rounded-2xl border border-zinc-200/80 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-center text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          POC — Login com Instagram
        </h1>
        <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Auth.js (NextAuth v5) e provider oficial do Instagram.
        </p>

        <div className="mt-8">
          {!session?.user ? (
            <form
              action={async () => {
                "use server";
                await signIn("instagram", { redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#f09433] via-[#e6683c] to-[#dc2743] px-4 py-3 text-sm font-medium text-white shadow-md transition hover:opacity-95"
              >
                <InstagramGlyph className="h-5 w-5" />
                Login com Instagram
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-800/50">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Dados da sessão (callback)
                </p>
                <div className="mt-3 space-y-3 text-sm">
                  <DetailRow label="ID" value={session.user.id} />
                  <DetailRow
                    label="@username"
                    value={session.user.username ?? session.user.name ?? "—"}
                  />
                  <DetailRow label="Nome (API)" value={session.user.fullName ?? "—"} />
                  <DetailRow label="Tipo de conta" value={session.user.accountType ?? "—"} />
                  <DetailRow label="E-mail" value={session.user.email ?? "não disponível"} />
                </div>
              </div>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  className="w-full rounded-xl border border-zinc-300 bg-white py-3 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Sair
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
      <span className="shrink-0 text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className="break-all font-mono text-zinc-900 dark:text-zinc-100">{value}</span>
    </div>
  );
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}
