"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Compass,
  GraduationCap,
  Plug,
  ShieldCheck,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Logo } from "@/components/shell/Logo";
import { cn } from "@/lib/utils";

type StepId = 0 | 1 | 2 | 3 | 4;

const STEPS = [
  { id: 0, title: "Institution", subtitle: "Tell us where you work" },
  { id: 1, title: "Your role", subtitle: "Pick your primary persona" },
  { id: 2, title: "Invite teammates", subtitle: "Bring two colleagues along" },
  { id: 3, title: "Connect SIS", subtitle: "Wire up your student system" },
  { id: 4, title: "All set", subtitle: "Open the workspace" },
] as const;

const PERSONAS = [
  { id: "advisor", icon: Compass, label: "Academic Advisor", body: "Caseload, outreach, retention." },
  { id: "recruiter", icon: UserPlus, label: "Admissions / Recruiter", body: "Pipeline, scoring, campaigns." },
  { id: "faculty", icon: GraduationCap, label: "Faculty", body: "Content, assessments, insights." },
  { id: "it", icon: Wrench, label: "IT / Technical Support", body: "Tickets, scripts, knowledge." },
  { id: "admin", icon: ShieldCheck, label: "Administrator", body: "Governance, users, integrations." },
];

const SIS_OPTIONS = [
  { id: "banner", name: "Ellucian Banner", note: "Enterprise SIS · most U.S. four-year institutions" },
  { id: "workday", name: "Workday Student", note: "Cloud-native SIS · finance-aligned tenants" },
  { id: "peoplesoft", name: "Oracle PeopleSoft", note: "Legacy SIS · large public systems" },
  { id: "other", name: "Other / not yet decided", note: "We'll wire up an export-based connector" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<StepId>(0);
  const [institution, setInstitution] = useState("Northstar University");
  const [type, setType] = useState("university");
  const [domain, setDomain] = useState("northstaru.edu");
  const [personaId, setPersonaId] = useState("advisor");
  const [invites, setInvites] = useState([
    { email: "daniel.park@northstaru.edu", role: "advisor" },
    { email: "elena.volkov@northstaru.edu", role: "faculty" },
    { email: "", role: "recruiter" },
  ]);
  const [sis, setSis] = useState<string | null>(null);

  const next = () => setStep((s) => (s < 4 ? ((s + 1) as StepId) : s));
  const back = () => setStep((s) => (s > 0 ? ((s - 1) as StepId) : s));

  const onFinish = () => {
    toast.success("Workspace ready", {
      description: "Loading your role-aware dashboard…",
    });
    setTimeout(() => router.push("/dashboard"), 500);
  };

  const progressPct = Math.min(100, (step / 4) * 100);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex items-center justify-between">
        <Logo variant="dark" />
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => router.push("/login")}
        >
          Skip and sign in →
        </Button>
      </header>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            Step {Math.min(step + 1, 4)} of 4
          </span>
          <span className="font-medium text-brand-teal">
            {STEPS[step].title}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-brand-teal transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <Card className="flex flex-col gap-6 p-7">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{STEPS[step].title}</h1>
          <p className="text-sm text-muted-foreground">{STEPS[step].subtitle}</p>
        </header>

        {step === 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inst">Institution name</Label>
              <Input
                id="inst"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="type">Institution type</Label>
              <Select value={type} onValueChange={(v) => setType(v ?? "university")}>
                <SelectTrigger id="type" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="university">4-year University</SelectItem>
                  <SelectItem value="community">Community College</SelectItem>
                  <SelectItem value="k12">K-12 District</SelectItem>
                  <SelectItem value="trade">Trade / Vocational</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="domain">Primary email domain</Label>
              <Input
                id="domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="h-10"
                placeholder="institution.edu"
              />
              <p className="text-xs text-muted-foreground">
                We use this to recognize your team — single-sign-on enrollment uses the
                same domain.
              </p>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PERSONAS.map(({ id, icon: I, label, body }) => {
              const active = personaId === id;
              return (
                <button suppressHydrationWarning
                  key={id}
                  type="button"
                  onClick={() => setPersonaId(id)}
                  className={cn("flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                    active
                      ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/20"
                      : "border-border bg-card hover:border-brand-teal/40",
                  )}
                >
                  <span
                    className={cn("grid size-9 place-items-center rounded-lg",
                      active
                        ? "bg-brand-teal text-white"
                        : "bg-muted text-foreground",
                    )}
                  >
                    <I className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="text-sm font-semibold">{label}</span>
                  <span className="text-xs text-muted-foreground">{body}</span>
                  {active && (
                    <Badge
                      variant="secondary"
                      className="mt-1 gap-1 bg-brand-teal/12 text-brand-teal"
                    >
                      <Check className="size-3" />
                      Primary
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-3">
            {invites.map((inv, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_180px]"
              >
                <Input
                  placeholder="teammate@institution.edu"
                  value={inv.email}
                  onChange={(e) =>
                    setInvites((prev) =>
                      prev.map((p, i) =>
                        i === idx ? { ...p, email: e.target.value } : p,
                      ),
                    )
                  }
                  className="h-10"
                />
                <Select
                  value={inv.role}
                  onValueChange={(v) =>
                    setInvites((prev) =>
                      prev.map((p, i) =>
                        i === idx ? { ...p, role: v ?? "advisor" } : p,
                      ),
                    )
                  }
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PERSONAS.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() =>
                setInvites((prev) => [...prev, { email: "", role: "advisor" }])
              }
              className="w-fit gap-2"
            >
              <Users className="size-4" />
              Add another teammate
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {SIS_OPTIONS.map((opt) => {
              const active = sis === opt.id;
              return (
                <button suppressHydrationWarning
                  key={opt.id}
                  type="button"
                  onClick={() => setSis(opt.id)}
                  className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                    active
                      ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/20"
                      : "border-border bg-card hover:border-brand-teal/40",
                  )}
                >
                  <span
                    className={cn("grid size-10 shrink-0 place-items-center rounded-lg",
                      active
                        ? "bg-brand-teal text-white"
                        : "bg-muted text-foreground",
                    )}
                  >
                    <Plug className="size-4" strokeWidth={1.75} />
                  </span>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold">{opt.name}</span>
                    <span className="text-xs text-muted-foreground">{opt.note}</span>
                  </div>
                  {active && (
                    <CheckCircle2 className="size-5 text-brand-teal" />
                  )}
                </button>
              );
            })}
            <p className="text-xs text-muted-foreground md:col-span-2">
              We&rsquo;ll mock the connection for now. The real connector lands in Phase 2.
            </p>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-brand-teal/15 text-brand-teal">
              <CheckCircle2 className="size-7" />
            </span>
            <h2 className="text-xl font-semibold">Workspace ready, {institution.split("")[0]}.</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              We&apos;ve provisioned your tenant, set your primary persona, queued
              invitations to your teammates, and stubbed the {sis ?? "Banner"}{""}
              integration. You can revise any of this from{""}
              <span className="font-medium text-foreground">Admin → Integrations</span>.
            </p>
            <Card className="grid w-full grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
              <SummaryCell icon={<Building2 className="size-4" />} label="Tenant" value={institution} />
              <SummaryCell
                icon={<Compass className="size-4" />}
                label="Persona"
                value={PERSONAS.find((p) => p.id === personaId)?.label ?? "Advisor"}
              />
              <SummaryCell
                icon={<Plug className="size-4" />}
                label="SIS"
                value={SIS_OPTIONS.find((s) => s.id === sis)?.name ?? "Banner (mock)"}
              />
            </Card>
          </div>
        )}

        <footer className="flex items-center justify-between border-t border-border pt-5">
          <Button
            type="button"
            variant="ghost"
            onClick={back}
            disabled={step === 0}
            className="gap-2"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>

          {step < 4 ? (
            <Button variant="primary"
              type="button"
              onClick={next}
              disabled={step === 0 && !institution}
              className="gap-2"
            >
              Continue
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={onFinish}
              className="gap-2 bg-brand-teal text-white hover:bg-brand-teal/90"
            >
              Open dashboard
              <ArrowRight className="size-4" />
            </Button>
          )}
        </footer>
      </Card>
    </div>
  );
}

function SummaryCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 text-left">
      <span className="grid size-8 place-items-center rounded-lg bg-muted text-foreground">
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="text-sm font-medium">{value}</span>
      </div>
    </div>
  );
}
