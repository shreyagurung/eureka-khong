import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6 font-home-body text-ink selection:bg-[#D49B27]/30">
      <div className="w-full max-w-lg rounded-[2.25rem] bg-[#EFE9DF]/85 p-8 text-center shadow-sm sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
          404 · Page not found
        </span>

        <h1 className="mt-6 font-display text-6xl leading-none tracking-tight text-ink sm:text-7xl">
          4<span className="font-normal italic text-[#C2592B]">0</span>4
        </h1>

        <h2 className="mt-4 font-display text-2xl italic text-ink sm:text-3xl">
          Wandered off the path.
        </h2>

        <p className="mx-auto mt-3 max-w-sm text-sm font-light leading-relaxed text-ink/80">
          The page you’re looking for doesn’t exist or may have been moved to
          another corner of the archive.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-6 py-3 font-sans text-xs font-medium uppercase tracking-wider text-paper shadow-2xs transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span>Go home</span>
            <span>→</span>
          </Link>

          <Link
            to="/journal"
            className="inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3 font-sans text-xs font-medium uppercase tracking-wider text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D49B27]/20"
          >
            Browse journal
          </Link>
        </div>

        <div className="mt-8 flex items-center justify-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
          <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    const err = error instanceof Error ? error : new Error(String(error));
    reportLovableError(err, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6 font-home-body text-ink selection:bg-[#D49B27]/30">
      <div className="w-full max-w-lg rounded-[2.25rem] bg-[#EFE9DF]/85 p-8 text-center shadow-sm sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#D49B27]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
          Something went wrong
        </span>

        <h1 className="mt-6 font-display text-3xl italic text-ink sm:text-4xl">
          This page didn’t load.
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm font-light leading-relaxed text-ink/80">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-6 py-3 font-sans text-xs font-medium uppercase tracking-wider text-paper shadow-2xs transition-transform duration-200 hover:-translate-y-0.5"
          >
            Try again
          </button>

          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3 font-sans text-xs font-medium uppercase tracking-wider text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3D7A5A] hover:text-paper"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Eureka Khong — A visual field-notes journal" },
      {
        name: "description",
        content:
          "A living repository of long-form reflections, archival photography, and rhythmic media gathered from transit and transition.",
      },
      { property: "og:title", content: "Eureka Khong" },
      {
        property: "og:description",
        content: "A visual field-notes journal and storytelling archive.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,SOFT,wght@0,9..144,100,400..600;1,9..144,100,400..500&family=Plus+Jakarta+Sans:ital,wght@0,300..600;1,400&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}