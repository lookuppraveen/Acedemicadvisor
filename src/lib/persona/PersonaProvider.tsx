"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CurrentUser, Persona, PersonaId } from "./types";
import { PERSONAS } from "./personas";

interface PersonaContextValue {
  user: CurrentUser;
  persona: Persona;
  setPersona: (id: PersonaId) => void;
  availablePersonas: Persona[];
}

const PersonaContext = createContext<PersonaContextValue | null>(null);

export function PersonaProvider({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const [activeId, setActiveId] = useState<PersonaId>(user.defaultRole);

  const setPersona = useCallback((id: PersonaId) => {
    setActiveId(id);
  }, []);

  const value = useMemo<PersonaContextValue>(
    () => ({
      user,
      persona: PERSONAS[activeId],
      setPersona,
      availablePersonas: user.roles.map((id) => PERSONAS[id]),
    }),
    [user, activeId, setPersona],
  );

  return <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>;
}

export function usePersona() {
  const ctx = useContext(PersonaContext);
  if (!ctx) throw new Error("usePersona must be used inside <PersonaProvider>");
  return ctx;
}
