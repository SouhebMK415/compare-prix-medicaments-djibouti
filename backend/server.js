require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const medicamentsRoutes = require('./routes/medicaments');
const pharmaciesRoutes = require('./routes/pharmacies');
const prixRoutes = require('./routes/prix');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware de sécurité
app.use(helmet({
  contentSecurityPolicy: false, // Désactivé pour simplifier le développement
}));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes API
app.use('/api/medicaments', medicamentsRoutes);
app.use('/api/pharmacies', pharmaciesRoutes);
app.use('/api/prix', prixRoutes);

// Route principale
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/pages/index.html'));
});

// Route pour la page de recherche
app.get('/recherche', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/pages/recherche.html'));
});

// Route pour la page pharmacie
app.get('/pharmacie', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/pages/pharmacie.html'));
});

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Une erreur est survenue' });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});

module.exports = app;
