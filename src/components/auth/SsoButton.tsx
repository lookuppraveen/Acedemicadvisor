"use client";

import { Button } from "@/components/ui/button";

type Brand = "okta" | "azure" | "google" | "saml";

const COPY: Record<Brand, { label: string; node: React.ReactNode }> = {
  okta: {
    label: "Continue with Okta",
    node: (
      <span className="grid size-5 place-items-center rounded bg-[#007DC1] text-[10px] font-bold text-white">
        O
      </span>
    ),
  },
  azure: {
    label: "Continue with Azure AD",
    node: (
      <span className="grid size-5 grid-cols-2 grid-rows-2 gap-[1.5px]">
        <span className="rounded-[1px] bg-[#F25022]" />
        <span className="rounded-[1px] bg-[#7FBA00]" />
        <span className="rounded-[1px] bg-[#00A4EF]" />
        <span className="rounded-[1px] bg-[#FFB900]" />
      </span>
    ),
  },
  google: {
    label: "Continue with Google",
    node: (
      <span className="grid size-5 place-items-center rounded-full bg-white text-[11px] font-bold text-[#4285F4] ring-1 ring-border">
        G
      </span>
    ),
  },
  saml: {
    label: "SSO via SAML",
    node: (
      <span className="grid size-5 place-items-center rounded bg-brand-ink text-[10px] font-bold text-brand-yellow">
        S
      </span>
    ),
  },
};

export function SsoButton({
  brand,
  onClick,
}: {
  brand: Brand;
  onClick?: () => void;
}) {
  const { label, node } = COPY[brand];
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className="h-10 w-full justify-start gap-3 px-3 text-sm"
    >
      {node}
      {label}
    </Button>
  );
}
