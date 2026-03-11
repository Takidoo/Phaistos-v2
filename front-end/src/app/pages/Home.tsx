import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { BookOpen, Sparkles, ScanLine } from "lucide-react";

export function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
      {/* Logo développeur */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-[#d4af37] text-xs mb-6 tracking-[0.4em]"
      >
        PHAISTOS
      </motion.div>

      {/* Titre principal avec animation */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="relative mb-8"
      >
        {/* Cercles magiques en arrière-plan */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-48 h-48 border-2 border-[#00d9ff]/20 rounded-full" />
        </motion.div>
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-36 h-36 border border-[#9d4edd]/20 rounded-full" />
        </motion.div>

        {/* Livre magique */}
        <div className="relative z-10 bg-gradient-to-br from-[#2d1b4e]/80 to-[#1a1f3a]/80 p-8 rounded-2xl border border-[#d4af37]/30 backdrop-blur-xl shadow-[0_0_60px_rgba(212,175,55,0.3)]">
          <motion.div
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <BookOpen className="w-16 h-16 text-[#d4af37] drop-shadow-[0_0_20px_rgba(212,175,55,0.8)]" />
          </motion.div>
        </div>
      </motion.div>

      {/* Titre */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="text-center mb-3"
      >
        <h1 className="text-3xl mb-2 bg-gradient-to-r from-[#d4af37] via-[#f4e5b1] to-[#d4af37] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(212,175,55,0.5)]">
          La Quête des Scribes
        </h1>
        <p className="text-[#00d9ff] tracking-[0.3em] text-xs">LQDS</p>
      </motion.div>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.7 }}
        className="text-[#b8b8c8] text-center max-w-sm px-4 mb-8 leading-relaxed text-sm"
      >
        Franchissez le portail et entrez dans un monde où chaque Signe révèle un
        fragment de savoir ancien. Votre quête commence maintenant.
      </motion.p>

      {/* Bouton principal */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.9 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/scan")}
        className="relative group"
      >
        {/* Lueur du bouton */}
        <motion.div
          className="absolute -inset-1 bg-gradient-to-r from-[#d4af37] via-[#00d9ff] to-[#9d4edd] rounded-full opacity-60 blur-lg"
          animate={{
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />

        <div className="relative bg-gradient-to-r from-[#d4af37] to-[#00d9ff] p-[2px] rounded-full">
          <div className="bg-[#1a1f3a] rounded-full px-6 py-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#d4af37]" />
            <span className="text-[#f4e5b1] text-sm">Commencer la Quête</span>
            <ScanLine className="w-4 h-4 text-[#00d9ff]" />
          </div>
        </div>
      </motion.button>

      {/* Runes décoratives */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.1 }}
        className="mt-12 flex gap-6 text-[#d4af37]/30 text-xl"
      >
        {["✦", "◈", "✧", "◊", "✦"].map((rune, i) => (
          <motion.span
            key={i}
            animate={{
              opacity: [0.3, 0.8, 0.3],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          >
            {rune}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}