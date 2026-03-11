import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface UserProgress {
  username: string;
  totalPoints: number;
  completedQuests: number[];
  totalQuests: number;
  rank: string;
}

interface ProgressContextType {
  progress: UserProgress;
  completeQuest: (questId: number, points: number) => void;
  updateUsername: (name: string) => void;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const calculateRank = (points: number): string => {
  if (points >= 300) return "Grand Archiviste";
  if (points >= 200) return "Gardien des Runes";
  if (points >= 100) return "Déchiffreur";
  if (points >= 50) return "Apprenti Scribe";
  return "Novice";
};

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem("lqds-progress");
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      username: "Voyageur",
      totalPoints: 0,
      completedQuests: [],
      totalQuests: 5,
      rank: "Novice",
    };
  });

  useEffect(() => {
    localStorage.setItem("lqds-progress", JSON.stringify(progress));
  }, [progress]);

  const completeQuest = (questId: number, points: number) => {
    setProgress((prev) => {
      if (prev.completedQuests.includes(questId)) return prev;
      
      const newPoints = prev.totalPoints + points;
      return {
        ...prev,
        totalPoints: newPoints,
        completedQuests: [...prev.completedQuests, questId],
        rank: calculateRank(newPoints),
      };
    });
  };

  const updateUsername = (name: string) => {
    setProgress((prev) => ({
      ...prev,
      username: name || "Voyageur",
    }));
  };

  return (
    <ProgressContext.Provider value={{ progress, completeQuest, updateUsername }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return context;
}
