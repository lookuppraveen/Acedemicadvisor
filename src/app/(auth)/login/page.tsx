"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { BrandPanel } from "@/components/auth/BrandPanel";
import { SsoButton } from "@/components/auth/SsoButton";
import { Logo } from "@/components/shell/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("maria.reyes@northstaru.edu");
  const [password, setPassword] = useState("••••••••••");
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    toast.success("Signed in", { description: "Welcome back to AI Advising." });
    setTimeout(() => router.push("/dashboard"), 350);
  };

  const onSso = (brand: string) => {
    toast.info(`Mock SSO · ${brand}`, {
      description: "Routing to your workspace…",
    });
    setTimeout(() => router.push("/dashboard"), 400);
  };

  return (
    <div className="flex min-h-screen w-full">
      <BrandPanel />

      <section className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-md flex-col gap-7">
          <div className="flex flex-col gap-2 lg:hidden">
            <Logo variant="dark" />
          </div>

          <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="text-sm text-muted-foreground">
              Use your institution credentials, or pick an SSO provider below.
            </p>
          </header>

          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Work email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 pl-9"
                  autoComplete="email"
                  placeholder="you@institution.edu"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="#"
                  className="text-xs font-medium text-brand-teal hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 px-9"
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
                <button suppressHydrationWarning
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPwd ? "Hide password" : "Show password"}
                >
                  {showPwd ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox defaultChecked /> Remember this device for 30 days
            </label>

            <Button variant="primary"
              type="submit"
              size="lg"
              disabled={submitting}
              className="h-10 gap-2"
            >
              Sign in
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              or continue with
            </span>
            <Separator className="flex-1" />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <SsoButton brand="okta" onClick={() => onSso("Okta")} />
            <SsoButton brand="azure" onClick={() => onSso("Azure AD")} />
            <SsoButton brand="google" onClick={() => onSso("Google")} />
            <SsoButton brand="saml" onClick={() => onSso("SAML")} />
          </div>

          <p className="text-center text-sm text-muted-foreground">
            First time here?{""}
            <Link
              href="/onboarding"
              className="font-medium text-brand-teal hover:underline"
            >
              Set up your institution →
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
