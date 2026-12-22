import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      {
        title: "About — Eureka Khong",
      },
      {
        name: "description",
        content:
          "Learn more about Eureka Khong, her personal and professional inquiries, and her interest in social and ecological systems.",
      },
      {
        property: "og:title",
        content: "About — Eureka Khong",
      },
      {
        property: "og:description",
        content:
          "A little about Eureka Khong, her interests, experiences and ongoing inquiry into social and ecological systems.",
      },
    ],
  }),

  component: AboutPage,
});

const SLAMBOOK_PROMPTS = [
  {
    prompt: "Currently working on",
    answer: "Project Potential & untangling social-ecological systems",
    dotColor: "bg-[#C2592B]",
  },
  {
    prompt: "A question I sit with",
    answer: "What else is there — and how do we build with more congruity?",
    dotColor: "bg-[#3D7A5A]",
  },
  {
    prompt: "Working style",
    answer: "Thoughtful drafts, honest conversations, slow mornings",
    dotColor: "bg-[#D49B27]",
  },
  {
    prompt: "What energizes me",
    answer: "Fieldwork, impromptu plans, spaces where people feel at ease",
    dotColor: "bg-[#3B6E8C]",
  },
  {
    prompt: "Pet peeve at work",
    answer: "Pretending personal life and professional work are separate",
    dotColor: "bg-[#C2592B]",
  },
  {
    prompt: "Happy place",
    answer: "Somewhere quiet with a notebook and no rush to conclude",
    dotColor: "bg-[#3D7A5A]",
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <main>
        {/* HERO */}
        <header className="mx-auto max-w-7xl px-6 pb-14 pt-12 md:pb-20 md:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[2.25rem] bg-[#EFE9DF]/80 p-6 sm:p-10 md:grid-cols-12 md:gap-12 md:p-14">
            {/* HERO TEXT */}
            <div className="animate-reveal md:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
                About Eureka · Page 01
              </span>

              <h1 className="mt-6 font-display text-5xl leading-[1.05] tracking-tight text-ink sm:text-6xl md:text-7xl">
                A life in
                <br />
                <span className="font-normal italic text-[#C2592B]">
                  progress.
                </span>
              </h1>

              <p className="mt-6 max-w-xl font-display text-xl leading-relaxed text-ink/85 md:text-2xl">
                An ongoing exploration of how to live, work, create and relate
                with greater congruity.
              </p>
            </div>

            {/* EUREKA PHOTO (Taped Polaroid-lite feel) */}
            <div className="md:col-span-5">
              <div className="relative rounded-3xl bg-paper p-3 shadow-sm transition-transform duration-500 md:rotate-[1.5deg] md:hover:rotate-0">
                {/* Subtle masking tape strip */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 rounded-sm bg-[#D49B27]/25 backdrop-blur-[1px]"
                />

                <div className="aspect-[4/4.5] overflow-hidden rounded-2xl bg-[#E8E2D5]">
                  <img
                    src="/images/eureka-about.jpg"
                    alt="Eureka Khong"
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-4 px-2 pb-1 font-mono text-[9px] uppercase tracking-widest text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                    Eureka Khong
                  </span>

                  <span>A life in progress</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* INTRODUCTION */}
        <section className="mx-auto max-w-7xl px-6 pb-20 md:pb-24">
          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-14">
            {/* SIDEBAR / SLAMBOOK BASICS */}
            <aside className="space-y-4 md:sticky md:top-28 md:col-span-4">
              <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
                <div className="mb-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-widest text-ink-mute">
                  <span>Quick Facts</span>
                  <span>No. 01</span>
                </div>

                <Meta
                  label="Name"
                  value="Eureka Khong"
                  dotColor="bg-[#C2592B]"
                />

                <Meta
                  label="Based"
                  value="India"
                  dotColor="bg-[#3D7A5A]"
                />

                <Meta
                  label="Interested in"
                  value="Social and ecological systems"
                  dotColor="bg-[#D49B27]"
                />

                <Meta
                  label="Working across"
                  value="Design, ecology, community, research and creative practice"
                  dotColor="bg-[#3B6E8C]"
                />

                <Meta
                  label="Current engagement"
                  value="Project Potential"
                  href="https://www.projectpotential.org"
                  dotColor="bg-[#C2592B]"
                />
              </div>

              {/* CONNECT PILLS */}
              <div className="rounded-3xl bg-[#E6ECE2]/75 p-6">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#26543C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                  <span>Connect</span>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-2">
                  <a
                    href="mailto:eurekakhong@gmail.com"
                    className="rounded-full bg-paper px-4 py-2 font-sans text-xs font-medium text-ink shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-[#C2592B] hover:text-paper"
                  >
                    Email
                  </a>

                  <a
                    href="https://www.linkedin.com/in/eurekakhong/"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-paper px-4 py-2 font-sans text-xs font-medium text-ink shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-[#3D7A5A] hover:text-paper"
                  >
                    LinkedIn ↗
                  </a>

                  <a
                    href="https://www.instagram.com/eurekakhong/"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-paper px-4 py-2 font-sans text-xs font-medium text-ink shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-[#D49B27] hover:text-ink"
                  >
                    Instagram ↗
                  </a>
                </div>
              </div>
            </aside>

            {/* ARTICLE */}
            <article className="md:col-span-8 md:pl-4">
              {/* OPENING THOUGHT */}
              <p className="max-w-[32ch] font-display text-2xl italic leading-[1.35] text-ink md:text-3xl">
                I’ve been named Eureka (!) and I’m on a possibly lifelong
                mission to de-condition myself from all the noise around.
              </p>

              <div className="mt-8 max-w-[65ch] space-y-6 text-base font-light leading-[1.75] text-ink/85 md:text-[17px]">
                <p>
                  In this quest of sieving my beliefs, opinions and
                  expectations, I’ve gradually increased my access to
                  tailor-made experiences, observations and joy.
                </p>

                <p>
                  I enjoy designing my life experiences, both the
                  well-hatched-out ones and the impromptu; those in exploratory
                  company and in solitude; those that help me dive deeper into
                  the unknown or swim out of the unknown, usually into another.
                </p>

                <p>
                  I find it emotionally exhausting to manage perpendicular
                  personal and professional interests. After all, they are both
                  part of the same life.
                </p>
              </div>

              {/* LARGE QUOTE */}
              <div className="my-12 rounded-3xl bg-[#EFE9DF]/80 p-8 sm:p-10">
                <div className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                  <span className="h-2 w-2 rounded-full bg-[#D49B27]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
                </div>

                <blockquote className="mt-4">
                  <p className="font-display text-3xl italic leading-[1.15] text-ink md:text-5xl">
                    “What else is there?”
                  </p>

                  <cite className="mt-4 block font-mono text-[10px] not-italic uppercase tracking-widest text-ink-soft">
                    On social and ecological systems
                  </cite>
                </blockquote>
              </div>

              {/* CONTINUING THOUGHT */}
              <div className="max-w-[65ch] space-y-6 text-base font-light leading-[1.75] text-ink/85 md:text-[17px]">
                <p>
                  Recognising this need was perhaps my most sincere Eureka
                  moment, thus far. Since then, I’ve tried to maintain congruity
                  between the personal and professional parts of my life,
                  allowing them to inform and enrich one another.
                </p>

                <p>
                  My work and interests continue to move across ecology, design,
                  architecture, community, research, art and the everyday
                  experiences through which we understand the world.
                </p>

                <p>
                  This website is a space for those explorations: a collection of
                  projects, observations, reflections, questions and things I am
                  still learning how to articulate.
                </p>
              </div>

              {/* CURRENT WORK + CONTACT CARDS */}
              <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-3xl bg-ink/[0.035] p-6">
                  <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#26543C]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                    <span>Current engagement</span>
                  </p>

                  <p className="mt-3 text-sm font-light leading-relaxed text-ink/85">
                    For more on my current engagement, visit{" "}
                    <a
                      href="https://www.projectpotential.org"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#D49B27]/20 px-3 py-0.5 font-medium text-[#7A5408] transition-colors hover:bg-[#D49B27]/35"
                    >
                      Project Potential ↗
                    </a>
                    .
                  </p>
                </div>

                <div className="rounded-3xl bg-ink/[0.035] p-6">
                  <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
                    <span>Say hello</span>
                  </p>

                  <p className="mt-3 text-sm font-light text-ink/85">
                    Happy to connect.
                  </p>

                  <a
                    href="mailto:eurekakhong@gmail.com"
                    className="mt-2.5 inline-block rounded-full bg-paper px-4 py-1.5 font-sans text-xs font-medium text-ink shadow-2xs transition-colors hover:bg-[#C2592B] hover:text-paper"
                  >
                    eurekakhong@gmail.com
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* GET TO KNOW ME */}
        <section className="mx-auto max-w-7xl px-6 pb-20 md:pb-24">
          <div className="rounded-[2.25rem] bg-[#EFE9DF]/80 p-6 sm:p-10 md:p-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#D49B27]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#7A5408]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                  A few notes
                </span>
                <h2 className="mt-4 font-display text-3xl text-ink md:text-4xl">
                  Get to know{" "}
                  <span className="font-normal italic text-[#C2592B]">
                    me.
                  </span>
                </h2>
              </div>

              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                Updated · Dec 2026
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {SLAMBOOK_PROMPTS.map((item) => (
                <div
                  key={item.prompt}
                  className="rounded-2xl bg-paper p-5 shadow-2xs"
                >
                  <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-ink-mute">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${item.dotColor}`}
                    />
                    <span>{item.prompt}</span>
                  </div>
                  <p className="mt-2.5 border-b border-dashed border-ink/20 pb-2 font-display text-lg italic leading-snug text-ink/90">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* JOURNAL TRANSITION */}
        <section className="mx-auto max-w-7xl px-6 pb-8">
          <div className="flex flex-col justify-between gap-6 rounded-[2rem] bg-[#EFE9DF]/85 p-8 sm:flex-row sm:items-center md:px-12 md:py-10">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D49B27]" />
                <span>Continue exploring</span>
              </p>

              <p className="mt-2 font-display text-2xl text-ink md:text-3xl">
                There&apos;s more to explore.
              </p>
            </div>

            <Link
              to="/journal"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#C2592B] px-6 py-3 font-sans text-xs font-medium uppercase tracking-wider text-paper transition-transform duration-300 hover:-translate-y-0.5"
            >
              <span>Explore the journal</span>
              <span>→</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function Meta({
  label,
  value,
  href,
  dotColor = "bg-[#C2592B]",
}: {
  label: string;
  value: string;
  href?: string;
  dotColor?: string;
}) {
  return (
    <div className="rounded-2xl bg-paper p-4 shadow-2xs">
      <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-ink-mute">
        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
        <span>{label}</span>
      </div>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#D49B27]/15 px-3.5 py-1.5 font-sans text-xs font-medium text-[#7A5408] transition-colors hover:bg-[#D49B27]/30"
        >
          <span>{value}</span>
          <span>↗</span>
        </a>
      ) : (
        <div className="mt-1.5 border-b border-dashed border-ink/20 pb-1.5 font-display text-lg leading-snug text-ink">
          {value}
        </div>
      )}
    </div>
  );
}