import { motion, AnimatePresence } from "motion/react";
import { useParams, useNavigate } from "react-router";
import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Sparkles, Loader2 } from "lucide-react";

const CHOICE_LABELS = ["A", "B", "C", "D", "E", "F"];

export function Enigma() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [enigma, setEnigma] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isLastStep, setIsLastStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCurrentEnigma = async () => {
      try {
        const response = await fetch(`/v1/player/currentStep/${id}`, {
          headers: { Authorization: "Bearer " + localStorage.getItem("playerToken") },
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        setEnigma(data);
        if (data.finished) navigate("/missions");
      } catch {
        navigate("/missions");
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentEnigma();
  }, [id, navigate]);

  const handleSubmit = useCallback(async () => {
    if (selectedChoice === null || submitting) return;
    setSubmitting(true);

    try {
      const response = await fetch("/v1/player/submitAnswer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("playerToken"),
        },
        body: JSON.stringify({ standId: id, answerIndex: selectedChoice }),
      });

      const result = await response.json();
      setIsCorrect(result.correct);
      setIsLastStep(result.finished);
      setShowResult(true);
    } catch {
      // fail silently — user can retry
    } finally {
      setSubmitting(false);
    }
  }, [id, selectedChoice, submitting]);

  // Keyboard navigation
  useEffect(() => {
    if (showResult || loading || !enigma) return;

    const handleKey = (e: KeyboardEvent) => {
      const idx = parseInt(e.key) - 1;
      if (!isNaN(idx) && idx >= 0 && idx < enigma.choices.length) {
        setSelectedChoice(idx);
      }
      if (e.key === "Enter" && selectedChoice !== null) {
        handleSubmit();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showResult, loading, enigma, selectedChoice, handleSubmit]);

  const handleContinue = () => {
    if (isCorrect && !isLastStep) {
      window.location.reload();
    } else {
      navigate("/missions");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-3" aria-busy="true">
        <Loader2 className="w-8 h-8 text-[#00d9ff] animate-spin" aria-hidden="true" />
        <p className="font-cinzel text-[#b8b8c8] text-xs tracking-widest">Chargement…</p>
      </div>
    );
  }

  const progressPct = enigma ? ((enigma.currentStep) / enigma.totalSteps) * 100 : 0;

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Bouton retour */}
      <motion.button
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate("/missions")}
        aria-label="Retour à la liste des quêtes"
        className="flex items-center gap-2 text-[#d4af37] mb-6 hover:text-[#f4e5b1] transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" aria-hidden="true" />
        <span className="font-cinzel text-sm tracking-wide">Retour aux Quêtes</span>
      </motion.button>

      <div className="max-w-lg mx-auto">
        {/* Progression */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-[#00d9ff]" aria-hidden="true" />
            <h1 className="text-xl bg-gradient-to-r from-[#00d9ff] to-[#d4af37] bg-clip-text text-transparent tracking-widest">
              Épreuve {enigma.currentStep + 1} / {enigma.totalSteps}
            </h1>
            <Sparkles className="w-4 h-4 text-[#00d9ff]" aria-hidden="true" />
          </div>

          {/* Barre de progression */}
          <div className="w-full h-1 bg-[#1a1f3a] rounded-full overflow-hidden" role="progressbar" aria-valuenow={enigma.currentStep} aria-valuemin={0} aria-valuemax={enigma.totalSteps}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.6 }}
              className="h-full bg-gradient-to-r from-[#00d9ff] to-[#d4af37]"
            />
          </div>
        </motion.div>

        {/* Carte de question */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative bg-gradient-to-br from-[#1a1f3a]/90 to-[#2d1b4e]/90 rounded-2xl border-2 border-[#d4af37]/30 p-6 mb-5 backdrop-blur-xl"
        >
          <p className="text-[#e8e8f0] leading-relaxed text-base">
            {enigma.question}
          </p>
        </motion.div>

        {/* Choix de réponse */}
        <div className="space-y-2.5 mb-6" role="radiogroup" aria-label="Choisissez une réponse">
          {enigma.choices.map((choice: string, index: number) => {
            const isSelected = selectedChoice === index;
            return (
              <motion.button
                key={index}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + index * 0.06 }}
                onClick={() => !showResult && setSelectedChoice(index)}
                disabled={showResult}
                role="radio"
                aria-checked={isSelected}
                aria-label={`Option ${CHOICE_LABELS[index]}: ${choice}`}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3 ${
                  isSelected
                    ? "border-[#00d9ff] bg-[#00d9ff]/10 shadow-[0_0_12px_rgba(0,217,255,0.15)]"
                    : "border-[#d4af37]/20 bg-[#1a1f3a]/70 hover:border-[#d4af37]/40 hover:bg-[#1a1f3a]/90"
                } disabled:cursor-default`}
              >
                <span
                  className={`font-cinzel font-bold text-sm min-w-[1.75rem] h-7 flex items-center justify-center rounded-lg border transition-colors ${
                    isSelected
                      ? "border-[#00d9ff] text-[#00d9ff] bg-[#00d9ff]/10"
                      : "border-[#d4af37]/30 text-[#d4af37]/70"
                  }`}
                  aria-hidden="true"
                >
                  {CHOICE_LABELS[index]}
                </span>
                <span className={`text-sm leading-snug ${isSelected ? "text-[#e8e8f0]" : "text-[#b8b8c8]"}`}>
                  {choice}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Bouton de validation */}
        {!showResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <motion.button
              whileHover={{ scale: selectedChoice !== null ? 1.03 : 1 }}
              whileTap={{ scale: selectedChoice !== null ? 0.97 : 1 }}
              onClick={handleSubmit}
              disabled={selectedChoice === null || submitting}
              className="bg-gradient-to-r from-[#d4af37] to-[#00d9ff] px-10 py-3.5 rounded-full font-cinzel text-[#0a0e27] font-semibold text-sm tracking-wide disabled:opacity-40 disabled:cursor-not-allowed transition-opacity shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              {submitting ? "Vérification…" : "Déchiffrer le Mystère"}
            </motion.button>
            <p className="text-[#b8b8c8]/40 text-xs mt-2">
              Astuce : utilisez les touches 1–{enigma.choices.length} + Entrée
            </p>
          </motion.div>
        )}

        {/* Résultat */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93 }}
              className="space-y-4"
            >
              <div
                className={`p-5 rounded-2xl border-2 ${
                  isCorrect
                    ? "border-emerald-500/60 bg-emerald-500/10"
                    : "border-red-500/60 bg-red-500/10"
                }`}
                role="alert"
                aria-live="assertive"
              >
                <div className="flex items-center gap-3 mb-1.5">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" aria-hidden="true" />
                  )}
                  <h2 className={`font-semibold ${isCorrect ? "text-emerald-300" : "text-red-300"}`}>
                    {isCorrect ? "Savoir Validé !" : "Erreur de Scribe"}
                  </h2>
                </div>
                <p className="text-sm text-[#b8b8c8] ml-8">
                  {enigma.explanation || (isCorrect ? "Continuez votre apprentissage." : "Réessayez plus tard.")}
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleContinue}
                className="w-full bg-[#1a1f3a] border-2 border-[#d4af37]/50 hover:border-[#d4af37] py-3.5 rounded-xl font-cinzel text-[#d4af37] text-sm tracking-wide transition-colors"
              >
                {isLastStep ? "Terminer la Quête ✦" : isCorrect ? "Question Suivante →" : "Réessayer plus tard"}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
