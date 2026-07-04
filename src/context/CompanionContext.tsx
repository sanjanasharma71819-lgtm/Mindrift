import React, { createContext, useContext, useState } from "react";
import type { Emotion } from "@/lib/emotion";

interface CompanionContextType {
  speaking: boolean;
  setSpeaking: (s: boolean) => void;
  emergency: boolean;
  setEmergency: (e: boolean) => void;
  emotion: Emotion;
  setEmotion: (e: Emotion) => void;
  lastMessage: string;
  setLastMessage: (m: string) => void;
  highStressDetected: boolean;
  setHighStressDetected: (h: boolean) => void;
}

const CompanionContext = createContext<CompanionContextType | undefined>(undefined);

export function CompanionProvider({ children }: { children: React.ReactNode }) {
  const [speaking, setSpeaking] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [emotion, setEmotion] = useState<Emotion>("neutral");
  const [lastMessage, setLastMessage] = useState("");
  const [highStressDetected, setHighStressDetected] = useState(false);

  return (
    <CompanionContext.Provider
      value={{
        speaking,
        setSpeaking,
        emergency,
        setEmergency,
        emotion,
        setEmotion,
        lastMessage,
        setLastMessage,
        highStressDetected,
        setHighStressDetected,
      }}
    >
      {children}
    </CompanionContext.Provider>
  );
}

export function useCompanion() {
  const context = useContext(CompanionContext);
  if (!context) {
    throw new Error("useCompanion must be used within a CompanionProvider");
  }
  return context;
}
