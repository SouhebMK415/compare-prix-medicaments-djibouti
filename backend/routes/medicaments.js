const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const MedicamentModel = require('../models/medicamentModel');

// Rechercher des médicaments
router.get('/search', [
  body('q').trim().isLength({ min: 2 }).withMessage('La recherche doit contenir au moins 2 caractères')
], (req, res) => {
  const query = req.query.q;

  if (!query || query.length < 2) {
    return res.json([]);
  }

  MedicamentModel.search(query, (err, medicaments) => {
    if (err) {
      console.error('Erreur recherche:', err);
      return res.status(500).json({ error: 'Erreur lors de la recherche' });
    }
    res.json(medicaments);
  });
});

// Obtenir les prix d'un médicament
router.get('/:id/prix', (req, res) => {
  const medicamentId = req.params.id;

  MedicamentModel.getPrices(medicamentId, (err, prix) => {
    if (err) {
      console.error('Erreur prix:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération des prix' });
    }
    res.json(prix);
  });
});

// Obtenir tous les médicaments
router.get('/', (req, res) => {
  MedicamentModel.getAll((err, medicaments) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération des médicaments' });
    }
    res.json(medicaments);
  });
});

module.exports = router;
