import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ScanLine, Sparkles, Keyboard, AlertCircle, Camera, ChevronDown } from "lucide-react";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";

const API_BASE_URL = "/v1";

export function Scan() {
  const navigate = useNavigate();
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [cameraStarted, setCameraStarted] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [availableCameras, setAvailableCameras] = useState<any[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [showCameraSelector, setShowCameraSelector] = useState(false);

  // Initialiser le scanner QR au montage ou changement de mode
  useEffect(() => {
    const initScanner = async () => {
      if (manualMode || !cameraStarted) {
        // Mode manuel ou caméra pas démarrée - arrêter le scanner
        if (scannerRef.current) {
          try {
            await scannerRef.current.clear();
          } catch {}
          scannerRef.current = null;
        }
        setCameraReady(false);
        return;
      }

      // Mode caméra - initialiser le scanner
      if (!document.getElementById("qr-scanner")) {
        return;
      }

      try {
        // Récupérer les caméras disponibles
        const cameras = await Html5Qrcode.getCameras();
        if (cameras && cameras.length > 0) {
          setAvailableCameras(cameras);
          
          // Préférer la caméra arrière (environment)
          let preferredCamera = cameras.find((cam: any) => cam.label.toLowerCase().includes('back') || cam.label.toLowerCase().includes('arrière'));
          if (!preferredCamera) {
            preferredCamera = cameras[cameras.length - 1]; // Souvent la caméra arrière est la dernière
          }
          setSelectedCameraId(preferredCamera.id);
        }

        if (scannerRef.current) {
          try {
            await scannerRef.current.clear();
          } catch {}
        }

        const config = { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          facingMode: "environment" // Préférer la caméra arrière
        };

        scannerRef.current = new Html5QrcodeScanner(
          "qr-scanner",
          config,
          false
        );

        await scannerRef.current.render(
          (decodedText) => {
            handleQRCodeScanned(decodedText);
          },
          (errorMsg) => {
            // Ignorer les erreurs de scan
          }
        );

        setCameraReady(true);
      } catch (err: any) {
        console.error("Erreur scanner:", err);
        setError(`Erreur: ${err?.message || 'impossible d\'accéder à la caméra'}`);
        setCameraStarted(false);
        setCameraReady(false);
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, [manualMode, cameraStarted]);

  // Démarrer la caméra à la demande
  const startCamera = () => {
    setError("");
    setCameraStarted(true);
  };

  // Arrêter la caméra
  const stopCamera = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setCameraStarted(false);
    setCameraReady(false);
  };

  // Traiter un QR code scanné
  const handleQRCodeScanned = async (qrValue: string) => {
    try {
      let standId = qrValue;

      // Essayer d'extraire le standId de l'URL
      try {
        const url = new URL(qrValue);
        const param = url.searchParams.get("standId");
        if (param) {
          standId = param;
        }
      } catch {
        // Pas une URL, traiter comme standId direct
      }

      if (!standId) {
        setError("Code QR invalide");
        return;
      }

      // Arrêter le scanner
      if (scannerRef.current) {
        await scannerRef.current.clear();
        setCameraStarted(false);
      }

      // Débloquer la quête
      await unlockQuest(standId);
    } catch (err) {
      setError("Erreur lors du traitement du QR code");
    }
  };

  // Appeler l'API pour débloquer la quête
  const unlockQuest = async (standId: string) => {
    setIsScanning(true);
    try {
      const response = await fetch(`${API_BASE_URL}/player/unlockQuest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("playerToken")}`,
        },
        body: JSON.stringify({ standId }),
      });

      const data = await response.json();

      if (response.ok) {
        setError("");
        setTimeout(() => navigate("/missions"), 1500);
      } else {
        setError(data.error || "Erreur lors du déblocage");
        setIsScanning(false);
        setCameraStarted(false);
      }
    } catch {
      setError("Erreur de connexion au serveur");
      setIsScanning(false);
      setCameraStarted(false);
    }
  };

  // Traiter la saisie manuelle du code
  const handleManualSubmit = async () => {
    const trimmedCode = code.trim();
    if (!trimmedCode) return;

    let standId = trimmedCode;

    // Si c'est une URL, extraire le standId
    try {
      const url = new URL(trimmedCode);
      const param = url.searchParams.get("standId");
      if (param) {
        standId = param;
      }
    } catch {
      // Pas une URL, traiter comme standId direct
    }

    setError("");
    await unlockQuest(standId);
    setCode("");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
      {/* Titre */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl mb-2 bg-gradient-to-r from-[#d4af37] via-[#00d9ff] to-[#9d4edd] bg-clip-text text-transparent">
          Scanner un Signe
        </h1>
        <p className="text-[#b8b8c8] text-sm px-4">
          {manualMode
            ? "Saisissez l'ID du stand ou collez le lien QR"
            : "Pointez votre caméra vers le Signe de la Quête"}
        </p>
      </motion.div>

      {/* Scanner ou Formulaire */}
      {!manualMode ? (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative w-full max-w-sm mb-6"
        >
          {/* Scanner QR - conteneur avec hauteur fixe */}
          {cameraStarted ? (
            <div
              id="qr-scanner"
              className="rounded-2xl overflow-hidden border-2 border-[#d4af37]/30 w-full"
              style={{ minHeight: "400px" }}
            ></div>
          ) : (
            <motion.button
              onClick={startCamera}
              className="w-full relative h-[400px] rounded-2xl overflow-hidden border-2 border-[#d4af37]/30"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#1a1f3a]/90 to-[#2d1b4e]/90 flex flex-col items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Camera className="w-16 h-16 text-[#d4af37] mb-4" />
                </motion.div>
                <p className="text-[#e8e8f0] font-semibold">Démarrer la caméra</p>
                <p className="text-[#b8b8c8] text-xs mt-2">Cliquez pour accéder à votre caméra</p>
              </div>
            </motion.button>
          )}

          {/* Spinner de chargement */}
          {isScanning && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center bg-[#0a0e27]/60 backdrop-blur-md rounded-2xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-12 h-12 text-[#00d9ff]" />
              </motion.div>
            </motion.div>
          )}

          {/* Message d'erreur */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/30 flex items-start gap-2"
            >
              <AlertCircle className="w-5 h-5 text-[#ef4444] flex-shrink-0 mt-0.5" />
              <p className="text-[#ef4444] text-sm">{error}</p>
            </motion.div>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm mb-6"
        >
          {/* Formulaire de saisie manuelle */}
          <div className="relative bg-gradient-to-br from-[#1a1f3a]/90 to-[#2d1b4e]/90 rounded-2xl border-2 border-[#d4af37]/30 p-6 backdrop-blur-xl">
            {/* Halo magique */}
            <motion.div
              className="absolute -inset-1 bg-gradient-to-r from-[#d4af37] via-[#00d9ff] to-[#9d4edd] rounded-2xl opacity-20 blur-xl"
              animate={{ opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 3, repeat: Infinity }}
            />

            <div className="relative">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Keyboard className="w-5 h-5 text-[#d4af37]" />
                <h3 className="text-[#f4e5b1]">Saisie Manuelle</h3>
              </div>

              {/* Champ de saisie */}
              <div className="relative mb-4">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError("");
                  }}
                  placeholder="ID du stand ou lien QR"
                  className="w-full bg-[#0a0e27]/80 border-2 border-[#00d9ff]/30 rounded-lg px-4 py-3 text-[#e8e8f0] text-sm placeholder:text-[#b8b8c8]/50 focus:border-[#00d9ff] focus:outline-none focus:ring-2 focus:ring-[#00d9ff]/20 transition-all"
                />
                {isScanning && (
                  <motion.div
                    className="absolute inset-0 border-2 border-[#00d9ff] rounded-lg"
                    animate={{ opacity: [0.3, 0.8, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
              </div>

              {/* Message d'erreur */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 text-center"
                >
                  <p className="text-[#ef4444] text-xs">{error}</p>
                </motion.div>
              )}

              {/* Bouton de validation */}
              <motion.button
                whileHover={{ scale: code.trim() ? 1.02 : 1 }}
                whileTap={{ scale: code.trim() ? 0.98 : 1 }}
                onClick={handleManualSubmit}
                disabled={!code.trim() || isScanning}
                className={`w-full relative ${
                  !code.trim() || isScanning
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                {code.trim() && !isScanning && (
                  <motion.div
                    className="absolute -inset-1 bg-gradient-to-r from-[#00d9ff] to-[#9d4edd] rounded-lg opacity-60 blur-lg"
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
                <div className="relative bg-gradient-to-r from-[#00d9ff] to-[#9d4edd] p-[2px] rounded-lg">
                  <div className="bg-[#1a1f3a] rounded-lg px-6 py-3 flex items-center justify-center gap-2">
                    {isScanning ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        >
                          <Sparkles className="w-4 h-4 text-[#00d9ff]" />
                        </motion.div>
                        <span className="text-[#e8e8f0] text-sm">
                          Validation...
                        </span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#00d9ff]" />
                        <span className="text-[#e8e8f0] text-sm">
                          Valider
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-6 max-w-sm px-4"
      >
        {isScanning ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[#00d9ff] text-sm"
          >
            Déblocage de la quête en cours...
          </motion.p>
        ) : (
          <p className="text-[#b8b8c8] text-sm leading-relaxed">
            {manualMode
              ? "Collez le lien du QR code ou l'ID du stand pour accéder à la quête."
              : "Assurez-vous que votre caméra est activée et pointez le QR code vers le scanner."}
          </p>
        )}
      </motion.div>

      {/* Boutons d'action */}
      {!isScanning && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={() => {
            if (scannerRef.current && cameraStarted) {
              scannerRef.current
                .clear()
                .catch(() => {})
                .finally(() => {
                  setCameraStarted(false);
                });
            }
            setManualMode(!manualMode);
            setCode("");
            setError("");
          }}
          className="flex items-center gap-2 text-[#b8b8c8] hover:text-[#d4af37] transition-colors text-sm group"
        >
          {manualMode ? (
            <>
              <ScanLine className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Utiliser la caméra</span>
            </>
          ) : (
            <>
              <Keyboard className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Saisir manuellement</span>
            </>
          )}
        </motion.button>
      )}
    </div>
  );
}
