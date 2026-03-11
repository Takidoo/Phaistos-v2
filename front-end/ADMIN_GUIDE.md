# 🎨 Interface d'Administration React - Guide d'Utilisation

## 📋 Vue d'ensemble

L'interface d'administration est complètement intégrée dans le frontend React existant. Elle permet de gérer les auteurs et les stands directement depuis le panneau de contrôle.

## 🚀 Démarrage

### 1. Démarrer le backend
```bash
cd back-end
npm install
npm start
```
Le serveur tourne sur `http://localhost:4545/v1`

### 2. Démarrer le frontend React
```bash
cd back-end/front-end
npm install
npm run dev
```

### 3. Accéder à l'interface

1. **Première visite** : Allez sur `/admin-login` pour vous connecter
2. **Après connexion** : Vous êtes automatiquement redirigé vers `/admin`

## 🔐 Authentification

### Page de connexion (`/admin-login`)
- Interface moderne avec gradient et animations
- Entrez les identifiants d'un utilisateur avec le rôle "Admin"
- Le token JWT est sauvegardé dans `localStorage`
- Déconnexion depuis le panneau admin pour effacer le token

## 👥 Gestion des Auteurs

### Onglet "Auteurs"

**Pour créer un auteur :**
1. Cliquez sur le bouton **"+ Ajouter"**
2. Remplissez :
   - Nom d'utilisateur
   - Mot de passe
3. Cliquez sur **"Créer"**

**Pour modifier un auteur :**
1. Cliquez sur **"Modifier"** sur la carte l'auteur
2. Le formulaire se remplit automatiquement
3. Modifiez le nom d'utilisateur (le mot de passe ne s'affiche pas)
4. Cliquez sur **"Modifier"**

**Pour supprimer un auteur :**
1. Cliquez sur **"Supprimer"** sur la carte de l'auteur
2. Confirmez la suppression
3. ⚠️ Les stands de cet auteur seront supprimés

### Affichage des auteurs
- Chaque auteur s'affiche dans une carte avec :
  - Nom d'utilisateur
  - Nombre de stands associés
  - Tags avec les noms des stands

## 🎪 Gestion des Stands

### Onglet "Stands"

**Pour créer un stand :**
1. Cliquez sur **"+ Ajouter"**
2. Remplissez :
   - **Nom** * (obligatoire)
   - **Accroche** (optionnel)
   - **Description** (optionnel)
   - **Propriétaire** * (obligatoire)
3. Cliquez sur **"Créer"**

**Pour voir les détails d'un stand :**
1. Cliquez sur **"Détails"** sur une carte de stand
2. Une section affiche :
   - Informations générales
   - Accroche et description
   - **Liste complète des étapes** avec questions et réponses

**Pour modifier un stand :**
1. Cliquez sur **"Modifier"** sur la carte du stand
2. Modifiez les informations (sauf le propriétaire qui peut être changé seulement lors de la création)
3. Cliquez sur **"Modifier"**

**Pour supprimer un stand :**
1. Cliquez sur **"Supprimer"** sur la carte du stand
2. Confirmez la suppression
3. ⚠️ Les étapes et progressions seront supprimées

### Affichage des stands
- Chaque stand s'affiche dans une carte avec :
  - Nom
  - Propriétaire
  - Accroche (si présente)
  - Nombre d'étapes
  - Boutons d'action

## 🎨 Design et Styles

L'interface utilise :
- **Couleurs du thème existant** : tons bleus, dorés et cyans
- **Animations Motion/Framer** : transitions fluides et effets visuels
- **Tailwind CSS** : stylisation complète
- **Responsive design** : s'adapte à tous les appareils

## 🔧 Architecture Technique

### Fichiers créés/modifiés

```
front-end/
├── src/
│   └── app/
│       ├── pages/
│       │   ├── Admin.tsx          (✏️ Complètement remplacé)
│       │   └── AdminLogin.tsx     (✨ Nouveau)
│       └── routes.ts             (✏️ Ajout de AdminLogin)
```

### États manage

**Admin.tsx** utilise des états pour :
- `authToken` : Token JWT de l'utilisateur connecté
- `activeTab` : Onglet actif (authors | stands)
- `authors` : Liste des auteurs
- `stands` : Liste des stands
- `showAuthorForm` / `showStandForm` : Visibilité des formulaires
- `editingAuthor` / `editingStand` : Éléments en cours d'édition
- `selectedStandDetails` : Détails d'un stand sélectionné

## 🌐 Endpoints API utilisés

### Authentification
- `POST /v1/author/login` - Connexion utilisateur

### Auteurs (Admin)
- `GET /v1/admin/authors` - Récupérer tous les auteurs
- `POST /v1/admin/authors` - Créer un auteur
- `PUT /v1/admin/authors` - Modifier un auteur
- `DELETE /v1/admin/authors` - Supprimer un auteur

### Stands (Admin)
- `GET /v1/admin/stands` - Récupérer tous les stands
- `POST /v1/admin/stands` - Créer un stand
- `GET /v1/admin/stands/:standId` - Récupérer les détails d'un stand
- `PUT /v1/admin/stands` - Modifier un stand
- `DELETE /v1/admin/stands` - Supprimer un stand

## 💬 Messages de feedback

L'interface affiche des messages animés pour chaque action :
- ✅ **Succès** : Vert, avec icône CheckCircle
- ❌ **Erreur** : Rouge, avec icône AlertCircle
- Les messages disparaissent automatiquement après 3 secondes

## 🔒 Sécurité

- ✅ Authentification JWT requise
- ✅ Token stocké dans `localStorage`
- ✅ Déconnexion qui supprime le token
- ✅ Redirection automatique si non authentifié
- ⚠️ À améliorer en production : httpOnly cookies, HTTPS, rate limiting

## 📱 Responsivité

L'interface s'adapte :
- **Desktop** : Grille 2 colonnes
- **Mobile** : Grille 1 colonne, navigation adaptée

## ✨ Améliorations futures

- [ ] Pagination pour listes longues
- [ ] Recherche et filtrage
- [ ] Gestion des étapes depuis l'admin
- [ ] Export/Import de données
- [ ] Historique des modifications
- [ ] Gestion des rôles (lecture seule, édition, etc.)
- [ ] Mode sombre/clair commutable

---

**Bon management ! 🚀**
