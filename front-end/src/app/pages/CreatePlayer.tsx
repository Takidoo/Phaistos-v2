import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { AlertCircle, Sparkles } from "lucide-react";

const API_BASE_URL = "/v1";
const MAX_LENGTH = 50;

export const CreatePlayer = () => {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      setError("Veuillez entrer un pseudo.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/player/createPlayer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem("playerToken", data.token);
        navigate("/");
      } else {
        setError(data.error || "Erreur lors de la création du profil.");
      }
    } catch {
      setError("Impossible de joindre le serveur. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#1a1f3a] to-[#2d1b4e] flex items-center justify-center p-4">
      {/* Particules décoratives */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-[#00d9ff] rounded-full"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 3) * 30}%`,
            }}
            animate={{ y: [0, -20, 0], opacity: [0.1, 0.4, 0.1] }}
            transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm relative"
      >
        {/* Lueur dorée derrière la carte */}
        <div
          className="absolute -inset-2 bg-gradient-to-r from-[#d4af37]/20 via-[#9d4edd]/10 to-[#00d9ff]/20 rounded-3xl blur-2xl"
          aria-hidden="true"
        />

        <div className="relative bg-gradient-to-br from-[#1a1f3a]/90 to-[#0a0e27]/90 backdrop-blur border border-[#d4af37]/25 rounded-2xl shadow-2xl p-8">
          {/* En-tête */}
          <div className="text-center mb-8">
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="inline-flex items-center gap-2 mb-4"
              aria-hidden="true"
            >
              <span className="text-[#d4af37]/50 text-lg">◈</span>
              <span className="text-[#00d9ff]/50 text-sm">✦</span>
              <span className="text-[#d4af37]/50 text-lg">◈</span>
            </motion.div>

            <h1 className="font-cinzel-deco text-3xl text-[#d4af37] mb-2 drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">
              Phaïstos
            </h1>
            <p className="text-[#b8b8c8] text-sm leading-relaxed">
              Choisissez votre nom de Scribe pour commencer la quête
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="username" className="text-sm font-cinzel text-[#d4af37]/80 tracking-wide">
                  Pseudo
                </label>
                <span
                  className={`text-xs tabular-nums transition-colors ${
                    username.length > MAX_LENGTH - 10 ? "text-[#d4af37]" : "text-[#b8b8c8]/50"
                  }`}
                  aria-live="polite"
                >
                  {username.length}/{MAX_LENGTH}
                </span>
              </div>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Votre pseudo de Scribe"
                className="w-full px-4 py-3 bg-[#0a0e27]/70 border border-[#d4af37]/25 rounded-xl text-[#e8e8f0] placeholder-[#b8b8c8]/40 focus:outline-none focus:border-[#00d9ff] focus:ring-2 focus:ring-[#00d9ff]/20 transition-all duration-200 disabled:opacity-50"
                disabled={loading}
                maxLength={MAX_LENGTH}
                minLength={3}
                autoComplete="off"
                autoFocus
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="flex items-start gap-2.5 p-3.5 bg-red-500/10 border border-red-500/40 rounded-xl"
              >
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-red-300 text-sm">{error}</p>
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              type="submit"
              disabled={loading || username.trim().length < 3}
              className="relative w-full group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="relative bg-gradient-to-r from-[#d4af37] to-[#f4d03f] rounded-xl py-3.5 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#d4af37]/30 transition-shadow">
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    aria-hidden="true"
                  >
                    <Sparkles className="w-4 h-4 text-[#0a0e27]" />
                  </motion.div>
                ) : (
                  <Sparkles className="w-4 h-4 text-[#0a0e27]" aria-hidden="true" />
                )}
                <span className="font-cinzel text-[#0a0e27] font-semibold tracking-wide text-sm">
                  {loading ? "Création en cours…" : "Entrer dans la Quête"}
                </span>
              </div>
            </motion.button>
          </form>

          <p className="text-center text-[#b8b8c8]/50 text-xs mt-6 leading-relaxed">
            Minimum 3 caractères · Modifiable plus tard dans votre profil
          </p>
        </div>
      </motion.div>
    </div>
  );
};
