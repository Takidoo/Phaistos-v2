import { motion } from "motion/react";
import { useState } from "react";
import { User, Trophy, Settings, Moon, Sun, Shield, Edit2, Check, Zap, Target, ArrowLeft, Crown } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useProgress } from "../contexts/ProgressContext";
import { useNavigate } from "react-router";

export function Scribes() {
  const { theme, toggleTheme } = useTheme();
  const { progress, updateUsername } = useProgress();
  const navigate = useNavigate();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(progress.username);
  const [adminCode, setAdminCode] = useState("");
  const [showAdminInput, setShowAdminInput] = useState(false);

  const handleSaveName = () => {
    updateUsername(tempName);
    setIsEditingName(false);
  };

  const handleAdminAccess = () => {
    if (adminCode.toUpperCase() === "PHAISTOS") {
      navigate("/admin");
    } else {
      alert("Code administrateur incorrect");
      setAdminCode("");
    }
  };

  const progressPercentage = (progress.completedQuests.length / progress.totalQuests) * 100;

  return (
    <div className="min-h-screen px-4 py-8">
      {/* En-tête avec bouton retour et thème */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <button
          onClick={() => navigate("/missions")}
          className="text-[var(--color-text-secondary)] hover:text-[var(--color-gold)] transition-colors"
        >
          ← Retour
        </button>
        
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-primary)] hover:border-[var(--color-gold)] transition-colors"
          title="Changer le thème"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-[var(--color-gold)]" />
          ) : (
            <Moon className="w-5 h-5 text-[var(--color-gold)]" />
          )}
        </button>
      </motion.div>

      {/* Titre */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center gap-2 mb-3">
          <User className="w-6 h-6 text-[var(--color-gold)]" />
          <h1 className="text-3xl bg-gradient-to-r from-[var(--color-gold)] via-[var(--color-gold-light)] to-[var(--color-gold)] bg-clip-text text-transparent">
            Mon Profil
          </h1>
        </div>
        <p className="text-[var(--color-text-secondary)] text-sm px-4">
          Votre progression dans la Quête
        </p>
      </motion.div>

      <div className="max-w-lg mx-auto space-y-4">
        {/* Carte de profil */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative bg-[var(--bg-card)] rounded-xl border border-[var(--border-gold)] p-6 backdrop-blur-xl overflow-hidden"
        >
          {/* Lueur d'arrière-plan */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-[var(--color-gold)] to-[var(--color-cyan)] opacity-5"
            animate={{ opacity: [0.05, 0.1, 0.05] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          <div className="relative">
            {/* Avatar et nom */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-cyan)] p-[2px]">
                <div className="w-full h-full bg-[var(--bg-primary)] rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-[var(--color-gold)]" />
                </div>
              </div>

              <div className="flex-1">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="flex-1 bg-[var(--bg-primary)] border border-[var(--color-cyan)]/30 rounded px-2 py-1 text-[var(--color-text-primary)] text-sm focus:outline-none focus:border-[var(--color-cyan)]"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      className="p-1 text-[var(--color-gold)] hover:scale-110 transition-transform"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl text-[var(--color-text-primary)]">
                      {progress.username}
                    </h2>
                    <button
                      onClick={() => {
                        setIsEditingName(true);
                        setTempName(progress.username);
                      }}
                      className="p-1 text-[var(--color-gold)] hover:scale-110 transition-transform"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <p className="text-[var(--color-cyan)] text-sm">{progress.rank}</p>
              </div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[var(--bg-primary)]/50 rounded-lg p-4 border border-[var(--border-primary)] hover:border-[var(--color-gold)]/50 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-4 h-4 text-[var(--color-gold)]" />
                  <span className="text-[var(--color-text-secondary)] text-xs">Points</span>
                </div>
                <p className="text-2xl text-[var(--color-gold)] font-bold">{progress.totalPoints}</p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">points totaux</p>
              </div>

              <div className="bg-[var(--bg-primary)]/50 rounded-lg p-4 border border-[var(--border-primary)] hover:border-[var(--color-cyan)]/50 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-[var(--color-cyan)]" />
                  <span className="text-[var(--color-text-secondary)] text-xs">Quêtes</span>
                </div>
                <p className="text-2xl text-[var(--color-cyan)] font-bold">
                  {progress.completedQuests.length}/{progress.totalQuests}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1">complétées</p>
              </div>
            </div>

            {/* Barre de progression */}
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[var(--color-text-secondary)] text-xs">Progression</span>
                <span className="text-[var(--color-gold)] text-xs">{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full h-2 bg-[var(--bg-primary)]/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full bg-gradient-to-r from-[var(--color-gold)] to-[var(--color-cyan)]"
                />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[var(--bg-card)] rounded-xl border border-[var(--color-purple)]/30 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-[var(--color-purple)]" />
            <h3 className="text-[var(--color-text-primary)]">Accès Administrateur</h3>
          </div>

          {!showAdminInput ? (
            <button
              onClick={() => setShowAdminInput(true)}
              className="w-full py-2 px-4 bg-[var(--color-purple)]/20 hover:bg-[var(--color-purple)]/30 border border-[var(--color-purple)]/30 rounded-lg text-[var(--color-purple)] text-sm transition-colors"
            >
              Connexion Organisateur
            </button>
          ) : (
            <div className="space-y-3">
              <input
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Code administrateur"
                className="w-full bg-[var(--bg-primary)] border border-[var(--color-purple)]/30 rounded-lg px-4 py-2 text-[var(--color-text-primary)] text-sm placeholder:text-[var(--color-text-secondary)]/50 focus:outline-none focus:border-[var(--color-purple)]"
                onKeyDown={(e) => e.key === "Enter" && handleAdminAccess()}
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAdminAccess}
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-cyan)] rounded-lg text-white text-sm hover:opacity-90 transition-opacity"
                >
                  Accéder
                </button>
                <button
                  onClick={() => {
                    setShowAdminInput(false);
                    setAdminCode("");
                  }}
                  className="px-4 py-2 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg text-[var(--color-text-secondary)] text-sm hover:bg-[var(--bg-primary)]/50 transition-colors"
                >
                  Annuler
                </button>
              </div>
              <p className="text-[var(--color-text-secondary)] text-xs text-center">
                Code: PHAISTOS
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}