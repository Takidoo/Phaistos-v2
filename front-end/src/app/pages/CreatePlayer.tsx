import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";

const API_BASE_URL = "/v1";

export const CreatePlayer = () => {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim()) {
      setError("Veuillez entrer un pseudo");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/player/createPlayer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: username.trim() }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        // Stocker le token dans localStorage
        localStorage.setItem("playerToken", data.token);
        // Rediriger vers la page d'accueil
        navigate("/");
      } else {
        setError(data.error || "Erreur lors de la création du profil");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#2d1b4e] to-[#0a0e27] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-[#0a0e27]/80 backdrop-blur border border-[#d4af37]/20 rounded-lg shadow-2xl p-8">
          <h1 className="text-3xl font-bold text-center text-[#d4af37] mb-2">
            Phaïstos
          </h1>
          <p className="text-center text-gray-400 mb-8">
            Choisissez votre pseudo pour commencer
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Pseudo
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Entrez votre pseudo"
                className="w-full px-4 py-3 bg-[#1a1f3a] border border-[#d4af37]/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#d4af37] transition"
                disabled={loading}
                maxLength={50}
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-500/20 border border-red-500/50 rounded text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-[#d4af37] to-[#f4d03f] text-[#0a0e27] font-bold rounded-lg hover:shadow-lg hover:shadow-[#d4af37]/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Création en cours..." : "Commencer"}
            </motion.button>
          </form>

          <p className="text-center text-gray-500 text-xs mt-6">
            Vous pourrez changer votre pseudo plus tard
          </p>
        </div>
      </motion.div>
    </div>
  );
};
