import { Sparkles, ShieldCheck, Wand2, Users } from "lucide-react";
import { Logo } from "@/components/shell/Logo";

const POINTS = [
  {
    icon: Wand2,
    title: "AI co-pilots scoped to every persona",
    body: "Advisor, recruiter, faculty, IT, and admin — each with their own playbook.",
  },
  {
    icon: ShieldCheck,
    title: "Governed and FERPA-aligned by default",
    body: "Citations, audit trails, and bias review baked into every interaction.",
  },
  {
    icon: Users,
    title: "Built around the people, not the platform",
    body: "Mock-data prototype lets stakeholders validate the experience first.",
  },
];

export function BrandPanel() {
  return (
    <aside className="brand-gradient relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex lg:w-[44%]">
      <div className="relative z-10 flex flex-col gap-1">
        <Logo />
      </div>

      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-inset ring-white/15">
            <Sparkles className="size-3.5 text-brand-yellow" />
            AI Playbook for Higher Education
          </span>
          <h2 className="text-3xl font-semibold leading-[1.2] tracking-tight md:text-4xl">
            Empower every advising touchpoint with an AI co-pilot.
          </h2>
          <p className="max-w-md text-base text-white/80">
            One workspace for advisors, admissions, faculty, and IT — grounded in your
            institution&rsquo;s policies, students, and systems.
          </p>
        </div>

        <ul className="flex flex-col gap-3">
          {POINTS.map(({ icon: I, title, body }) => (
            <li
              key={title}
              className="flex items-start gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-inset ring-white/10 backdrop-blur"
            >
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-yellow/30 text-brand-yellow">
                <I className="size-4" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{title}</span>
                <span className="text-xs text-white/70">{body}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative z-10 text-xs text-white/60">
        Prototype · v0.1 · Mock data only — no real student information is stored.
      </p>
    </aside>
  );
}
