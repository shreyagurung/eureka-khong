import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative mt-12 w-full overflow-hidden bg-[#E6ECE2] px-6 pb-12 pt-14 text-ink md:mt-20 md:pb-14 md:pt-16">
      {/* DECORATIVE BOTANICAL SUNFLOWERS (Bottom-right organic cluster) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 right-2 opacity-90 sm:right-8 md:right-14"
      >
        <SunflowerCluster />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* MAIN FOOTER */}
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* IDENTITY */}
          <div className="max-w-sm">
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 font-display text-2xl font-semibold italic text-ink transition-colors hover:text-[#C2592B] md:text-3xl"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#D49B27] ring-4 ring-[#C2592B]/20 transition-transform duration-300 group-hover:scale-125" />
              <span>Eureka Khong</span>
            </Link>

            <p className="mt-4 text-sm font-light leading-relaxed text-ink/80">
              A practice of research, design and reflection rooted in place,
              community and more-than-human worlds.
            </p>
          </div>

          {/* NAVIGATION + BACK TO TOP */}
          <div className="flex flex-col items-start gap-4 md:items-end">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-2.5"
            >
              {[
                { to: "/about", label: "About" },
                { to: "/journal", label: "Blog" },
                { to: "/visuals", label: "Assets" },
                { to: "/contact", label: "Contact" },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-full bg-paper/90 px-5 py-2.5 font-sans text-xs font-medium tracking-wide text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C2592B] hover:text-paper"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3D7A5A]/12 px-4 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#26543C] transition-colors hover:bg-[#3D7A5A]/20"
            >
              <span>Back to top</span>
              <span>↑</span>
            </button>
          </div>
        </div>

        {/* BOTTOM META */}
        <div className="mt-14 flex flex-col gap-3 font-mono text-[10px] uppercase tracking-widest text-ink/70 sm:flex-row sm:items-center sm:justify-between md:pr-56">
          <div className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
            <span>© 2026 Eureka Khong</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
            <span>Curated observations</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/* HAND-CRAFTED BOTANICAL SUNFLOWER SVG CLUSTER                               */
/* -------------------------------------------------------------------------- */

function SunflowerCluster() {
  return (
    <svg
      width="240"
      height="155"
      viewBox="0 0 240 155"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-32 w-auto sm:h-36 md:h-40"
    >
      {/* STEMS */}
      <path
        d="M84 155C83 128 85 104 92 78"
        stroke="#3D7A5A"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M154 155C153 132 150 112 146 94"
        stroke="#3D7A5A"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M196 155C197 139 199 125 202 112"
        stroke="#3D7A5A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* LEAVES */}
      <path
        d="M85 124C68 118 58 106 62 96C74 96 83 108 85 124Z"
        fill="#3D7A5A"
        fillOpacity="0.32"
        stroke="#3D7A5A"
        strokeWidth="1.4"
      />
      <path
        d="M88 110C103 101 115 102 117 111C107 117 95 116 88 110Z"
        fill="#3D7A5A"
        fillOpacity="0.25"
        stroke="#3D7A5A"
        strokeWidth="1.4"
      />
      <path
        d="M151 128C166 120 176 121 178 129C168 135 157 134 151 128Z"
        fill="#3D7A5A"
        fillOpacity="0.3"
        stroke="#3D7A5A"
        strokeWidth="1.3"
      />

      {/* TALL SUNFLOWER (Left) */}
      <g transform="translate(92, 66)">
        {Array.from({ length: 14 }).map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-23"
            rx="5.2"
            ry="13"
            fill={i % 2 === 0 ? "#E3A82B" : "#D49B27"}
            stroke="#9A6B10"
            strokeWidth="0.8"
            transform={`rotate(${i * (360 / 14)})`}
          />
        ))}
        <circle cx="0" cy="0" r="13" fill="#4A2E22" />
        <circle
          cx="0"
          cy="0"
          r="9"
          fill="#683D2B"
          stroke="#D49B27"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
      </g>

      {/* MEDIUM SUNFLOWER (Center-right) */}
      <g transform="translate(146, 86)">
        {Array.from({ length: 12 }).map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-18"
            rx="4.4"
            ry="10.5"
            fill={i % 2 === 0 ? "#D49B27" : "#E6B23C"}
            stroke="#9A6B10"
            strokeWidth="0.75"
            transform={`rotate(${i * (360 / 12)})`}
          />
        ))}
        <circle cx="0" cy="0" r="10" fill="#4A2E22" />
        <circle
          cx="0"
          cy="0"
          r="6.5"
          fill="#683D2B"
          stroke="#E6B23C"
          strokeWidth="0.9"
          strokeDasharray="1.5 2.5"
        />
      </g>

      {/* SMALL BUD / BLOOM (Far right) */}
      <g transform="translate(202, 106)">
        {Array.from({ length: 10 }).map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-13"
            rx="3.4"
            ry="7.5"
            fill="#E3A82B"
            stroke="#9A6B10"
            strokeWidth="0.7"
            transform={`rotate(${i * (360 / 10)})`}
          />
        ))}
        <circle cx="0" cy="0" r="7" fill="#4A2E22" />
      </g>
    </svg>
  );
}