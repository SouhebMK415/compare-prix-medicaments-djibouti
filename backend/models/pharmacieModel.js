const db = require('../config/database');
const bcrypt = require('bcryptjs');

class PharmacieModel {
  // Créer une pharmacie
  static create(data, callback) {
    const sql = `
      INSERT INTO pharmacies (nom, adresse, telephone, email, password, quartier, ville)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.run(
      sql,
      [data.nom, data.adresse, data.telephone, data.email, data.password, data.quartier, data.ville || 'Djibouti'],
      function(err) {
        callback(err, this ? this.lastID : null);
      }
    );
  }

  // Trouver une pharmacie par email
  static findByEmail(email, callback) {
    const sql = `SELECT * FROM pharmacies WHERE email = ?`;
    db.get(sql, [email], callback);
  }

  // Trouver une pharmacie par ID
  static findById(id, callback) {
    const sql = `SELECT id, nom, adresse, telephone, email, quartier, ville FROM pharmacies WHERE id = ?`;
    db.get(sql, [id], callback);
  }

  // Obtenir toutes les pharmacies
  static getAll(callback) {
    const sql = `
      SELECT id, nom, adresse, telephone, email, quartier, ville
      FROM pharmacies
      ORDER BY nom
    `;
    db.all(sql, [], callback);
  }

  // Mettre à jour les informations d'une pharmacie
  static update(id, data, callback) {
    const sql = `
      UPDATE pharmacies
      SET nom = ?, adresse = ?, telephone = ?, quartier = ?, ville = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    db.run(sql, [data.nom, data.adresse, data.telephone, data.quartier, data.ville, id], callback);
  }

  // Obtenir les médicaments d'une pharmacie
  static getMedicaments(pharmacieId, callback) {
    const sql = `
      SELECT
        m.id,
        m.nom,
        m.nom_generique,
        m.dosage,
        m.forme,
        p.prix,
        p.disponible,
        p.updated_at
      FROM prix p
      INNER JOIN medicaments m ON p.medicament_id = m.id
      WHERE p.pharmacie_id = ?
      ORDER BY m.nom
    `;
    db.all(sql, [pharmacieId], callback);
  }
}

module.exports = PharmacieModel;
