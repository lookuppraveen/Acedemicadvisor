"use client";

import * as Icons from "lucide-react";
import type { LucideIcon, LucideProps } from "lucide-react";

export function Icon({
  name,
  className,
  strokeWidth = 1.75,
  ...props
}: { name: string } & LucideProps) {
  const Component = (Icons as unknown as Record<string, LucideIcon>)[name];
  if (!Component) return null;
  return <Component className={className} strokeWidth={strokeWidth} {...props} />;
}
