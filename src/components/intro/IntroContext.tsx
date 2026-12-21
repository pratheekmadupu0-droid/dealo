"use client";

import React, { createContext, useContext, useState } from "react";

interface IntroContextValue {
  introActive: boolean;
  heroRevealReady: boolean;
  setIntroActive: (active: boolean) => void;
  markHeroRevealReady: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  introActive: false,
  heroRevealReady: true,
  setIntroActive: () => {},
  markHeroRevealReady: () => {},
});

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [introActive, setIntroActive] = useState(false);
  const [heroRevealReady, setHeroRevealReady] = useState(true);

  const markHeroRevealReady = () => {
    setHeroRevealReady(true);
  };

  return (
    <IntroContext.Provider
      value={{
        introActive,
        heroRevealReady,
        setIntroActive,
        markHeroRevealReady,
      }}
    >
      {children}
    </IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
