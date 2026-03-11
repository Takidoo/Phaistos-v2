import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { motion } from "motion/react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export function UnlockQuest() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unlockStand = async () => {
      const standId = searchParams.get("standId");
      
      if (!standId) {
        setStatus("error");
        setMessage("ID de stand manquant");
        setTimeout(() => navigate("/missions"), 3000);
        return;
      }

      try {
        const response = await fetch("/v1/player/unlockQuest", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("playerToken")}`,
          },
          body: JSON.stringify({ standId }),
        });

        const data = await response.json();

        if (response.ok) {
          setStatus("success");
          setMessage(data.message || "Quête débloquée avec succès !");
          setTimeout(() => navigate("/missions"), 2000);
        } else {
          setStatus("error");
          setMessage(data.error || "Erreur lors du déblocage");
          setTimeout(() => navigate("/missions"), 3000);
        }
      } catch (error) {
        setStatus("error");
        setMessage("Erreur de connexion au serveur");
        setTimeout(() => navigate("/missions"), 3000);
      }
    };

    unlockStand();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {status === "loading" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2 className="w-12 h-12 text-[#00d9ff] animate-spin mx-auto mb-4" />
          <p className="text-[#b8b8c8]">Déblocage de la quête...</p>
        </motion.div>
      )}

      {status === "success" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-8 inline-block">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-green-400 mb-2">Succès !</h1>
            <p className="text-[#b8b8c8] mb-4">{message}</p>
            <p className="text-sm text-[#b8b8c8]">Redirection vers les quêtes...</p>
          </div>
        </motion.div>
      )}

      {status === "error" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-8 inline-block">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-red-400 mb-2">Erreur</h1>
            <p className="text-[#b8b8c8] mb-4">{message}</p>
            <p className="text-sm text-[#b8b8c8]">Redirection vers les quêtes...</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
