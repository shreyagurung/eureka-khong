import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule px-6 py-10 md:py-12">
      <div className="mx-auto w-full max-w-6xl">

        {/* MAIN FOOTER */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">

          {/* IDENTITY */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-home-display text-xl italic text-accent"
            >
              Eureka Khong
            </Link>

            <p className="mt-3 max-w-[280px] text-sm leading-relaxed text-ink-soft">
              A practice of research, design and reflection rooted in place,
              community and more-than-human worlds.
            </p>
          </div>

          {/* NAVIGATION */}
          <nav
            aria-label="Footer navigation"
            className="md:col-span-7 md:flex md:justify-center"
          >
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm md:flex md:flex-wrap md:items-start md:gap-x-10">
              <Link
                to="/about"
                className="transition-colors hover:text-accent"
              >
                About
              </Link>

              <Link
                to="/journal"
                className="transition-colors hover:text-accent"
              >
                Blog
              </Link>

              <Link
                to="/visuals"
                className="transition-colors hover:text-accent"
              >
                Assets
              </Link>

              <Link
                to="/contact"
                className="transition-colors hover:text-accent"
              >
                Contact
              </Link>
            </div>
          </nav>
        </div>

        {/* BOTTOM LINE */}
        <div className="mt-10 flex flex-col gap-3 border-t border-rule pt-5 font-home-display text-[9px] uppercase tracking-[0.15em] text-ink-mute sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Eureka Khong</span>
          <span>Curated observations</span>
        </div>

      </div>
    </footer>
  );
}