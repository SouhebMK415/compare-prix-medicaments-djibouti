const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const PharmacieModel = require('../models/pharmacieModel');
const auth = require('../middleware/auth');

// Obtenir toutes les pharmacies
router.get('/', (req, res) => {
  PharmacieModel.getAll((err, pharmacies) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération des pharmacies' });
    }
    res.json(pharmacies);
  });
});

// Inscription d'une pharmacie
router.post('/register', [
  body('nom').trim().notEmpty().withMessage('Le nom est requis'),
  body('adresse').trim().notEmpty().withMessage('L\'adresse est requise'),
  body('telephone').trim().matches(/^\+?\d{8,15}$/).withMessage('Numéro de téléphone invalide'),
  body('email').isEmail().normalizeEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  body('quartier').trim().notEmpty().withMessage('Le quartier est requis')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { nom, adresse, telephone, email, password, quartier, ville } = req.body;

  // Vérifier si l'email existe déjà
  PharmacieModel.findByEmail(email, async (err, existing) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (existing) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    const pharmacieData = {
      nom,
      adresse,
      telephone,
      email,
      password: hashedPassword,
      quartier,
      ville: ville || 'Djibouti'
    };

    PharmacieModel.create(pharmacieData, (err, id) => {
      if (err) {
        console.error('Erreur création:', err);
        return res.status(500).json({ error: 'Erreur lors de la création de la pharmacie' });
      }

      const token = jwt.sign(
        { id, email },
        process.env.JWT_SECRET || 'secret_dev_key',
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'Pharmacie créée avec succès',
        token,
        pharmacie: { id, nom, email }
      });
    });
  });
});

// Connexion d'une pharmacie
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Email invalide'),
  body('password').notEmpty().withMessage('Le mot de passe est requis')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  PharmacieModel.findByEmail(email, async (err, pharmacie) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (!pharmacie || !pharmacie.password) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const isMatch = await bcrypt.compare(password, pharmacie.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: pharmacie.id, email: pharmacie.email },
      process.env.JWT_SECRET || 'secret_dev_key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      pharmacie: { id: pharmacie.id, nom: pharmacie.nom, email: pharmacie.email }
    });
  });
});

// Obtenir le profil de la pharmacie connectée
router.get('/me', auth, (req, res) => {
  PharmacieModel.findById(req.pharmacie.id, (err, pharmacie) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (!pharmacie) {
      return res.status(404).json({ error: 'Pharmacie non trouvée' });
    }

    res.json(pharmacie);
  });
});

// Obtenir les médicaments d'une pharmacie
router.get('/:id/medicaments', (req, res) => {
  PharmacieModel.getMedicaments(req.params.id, (err, medicaments) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur lors de la récupération des médicaments' });
    }
    res.json(medicaments);
  });
});

module.exports = router;
