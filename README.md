# ComparePrix DJ - Comparaison de Prix de Médicaments à Djibouti

Site web de comparaison des prix des médicaments à Djibouti permettant aux utilisateurs de trouver les meilleurs prix dans différentes pharmacies.

## Fonctionnalités

### Pour les utilisateurs
- 🔍 Recherche de médicaments avec autocomplétion
- 💰 Comparaison des prix entre pharmacies
- 📍 Informations des pharmacies (adresse, téléphone, quartier)
- ➕ Proposition de nouveaux prix sans inscription obligatoire

### Pour les pharmacies
- 🔐 Inscription et connexion sécurisées
- ✏️ Gestion de leurs produits et prix
- 📊 Tableau de bord pour gérer leur catalogue
- ✓ Validation des prix proposés

## Technologies utilisées

### Backend
- Node.js
- Express.js
- SQLite (base de données légère)
- bcryptjs (hachage des mots de passe)
- jsonwebtoken (authentification JWT)
- express-validator (validation des données)
- helmet (sécurité HTTP)

### Frontend
- HTML5
- CSS3 (design moderne et responsive)
- JavaScript vanilla (pas de framework)

## Installation

### Prérequis
- Node.js (version 14 ou supérieure)
- npm (inclus avec Node.js)

### Étapes d'installation

1. **Cloner ou télécharger le projet**
   ```bash
   cd Compare_prix
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**

   Créer un fichier `.env` à la racine du projet :
   ```bash
   cp .env.example .env
   ```

   Éditer le fichier `.env` et modifier les valeurs :
   ```
   PORT=3000
   JWT_SECRET=votre_secret_tres_securise_a_changer
   NODE_ENV=development
   ```

4. **Initialiser la base de données**
   ```bash
   npm run init-db
   ```

   Cette commande va :
   - Créer la base de données SQLite
   - Créer les tables nécessaires
   - Insérer des données de test (pharmacies et médicaments)

5. **Démarrer le serveur**

   En mode production :
   ```bash
   npm start
   ```

   En mode développement (avec rechargement automatique) :
   ```bash
   npm run dev
   ```

6. **Accéder au site**

   Ouvrir votre navigateur et aller sur :
   ```
   http://localhost:3000
   ```

## Structure du projet

```
Compare_prix/
├── backend/
│   ├── config/
│   │   ├── database.js          # Configuration de la base de données
│   │   └── initDatabase.js      # Script d'initialisation
│   ├── middleware/
│   │   └── auth.js              # Middleware d'authentification
│   ├── models/
│   │   ├── medicamentModel.js   # Modèle des médicaments
│   │   ├── pharmacieModel.js    # Modèle des pharmacies
│   │   └── prixModel.js         # Modèle des prix
│   ├── routes/
│   │   ├── medicaments.js       # Routes API médicaments
│   │   ├── pharmacies.js        # Routes API pharmacies
│   │   └── prix.js              # Routes API prix
│   └── server.js                # Serveur principal
├── frontend/
│   ├── css/
│   │   └── style.css            # Styles CSS
│   ├── js/
│   │   ├── search.js            # Logique de recherche
│   │   ├── prix.js              # Gestion des prix
│   │   └── pharmacie.js         # Interface pharmacie
│   └── pages/
│       ├── index.html           # Page d'accueil
│       ├── recherche.html       # Page de recherche
│       └── pharmacie.html       # Espace pharmacie
├── database/
│   └── medicaments.db           # Base de données SQLite (créée automatiquement)
├── .env.example                 # Exemple de configuration
├── package.json                 # Dépendances du projet
└── README.md                    # Ce fichier
```

## API Endpoints

### Médicaments
- `GET /api/medicaments/search?q=nom` - Rechercher des médicaments
- `GET /api/medicaments/:id/prix` - Obtenir les prix d'un médicament
- `GET /api/medicaments` - Liste de tous les médicaments

### Pharmacies
- `GET /api/pharmacies` - Liste de toutes les pharmacies
- `POST /api/pharmacies/register` - Inscription d'une pharmacie
- `POST /api/pharmacies/login` - Connexion d'une pharmacie
- `GET /api/pharmacies/me` - Profil de la pharmacie connectée (authentification requise)
- `GET /api/pharmacies/:id/medicaments` - Médicaments d'une pharmacie

### Prix
- `POST /api/prix` - Proposer un nouveau prix
- `PUT /api/prix/:id` - Mettre à jour un prix (authentification requise)
- `DELETE /api/prix/:id` - Supprimer un prix (authentification requise)

## Utilisation

### Pour les utilisateurs

1. **Rechercher un médicament**
   - Aller sur la page d'accueil ou de recherche
   - Taper le nom du médicament dans la barre de recherche
   - Sélectionner le médicament dans la liste qui apparaît
   - Voir les prix dans différentes pharmacies

2. **Proposer un prix**
   - Après avoir recherché un médicament
   - Cliquer sur "Proposer un prix"
   - Sélectionner la pharmacie
   - Entrer le prix
   - Soumettre (le prix sera vérifié avant publication)

### Pour les pharmacies

1. **S'inscrire**
   - Aller sur "Espace Pharmacie"
   - Cliquer sur "Créer un compte"
   - Remplir le formulaire d'inscription
   - Se connecter avec les identifiants créés

2. **Gérer les médicaments**
   - Se connecter à l'espace pharmacie
   - Ajouter des médicaments avec leurs prix
   - Mettre à jour les prix existants
   - Voir la liste de tous les médicaments

## Sécurité

Le projet implémente plusieurs mesures de sécurité :

- **Authentification JWT** : Les pharmacies utilisent des tokens JWT sécurisés
- **Hachage des mots de passe** : Bcrypt avec salt pour stocker les mots de passe
- **Validation des données** : Express-validator pour valider toutes les entrées
- **Protection HTTP** : Helmet pour sécuriser les en-têtes HTTP
- **Échappement HTML** : Prévention des attaques XSS
- **Requêtes paramétrées** : Protection contre les injections SQL

## Données de test

Après l'initialisation, la base de données contient :

**Pharmacies** :
- Pharmacie Centrale (Héron)
- Pharmacie du Plateau (Plateau)
- Pharmacie Balbala (Balbala)

**Médicaments** :
- Paracétamol 500mg
- Doliprane 1000mg
- Amoxicilline 500mg
- Aspirine 100mg
- Ibuprofène 400mg

## Développement futur

Améliorations possibles :
- [ ] Système de notation des pharmacies
- [ ] Géolocalisation pour trouver les pharmacies les plus proches
- [ ] Application mobile
- [ ] Notifications de changement de prix
- [ ] Système de favoris
- [ ] Export des comparaisons en PDF
- [ ] Graphiques d'évolution des prix
- [ ] API publique pour intégration tierce

## Support

Pour toute question ou problème :
- Créer une issue sur le dépôt du projet
- Contacter l'équipe de développement

## Licence

MIT License - Libre d'utilisation et de modification

---

**Projet créé pour aider les citoyens de Djibouti à trouver les meilleurs prix de médicaments**
