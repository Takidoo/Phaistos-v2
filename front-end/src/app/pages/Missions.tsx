import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { Scroll, Lock, CheckCircle2, Sparkles, Loader2 } from "lucide-react";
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

export function Missions() {
  const navigate = useNavigate();
  const [quests, setQuests] = useState<{ knownQuests: Quest[]; lockedQuests: Quest[] }>({ knownQuests: [], lockedQuests: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuests = async () => {
      try {
        const response = await fetch("/v1/player/quests", {
            headers: { "Authorization": `Bearer ` + localStorage.getItem("playerToken") }
        });
        const data = await response.json();
        setQuests(data);
      } catch (error) {
        console.error("Erreur de chargement:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuests();
  }, []);

  if (loading) return (
    <div className="flex h-screen items-center justify-center text-[#d4af37]">
      <Loader2 className="w-8 h-8 animate-spin" />
    </div>
  );

  const allMissions = [
    ...quests.knownQuests.map(q => ({
      ...q,
      status: q.isCompleted ? "completed" : "available",
      color: q.isCompleted ? "from-[#d4af37] to-[#f4e5b1]" : "from-[#00d9ff] to-[#5ef4ff]",
      symbol: q.isCompleted ? "◈" : "✦"
    })),
    ...quests.lockedQuests.map(q => ({
      ...q,
      status: "locked",
      color: "from-gray-500 to-gray-600",
      symbol: "◊"
    }))
  ];

  return (
    <div className="min-h-screen px-4 py-8">
      {/* En-tête (inchangé) */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-[#d4af37]" />
          <h1 className="text-3xl bg-gradient-to-r from-[#d4af37] via-[#f4e5b1] to-[#d4af37] bg-clip-text text-transparent">
            Vos Quêtes
          </h1>
          <Sparkles className="w-5 h-5 text-[#d4af37]" />
        </div>
      </motion.div>

      {/* Liste des missions dynamiques */}
      <div className="max-w-lg mx-auto space-y-4">
        {allMissions.map((mission, index) => (
          <motion.div
            key={mission.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={mission.status !== "locked" ? { scale: 1.02, x: 5 } : {}}
            className={`relative ${mission.status === "locked" ? "opacity-60" : "cursor-pointer"}`}
            onClick={() => {
              if (mission.status === "locked" ||mission.status === "completed") {
                alert("Quête " + mission.status) 
              } else {
                navigate(`/enigma/${mission.id}`);
              }
            }}
          >
            <div className="relative bg-gradient-to-br from-[#1a1f3a]/80 to-[#2d1b4e]/80 rounded-xl border border-[#d4af37]/20 p-4 backdrop-blur-xl overflow-hidden">
              
              {/* Symbole et contenu (utilisant les données de l'API) */}
              <div className="absolute top-3 right-3 text-4xl opacity-30">
                {mission.symbol}
              </div>

              <div className="flex items-center gap-2 mb-2">
                {mission.status === "completed" && <CheckCircle2 className="w-3 h-3 text-[#d4af37]" />}
                {mission.status === "available" && <Scroll className="w-3 h-3 text-[#00d9ff]" />}
                {mission.status === "locked" && <Lock className="w-3 h-3 text-gray-500" />}
                <span className="text-xs uppercase tracking-widest">{mission.status}</span>
              </div>

              <h3 className={`text-xl mb-1 pr-12 ${
                mission.status === "locked" ? "text-gray-500" : `bg-gradient-to-r ${mission.color} bg-clip-text text-transparent`
              }`}>
                {mission.name}
              </h3>
              
              <p className="text-sm text-[#b8b8c8]">
                {mission.status === "locked" 
                    ? "Scannez le QR Code sur le stand pour débloquer" 
                    : `Par ${mission.author || 'Ancien Scribe'}`}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}