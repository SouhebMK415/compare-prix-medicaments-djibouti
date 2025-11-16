# Guide de Démarrage Rapide - ComparePrix DJ

## Installation en 3 étapes

### 1. Installer les dépendances
```bash
npm install
```

### 2. Initialiser la base de données
```bash
npm run init-db
```

### 3. Démarrer le serveur
```bash
npm start
```

Le site sera accessible sur : **http://localhost:3000**

## Pages disponibles

- **Page d'accueil** : http://localhost:3000/
- **Recherche** : http://localhost:3000/recherche
- **Espace Pharmacie** : http://localhost:3000/pharmacie

## Données de test

### Pharmacies pré-enregistrées
- Pharmacie Centrale (Héron)
- Pharmacie du Plateau (Plateau)
- Pharmacie Balbala (Balbala)

### Médicaments disponibles
- Paracétamol 500mg - Comprimé
- Doliprane 1000mg - Comprimé
- Amoxicilline 500mg - Gélule
- Aspirine 100mg - Comprimé
- Ibuprofène 400mg - Comprimé

## Tester les fonctionnalités

### 1. Rechercher un médicament
1. Aller sur la page d'accueil
2. Taper "Paracétamol" dans la barre de recherche
3. Sélectionner le médicament
4. Voir les prix comparés

### 2. Proposer un prix
1. Rechercher un médicament
2. Cliquer sur "Proposer un prix"
3. Sélectionner une pharmacie
4. Entrer un prix
5. Soumettre

### 3. Espace Pharmacie
1. Aller sur "Espace Pharmacie"
2. Cliquer sur "Créer un compte"
3. Remplir le formulaire :
   - Nom : Ma Pharmacie
   - Adresse : Mon adresse
   - Quartier : Mon quartier
   - Téléphone : +253 21 00 00 00
   - Email : test@pharmacy.dj
   - Mot de passe : motdepasse123
4. Se connecter
5. Ajouter des médicaments et leurs prix

## Arrêter le serveur

Appuyez sur `Ctrl + C` dans le terminal

## Redémarrer avec des données fraîches

```bash
# Supprimer la base de données
rm database/medicaments.db

# Réinitialiser
npm run init-db

# Redémarrer
npm start
```

## Besoin d'aide ?

Consultez le fichier [README.md](README.md) pour la documentation complète.
