import { Link } from "@tanstack/react-router";
import { useState } from "react";

const links = [
  { to: "/about", label: "About" },
  { to: "/journal", label: "Blog" },
  { to: "/series", label: "Series" },
  { to: "/visuals", label: "Assets" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 md:py-5">
        {/* BRAND */}
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 truncate font-display text-2xl font-semibold italic tracking-tight text-ink transition-colors hover:text-[#C2592B]"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#C2592B] transition-transform duration-300 group-hover:scale-125" />
          <span className="truncate">Eureka Khong</span>
        </Link>

        {/* CENTERED TACTILE PILL BAR */}
        <div className="hidden items-center gap-1 rounded-full bg-ink/[0.045] p-1.5 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-full px-4 py-1.5 font-sans text-xs font-medium tracking-wide text-ink-soft transition-all duration-200 hover:bg-paper/70 hover:text-ink"
              activeProps={{
                className:
                  "rounded-full bg-paper px-4 py-1.5 font-sans text-xs font-medium tracking-wide text-[#C2592B] shadow-2xs",
              }}
              activeOptions={{ exact: false }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* RIGHT EDITION PILL + MOBILE TOGGLE */}
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full bg-[#D49B27]/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#7A5408] md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
            Vol. 04 / 2026
          </span>

          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-full bg-ink/[0.06] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink transition-colors hover:bg-[#D49B27]/20 md:hidden"
            aria-label="Toggle menu"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {open && (
        <div className="px-6 pb-5 pt-1 md:hidden">
          <div className="flex flex-col gap-1.5 rounded-2xl bg-[#EFE9DF] p-3 shadow-sm">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-2.5 font-display text-lg text-ink transition-colors hover:bg-paper/70"
                activeProps={{
                  className:
                    "rounded-xl bg-paper px-4 py-2.5 font-display text-lg text-[#C2592B] shadow-2xs",
                }}
              >
                {l.label}
              </Link>
            ))}

            <div className="mt-2 flex items-center justify-between px-4 pt-2 font-mono text-[10px] uppercase tracking-wider text-ink-soft">
              <span>Vol. 04 / 2026</span>
              <span className="h-2 w-2 rounded-full bg-[#3D7A5A]" />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
