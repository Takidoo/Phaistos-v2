import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { User, Trophy, Moon, Sun, Shield, Edit2, Check, Target, Loader2, AlertCircle } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useNavigate } from "react-router";

interface PlayerProfile {
  username: string;
  totalPoints: number;
  completedQuests: number;
  totalQuests: number;
  rank: string;
}

const RANK_COLORS: Record<string, string> = {
  "Novice": "text-[#b8b8c8]",
  "Apprenti Scribe": "text-emerald-400",
  "Déchiffreur": "text-[#00d9ff]",
  "Gardien des Runes": "text-[#9d4edd]",
  "Grand Archiviste": "text-[#d4af37]",
};

const RANK_BORDER: Record<string, string> = {
  "Novice": "border-[#b8b8c8]/30",
  "Apprenti Scribe": "border-emerald-400/40",
  "Déchiffreur": "border-[#00d9ff]/40",
  "Gardien des Runes": "border-[#9d4edd]/50",
  "Grand Archiviste": "border-[#d4af37]/60",
};

export function Scribes() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSavingName, setIsSavingName] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchProfile = async () => {
    const token = localStorage.getItem("playerToken");
    if (!token) {
      navigate("/create-player", { replace: true });
      return;
    }

    try {
      const response = await fetch("/v1/player/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("playerToken");
          navigate("/create-player", { replace: true });
          return;
        }
        throw new Error(data.error || "Impossible de charger le profil");
      }

      setProfile(data);
      setTempName(data.username);
    } catch (err: any) {
      setError(err.message || "Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveName = async () => {
    if (!profile || isSavingName) return;
    const token = localStorage.getItem("playerToken");
    if (!token) { navigate("/create-player", { replace: true }); return; }

    setIsSavingName(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/v1/player/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username: tempName }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de mettre à jour le pseudo");

      setProfile((prev) => (prev ? { ...prev, username: data.username } : prev));
      setTempName(data.username);
      setIsEditingName(false);
      setMessage("Pseudo mis à jour !");
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      setError(err.message || "Erreur de connexion au serveur");
    } finally {
      setIsSavingName(false);
    }
  };

  const completedQuests = profile?.completedQuests ?? 0;
  const totalQuests = profile?.totalQuests ?? 0;
  const progressPercentage = totalQuests > 0 ? (completedQuests / totalQuests) * 100 : 0;
  const rank = profile?.rank ?? "Novice";
  const rankColor = RANK_COLORS[rank] ?? "text-[#00d9ff]";
  const rankBorder = RANK_BORDER[rank] ?? "border-[#00d9ff]/30";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" aria-busy="true">
        <Loader2 className="w-8 h-8 text-[#d4af37] animate-spin" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      {/* En-tête */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <button
          onClick={() => navigate("/")}
          className="font-cinzel text-[#b8b8c8] hover:text-[#d4af37] transition-colors text-sm tracking-wide"
          aria-label="Retour à l'accueil"
        >
          ← Accueil
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-[#1a1f3a]/60 border border-[#d4af37]/20 hover:border-[#d4af37]/50 transition-colors"
          aria-label={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-[#d4af37]" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 text-[#d4af37]" aria-hidden="true" />
          )}
        </button>
      </motion.div>

      {/* Titre */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <User className="w-5 h-5 text-[#d4af37]" aria-hidden="true" />
          <h1 className="text-2xl bg-gradient-to-r from-[#d4af37] via-[#f4e5b1] to-[#d4af37] bg-clip-text text-transparent">
            Mon Profil
          </h1>
        </div>
        <p className="text-[#b8b8c8]/70 text-sm">Votre progression dans la Quête</p>
      </motion.div>

      <div className="max-w-lg mx-auto space-y-4">
        {/* Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            {error}
          </motion.div>
        )}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm text-center"
          >
            {message}
          </motion.div>
        )}

        {/* Carte de profil */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative bg-[#1a1f3a]/80 rounded-2xl border border-[#d4af37]/20 p-6 backdrop-blur-xl overflow-hidden"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-[#d4af37]/5 to-[#00d9ff]/5"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 4, repeat: Infinity }}
            aria-hidden="true"
          />

          <div className="relative space-y-5">
            {/* Avatar + nom */}
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#d4af37] to-[#00d9ff] p-[2px]">
                  <div className="w-full h-full bg-[#0a0e27] rounded-full flex items-center justify-center">
                    <User className="w-7 h-7 text-[#d4af37]" aria-hidden="true" />
                  </div>
                </div>
                {/* Badge de rang */}
                <div
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-[#0a0e27] flex items-center justify-center text-[0.5rem] font-cinzel font-bold ${
                    rank === "Grand Archiviste"
                      ? "bg-[#d4af37] text-[#0a0e27]"
                      : rank === "Gardien des Runes"
                      ? "bg-[#9d4edd] text-white"
                      : "bg-[#1a1f3a] text-[#b8b8c8]"
                  }`}
                  aria-hidden="true"
                >
                  {completedQuests}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      aria-label="Nouveau pseudo"
                      className="flex-1 bg-[#0a0e27] border border-[#00d9ff]/40 rounded-lg px-3 py-1.5 text-[#e8e8f0] text-sm focus:outline-none focus:border-[#00d9ff] focus:ring-1 focus:ring-[#00d9ff]/30"
                      autoFocus
                      maxLength={50}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSaveName(); if (e.key === "Escape") setIsEditingName(false); }}
                    />
                    <button
                      onClick={handleSaveName}
                      disabled={isSavingName}
                      aria-label="Confirmer le nouveau pseudo"
                      className="p-1.5 text-[#d4af37] hover:scale-110 transition-transform disabled:opacity-50"
                    >
                      {isSavingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg text-[#e8e8f0] truncate">{profile?.username || "Voyageur"}</h2>
                    <button
                      onClick={() => { setIsEditingName(true); setTempName(profile?.username || ""); }}
                      aria-label="Modifier le pseudo"
                      className="p-1 text-[#d4af37]/60 hover:text-[#d4af37] hover:scale-110 transition-all flex-shrink-0"
                    >
                      <Edit2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
                <p className={`text-xs font-cinzel tracking-wide mt-0.5 ${rankColor}`}>
                  {rank}
                </p>
              </div>
            </div>

            {/* Badge de rang complet */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${rankBorder} bg-[#0a0e27]/40`}>
              <span className="text-lg" aria-hidden="true">
                {rank === "Grand Archiviste" ? "🏛️" : rank === "Gardien des Runes" ? "🔮" : rank === "Déchiffreur" ? "📜" : rank === "Apprenti Scribe" ? "✒️" : "🗝️"}
              </span>
              <div>
                <p className={`text-xs font-cinzel tracking-wider ${rankColor}`}>{rank}</p>
                <p className="text-[0.6rem] text-[#b8b8c8]/60">{completedQuests} quête{completedQuests !== 1 ? "s" : ""} terminée{completedQuests !== 1 ? "s" : ""}</p>
              </div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#0a0e27]/50 rounded-xl p-4 border border-[#d4af37]/20 hover:border-[#d4af37]/40 transition-colors">
                <div className="flex items-center gap-1.5 mb-2">
                  <Trophy className="w-3.5 h-3.5 text-[#d4af37]" aria-hidden="true" />
                  <span className="text-[#b8b8c8]/70 text-xs">Points</span>
                </div>
                <p className="text-2xl text-[#d4af37] font-bold tabular-nums">{profile?.totalPoints ?? 0}</p>
                <p className="text-[0.6rem] text-[#b8b8c8]/50 mt-0.5">points totaux</p>
              </div>

              <div className="bg-[#0a0e27]/50 rounded-xl p-4 border border-[#00d9ff]/20 hover:border-[#00d9ff]/40 transition-colors">
                <div className="flex items-center gap-1.5 mb-2">
                  <Target className="w-3.5 h-3.5 text-[#00d9ff]" aria-hidden="true" />
                  <span className="text-[#b8b8c8]/70 text-xs">Quêtes</span>
                </div>
                <p className="text-2xl text-[#00d9ff] font-bold tabular-nums">
                  {completedQuests}<span className="text-base text-[#b8b8c8]/50">/{totalQuests}</span>
                </p>
                <p className="text-[0.6rem] text-[#b8b8c8]/50 mt-0.5">complétées</p>
              </div>
            </div>

            {/* Barre de progression */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-[#b8b8c8]/70 text-xs">Progression globale</span>
                <span className="text-[#d4af37] text-xs font-cinzel tabular-nums">{Math.round(progressPercentage)}%</span>
              </div>
              <div
                className="w-full h-2 bg-[#0a0e27]/70 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(progressPercentage)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${Math.round(progressPercentage)}% de quêtes complétées`}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-[#d4af37] to-[#00d9ff] rounded-full"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Accès administrateur */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-[#1a1f3a]/60 rounded-2xl border border-[#9d4edd]/25 p-5 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-[#9d4edd]" aria-hidden="true" />
            <h3 className="text-[#e8e8f0] text-sm">Accès Administrateur</h3>
          </div>

          <button
            onClick={() => {
              const hasAdminToken = !!localStorage.getItem("adminToken");
              navigate(hasAdminToken ? "/admin" : "/admin-login");
            }}
            className="w-full py-2.5 px-4 bg-[#9d4edd]/15 hover:bg-[#9d4edd]/25 border border-[#9d4edd]/30 hover:border-[#9d4edd]/50 rounded-xl font-cinzel text-[#9d4edd] text-xs tracking-wide transition-all"
          >
            Connexion Organisateur Sécurisée
          </button>
        </motion.div>
      </div>
    </div>
  );
}
