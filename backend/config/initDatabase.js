const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../../database/medicaments.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erreur lors de la connexion:', err.message);
    process.exit(1);
  }
  console.log('Connecté à la base de données');
});

// Création des tables
db.serialize(() => {
  // Table des pharmacies
  db.run(`
    CREATE TABLE IF NOT EXISTS pharmacies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      adresse TEXT NOT NULL,
      telephone TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT,
      quartier TEXT,
      ville TEXT DEFAULT 'Djibouti',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table des médicaments
  db.run(`
    CREATE TABLE IF NOT EXISTS medicaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      nom_generique TEXT,
      dosage TEXT,
      forme TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table des prix
  db.run(`
    CREATE TABLE IF NOT EXISTS prix (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medicament_id INTEGER NOT NULL,
      pharmacie_id INTEGER NOT NULL,
      prix REAL NOT NULL,
      disponible BOOLEAN DEFAULT 1,
      source TEXT DEFAULT 'utilisateur',
      verifie BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (medicament_id) REFERENCES medicaments (id),
      FOREIGN KEY (pharmacie_id) REFERENCES pharmacies (id)
    )
  `);

  // Index pour améliorer les performances
  db.run(`CREATE INDEX IF NOT EXISTS idx_medicament_nom ON medicaments(nom)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_prix_medicament ON prix(medicament_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_prix_pharmacie ON prix(pharmacie_id)`);

  console.log('Tables créées avec succès');

  // Données de test
  const pharmacies = [
    { nom: 'Pharmacie Centrale', adresse: 'Avenue 13, Héron', telephone: '+253 21 35 12 34', email: 'centrale@pharmacy.dj', quartier: 'Héron' },
    { nom: 'Pharmacie du Plateau', adresse: 'Plateau du Serpent', telephone: '+253 21 35 45 67', email: 'plateau@pharmacy.dj', quartier: 'Plateau' },
    { nom: 'Pharmacie Balbala', adresse: 'Route de Balbala', telephone: '+253 21 36 78 90', email: 'balbala@pharmacy.dj', quartier: 'Balbala' }
  ];

  const medicaments = [
    { nom: 'Paracétamol', nom_generique: 'Paracétamol', dosage: '500mg', forme: 'Comprimé' },
    { nom: 'Doliprane', nom_generique: 'Paracétamol', dosage: '1000mg', forme: 'Comprimé' },
    { nom: 'Amoxicilline', nom_generique: 'Amoxicilline', dosage: '500mg', forme: 'Gélule' },
    { nom: 'Aspirine', nom_generique: 'Acide acétylsalicylique', dosage: '100mg', forme: 'Comprimé' },
    { nom: 'Ibuprofène', nom_generique: 'Ibuprofène', dosage: '400mg', forme: 'Comprimé' }
  ];

  const insertPharmacie = db.prepare(`
    INSERT INTO pharmacies (nom, adresse, telephone, email, quartier)
    VALUES (?, ?, ?, ?, ?)
  `);

  pharmacies.forEach((p) => {
    insertPharmacie.run(p.nom, p.adresse, p.telephone, p.email, p.quartier);
  });
  insertPharmacie.finalize();

  const insertMedicament = db.prepare(`
    INSERT INTO medicaments (nom, nom_generique, dosage, forme)
    VALUES (?, ?, ?, ?)
  `);

  medicaments.forEach((m) => {
    insertMedicament.run(m.nom, m.nom_generique, m.dosage, m.forme);
  });
  insertMedicament.finalize();

  // Prix de test
  const prix = [
    { medicament_id: 1, pharmacie_id: 1, prix: 250 },
    { medicament_id: 1, pharmacie_id: 2, prix: 280 },
    { medicament_id: 1, pharmacie_id: 3, prix: 230 },
    { medicament_id: 2, pharmacie_id: 1, prix: 450 },
    { medicament_id: 2, pharmacie_id: 2, prix: 420 },
    { medicament_id: 3, pharmacie_id: 1, prix: 800 },
    { medicament_id: 3, pharmacie_id: 3, prix: 750 },
    { medicament_id: 4, pharmacie_id: 1, prix: 150 },
    { medicament_id: 4, pharmacie_id: 2, prix: 160 },
    { medicament_id: 5, pharmacie_id: 2, prix: 350 },
    { medicament_id: 5, pharmacie_id: 3, prix: 320 }
  ];

  const insertPrix = db.prepare(`
    INSERT INTO prix (medicament_id, pharmacie_id, prix, verifie)
    VALUES (?, ?, ?, 1)
  `);

  prix.forEach((p) => {
    insertPrix.run(p.medicament_id, p.pharmacie_id, p.prix);
  });
  insertPrix.finalize();

  console.log('Données de test insérées');
});

db.close((err) => {
  if (err) {
    console.error('Erreur lors de la fermeture:', err.message);
  } else {
    console.log('Base de données initialisée avec succès');
  }
});
