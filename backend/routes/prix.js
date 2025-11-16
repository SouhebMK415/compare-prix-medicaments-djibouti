const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const PrixModel = require('../models/prixModel');
const MedicamentModel = require('../models/medicamentModel');
const PharmacieModel = require('../models/pharmacieModel');
const auth = require('../middleware/auth');

// Proposer un nouveau prix (par utilisateur ou pharmacie)
router.post('/', [
  body('medicament_nom').trim().notEmpty().withMessage('Le nom du médicament est requis'),
  body('medicament_dosage').trim().notEmpty().withMessage('Le dosage est requis'),
  body('medicament_forme').trim().notEmpty().withMessage('La forme est requise'),
  body('pharmacie_id').isInt().withMessage('ID de pharmacie invalide'),
  body('prix').isFloat({ min: 0 }).withMessage('Le prix doit être un nombre positif')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { medicament_nom, medicament_nom_generique, medicament_dosage, medicament_forme, pharmacie_id, prix } = req.body;

  // Vérifier si le médicament existe
  MedicamentModel.findByName(medicament_nom, medicament_dosage, medicament_forme, (err, medicament) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    const savePrix = (medicamentId) => {
      // Vérifier si un prix existe déjà
      PrixModel.findByMedicamentAndPharmacie(medicamentId, pharmacie_id, (err, existingPrix) => {
        if (err) {
          console.error('Erreur:', err);
          return res.status(500).json({ error: 'Erreur serveur' });
        }

        if (existingPrix) {
          // Mettre à jour le prix existant
          PrixModel.updateByMedicamentAndPharmacie(
            medicamentId,
            pharmacie_id,
            { prix, disponible: 1, verifie: 0 },
            (err) => {
              if (err) {
                console.error('Erreur mise à jour:', err);
                return res.status(500).json({ error: 'Erreur lors de la mise à jour du prix' });
              }
              res.json({ message: 'Prix mis à jour avec succès' });
            }
          );
        } else {
          // Créer un nouveau prix
          const prixData = {
            medicament_id: medicamentId,
            pharmacie_id,
            prix,
            disponible: 1,
            source: 'utilisateur',
            verifie: 0
          };

          PrixModel.create(prixData, (err, id) => {
            if (err) {
              console.error('Erreur création prix:', err);
              return res.status(500).json({ error: 'Erreur lors de l\'ajout du prix' });
            }
            res.status(201).json({ message: 'Prix ajouté avec succès', id });
          });
        }
      });
    };

    if (medicament) {
      savePrix(medicament.id);
    } else {
      // Créer le médicament
      const medicamentData = {
        nom: medicament_nom,
        nom_generique: medicament_nom_generique || medicament_nom,
        dosage: medicament_dosage,
        forme: medicament_forme
      };

      MedicamentModel.create(medicamentData, (err, medicamentId) => {
        if (err) {
          console.error('Erreur création médicament:', err);
          return res.status(500).json({ error: 'Erreur lors de la création du médicament' });
        }
        savePrix(medicamentId);
      });
    }
  });
});

// Mettre à jour un prix (pharmacie authentifiée)
router.put('/:id', auth, [
  body('prix').isFloat({ min: 0 }).withMessage('Le prix doit être un nombre positif'),
  body('disponible').optional().isBoolean().withMessage('Disponible doit être vrai ou faux')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { prix, disponible } = req.body;

  PrixModel.update(req.params.id, { prix, disponible: disponible !== undefined ? disponible : 1 }, (err) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur lors de la mise à jour' });
    }
    res.json({ message: 'Prix mis à jour avec succès' });
  });
});

// Supprimer un prix (pharmacie authentifiée)
router.delete('/:id', auth, (req, res) => {
  PrixModel.delete(req.params.id, (err) => {
    if (err) {
      console.error('Erreur:', err);
      return res.status(500).json({ error: 'Erreur lors de la suppression' });
    }
    res.json({ message: 'Prix supprimé avec succès' });
  });
});

module.exports = router;
