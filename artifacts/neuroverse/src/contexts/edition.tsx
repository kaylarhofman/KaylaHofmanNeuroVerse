import { createContext, useContext, useState } from "react";

export type Edition = "adults" | "pediatrics";

interface EditionContextValue {
  edition: Edition;
  setEdition: (e: Edition) => void;
}

const EditionContext = createContext<EditionContextValue>({
  edition: "adults",
  setEdition: () => {},
});

export function EditionProvider({ children }: { children: React.ReactNode }) {
  const [edition, setEditionState] = useState<Edition>(() => {
    try {
      return localStorage.getItem("nv-edition") === "pediatrics" ? "pediatrics" : "adults";
    } catch {
      return "adults";
    }
  });

  const setEdition = (e: Edition) => {
    setEditionState(e);
    try { localStorage.setItem("nv-edition", e); } catch {}
  };

  return (
    <EditionContext.Provider value={{ edition, setEdition }}>
      {children}
    </EditionContext.Provider>
  );
}

export function useEdition() {
  return useContext(EditionContext);
}
