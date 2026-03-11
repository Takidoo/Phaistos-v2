import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { AlertCircle, Loader } from "lucide-react";

interface LoginCredentials {
  username: string;
  password: string;
}

export function AdminLogin() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState<LoginCredentials>({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Vérifier si l'utilisateur est déjà connecté
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      navigate("/admin");
    }
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/v1/author/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem("adminToken", data.token);
        navigate("/admin");
      } else {
        setError(data.error || "Erreur de connexion");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur. Vérifiez que le serveur backend est en cours d'exécution.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#1a1f3a] to-[#2d1b4e] flex items-center justify-center px-4 py-8">
      {/* Particles d'ambiance */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-[#00d9ff] rounded-full opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.6, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Formulaire */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-[#1a1f3a]/80 backdrop-blur-xl rounded-2xl border border-[#d4af37]/30 p-8">
          {/* En-tête */}
          <div className="text-center mb-8">
            <h1 className="text-3xl mb-2 bg-gradient-to-r from-[#00d9ff] via-[#d4af37] to-[#00d9ff] bg-clip-text text-transparent font-bold">
              Panneau Admin
            </h1>
            <p className="text-[#b8b8c8] text-sm">
              Accès réservé aux administrateurs
            </p>
          </div>

          {/* Message d'erreur */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-200 text-sm">{error}</p>
            </motion.div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-[#d4af37] text-sm font-medium mb-2">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                disabled={loading}
                placeholder="Entrez votre nom d'utilisateur"
                className="w-full px-4 py-3 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-[#fff] placeholder-[#8b8ba8] focus:outline-none focus:border-[#d4af37] focus:bg-[#2d1b4e] transition-all disabled:opacity-50"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[#d4af37] text-sm font-medium mb-2">
                Mot de passe
              </label>
              <input
                type="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                disabled={loading}
                placeholder="Entrez votre mot de passe"
                className="w-full px-4 py-3 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-[#fff] placeholder-[#8b8ba8] focus:outline-none focus:border-[#d4af37] focus:bg-[#2d1b4e] transition-all disabled:opacity-50"
              />
            </div>

            {/* Bouton de soumission */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-[#00d9ff] to-[#d4af37] text-[#0a0e27] font-bold rounded-lg hover:shadow-lg hover:shadow-[#00d9ff]/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </motion.button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-[#d4af37]/10 border border-[#d4af37]/30 rounded-lg">
            <p className="text-[#b8b8c8] text-xs text-center">
              💡 Utilisez vos identifiants d'administrateur pour accéder au panneau de contrôle
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
