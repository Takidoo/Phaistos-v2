import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { Home, Scroll, Users } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState, useMemo } from "react";

const PARTICLE_COUNT = 16;

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        left: `${(i * 6.25 + Math.sin(i) * 30 + 50) % 100}%`,
        top: `${(i * 5.3 + Math.cos(i) * 25 + 50) % 100}%`,
        duration: 3 + (i % 5) * 0.4,
        delay: (i % 8) * 0.25,
      })),
    []
  );

  useEffect(() => {
    const playerToken = localStorage.getItem("playerToken");
    if (!playerToken) {
      navigate("/create-player", { replace: true });
    }
    setIsLoading(false);
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#1a1f3a] to-[#2d1b4e] flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
          <div className="w-8 h-8 border-4 border-[#d4af37] border-t-[#00d9ff] rounded-full" />
        </motion.div>
      </div>
    );
  }

  const navItems = [
    { path: "/", icon: Home, label: "Accueil" },
    { path: "/missions", icon: Scroll, label: "Quêtes" },
    { path: "/scribes", icon: Users, label: "Scribes" },
  ];

  const getIsActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#1a1f3a] to-[#2d1b4e] relative overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute w-1 h-1 bg-[#00d9ff] rounded-full"
            style={{ left: p.left, top: p.top }}
            animate={{ y: [0, -28, 0], opacity: [0.15, 0.5, 0.15], scale: [1, 1.4, 1] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
          />
        ))}
      </div>

      <main className="relative z-10 pb-20 min-h-screen">
        <Outlet />
      </main>

      <nav
        aria-label="Navigation principale"
        className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-[#0a0e27] to-[#1a1f3a]/95 border-t border-[#d4af37]/20 backdrop-blur-lg safe-area-bottom"
      >
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex justify-around items-center">
            {navItems.map((item) => {
              const isActive = getIsActive(item.path);
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  className="relative flex flex-col items-center gap-1 group min-w-[4rem]"
                >
                  {isActive && (
                    <motion.div
                      layoutId="navGlow"
                      className="absolute -inset-2 bg-[#00d9ff]/20 rounded-full blur-xl"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}

                  <div
                    className={`relative p-2 rounded-lg transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-br from-[#d4af37]/20 to-[#00d9ff]/20"
                        : "group-hover:bg-[#2d1b4e]/50"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-all duration-300 ${
                        isActive
                          ? "text-[#d4af37] drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]"
                          : "text-[#b8b8c8] group-hover:text-[#00d9ff]"
                      }`}
                    />
                  </div>

                  <span
                    className={`text-xs font-cinzel tracking-wide transition-colors duration-300 ${
                      isActive ? "text-[#d4af37]" : "text-[#b8b8c8] group-hover:text-[#00d9ff]"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
