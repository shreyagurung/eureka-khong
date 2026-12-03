import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteNav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/Footer";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Eureka Khong" },
      {
        name: "description",
        content:
          "Get in touch with Eureka Khong. Collaborations, reflections, and reader responses.",
      },
      { property: "og:title", content: "Contact — Eureka Khong" },
      {
        property: "og:description",
        content: "Get in touch with Eureka Khong.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-paper font-home-body text-ink selection:bg-[#D49B27]/30">
      <SiteNav />

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        {/* HERO HEADER */}
        <header className="mb-12 rounded-[2.25rem] bg-[#EFE9DF]/80 p-7 sm:p-10 md:mb-16 md:p-14">
          <div className="max-w-2xl animate-reveal">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C2592B]/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#C2592B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C2592B]" />
              Correspondence
            </span>

            <h1 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
              Write a{" "}
              <span className="font-normal italic text-[#C2592B]">note.</span>
            </h1>

            <p className="mt-4 text-base font-light leading-relaxed text-ink/80 md:text-lg">
              For collaborations, shared inquiries, or a quiet reflection—replies
              arrive within a fortnight, usually on a Sunday.
            </p>
          </div>
        </header>

        {/* SIDEBAR + FORM */}
        <div className="grid items-start gap-10 md:grid-cols-[1fr_1.75fr] md:gap-14">
          {/* LEFT CONTACT DETAILS */}
          <aside className="space-y-4">
            <div className="space-y-3 rounded-3xl bg-ink/[0.035] p-6">
              <Field
                label="Direct"
                value="eurekakhong@gmail.com"
                href="mailto:eurekakhong@gmail.com"
                dotColor="bg-[#C2592B]"
              />

              <Field
                label="Current engagement"
                value="Project Potential"
                href="https://www.projectpotential.org"
                dotColor="bg-[#3D7A5A]"
              />

              <Field
                label="Based"
                value="India"
                dotColor="bg-[#D49B27]"
              />

              <Field
                label="Rhythm"
                value="Slow correspondence · Replies usually on Sundays"
                dotColor="bg-[#3B6E8C]"
              />
            </div>

            {/* SOCIAL PILLS */}
            <div className="rounded-3xl bg-[#E6ECE2]/75 p-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#26543C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                <span>Elsewhere</span>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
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

          {/* RIGHT FORM CARD */}
          <div className="rounded-[2.25rem] bg-ink/[0.035] p-7 sm:p-10 md:p-12">
            {sent ? (
              <div className="rounded-3xl bg-paper p-8 shadow-2xs sm:p-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#3D7A5A]/15 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#26543C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3D7A5A]" />
                  <span>Received</span>
                </div>

                <p className="mt-5 font-display text-2xl italic leading-[1.35] text-ink md:text-3xl">
                  Your note has been filed. You will hear back, possibly on a
                  Sunday.
                </p>

                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-7 rounded-full bg-ink/[0.06] px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-ink transition-colors hover:bg-[#D49B27]/20"
                >
                  Write another note →
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Input
                    label="Your name"
                    name="name"
                    placeholder="How should I address you?"
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                  />
                </div>

                <Input
                  label="Subject"
                  name="subject"
                  placeholder="What is on your mind?"
                />

                <Textarea
                  label="Message"
                  name="message"
                  placeholder="Share a thought, question, or idea…"
                />

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#C2592B] px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-wider text-paper shadow-2xs transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <span>Send correspondence</span>
                    <span>→</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function Field({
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
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          className="mt-1.5 inline-block font-display text-lg text-ink transition-colors hover:text-[#C2592B]"
        >
          {value} {href.startsWith("http") ? "↗" : ""}
        </a>
      ) : (
        <div className="mt-1.5 whitespace-pre-line font-display text-lg leading-snug text-ink">
          {value}
        </div>
      )}
    </div>
  );
}

function Input({
  label,
  name,
  type = "text",
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block pl-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required
        className="w-full rounded-2xl bg-paper px-4 py-3 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40"
      />
    </label>
  );
}

function Textarea({
  label,
  name,
  placeholder,
}: {
  label: string;
  name: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block pl-1 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {label}
      </span>
      <textarea
        name={name}
        rows={5}
        placeholder={placeholder}
        required
        className="w-full resize-none rounded-2xl bg-paper px-4 py-3 font-sans text-sm text-ink shadow-2xs placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-[#C2592B]/40"
      />
    </label>
  );
}