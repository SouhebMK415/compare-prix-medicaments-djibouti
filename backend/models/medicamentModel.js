const db = require('../config/database');

class MedicamentModel {
  // Rechercher des médicaments par nom
  static search(query, callback) {
    const sql = `
      SELECT DISTINCT m.id, m.nom, m.nom_generique, m.dosage, m.forme
      FROM medicaments m
      WHERE m.nom LIKE ? OR m.nom_generique LIKE ?
      ORDER BY m.nom
      LIMIT 50
    `;
    const searchTerm = `%${query}%`;
    db.all(sql, [searchTerm, searchTerm], callback);
  }

  // Obtenir les prix d'un médicament
  static getPrices(medicamentId, callback) {
    const sql = `
      SELECT
        p.id,
        p.prix,
        p.disponible,
        p.verifie,
        p.updated_at,
        ph.id as pharmacie_id,
        ph.nom as pharmacie_nom,
        ph.adresse as pharmacie_adresse,
        ph.telephone as pharmacie_telephone,
        ph.quartier as pharmacie_quartier
      FROM prix p
      INNER JOIN pharmacies ph ON p.pharmacie_id = ph.id
      WHERE p.medicament_id = ? AND p.disponible = 1
      ORDER BY p.prix ASC
    `;
    db.all(sql, [medicamentId], callback);
  }

  // Créer un nouveau médicament
  static create(data, callback) {
    const sql = `
      INSERT INTO medicaments (nom, nom_generique, dosage, forme)
      VALUES (?, ?, ?, ?)
    `;
    db.run(sql, [data.nom, data.nom_generique, data.dosage, data.forme], function(err) {
      callback(err, this ? this.lastID : null);
    });
  }

  // Vérifier si un médicament existe
  static findByName(nom, dosage, forme, callback) {
    const sql = `
      SELECT * FROM medicaments
      WHERE LOWER(nom) = LOWER(?) AND LOWER(dosage) = LOWER(?) AND LOWER(forme) = LOWER(?)
      LIMIT 1
    `;
    db.get(sql, [nom, dosage, forme], callback);
  }

  // Obtenir tous les médicaments
  static getAll(callback) {
    const sql = `
      SELECT * FROM medicaments
      ORDER BY nom
    `;
    db.all(sql, [], callback);
  }
}

module.exports = MedicamentModel;
