const db = require('../config/database');

class PrixModel {
  // Ajouter un prix
  static create(data, callback) {
    const sql = `
      INSERT INTO prix (medicament_id, pharmacie_id, prix, disponible, source, verifie)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.run(
      sql,
      [
        data.medicament_id,
        data.pharmacie_id,
        data.prix,
        data.disponible !== undefined ? data.disponible : 1,
        data.source || 'utilisateur',
        data.verifie || 0
      ],
      function(err) {
        callback(err, this ? this.lastID : null);
      }
    );
  }

  // Mettre à jour un prix
  static update(id, data, callback) {
    const sql = `
      UPDATE prix
      SET prix = ?, disponible = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    db.run(sql, [data.prix, data.disponible, id], callback);
  }

  // Mettre à jour le prix d'un médicament dans une pharmacie
  static updateByMedicamentAndPharmacie(medicamentId, pharmacieId, data, callback) {
    const sql = `
      UPDATE prix
      SET prix = ?, disponible = ?, verifie = ?, updated_at = CURRENT_TIMESTAMP
      WHERE medicament_id = ? AND pharmacie_id = ?
    `;
    db.run(
      sql,
      [data.prix, data.disponible, data.verifie || 1, medicamentId, pharmacieId],
      callback
    );
  }

  // Vérifier si un prix existe
  static findByMedicamentAndPharmacie(medicamentId, pharmacieId, callback) {
    const sql = `
      SELECT * FROM prix
      WHERE medicament_id = ? AND pharmacie_id = ?
      LIMIT 1
    `;
    db.get(sql, [medicamentId, pharmacieId], callback);
  }

  // Supprimer un prix (marquer comme indisponible)
  static delete(id, callback) {
    const sql = `
      UPDATE prix
      SET disponible = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    db.run(sql, [id], callback);
  }

  // Obtenir les prix récents (pour modération)
  static getRecent(limit, callback) {
    const sql = `
      SELECT
        p.*,
        m.nom as medicament_nom,
        ph.nom as pharmacie_nom
      FROM prix p
      INNER JOIN medicaments m ON p.medicament_id = m.id
      INNER JOIN pharmacies ph ON p.pharmacie_id = ph.id
      WHERE p.verifie = 0
      ORDER BY p.created_at DESC
      LIMIT ?
    `;
    db.all(sql, [limit || 20], callback);
  }
}

module.exports = PrixModel;
