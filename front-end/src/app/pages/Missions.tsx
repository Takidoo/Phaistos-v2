import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { Scroll, Lock, CheckCircle2, Sparkles, Loader2, QrCode } from "lucide-react";
import { useState, useEffect } from "react";

interface Quest {
  id: string;
  name: string;
  desc?: string;
  tease?: string;
  author?: string;
  isCompleted?: boolean;
  currentStep?: number;
}

type QuestStatus = "completed" | "available" | "locked";

interface MissionItem extends Quest {
  status: QuestStatus;
}

export function Missions() {
  const navigate = useNavigate();
  const [quests, setQuests] = useState<{ knownQuests: Quest[]; lockedQuests: Quest[] }>({
    knownQuests: [],
    lockedQuests: [],
  });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const fetchQuests = async () => {
      try {
        const response = await fetch("/v1/player/quests", {
          headers: { Authorization: "Bearer " + localStorage.getItem("playerToken") },
        });
        const data = await response.json();
        setQuests(data);
      } catch {
        showToast("Impossible de charger les quêtes.");
      } finally {
        setLoading(false);
      }
    };
    fetchQuests();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" aria-busy="true" aria-label="Chargement des quêtes">
        <Loader2 className="w-8 h-8 text-[#d4af37] animate-spin" aria-hidden="true" />
      </div>
    );
  }

  const allMissions: MissionItem[] = [
    ...quests.knownQuests.map((q) => ({
      ...q,
      status: (q.isCompleted ? "completed" : "available") as QuestStatus,
    })),
    ...quests.lockedQuests.map((q) => ({ ...q, status: "locked" as QuestStatus })),
  ];

  const completedCount = quests.knownQuests.filter((q) => q.isCompleted).length;
  const unlockedCount = quests.knownQuests.length;
  const lockedCount = quests.lockedQuests.length;

  return (
    <div className="min-h-screen px-4 py-8">
      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role="status"
            aria-live="polite"
            className="fixed top-4 left-4 right-4 max-w-sm mx-auto z-50 p-3.5 bg-[#1a1f3a]/95 border border-[#d4af37]/40 rounded-xl text-[#f4e5b1] text-sm text-center backdrop-blur-xl shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* En-tête */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Sparkles className="w-4 h-4 text-[#d4af37]" aria-hidden="true" />
          <h1 className="text-2xl bg-gradient-to-r from-[#d4af37] via-[#f4e5b1] to-[#d4af37] bg-clip-text text-transparent">
            Vos Quêtes
          </h1>
          <Sparkles className="w-4 h-4 text-[#d4af37]" aria-hidden="true" />
        </div>
        {allMissions.length > 0 && (
          <p className="text-[#b8b8c8] text-xs">
            <span className="text-[#d4af37]">{completedCount}</span> terminée{completedCount !== 1 ? "s" : ""} ·{" "}
            <span className="text-[#00d9ff]">{unlockedCount - completedCount}</span> en cours ·{" "}
            <span className="text-[#b8b8c8]/60">{lockedCount}</span> verrouillée{lockedCount !== 1 ? "s" : ""}
          </p>
        )}
      </motion.div>

      {/* Liste des quêtes */}
      <div className="max-w-lg mx-auto space-y-3" role="list" aria-label="Liste des quêtes">
        {allMissions.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <QrCode className="w-12 h-12 text-[#d4af37]/30 mx-auto mb-4" aria-hidden="true" />
            <p className="text-[#b8b8c8] text-sm">Aucune quête disponible.</p>
            <p className="text-[#b8b8c8]/60 text-xs mt-1">Scannez un QR code pour commencer.</p>
          </motion.div>
        )}

        {allMissions.map((mission, index) => {
          const isLocked = mission.status === "locked";
          const isCompleted = mission.status === "completed";
          const isAvailable = mission.status === "available";

          return (
            <motion.div
              key={mission.id}
              role="listitem"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.07 }}
              whileHover={!isLocked ? { scale: 1.015, x: 4 } : {}}
              className={isLocked ? "opacity-55" : "cursor-pointer"}
              onClick={() => {
                if (isLocked) {
                  showToast("Scannez le QR Code du stand pour débloquer cette quête.");
                } else if (isCompleted) {
                  showToast("Vous avez déjà terminé cette quête !");
                } else {
                  navigate(`/enigma/${mission.id}`);
                }
              }}
            >
              <article className="relative bg-gradient-to-br from-[#1a1f3a]/80 to-[#2d1b4e]/80 rounded-xl border border-[#d4af37]/20 p-4 pb-4 backdrop-blur-xl overflow-hidden hover:border-[#d4af37]/40 transition-colors">
                {/* Symbole décoratif */}
                <span className="absolute top-3 right-3 text-3xl opacity-20 select-none font-cinzel" aria-hidden="true">
                  {isCompleted ? "◈" : isAvailable ? "✦" : "◊"}
                </span>

                {/* Statut */}
                <div className="flex items-center gap-1.5 mb-2">
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37]" aria-hidden="true" />}
                  {isAvailable && <Scroll className="w-3.5 h-3.5 text-[#00d9ff]" aria-hidden="true" />}
                  {isLocked && <Lock className="w-3.5 h-3.5 text-[#b8b8c8]/50" aria-hidden="true" />}
                  <span className="text-[0.65rem] uppercase tracking-[0.15em] font-cinzel text-[#b8b8c8]/70">
                    {isCompleted ? "Terminée" : isAvailable ? "En cours" : "Verrouillée"}
                  </span>
                </div>

                {/* Titre */}
                <h2
                  className={`text-lg mb-1 pr-10 leading-tight ${
                    isLocked
                      ? "text-[#b8b8c8]/50"
                      : isCompleted
                      ? "bg-gradient-to-r from-[#d4af37] to-[#f4e5b1] bg-clip-text text-transparent"
                      : "bg-gradient-to-r from-[#00d9ff] to-[#5ef4ff] bg-clip-text text-transparent"
                  }`}
                >
                  {mission.name}
                </h2>

                {/* Info secondaire */}
                <p className="text-xs text-[#b8b8c8]/70">
                  {isLocked
                    ? "Scannez le QR Code pour débloquer"
                    : `Par ${mission.author || "Ancien Scribe"}`}
                </p>

                {/* Barre de progression pour les quêtes en cours */}
                {isAvailable && (mission.currentStep ?? 0) > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-0.5 flex-1 bg-[#0a0e27]/80 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "40%" }}
                        className="h-full bg-gradient-to-r from-[#00d9ff] to-[#d4af37]"
                      />
                    </div>
                    <span className="text-[0.6rem] text-[#00d9ff] font-cinzel tabular-nums">
                      Étape {mission.currentStep}
                    </span>
                  </div>
                )}
              </article>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
