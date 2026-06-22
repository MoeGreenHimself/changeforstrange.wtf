import React, { createContext, useContext, useState, useMemo, ReactNode } from "react";

export interface PersonaProfile {
  tone: "dry" | "weird" | "professional";
  errorFlavor: string;
  microInteractions: boolean;
  fallbackMessage: string;
}

export interface PersonaContextType {
  persona: string;
  setPersona: (persona: string) => void;
  profile: PersonaProfile;
}

const PersonaContext = createContext<PersonaContextType | null>(null);

const PERSONA_PROFILES: Record<string, PersonaProfile> = {
  Jack: {
    tone: "dry",
    errorFlavor: "System anomaly detected. Continuing anyway.",
    microInteractions: true,
    fallbackMessage: "Something went sideways. We're working on it.",
  },
  Stranger: {
    tone: "weird",
    errorFlavor: "Reality flickered, but we're still here.",
    microInteractions: true,
    fallbackMessage: "The universe hiccupped. Proceeding.",
  },
  Default: {
    tone: "professional",
    errorFlavor: "An unexpected error occurred.",
    microInteractions: false,
    fallbackMessage: "Please try again.",
  },
};

interface PersonaProviderProps {
  children: ReactNode;
  initialPersona?: string;
}

/**
 * Persona provider for adaptive behavior across the OS
 * Never blocks rendering, SSR-safe, hydration-safe
 */
export function PersonaProvider({
  children,
  initialPersona = "Jack",
}: PersonaProviderProps) {
  const [persona, setPersona] = useState(initialPersona);

  const profile = useMemo(
    () => PERSONA_PROFILES[persona] ?? PERSONA_PROFILES.Default,
    [persona]
  );

  const value: PersonaContextType = {
    persona,
    setPersona,
    profile,
  };

  return (
    <PersonaContext.Provider value={value}>
      {children}
    </PersonaContext.Provider>
  );
}

/**
 * Hook to access current persona and profile
 */
export function usePersona(): PersonaContextType {
  const context = useContext(PersonaContext);
  if (!context) {
    return {
      persona: "Default",
      setPersona: () => {},
      profile: PERSONA_PROFILES.Default,
    };
  }
  return context;
}

/**
 * Get persona profile without context (for SSR-safe access)
 */
export function getPersonaProfile(personaName: string): PersonaProfile {
  return PERSONA_PROFILES[personaName] ?? PERSONA_PROFILES.Default;
}
