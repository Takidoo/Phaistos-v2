import { motion, AnimatePresence } from "motion/react";
import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Sparkles, Loader2 } from "lucide-react";

export function Enigma() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // États pour les données de l'API
  const [enigma, setEnigma] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // États pour le jeu
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isLastStep, setIsLastStep] = useState(false);

  // 1. Récupérer l'énigme actuelle au chargement
  useEffect(() => {
    const fetchCurrentEnigma = async () => {
      try {
        const response = await fetch(`/v1/player/currentStep/${id}`, {
            headers: { "Authorization": `Bearer ` + localStorage.getItem("playerToken") }
        });
        if (!response.ok) throw new Error("Impossible de charger l'énigme");
        const data = await response.json();
        setEnigma(data);
        if (data.finished) {
          navigate("/missions");
        }
      } catch (error) {
        console.error(error);
        navigate("/missions");
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentEnigma();
  }, [id, navigate]);

  const handleChoiceSelect = (index: number) => {
    if (showResult) return;
    setSelectedChoice(index);
  };

  // 2. Envoyer la réponse au serveur pour validation
  const handleSubmit = async () => {
    if (selectedChoice === null) return;

    try {
      const response = await fetch(`/v1/player/submitAnswer`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
            "Authorization": `Bearer ` + localStorage.getItem("playerToken")
        },
        body: JSON.stringify({ standId: id, answerIndex: selectedChoice })
      });

      const result = await response.json();
      
      setIsCorrect(result.correct);
      setIsLastStep(result.finished);
      setShowResult(true);

    } catch (error) {
      alert("Erreur lors de la validation du savoir ancien...");
    }
  };

  const handleContinue = () => {
    if (isCorrect && !isLastStep) {
      // Si bonne réponse et pas fini, on recharge la page pour la question suivante
      window.location.reload(); 
    } else {
      // Si fini ou mauvaise réponse, retour à la liste
      navigate("/missions");
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-[#00d9ff]" /></div>;

  return (
    <div className="min-h-screen px-4 py-8">
      {/* Bouton retour */}
      <motion.button
        onClick={() => navigate("/missions")}
        className="flex items-center gap-2 text-[#d4af37] mb-6 hover:text-[#f4e5b1] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Retour aux Quêtes</span>
      </motion.button>

      <div className="max-w-lg mx-auto">
        {/* En-tête avec progression */}
        <motion.div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-[#00d9ff]" />
            <h1 className="text-2xl bg-gradient-to-r from-[#00d9ff] to-[#d4af37] bg-clip-text text-transparent uppercase tracking-widest">
              Épreuve {enigma.currentStep + 1} / {enigma.totalSteps}
            </h1>
            <Sparkles className="w-5 h-5 text-[#00d9ff]" />
          </div>
        </motion.div>

        {/* Carte de question */}
        <motion.div className="relative bg-gradient-to-br from-[#1a1f3a]/90 to-[#2d1b4e]/90 rounded-2xl border-2 border-[#d4af37]/30 p-6 mb-6 backdrop-blur-xl">
          <p className="text-[#e8e8f0] leading-relaxed text-lg">
            {enigma.question}
          </p>
        </motion.div>

        {/* Choix de réponse (Dynamiques) */}
        <div className="space-y-3 mb-6">
          {enigma.choices.map((choice: string, index: number) => (
            <motion.button
              key={index}
              onClick={() => handleChoiceSelect(index)}
              disabled={showResult}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                selectedChoice === index 
                  ? "border-[#00d9ff] bg-[#00d9ff]/10" 
                  : "border-[#d4af37]/20 bg-[#1a1f3a]/70"
              }`}
            >
               <span className="text-[#b8b8c8]">{choice}</span>
            </motion.button>
          ))}
        </div>

        {/* Validation */}
        {!showResult && (
          <div className="text-center">
            <button
              onClick={handleSubmit}
              disabled={selectedChoice === null}
              className="bg-gradient-to-r from-[#d4af37] to-[#00d9ff] px-8 py-3 rounded-full text-[#1a1f3a] font-bold disabled:opacity-50"
            >
              Déchiffrer le Mystère
            </button>
          </div>
        )}

        {/* Résultat */}
        <AnimatePresence>
          {showResult && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div className={`p-6 rounded-2xl border-2 ${isCorrect ? "border-green-500 bg-green-500/10" : "border-red-500 bg-red-500/10"}`}>
                <div className="flex items-center gap-3 mb-2">
                  {isCorrect ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-red-500" />}
                  <h3 className="font-bold text-white">{isCorrect ? "Savoir Validé !" : "Erreur de Scribe"}</h3>
                </div>
                <p className="text-sm text-gray-300">{enigma.explanation || "Continuez votre apprentissage."}</p>
              </div>

              <button
                onClick={handleContinue}
                className="w-full bg-[#1a1f3a] border-2 border-[#d4af37] py-3 rounded-xl text-[#d4af37]"
              >
                {isLastStep ? "Terminer la Quête" : isCorrect ? "Question Suivante" : "Réessayer plus tard"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}