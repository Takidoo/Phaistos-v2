# Phaïstos — La Quête des Scribes

Une expérience de chasse au trésor gamifiée sur réseau local. Les participants scannent des QR codes cachés sur des stands pour débloquer des quêtes, répondre à des énigmes en QCM et progresser dans les rangs de Scribe.

---

## Architecture

```
PhaistosV2/
├── back-end/          # API REST — Express 5 + Prisma + PostgreSQL
│   └── src/
│       ├── config/    # Validation des variables d'environnement
│       ├── lib/       # Singletons (Prisma, JWT)
│       ├── middlewares/  # Auth, validation Zod, gestion d'erreurs
│       ├── schemas/   # Schémas Zod par domaine
│       ├── services/  # Logique métier
│       ├── controllers/  # Couche HTTP (thin controllers)
│       ├── routes/    # Routeurs Express
│       ├── app.ts     # Création de l'app Express
│       └── server.ts  # Point d'entrée
└── front-end/         # SPA React + Vite + Tailwind CSS v4
    └── src/app/
        ├── pages/     # Vues : Home, Missions, Enigma, Scribes, Admin…
        ├── components/  # Layout, composants UI
        └── contexts/  # ThemeContext, ProgressContext
```

## Stack technique

| Couche | Technologies |
|---|---|
| **Backend** | Node.js · Express 5 · TypeScript · tsx |
| **ORM / BDD** | Prisma 7 · PostgreSQL (`@prisma/adapter-pg`) |
| **Auth & Sécurité** | JWT (jsonwebtoken) · bcrypt · Helmet · CORS |
| **Validation** | Zod v4 |
| **Frontend** | React 18 · Vite 6 · TypeScript · Tailwind CSS v4 |
| **UI / Animation** | Framer Motion · Lucide React · Cinzel (Google Fonts) |
| **Routing** | React Router v7 |
| **QR Code** | html5-qrcode (scan) · qrcode.react (génération) |
| **HTTPS local** | vite-plugin-mkcert |

---

## Prérequis

- Node.js ≥ 20
- PostgreSQL accessible
- `mkcert` installé globalement (pour HTTPS local)

---

## Installation

### Backend

```bash
cd back-end
npm install
```

Créer un fichier `.env` :

```env
DATABASE_URL=postgresql://user:password@localhost:5432/phaistos
JWT_SECRET=votre_secret_jwt
PORT=4545
```

Générer le client Prisma :

```bash
npx prisma generate
npx prisma db push
```

Démarrer :

```bash
npm run dev       # Mode développement (tsx watch)
npm start         # Production
```

### Frontend

```bash
cd front-end
npm install
npm run dev       # Lance Vite avec HTTPS sur 0.0.0.0:5173
```

> **iOS / Caméra** : Le scan QR nécessite HTTPS (`getUserMedia`). Installez le certificat racine mkcert (`~/.vite-plugin-mkcert/rootCA.pem`) sur votre iPhone via AirDrop → Réglages → Profil téléchargé → Installer, puis Réglages → Général → Certificats → Approuver.

---

## Routes API

Toutes les routes sont préfixées par `/v1`.

### Joueur — `/v1/player`

| Méthode | Chemin | Description |
|---|---|---|
| `POST` | `/createPlayer` | Créer un profil joueur |
| `GET` | `/me` | Profil du joueur connecté |
| `PUT` | `/me` | Mettre à jour le pseudo |
| `GET` | `/quests` | Liste des quêtes (débloquées + verrouillées) |
| `GET` | `/currentStep/:id` | Étape courante d'un stand |
| `POST` | `/submitAnswer` | Soumettre une réponse |
| `POST` | `/unlockQuest` | Débloquer un stand via QR code |

### Auteur — `/v1/author`

| Méthode | Chemin | Description |
|---|---|---|
| `POST` | `/login` | Connexion organisateur |
| `POST` | `/createStand` | Créer un stand / quête |
| `POST` | `/addStep` | Ajouter une étape à un stand |

### Admin — `/v1/admin`

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/stands` | Liste tous les stands |
| `GET` | `/players` | Liste tous les joueurs |
| `DELETE` | `/stands/:standId` | Supprimer un stand |
| `DELETE` | `/players/:playerId` | Supprimer un joueur |

---

## Routes frontend

| Chemin | Page |
|---|---|
| `/` | Accueil |
| `/create-player` | Création de profil |
| `/scan` | Scanner un QR code |
| `/unlock-quest?standId=…` | Déverrouillage de quête |
| `/missions` | Liste des quêtes |
| `/enigma/:id` | Résolution d'une énigme |
| `/scribes` | Profil joueur |
| `/admin-login` | Connexion organisateur |
| `/admin` | Panel d'administration |

---

## Système de rangs

| Rang | Condition |
|---|---|
| Novice | 0 quête complétée |
| Apprenti Scribe | 1 quête |
| Déchiffreur | 3 quêtes |
| Gardien des Runes | 6 quêtes |
| Grand Archiviste | 10 quêtes |

---

## Sécurité

- Les mots de passe sont hashés avec **bcrypt** (rounds = 10)
- Les tokens joueurs expirent après **24h**, les tokens admin après **30j**
- Les en-têtes HTTP sont sécurisés par **Helmet**
- Toutes les entrées sont validées par des schémas **Zod v4** avant d'atteindre les services
- Les erreurs Prisma (contrainte unique, entité introuvable) sont normalisées en réponses HTTP propres via `AppError`

---

## Accès réseau local

Le frontend démarre avec `host: '0.0.0.0'` pour être accessible sur le réseau local.  
Si le pare-feu Windows bloque l'accès, ouvrir le port 5173 en PowerShell (administrateur) :

```powershell
New-NetFirewallRule -DisplayName "Vite Dev Server" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow
```
