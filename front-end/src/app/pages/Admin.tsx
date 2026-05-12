import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { QRCodeSVG as QRCode } from "qrcode.react";
import {
  ArrowLeft,
  Users,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  X,
  CheckCircle,
  AlertCircle,
  Loader,
  LogOut,
  Eye,
  Share2,
  Download,
  Copy,
} from "lucide-react";
import { useNavigate } from "react-router";

interface Author {
  id: number;
  username: string;
  role: string;
  stands: Stand[];
}

interface Stand {
  id: string;
  ownerId: number;
  name: string;
  tease?: string;
  description?: string;
  owner: {
    id: number;
    username: string;
  };
  steps?: Step[];
}

interface Step {
  id: string;
  standId: string;
  question: string;
  choices: string[];
  answer: number;
  order: number;
}

const API_BASE_URL = "/v1";

export function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"authors" | "stands">("authors");
  const [authToken, setAuthToken] = useState<string | null>(
    localStorage.getItem("adminToken")
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // States pour Auteurs
  const [authors, setAuthors] = useState<Author[]>([]);
  const [showAuthorForm, setShowAuthorForm] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [authorForm, setAuthorForm] = useState({ username: "", password: "" });

  // States pour Stands
  const [stands, setStands] = useState<Stand[]>([]);
  const [showStandForm, setShowStandForm] = useState(false);
  const [editingStand, setEditingStand] = useState<Stand | null>(null);
  const [standForm, setStandForm] = useState({
    name: "",
    tease: "",
    description: "",
    ownerId: 0,
  });
  const [selectedStandDetails, setSelectedStandDetails] = useState<Stand | null>(
    null
  );

  // States pour Steps
  const [showStepForm, setShowStepForm] = useState(false);
  const [stepForm, setStepForm] = useState({
    question: "",
    choices: ["", "", "", ""],
    answer: 0,
    order: 0,
  });

  // States pour QR Code
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrStand, setQRStand] = useState<Stand | null>(null);

  // Vérifier l'authentification
  useEffect(() => {
    if (!authToken) {
      navigate("/admin-login");
    }
  }, [authToken, navigate]);

  // Charger les données au montage
  useEffect(() => {
    if (authToken) {
      loadAuthors();
      loadStands();
    }
  }, [authToken]);

  const showMsg = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  // ==================== AUTEURS ====================

  const loadAuthors = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/authors`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setAuthors(data);
      }
    } catch (err) {
      console.error(err);
      showMsg("error", "Erreur lors du chargement des auteurs");
    }
  };

  const handleAuthorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorForm.username || (!editingAuthor && !authorForm.password)) {
      showMsg("error", "Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      const url = `${API_BASE_URL}/admin/authors`;
      const method = editingAuthor ? "PUT" : "POST";
      const body = editingAuthor
        ? { userId: editingAuthor.id, username: authorForm.username }
        : authorForm;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        showMsg("success", editingAuthor ? "Auteur modifié" : "Auteur créé");
        setShowAuthorForm(false);
        setEditingAuthor(null);
        setAuthorForm({ username: "", password: "" });
        loadAuthors();
      } else {
        const data = await response.json();
        showMsg("error", data.error || "Erreur");
      }
    } catch (err) {
      showMsg("error", "Erreur lors de l'opération");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAuthor = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet auteur ?")) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/authors`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ userId: id }),
      });

      if (response.ok) {
        showMsg("success", "Auteur supprimé");
        loadAuthors();
      } else {
        showMsg("error", "Erreur lors de la suppression");
      }
    } catch (err) {
      showMsg("error", "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const openAuthorForm = (author?: Author) => {
    if (author) {
      setEditingAuthor(author);
      setAuthorForm({ username: author.username, password: "" });
    } else {
      setEditingAuthor(null);
      setAuthorForm({ username: "", password: "" });
    }
    setShowAuthorForm(true);
  };

  // ==================== STANDS ====================

  const loadStands = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/stands`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStands(data);
      }
    } catch (err) {
      console.error(err);
      showMsg("error", "Erreur lors du chargement des stands");
    }
  };

  const handleStandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!standForm.name || !standForm.ownerId) {
      showMsg("error", "Veuillez remplir les champs requis");
      return;
    }

    setLoading(true);
    try {
      const url = `${API_BASE_URL}/admin/stands`;
      const method = editingStand ? "PUT" : "POST";
      const body = editingStand
        ? { standId: editingStand.id, ...standForm }
        : standForm;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        showMsg("success", editingStand ? "Stand modifié" : "Stand créé");
        setShowStandForm(false);
        setEditingStand(null);
        setStandForm({ name: "", tease: "", description: "", ownerId: 0 });
        loadStands();
      } else {
        const data = await response.json();
        showMsg("error", data.error || "Erreur");
      }
    } catch (err) {
      showMsg("error", "Erreur lors de l'opération");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStand = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce stand ?")) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/stands`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ standId: id }),
      });

      if (response.ok) {
        showMsg("success", "Stand supprimé");
        loadStands();
        setSelectedStandDetails(null);
      } else {
        showMsg("error", "Erreur lors de la suppression");
      }
    } catch (err) {
      showMsg("error", "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const openStandForm = async (stand?: Stand) => {
    if (stand) {
      setEditingStand(stand);
      setStandForm({
        name: stand.name,
        tease: stand.tease || "",
        description: stand.description || "",
        ownerId: stand.ownerId,
      });
      // Charger les détails avec les steps
      try {
        const response = await fetch(`${API_BASE_URL}/admin/stands/${stand.id}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (response.ok) {
          const data = await response.json();
          setEditingStand(data);
          const nextOrder = (data.steps?.length || 0) + 1;
          setStepForm({
            question: "",
            choices: ["", "", "", ""],
            answer: 0,
            order: nextOrder,
          });
        }
      } catch (err) {
        console.error("Erreur chargement détails");
      }
    } else {
      setEditingStand(null);
      setStandForm({
        name: "",
        tease: "",
        description: "",
        ownerId: authors.length > 0 ? authors[0].id : 0,
      });
    }
    setShowStandForm(true);
    setShowStepForm(false);
  };

  const viewStandDetails = async (stand: Stand) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/stands/${stand.id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setSelectedStandDetails(data);
      }
    } catch (err) {
      showMsg("error", "Erreur lors du chargement des détails");
    }
  };

  const handleCreateStep = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingStand) return;
    if (!stepForm.question.trim()) {
      showMsg("error", "La question est requise");
      return;
    }
    if (stepForm.choices.some((c) => !c.trim())) {
      showMsg("error", "Toutes les propositions doivent être remplies");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/steps`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          standId: editingStand.id,
          question: stepForm.question,
          choices: stepForm.choices,
          answer: stepForm.answer,
          order: stepForm.order,
        }),
      });

      if (response.ok) {
        showMsg("success", "Question créée");
        // Recharger les détails du stand
        await openStandForm(editingStand);
        setShowStepForm(false);
      } else {
        showMsg("error", "Erreur lors de la création");
      }
    } catch (err) {
      showMsg("error", "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStep = async (stepId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette question ?"))
      return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/admin/steps`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ stepId }),
      });

      if (response.ok) {
        showMsg("success", "Question supprimée");
        if (editingStand) {
          await openStandForm(editingStand);
        }
      } else {
        showMsg("error", "Erreur lors de la suppression");
      }
    } catch (err) {
      showMsg("error", "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = (stand: Stand) => {
    setQRStand(stand);
    setShowQRModal(true);
  };

  const getUnlockLink = (standId: string) => {
    return `${window.location.origin}/unlock-quest?standId=${standId}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showMsg("success", "Lien copié !");
  };

  const downloadQRCode = () => {
    if (!qrStand) return;
    const qrElement = document.querySelector("#qr-code-img svg") as SVGElement;
    if (qrElement) {
      const svg = new XMLSerializer().serializeToString(qrElement);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `${qrStand.name}-qr.png`;
        link.click();
      };
      img.src = "data:image/svg+xml;base64," + btoa(svg);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setAuthToken(null);
    navigate("/admin-login");
  };

  // ==================== RENDER ====================

  return (
    <div className="min-h-screen px-4 py-8 pb-20">
      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-4 left-4 right-4 max-w-md mx-auto p-4 rounded-lg flex gap-3 z-50 ${
            message.type === "success"
              ? "bg-green-500/20 border border-green-500/50"
              : "bg-red-500/20 border border-red-500/50"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          )}
          <p
            className={
              message.type === "success" ? "text-green-200" : "text-red-200"
            }
          >
            {message.text}
          </p>
        </motion.div>
      )}

      {/* En-tête */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate("/scribes")}
            className="flex items-center gap-2 text-[#d4af37] hover:text-[#00d9ff] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Retour</span>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Déconnexion</span>
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl mb-2 bg-gradient-to-r from-[#00d9ff] via-[#d4af37] to-[#00d9ff] bg-clip-text text-transparent font-bold">
            Panneau d'Administration
          </h1>
          <p className="text-[#b8b8c8] text-sm">
            Gérez les auteurs et les stands
          </p>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Onglets */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("authors")}
            className={`flex-1 py-3 px-4 rounded-lg border transition-all ${
              activeTab === "authors"
                ? "bg-[#00d9ff]/20 border-[#00d9ff] text-[#00d9ff]"
                : "bg-[#1a1f3a]/50 border-[#d4af37]/30 text-[#b8b8c8] hover:border-[#00d9ff]/50"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Users className="w-4 h-4" />
              <span className="text-sm">Auteurs</span>
            </div>
          </button>

          <button
            onClick={() => setActiveTab("stands")}
            className={`flex-1 py-3 px-4 rounded-lg border transition-all ${
              activeTab === "stands"
                ? "bg-[#00d9ff]/20 border-[#00d9ff] text-[#00d9ff]"
                : "bg-[#1a1f3a]/50 border-[#d4af37]/30 text-[#b8b8c8] hover:border-[#00d9ff]/50"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="text-sm">Stands</span>
            </div>
          </button>
        </div>

        {/* Contenu Auteurs */}
        {activeTab === "authors" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAuthorForm()}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#00d9ff] to-[#d4af37] text-[#0a0e27] rounded-lg font-semibold hover:shadow-lg hover:shadow-[#00d9ff]/30"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </motion.button>
            </div>

            {showAuthorForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1a1f3a]/80 border border-[#d4af37]/30 rounded-xl p-6 backdrop-blur"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[#d4af37] font-semibold">
                    {editingAuthor ? "Modifier" : "Créer"}
                  </h3>
                  <button
                    onClick={() => setShowAuthorForm(false)}
                    className="text-[#b8b8c8]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleAuthorSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[#d4af37] text-sm mb-2">
                      Nom d'utilisateur
                    </label>
                    <input
                      type="text"
                      value={authorForm.username}
                      onChange={(e) =>
                        setAuthorForm({ ...authorForm, username: e.target.value })
                      }
                      disabled={loading}
                      className="w-full px-4 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-white focus:outline-none focus:border-[#00d9ff] disabled:opacity-50"
                    />
                  </div>

                  {!editingAuthor && (
                    <div>
                      <label className="block text-[#d4af37] text-sm mb-2">
                        Mot de passe
                      </label>
                      <input
                        type="password"
                        value={authorForm.password}
                        onChange={(e) =>
                          setAuthorForm({
                            ...authorForm,
                            password: e.target.value,
                          })
                        }
                        disabled={loading}
                        className="w-full px-4 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-white focus:outline-none focus:border-[#00d9ff] disabled:opacity-50"
                      />
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2 bg-gradient-to-r from-[#00d9ff] to-[#d4af37] text-[#0a0e27] rounded-lg font-semibold disabled:opacity-50"
                    >
                      {editingAuthor ? "Modifier" : "Créer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAuthorForm(false)}
                      className="flex-1 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 text-[#d4af37] rounded-lg"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {authors.map((author) => (
                <motion.div
                  key={author.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#1a1f3a]/50 border border-[#d4af37]/20 rounded-xl p-6 hover:border-[#00d9ff]/50 transition-all"
                >
                  <h4 className="text-[#d4af37] font-semibold mb-2">
                    {author.username}
                  </h4>
                  <p className="text-[#00d9ff] text-xs mb-4">
                    {author.stands.length} stand(s)
                  </p>

                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => openAuthorForm(author)}
                      className="flex-1 py-2 bg-[#2d1b4e]/50 text-[#d4af37] border border-[#d4af37]/50 rounded-lg text-sm hover:bg-[#2d1b4e]"
                    >
                      <Edit2 className="w-3 h-3 inline mr-1" />
                      Modifier
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDeleteAuthor(author.id)}
                      className="flex-1 py-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg text-sm hover:bg-red-500/30"
                    >
                      <Trash2 className="w-3 h-3 inline mr-1" />
                      Supprimer
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Contenu Stands */}
        {activeTab === "stands" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openStandForm()}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#00d9ff] to-[#d4af37] text-[#0a0e27] rounded-lg font-semibold hover:shadow-lg hover:shadow-[#00d9ff]/30"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </motion.button>
            </div>

            {showStandForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1a1f3a]/80 border border-[#d4af37]/30 rounded-xl p-6 backdrop-blur"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[#d4af37] font-semibold">
                    {editingStand ? "Modifier" : "Créer"}
                  </h3>
                  <button
                    onClick={() => setShowStandForm(false)}
                    className="text-[#b8b8c8]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleStandSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[#d4af37] text-sm mb-2">
                      Nom *
                    </label>
                    <input
                      type="text"
                      value={standForm.name}
                      onChange={(e) =>
                        setStandForm({ ...standForm, name: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-white focus:outline-none focus:border-[#00d9ff]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#d4af37] text-sm mb-2">
                      Accroche
                    </label>
                    <textarea
                      value={standForm.tease}
                      onChange={(e) =>
                        setStandForm({ ...standForm, tease: e.target.value })
                      }
                      rows={2}
                      className="w-full px-4 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-white focus:outline-none focus:border-[#00d9ff] resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#d4af37] text-sm mb-2">
                      Description
                    </label>
                    <textarea
                      value={standForm.description}
                      onChange={(e) =>
                        setStandForm({
                          ...standForm,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full px-4 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-white focus:outline-none focus:border-[#00d9ff] resize-none"
                    />
                  </div>

                  {!editingStand && (
                    <div>
                      <label className="block text-[#d4af37] text-sm mb-2">
                        Propriétaire *
                      </label>
                      <select
                        value={standForm.ownerId}
                        onChange={(e) =>
                          setStandForm({
                            ...standForm,
                            ownerId: Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded-lg text-white focus:outline-none focus:border-[#00d9ff]"
                      >
                        <option value="">Sélectionner</option>
                        {authors.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.username}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Section Questions/Étapes - Uniquement en mode édition */}
                  {editingStand && editingStand.steps && (
                    <div className="border-t border-[#d4af37]/20 pt-4">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="text-[#d4af37] font-semibold">
                          Questions ({editingStand.steps.length})
                        </h4>
                        {!showStepForm && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => setShowStepForm(true)}
                            className="py-1 px-2 bg-gradient-to-r from-[#d4af37] to-[#f4d03f] text-[#0a0e27] rounded text-xs font-semibold flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Ajouter
                          </motion.button>
                        )}
                      </div>

                      {/* Formulaire création d'étape */}
                      {showStepForm && (
                        <div className="p-3 bg-[#2d1b4e]/50 rounded-lg border border-[#d4af37]/20 mb-3 space-y-2">
                          <div>
                            <label className="block text-[#b8b8c8] text-xs mb-1">
                              Question
                            </label>
                            <input
                              type="text"
                              value={stepForm.question}
                              onChange={(e) =>
                                setStepForm({
                                  ...stepForm,
                                  question: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 bg-[#1a1f3a] border border-[#d4af37]/30 rounded text-[#b8b8c8] text-sm"
                              placeholder="Entrez la question"
                            />
                          </div>

                          <div>
                            <label className="block text-[#b8b8c8] text-xs mb-2">
                              Propositions
                            </label>
                            <div className="space-y-1">
                              {stepForm.choices.map((choice, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="answer"
                                    checked={stepForm.answer === idx}
                                    onChange={() =>
                                      setStepForm({
                                        ...stepForm,
                                        answer: idx,
                                      })
                                    }
                                    className="w-3 h-3"
                                  />
                                  <input
                                    type="text"
                                    value={choice}
                                    onChange={(e) => {
                                      const newChoices = [...stepForm.choices];
                                      newChoices[idx] = e.target.value;
                                      setStepForm({
                                        ...stepForm,
                                        choices: newChoices,
                                      });
                                    }}
                                    className="flex-1 px-3 py-2 bg-[#1a1f3a] border border-[#d4af37]/30 rounded text-[#b8b8c8] text-sm"
                                    placeholder={`Proposition ${idx + 1}`}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              type="button"
                              onClick={handleCreateStep}
                              disabled={loading}
                              className="flex-1 py-2 bg-gradient-to-r from-[#d4af37] to-[#f4d03f] text-[#0a0e27] font-semibold rounded text-sm disabled:opacity-50"
                            >
                              Créer
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              type="button"
                              onClick={() => setShowStepForm(false)}
                              className="flex-1 py-2 bg-[#1a1f3a] border border-[#b8b8c8]/20 text-[#b8b8c8] rounded text-sm"
                            >
                              Annuler
                            </motion.button>
                          </div>
                        </div>
                      )}

                      {/* Liste des étapes */}
                      {editingStand.steps.length > 0 && (
                        <div className="space-y-2">
                          {editingStand.steps.map((step) => (
                            <div
                              key={step.id}
                              className="bg-[#2d1b4e]/50 p-3 rounded-lg text-sm flex justify-between items-start gap-2"
                            >
                              <div className="flex-1">
                                <p className="text-[#00d9ff] font-semibold">
                                  Étape {step.order}: {step.question}
                                </p>
                                <p className="text-[#d4af37] text-xs mt-1">
                                  Réponse: {step.choices[step.answer]}
                                </p>
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                onClick={() => handleDeleteStep(step.id)}
                                className="text-red-400 hover:text-red-300 flex-shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          ))}
                        </div>
                      )}

                      {editingStand.steps.length === 0 && !showStepForm && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => setShowStepForm(true)}
                          className="w-full py-2 border-2 border-dashed border-[#d4af37]/50 text-[#d4af37] rounded-lg text-sm font-semibold hover:border-[#d4af37]"
                        >
                          <Plus className="w-4 h-4 inline mr-2" />
                          Ajouter une première question
                        </motion.button>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2 bg-gradient-to-r from-[#00d9ff] to-[#d4af37] text-[#0a0e27] rounded-lg font-semibold disabled:opacity-50"
                    >
                      {editingStand ? "Modifier" : "Créer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowStandForm(false)}
                      className="flex-1 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 text-[#d4af37] rounded-lg"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {selectedStandDetails && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1a1f3a]/80 border border-[#d4af37]/30 rounded-xl p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-[#d4af37] font-semibold text-lg">
                      {selectedStandDetails.name}
                    </h3>
                    <p className="text-[#b8b8c8] text-xs mt-1">
                      {selectedStandDetails.owner.username}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedStandDetails(null)}
                    className="text-[#b8b8c8]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {selectedStandDetails.tease && (
                  <div className="mb-3 text-[#b8b8c8] text-sm">
                    {selectedStandDetails.tease}
                  </div>
                )}

                {selectedStandDetails.steps &&
                  selectedStandDetails.steps.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[#d4af37] text-xs mb-2">
                        Étapes ({selectedStandDetails.steps.length}):
                      </p>
                      <div className="space-y-2">
                        {selectedStandDetails.steps.map((step) => (
                          <div
                            key={step.id}
                            className="bg-[#2d1b4e]/50 p-3 rounded-lg text-sm"
                          >
                            <p className="text-[#00d9ff] font-semibold">
                              Étape {step.order}: {step.question}
                            </p>
                            <p className="text-[#d4af37] text-xs mt-1">
                              Réponse: {step.choices[step.answer]}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stands.map((stand) => (
                <motion.div
                  key={stand.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#1a1f3a]/50 border border-[#d4af37]/20 rounded-xl p-6 hover:border-[#00d9ff]/50 transition-all"
                >
                  <h4 className="text-[#d4af37] font-semibold mb-1">
                    {stand.name}
                  </h4>
                  <p className="text-[#b8b8c8] text-xs mb-3">
                    {stand.owner.username}
                  </p>
                  {stand.tease && (
                    <p className="text-[#b8b8c8] text-sm mb-4 line-clamp-2">
                      {stand.tease}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => viewStandDetails(stand)}
                      className="flex-1 py-2 bg-[#2d1b4e]/50 text-[#00d9ff] border border-[#00d9ff]/50 rounded-lg text-sm hover:bg-[#2d1b4e]"
                    >
                      <Eye className="w-3 h-3 inline mr-1" />
                      Détails
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => generateQRCode(stand)}
                      className="flex-1 py-2 bg-[#2d1b4e]/50 text-[#00d9ff] border border-[#00d9ff]/50 rounded-lg text-sm hover:bg-[#2d1b4e]"
                    >
                      <Share2 className="w-3 h-3 inline mr-1" />
                      QR Code
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => openStandForm(stand)}
                      className="flex-1 py-2 bg-[#2d1b4e]/50 text-[#d4af37] border border-[#d4af37]/50 rounded-lg text-sm hover:bg-[#2d1b4e]"
                    >
                      <Edit2 className="w-3 h-3 inline mr-1" />
                      Modifier
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDeleteStand(stand.id)}
                      className="flex-1 py-2 bg-red-500/20 text-red-400 border border-red-500/50 rounded-lg text-sm hover:bg-red-500/30"
                    >
                      <Trash2 className="w-3 h-3" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Modal QR Code */}
        {showQRModal && qrStand && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowQRModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1a1f3a]/95 border border-[#d4af37]/30 rounded-xl p-8 max-w-md w-full max-h-[80vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-[#d4af37] font-semibold text-lg">
                  {qrStand.name}
                </h3>
                <button
                  onClick={() => setShowQRModal(false)}
                  className="text-[#b8b8c8] hover:text-[#d4af37]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* QR Code */}
                <div className="bg-white p-4 rounded-lg flex justify-center">
                  <QRCode
                    id="qr-code-img"
                    value={getUnlockLink(qrStand.id)}
                    size={256}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                {/* Lien d'accès */}
                <div>
                  <label className="block text-[#d4af37] text-sm mb-2">
                    Lien d'accès
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={getUnlockLink(qrStand.id)}
                      className="flex-1 px-3 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 rounded text-[#b8b8c8] text-xs"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => copyToClipboard(getUnlockLink(qrStand.id))}
                      className="px-3 py-2 bg-[#00d9ff]/20 text-[#00d9ff] border border-[#00d9ff]/50 rounded hover:bg-[#00d9ff]/30"
                    >
                      <Copy className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-[#2d1b4e]/30 p-3 rounded border border-[#d4af37]/20">
                  <p className="text-[#b8b8c8] text-xs">
                    Les joueurs peuvent scanner ce QR code ou utiliser le lien pour débloquer la quête. <br />
                    <code className="text-[#00d9ff]">/unlock-quest</code>
                  </p>
                </div>

                {/* Boutons d'action */}
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={downloadQRCode}
                    className="flex-1 py-2 bg-gradient-to-r from-[#d4af37] to-[#f4d03f] text-[#0a0e27] font-semibold rounded-lg flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Télécharger QR
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowQRModal(false)}
                    className="flex-1 py-2 bg-[#2d1b4e]/50 border border-[#d4af37]/30 text-[#d4af37] rounded-lg"
                  >
                    Fermer
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
