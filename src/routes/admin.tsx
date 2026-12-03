import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Eureka Khong" }] }),
  component: AdminLayout,
});

type AuthState =
  | { status: "loading" }
  | { status: "anon" }
  | { status: "user"; email: string; userId: string; isAdmin: boolean };

function AdminLayout() {
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const check = async (userId?: string, email?: string) => {
      if (!userId) {
        if (active) setAuth({ status: "anon" });
        return;
      }
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (active)
        setAuth({
          status: "user",
          email: email ?? "",
          userId,
          isAdmin: !error && !!data,
        });
    };

    supabase.auth.getSession().then(({ data }) => {
      check(data.session?.user.id, data.session?.user.email ?? "");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      check(session?.user.id, session?.user.email ?? "");
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (auth.status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-paper font-home-body text-ink">
        <div className="inline-flex items-center gap-2.5 rounded-full bg-[#EFE9DF] px-5 py-2.5 font-mono text-[11px] uppercase tracking-widest text-ink-soft">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#D49B27]" />
          <span>Authenticating…</span>
        </div>
      </div>
    );
  }

  if (auth.status === "anon") {
    return <SignIn onSignedIn={() => router.invalidate()} />;
  }

  if (!auth.isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-6 text-center font-home-body text-ink">
        <div className="max-w-md space-y-5 rounded-[2rem] bg-[#EFE9DF]/85 p-8 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
            <span>Access denied</span>
          </div>

          <h1 className="font-display text-3xl italic text-ink">
            This account is not an editor.
          </h1>

          <p className="text-sm font-light leading-relaxed text-ink-soft">
            Ask an existing admin to grant the{" "}
            <code className="rounded-md bg-paper px-1.5 py-0.5 text-xs">
              admin
            </code>{" "}
            role to <strong className="font-medium text-ink">{auth.email}</strong>{" "}
            in the{" "}
            <code className="rounded-md bg-paper px-1.5 py-0.5 text-xs">
              user_roles
            </code>{" "}
            table.
          </p>

          <button
            onClick={() => supabase.auth.signOut()}
            className="rounded-full bg-[#C2592B] px-6 py-2.5 font-mono text-[11px] uppercase tracking-widest text-paper shadow-2xs transition-transform hover:-translate-y-0.5"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <header className="sticky top-0 z-40 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <Link
              to="/admin"
              className="group inline-flex shrink-0 items-center gap-2 font-display text-xl font-semibold italic text-ink transition-colors hover:text-[#C2592B]"
            >
              <span className="h-2 w-2 rounded-full bg-[#C2592B] transition-transform duration-300 group-hover:scale-125" />
              <span>Eureka CMS</span>
            </Link>

            <nav className="flex items-center gap-1 rounded-full bg-ink/[0.045] p-1">
              <Link
                to="/admin"
                activeOptions={{ exact: true }}
                activeProps={{
                  className:
                    "rounded-full bg-paper px-3.5 py-1 font-sans text-xs font-medium text-[#C2592B] shadow-2xs",
                }}
                className="rounded-full px-3.5 py-1 font-sans text-xs font-medium text-ink-soft transition-colors hover:text-ink"
              >
                Dashboard
              </Link>

              <Link
                to="/"
                className="rounded-full px-3.5 py-1 font-sans text-xs font-medium text-ink-soft transition-colors hover:bg-paper/70 hover:text-ink"
              >
                View site →
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="hidden items-center gap-2 rounded-full bg-[#3D7A5A]/12 px-3.5 py-1.5 font-mono text-[10px] text-[#26543C] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
              <span>{auth.email}</span>
            </span>

            <button
              onClick={async () => {
                await supabase.auth.signOut();
                router.invalidate();
              }}
              className="rounded-full bg-ink/[0.06] px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink transition-colors hover:bg-[#C2592B] hover:text-paper"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-16 pt-6">
        <Outlet />
      </main>
    </div>
  );
}

function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
      onSignedIn();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6 font-home-body text-ink selection:bg-[#D49B27]/30">
      <form
        onSubmit={submit}
        className="w-full max-w-md space-y-5 rounded-[2.25rem] bg-[#EFE9DF]/85 p-8 shadow-sm sm:p-10"
      >
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
            <span>CMS · {mode === "signin" ? "Sign in" : "Create account"}</span>
          </span>

          <h1 className="mt-4 font-display text-3xl text-ink sm:text-4xl">
            Editor{" "}
            <span className="font-normal italic text-[#C2592B]">access.</span>
          </h1>
        </div>

        {err && (
          <p className="rounded-2xl bg-red-50 px-4 py-2.5 font-mono text-xs text-red-700">
            {err}
          </p>
        )}

        <label className="block space-y-1.5">
          <span className="block pl-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
            Email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl bg-paper px-4 py-3 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block pl-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
            Password
          </span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-2xl bg-paper px-4 py-3 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40"
          />
        </label>

        <button
          disabled={busy}
          type="submit"
          className="w-full rounded-full bg-[#C2592B] py-3 font-sans text-xs font-medium uppercase tracking-wider text-paper shadow-2xs transition-transform hover:-translate-y-0.5 disabled:opacity-50"
        >
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="w-full rounded-full bg-paper/70 py-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft transition-colors hover:bg-paper hover:text-[#C2592B]"
        >
          {mode === "signin"
            ? "Need an account? Sign up"
            : "Have an account? Sign in"}
        </button>

        <p className="px-1 font-mono text-[10px] leading-relaxed text-ink-mute">
          After signing up, an existing admin must grant your account the{" "}
          <code className="rounded bg-paper px-1 py-0.5">admin</code> role in
          Supabase before you can edit content.
        </p>
      </form>
    </div>
  );
}