export type PersonaId = "advisor" | "recruiter" | "faculty" | "it" | "admin";

export interface PersonaPillar {
  title: string;
  description: string;
  icon: string;
  variant: "primary" | "secondary";
}

export interface PersonaNavItem {
  label: string;
  path: string;
  icon: string;
}

export interface Persona {
  id: PersonaId;
  label: string;
  shortLabel: string;
  tagline: string;
  homePath: string;
  pillars: PersonaPillar[];
  nav: PersonaNavItem[];
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarUrl?: string;
  tenant: { id: string; name: string };
  roles: PersonaId[];
  defaultRole: PersonaId;
}
