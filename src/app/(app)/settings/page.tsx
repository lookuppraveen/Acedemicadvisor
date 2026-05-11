"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import {
  Accessibility,
  Bell,
  Camera,
  CheckCircle2,
  Download,
  Globe2,
  Key,
  KeyRound,
  Laptop,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  UserCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { usePersona } from "@/lib/persona/PersonaProvider";
import { cn } from "@/lib/utils";

type SectionId =
  |"profile"
  |"notifications"
  |"appearance"
  |"ai"
  |"security"
  |"accessibility";

interface Section {
  id: SectionId;
  label: string;
  description: string;
  icon: typeof UserCircle2;
}

const SECTIONS: Section[] = [
  { id: "profile", label: "Profile", description: "Public details and contact info", icon: UserCircle2 },
  { id: "notifications", label: "Notifications", description: "How and when we ping you", icon: Bell },
  { id: "appearance", label: "Appearance", description: "Theme, density, brand accents", icon: Sun },
  { id: "ai", label: "AI preferences", description: "Tone, citations, defaults", icon: Sparkles },
  { id: "security", label: "Security", description: "2FA, sessions, exports", icon: ShieldCheck },
  { id: "accessibility", label: "Accessibility", description: "Motion, contrast, sizing", icon: Accessibility },
];

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("profile");

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Personal preferences and tenant-wide defaults.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
        {/* Section nav */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav className="flex flex-row gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1.5 lg:flex-col lg:overflow-visible">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const isActive = active === s.id;
              return (
                <button suppressHydrationWarning
                  key={s.id}
                  type="button"
                  onClick={() => setActive(s.id)}
                  className={cn("flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors lg:shrink lg:gap-3",
                    isActive
                      ? "bg-brand-teal/10 text-brand-teal"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="size-4" strokeWidth={1.75} />
                  <span className="hidden lg:flex lg:flex-col lg:gap-0.5 lg:leading-tight">
                    <span>{s.label}</span>
                    <span
                      className={cn("text-[11px] font-normal",
                        isActive ? "text-brand-teal/70" : "text-muted-foreground/70",
                      )}
                    >
                      {s.description}
                    </span>
                  </span>
                  <span className="lg:hidden">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="flex flex-col gap-5">
          {active === "profile" && <ProfileSection />}
          {active === "notifications" && <NotificationsSection />}
          {active === "appearance" && <AppearanceSection />}
          {active === "ai" && <AISection />}
          {active === "security" && <SecuritySection />}
          {active === "accessibility" && <AccessibilitySection />}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*                                 PROFILE                                */
/* ---------------------------------------------------------------------- */

function ProfileSection() {
  const { user } = usePersona();
  const [name, setName] = useState(user.name);
  const [email] = useState(user.email);
  const [title, setTitle] = useState("Senior Academic Advisor");
  const [pronouns, setPronouns] = useState("she/her");
  const [tz, setTz] = useState("America/Chicago");
  const [language, setLanguage] = useState("en-US");
  const [bio, setBio] = useState("10+ years guiding first-generation students through their first two years. I love helping students see what they're capable of.",
  );
  const [dirty, setDirty] = useState(false);

  const onChange = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const save = () => {
    toast.success("Profile updated");
    setDirty(false);
  };

  return (
    <Card className="flex flex-col gap-6 p-6">
      <SectionHeader
        title="Profile"
        description="This is how teammates see you across the workspace."
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
        <div className="flex flex-col items-center gap-2">
          <Avatar className="size-20">
            <AvatarFallback className="bg-brand-teal/15 text-brand-teal text-xl font-semibold">
              {user.initials}
            </AvatarFallback>
          </Avatar>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Camera className="size-3.5" />
            Change photo
          </Button>
        </div>
        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldText label="Full name" value={name} onChange={onChange(setName)} required />
          <FieldText label="Work email" value={email} onChange={() => undefined} disabled hint="SSO-managed" />
          <FieldText label="Title" value={title} onChange={onChange(setTitle)} />
          <FieldText label="Pronouns" value={pronouns} onChange={onChange(setPronouns)} />
          <FieldSelect
            label="Time zone"
            value={tz}
            onChange={onChange(setTz)}
            options={[
              { value: "America/New_York", label: "Eastern (US & Canada)" },
              { value: "America/Chicago", label: "Central (US & Canada)" },
              { value: "America/Denver", label: "Mountain (US & Canada)" },
              { value: "America/Los_Angeles", label: "Pacific (US & Canada)" },
              { value: "Europe/London", label: "London" },
              { value: "Asia/Kolkata", label: "Kolkata" },
            ]}
          />
          <FieldSelect
            label="Language"
            value={language}
            onChange={onChange(setLanguage)}
            options={[
              { value: "en-US", label: "English (US)" },
              { value: "en-GB", label: "English (UK)" },
              { value: "es-ES", label: "Español" },
              { value: "fr-FR", label: "Français" },
              { value: "pt-BR", label: "Português (Brasil)" },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Bio</Label>
        <Textarea
          rows={4}
          value={bio}
          onChange={(e) => {
            setBio(e.target.value);
            setDirty(true);
          }}
          placeholder="A short bio that appears on your profile and in shared notes."
        />
        <p className="text-[11px] text-muted-foreground">{bio.length} / 280 characters</p>
      </div>

      <SaveBar dirty={dirty} onSave={save} onCancel={() => setDirty(false)} />
    </Card>
  );
}

/* ---------------------------------------------------------------------- */
/*                              NOTIFICATIONS                             */
/* ---------------------------------------------------------------------- */

interface NotifChannel {
  id: string;
  label: string;
  description: string;
  email: boolean;
  sms: boolean;
  inapp: boolean;
}

function NotificationsSection() {
  const [channels, setChannels] = useState<NotifChannel[]>([
    { id: "outreach", label: "Outreach replies", description: "When a student replies to a campaign you sent.", email: true, sms: false, inapp: true },
    { id: "atrisk", label: "At-risk escalations", description: "When the AI escalates a student into critical risk.", email: true, sms: true, inapp: true },
    { id: "meetings", label: "Meeting reminders", description: "30 min before a scheduled 1:1.", email: false, sms: true, inapp: true },
    { id: "weekly", label: "Weekly digest", description: "Caseload, AI usage, and what changed this week.", email: true, sms: false, inapp: false },
    { id: "policy", label: "Policy updates", description: "When admins publish a new AI Use Policy.", email: true, sms: false, inapp: true },
    { id: "system", label: "System & maintenance", description: "Planned outages, upgrades, and incidents.", email: true, sms: false, inapp: false },
  ]);
  const [quietHours, setQuietHours] = useState(true);
  const [start, setStart] = useState("18:00");
  const [end, setEnd] = useState("08:00");
  const [dirty, setDirty] = useState(false);

  const toggle = (id: string, ch: keyof Pick<NotifChannel, "email" |"sms" |"inapp">) => {
    setChannels((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [ch]: !c[ch] } : c)),
    );
    setDirty(true);
  };

  const save = () => {
    toast.success("Notification preferences updated");
    setDirty(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-6">
        <SectionHeader
          title="Notifications"
          description="Pick the channel for every event type. We respect your quiet hours below."
        />

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 pr-4 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Event
                </th>
                <ChannelHead icon={<Mail className="size-3.5" />} label="Email" />
                <ChannelHead icon={<Smartphone className="size-3.5" />} label="SMS" />
                <ChannelHead icon={<Bell className="size-3.5" />} label="In-app" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {channels.map((c) => (
                <tr key={c.id} className="hover:bg-muted/40">
                  <td className="py-3 pr-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{c.label}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {c.description}
                      </span>
                    </div>
                  </td>
                  <ChannelToggle
                    label={`Email for ${c.label}`}
                    on={c.email}
                    onChange={() => toggle(c.id, "email")}
                  />
                  <ChannelToggle
                    label={`SMS for ${c.label}`}
                    on={c.sms}
                    onChange={() => toggle(c.id, "sms")}
                  />
                  <ChannelToggle
                    label={`In-app for ${c.label}`}
                    on={c.inapp}
                    onChange={() => toggle(c.id, "inapp")}
                  />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <SectionHeader
          title="Quiet hours"
          description="No SMS or non-urgent in-app pings during this window."
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Switch
            checked={quietHours}
            onCheckedChange={(v) => {
              setQuietHours(!!v);
              setDirty(true);
            }}
            aria-label="Enable quiet hours"
          />
          <span className="text-sm">Quiet hours enabled</span>
        </div>
        {quietHours && (
          <div className="grid grid-cols-2 gap-4 sm:max-w-md">
            <div className="flex flex-col gap-1.5">
              <Label>Start</Label>
              <Input
                type="time"
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  setDirty(true);
                }}
                className="h-10"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>End</Label>
              <Input
                type="time"
                value={end}
                onChange={(e) => {
                  setEnd(e.target.value);
                  setDirty(true);
                }}
                className="h-10"
              />
            </div>
          </div>
        )}
        <SaveBar dirty={dirty} onSave={save} onCancel={() => setDirty(false)} />
      </Card>
    </div>
  );
}

function ChannelHead({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <th className="w-[88px] py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
      <div className="inline-flex items-center gap-1.5">
        {icon}
        {label}
      </div>
    </th>
  );
}

function ChannelToggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <td className="py-3 text-center">
      <div className="inline-flex">
        <Switch checked={on} onCheckedChange={onChange} aria-label={label} />
      </div>
    </td>
  );
}

/* ---------------------------------------------------------------------- */
/*                              APPEARANCE                                */
/* ---------------------------------------------------------------------- */

function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [density, setDensity] = useState("comfortable");
  const [accent, setAccent] = useState("teal");
  const [dirty, setDirty] = useState(false);

  const save = () => {
    toast.success("Appearance updated");
    setDirty(false);
  };

  return (
    <Card className="flex flex-col gap-6 p-6">
      <SectionHeader
        title="Appearance"
        description="Theme and density preferences are stored per browser."
      />

      <section className="flex flex-col gap-3">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Theme
        </Label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { value: "light", label: "Light", icon: Sun, body: "Bright surfaces, slate text." },
            { value: "dark", label: "Dark", icon: Moon, body: "Low-light friendly." },
            { value: "system", label: "System", icon: Monitor, body: "Matches OS preference." },
          ].map((opt) => {
            const Icon = opt.icon;
            const isActive = mounted && theme === opt.value;
            return (
              <button suppressHydrationWarning
                key={opt.value}
                type="button"
                onClick={() => {
                  setTheme(opt.value);
                  setDirty(true);
                }}
                className={cn("flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                  isActive
                    ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                    : "border-border bg-card hover:border-brand-teal/40",
                )}
              >
                <span
                  className={cn("grid size-9 place-items-center rounded-lg",
                    isActive ? "bg-brand-teal text-white" : "bg-muted text-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="text-sm font-semibold">{opt.label}</span>
                <span className="text-[11px] text-muted-foreground">{opt.body}</span>
              </button>
            );
          })}
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Density
        </Label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            { value: "comfortable", label: "Comfortable", body: "Default. Roomy spacing for everyday use." },
            { value: "compact", label: "Compact", body: "Denser tables and lists for power users." },
          ].map((opt) => {
            const isActive = density === opt.value;
            return (
              <button suppressHydrationWarning
                key={opt.value}
                type="button"
                onClick={() => {
                  setDensity(opt.value);
                  setDirty(true);
                }}
                className={cn("flex items-start gap-3 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5",
                  isActive
                    ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                    : "border-border bg-card hover:border-brand-teal/40",
                )}
              >
                <span
                  className={cn("grid size-9 shrink-0 place-items-center rounded-lg",
                    isActive ? "bg-brand-teal text-white" : "bg-muted text-foreground",
                  )}
                >
                  <Laptop className="size-4" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">{opt.label}</span>
                  <span className="text-[11px] text-muted-foreground">{opt.body}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Brand accent
        </Label>
        <p className="text-xs text-muted-foreground">
          Tenant-locked. Talk to your admin to switch palettes.
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "teal", label: "Teal × Yellow", colors: ["oklch(0.704 0.135 184.4)", "oklch(0.879 0.156 86.6)"] },
            { id: "indigo", label: "Indigo × Coral", colors: ["oklch(0.62 0.18 264)", "oklch(0.68 0.18 25)"] },
            { id: "emerald", label: "Emerald × Amber", colors: ["oklch(0.69 0.17 162)", "oklch(0.83 0.16 80)"] },
          ].map((opt) => {
            const isActive = accent === opt.id;
            return (
              <button suppressHydrationWarning
                key={opt.id}
                type="button"
                disabled={opt.id !== "teal"}
                onClick={() => {
                  setAccent(opt.id);
                  setDirty(true);
                }}
                className={cn("flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "border-brand-teal bg-brand-teal/10 text-brand-teal"
                    : "border-border bg-card text-muted-foreground",
                  opt.id !== "teal" && "cursor-not-allowed opacity-60",
                )}
              >
                <span className="flex">
                  {opt.colors.map((c) => (
                    <span
                      key={c}
                      className="size-3 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </span>
                {opt.label}
                {opt.id !== "teal" && (
                  <Badge variant="secondary" className="bg-muted text-muted-foreground">
                    Locked
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <SaveBar dirty={dirty} onSave={save} onCancel={() => setDirty(false)} />
    </Card>
  );
}

/* ---------------------------------------------------------------------- */
/*                            AI PREFERENCES                              */
/* ---------------------------------------------------------------------- */

function AISection() {
  const [tone, setTone] = useState("warm");
  const [requireCitations, setRequireCitations] = useState(true);
  const [redactPii, setRedactPii] = useState(true);
  const [showMockBanner, setShowMockBanner] = useState(true);
  const [autoDraft, setAutoDraft] = useState(false);
  const [riskRecompute, setRiskRecompute] = useState("nightly");
  const [model, setModel] = useState("balanced");
  const [dirty, setDirty] = useState(false);

  const setAndDirty = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const save = () => {
    toast.success("AI preferences updated");
    setDirty(false);
  };

  return (
    <Card className="flex flex-col gap-6 p-6">
      <SectionHeader
        title="AI preferences"
        description="Defaults for AI co-pilot behavior across your workspace."
      />

      <section className="flex flex-col gap-3">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          Default tone
        </Label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { value: "warm", label: "Warm", body: "Friendly, low-pressure." },
            { value: "formal", label: "Formal", body: "Professional, neutral." },
            { value: "urgent", label: "Urgent", body: "Direct, deadline-aware." },
          ].map((opt) => {
            const isActive = tone === opt.value;
            return (
              <button suppressHydrationWarning
                key={opt.value}
                type="button"
                onClick={() => setAndDirty(setTone)(opt.value)}
                className={cn("flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                  isActive
                    ? "border-brand-teal bg-brand-teal/8 ring-2 ring-brand-teal/15"
                    : "border-border bg-card hover:border-brand-teal/40",
                )}
              >
                <span className="text-sm font-semibold">{opt.label}</span>
                <span className="text-[11px] text-muted-foreground">{opt.body}</span>
              </button>
            );
          })}
        </div>
      </section>

      <Separator />

      <ToggleRow
        title="Require citations on every AI output"
        description="The AI will refuse to render an answer that can't be cited."
        checked={requireCitations}
        onChange={setAndDirty(setRequireCitations)}
        locked
        lockedReason="Tenant policy v3.2 enforces this."
      />

      <ToggleRow
        title="Redact PII from prompts"
        description="Detected names, emails, and IDs are masked before reaching the model."
        checked={redactPii}
        onChange={setAndDirty(setRedactPii)}
      />

      <ToggleRow
        title="Show 'AI-drafted, human-reviewed' banner"
        description="Reminds you to review AI output before sending it to a student."
        checked={showMockBanner}
        onChange={setAndDirty(setShowMockBanner)}
      />

      <ToggleRow
        title="Auto-draft outreach for new at-risk students"
        description="Drafts go to your inbox at 7 AM, ready to review and send."
        checked={autoDraft}
        onChange={setAndDirty(setAutoDraft)}
      />

      <Separator />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldSelect
          label="Risk-score recompute"
          value={riskRecompute}
          onChange={setAndDirty(setRiskRecompute)}
          options={[
            { value: "realtime", label: "Real-time (event-driven)" },
            { value: "hourly", label: "Hourly" },
            { value: "nightly", label: "Nightly (recommended)" },
            { value: "weekly", label: "Weekly" },
          ]}
        />
        <FieldSelect
          label="Model preference"
          value={model}
          onChange={setAndDirty(setModel)}
          options={[
            { value: "fast", label: "Fast (Haiku-class)" },
            { value: "balanced", label: "Balanced (Sonnet-class)" },
            { value: "deep", label: "Deep reasoning (Opus-class)" },
          ]}
        />
      </div>

      <SaveBar dirty={dirty} onSave={save} onCancel={() => setDirty(false)} />
    </Card>
  );
}

/* ---------------------------------------------------------------------- */
/*                                SECURITY                                */
/* ---------------------------------------------------------------------- */

function SecuritySection() {
  const { user } = usePersona();
  const [twoFactor, setTwoFactor] = useState(true);
  const [dirty, setDirty] = useState(false);

  const sessions = [
    { id: "s1", label: "Chrome on macOS · Chicago, IL", current: true, lastActive: "Active now", ip: "10.1.4.22" },
    { id: "s2", label: "Safari on iPhone · Chicago, IL", current: false, lastActive: "2 hours ago", ip: "10.1.4.41" },
    { id: "s3", label: "Edge on Windows · St. Louis, MO", current: false, lastActive: "Yesterday", ip: "10.1.7.5" },
  ];

  const recentLogins = [
    { ts: "Today 09:14", method: "Okta SSO", ip: "10.1.4.22", success: true },
    { ts: "Yesterday 17:02", method: "Okta SSO", ip: "10.1.4.41", success: true },
    { ts: "May 8 11:26", method: "Okta SSO + MFA", ip: "10.1.7.5", success: true },
    { ts: "May 6 03:14", method: "Password (blocked)", ip: "203.0.113.42", success: false },
  ];

  const signOut = (id: string) => {
    toast.success(`Session signed out`, { description: id });
  };

  const exportData = () => {
    toast.info("Data export queued", {
      description: "We'll email you when the FERPA-aligned export is ready.",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-6">
        <SectionHeader
          title="Authentication"
          description="SSO is managed by your tenant. Manage MFA and recovery here."
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-brand-teal/12 text-brand-teal">
              <KeyRound className="size-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">Sign-in method</span>
              <span className="text-xs text-muted-foreground">Okta SSO · {user.email}</span>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="gap-1 bg-brand-teal/12 text-brand-teal w-fit"
          >
            <CheckCircle2 className="size-3" />
            Active
          </Badge>
        </div>

        <Separator />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-brand-yellow/30 text-brand-ink">
              <Key className="size-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">Two-factor authentication</span>
              <span className="text-xs text-muted-foreground">
                Required by tenant policy. Authenticator app + 6-digit code.
              </span>
            </div>
          </div>
          <Switch
            checked={twoFactor}
            onCheckedChange={(v) => {
              setTwoFactor(!!v);
              setDirty(true);
            }}
            aria-label="Toggle two-factor authentication"
          />
        </div>

        <SaveBar dirty={dirty} onSave={() => { toast.success("Saved"); setDirty(false); }} onCancel={() => setDirty(false)} />
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <SectionHeader
          title="Active sessions"
          description="Sign out devices you don't recognize."
        />
        <ul className="divide-y divide-border">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
                <Globe2 className="size-4" />
              </span>
              <div className="flex flex-1 flex-col">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-medium">{s.label}</span>
                  {s.current && (
                    <Badge variant="secondary" className="bg-brand-teal/12 text-brand-teal">
                      This device
                    </Badge>
                  )}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {s.lastActive} · {s.ip}
                </span>
              </div>
              {!s.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut(s.label)}
                  className="gap-1.5 text-muted-foreground"
                >
                  <LogOut className="size-3.5" />
                  Sign out
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <SectionHeader
          title="Recent sign-in activity"
          description="The last 30 days. Anything unfamiliar should be reported to your admin."
        />
        <ul className="divide-y divide-border">
          {recentLogins.map((r, i) => (
            <li key={i} className="flex items-center gap-3 py-2.5">
              <span
                className={cn("grid size-2 place-items-center rounded-full",
                  r.success ? "bg-brand-teal" : "bg-destructive",
                )}
              />
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium">
                  {r.method}{""}
                  {!r.success && (
                    <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                      Blocked
                    </Badge>
                  )}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {r.ts} · {r.ip}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-4 p-6">
        <SectionHeader
          title="Your data"
          description="Export or delete your personal advisor activity. Student records stay with the tenant."
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={exportData} variant="outline" className="gap-2">
            <Download className="size-4" />
            Request data export
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-4" />
            Request account deletion
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          GDPR / FERPA-aligned. Deletion requests are processed within 30 days and
          require admin approval.
        </p>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*                              ACCESSIBILITY                             */
/* ---------------------------------------------------------------------- */

function AccessibilitySection() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largerText, setLargerText] = useState(false);
  const [underlineLinks, setUnderlineLinks] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [textSize, setTextSize] = useState("default");
  const [dirty, setDirty] = useState(false);

  const setAndDirty = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const save = () => {
    toast.success("Accessibility preferences updated");
    setDirty(false);
  };

  return (
    <Card className="flex flex-col gap-5 p-6">
      <SectionHeader
        title="Accessibility"
        description="Adjustments that make the app easier to use."
      />

      <ToggleRow
        title="Reduce motion"
        description="Disable non-essential animations and transitions."
        checked={reducedMotion}
        onChange={setAndDirty(setReducedMotion)}
      />
      <ToggleRow
        title="High contrast"
        description="Increase contrast between text, surfaces, and borders."
        checked={highContrast}
        onChange={setAndDirty(setHighContrast)}
      />
      <ToggleRow
        title="Larger text"
        description="Increase the base font size by 12.5%."
        checked={largerText}
        onChange={setAndDirty(setLargerText)}
      />
      <ToggleRow
        title="Always underline links"
        description="Visible underlines on every link, not just on hover."
        checked={underlineLinks}
        onChange={setAndDirty(setUnderlineLinks)}
      />
      <ToggleRow
        title="Show captions on AI streams"
        description="Live transcript appears alongside streaming responses."
        checked={captions}
        onChange={setAndDirty(setCaptions)}
      />

      <Separator />

      <FieldSelect
        label="Text size scale"
        value={textSize}
        onChange={setAndDirty(setTextSize)}
        options={[
          { value: "small", label: "Small (87.5%)" },
          { value: "default", label: "Default (100%)" },
          { value: "large", label: "Large (112.5%)" },
          { value: "xlarge", label: "Extra large (125%)" },
        ]}
      />

      <SaveBar dirty={dirty} onSave={save} onCancel={() => setDirty(false)} />
    </Card>
  );
}

/* ---------------------------------------------------------------------- */
/*                              SHARED PIECES                             */
/* ---------------------------------------------------------------------- */

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col gap-1">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </header>
  );
}

function FieldText({
  label,
  value,
  onChange,
  required,
  disabled,
  hint,
  type ="text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  disabled?: boolean;
  hint?: string;
  type?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        disabled={disabled}
        className="h-10"
      />
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v ?? "")}>
        <SelectTrigger className="h-10">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
  locked,
  lockedReason,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  locked?: boolean;
  lockedReason?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
        {locked && lockedReason && (
          <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3 text-brand-teal" />
            {lockedReason}
          </span>
        )}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={(v) => onChange(!!v)}
        disabled={locked}
        aria-label={title}
      />
    </div>
  );
}

function SaveBar({
  dirty,
  onSave,
  onCancel,
}: {
  dirty: boolean;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
      {dirty && (
        <span className="mr-auto inline-flex items-center gap-1.5 text-xs text-amber-700">
          <span className="size-1.5 rounded-full bg-amber-500" />
          Unsaved changes
        </span>
      )}
      <Button variant="ghost" onClick={onCancel} disabled={!dirty}>
        Cancel
      </Button>
      <Button variant="primary"
        onClick={onSave}
        disabled={!dirty}
        className="gap-2"
      >
        <Save className="size-4" />
        Save changes
      </Button>
    </div>
  );
}
