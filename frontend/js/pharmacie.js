const API_URL = 'http://localhost:3000/api';

// Check if user is logged in
const token = localStorage.getItem('pharmacie_token');
const pharmacieData = JSON.parse(localStorage.getItem('pharmacie_data') || 'null');

const authView = document.getElementById('authView');
const dashboardView = document.getElementById('dashboardView');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

if (token && pharmacieData) {
  showDashboard();
} else {
  showAuth();
}

function showAuth() {
  authView.classList.remove('hidden');
  dashboardView.classList.add('hidden');
}

function showDashboard() {
  authView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  loadDashboard();
}

function showLoginForm() {
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
  document.getElementById('authAlert').innerHTML = '';
}

function showRegisterForm() {
  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');
  document.getElementById('authAlert').innerHTML = '';
}

async function login(event) {
  event.preventDefault();

  const authAlert = document.getElementById('authAlert');
  const submitBtn = event.target.querySelector('button[type="submit"]');

  const data = {
    email: document.getElementById('loginEmail').value,
    password: document.getElementById('loginPassword').value
  };

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="loading"></span> Connexion...';

  try {
    const response = await fetch(`${API_URL}/pharmacies/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok) {
      localStorage.setItem('pharmacie_token', result.token);
      localStorage.setItem('pharmacie_data', JSON.stringify(result.pharmacie));

      authAlert.innerHTML = `
        <div class="alert alert-success">
          Connexion réussie ! Redirection...
        </div>
      `;

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      authAlert.innerHTML = `
        <div class="alert alert-error">
          ${result.error || 'Erreur de connexion'}
        </div>
      `;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Se connecter';
    }
  } catch (error) {
    console.error('Erreur:', error);
    authAlert.innerHTML = `
      <div class="alert alert-error">
        Une erreur est survenue
      </div>
    `;
    submitBtn.disabled = false;
    submitBtn.textContent = 'Se connecter';
  }
}

async function register(event) {
  event.preventDefault();

  const authAlert = document.getElementById('authAlert');
  const submitBtn = event.target.querySelector('button[type="submit"]');

  const data = {
    nom: document.getElementById('registerNom').value,
    adresse: document.getElementById('registerAdresse').value,
    quartier: document.getElementById('registerQuartier').value,
    telephone: document.getElementById('registerTelephone').value,
    email: document.getElementById('registerEmail').value,
    password: document.getElementById('registerPassword').value,
    ville: 'Djibouti'
  };

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="loading"></span> Inscription...';

  try {
    const response = await fetch(`${API_URL}/pharmacies/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok) {
      localStorage.setItem('pharmacie_token', result.token);
      localStorage.setItem('pharmacie_data', JSON.stringify(result.pharmacie));

      authAlert.innerHTML = `
        <div class="alert alert-success">
          Inscription réussie ! Redirection...
        </div>
      `;

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      const errors = result.errors || [{ msg: result.error || 'Erreur d\'inscription' }];
      authAlert.innerHTML = `
        <div class="alert alert-error">
          ${errors.map(e => e.msg).join('<br>')}
        </div>
      `;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Créer mon compte';
    }
  } catch (error) {
    console.error('Erreur:', error);
    authAlert.innerHTML = `
      <div class="alert alert-error">
        Une erreur est survenue
      </div>
    `;
    submitBtn.disabled = false;
    submitBtn.textContent = 'Créer mon compte';
  }
}

function logout() {
  localStorage.removeItem('pharmacie_token');
  localStorage.removeItem('pharmacie_data');
  window.location.reload();
}

async function loadDashboard() {
  const token = localStorage.getItem('pharmacie_token');

  try {
    // Load pharmacy info
    const response = await fetch(`${API_URL}/pharmacies/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      logout();
      return;
    }

    const pharmacie = await response.json();

    document.getElementById('dashNom').textContent = pharmacie.nom;
    document.getElementById('dashAdresse').textContent = pharmacie.adresse;
    document.getElementById('dashTelephone').textContent = pharmacie.telephone;
    document.getElementById('dashEmail').textContent = pharmacie.email;

    // Load medicines
    loadMedicaments(pharmacie.id);
  } catch (error) {
    console.error('Erreur:', error);
    logout();
  }
}

async function loadMedicaments(pharmacieId) {
  const medicamentsList = document.getElementById('medicamentsList');

  try {
    const response = await fetch(`${API_URL}/pharmacies/${pharmacieId}/medicaments`);
    const medicaments = await response.json();

    if (medicaments.length === 0) {
      medicamentsList.innerHTML = `
        <p style="color: #6b7280; text-align: center; padding: 2rem;">
          Aucun médicament ajouté pour le moment
        </p>
      `;
      return;
    }

    medicamentsList.innerHTML = `
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="border-bottom: 2px solid #e5e7eb;">
            <th style="text-align: left; padding: 0.75rem; font-weight: 600;">Nom</th>
            <th style="text-align: left; padding: 0.75rem; font-weight: 600;">Dosage</th>
            <th style="text-align: left; padding: 0.75rem; font-weight: 600;">Forme</th>
            <th style="text-align: right; padding: 0.75rem; font-weight: 600;">Prix (FDJ)</th>
            <th style="text-align: center; padding: 0.75rem; font-weight: 600;">Disponible</th>
          </tr>
        </thead>
        <tbody>
          ${medicaments.map(med => `
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 0.75rem;">${escapeHtml(med.nom)}</td>
              <td style="padding: 0.75rem;">${escapeHtml(med.dosage)}</td>
              <td style="padding: 0.75rem;">${escapeHtml(med.forme)}</td>
              <td style="padding: 0.75rem; text-align: right; font-weight: 600; color: #2563eb;">${med.prix}</td>
              <td style="padding: 0.75rem; text-align: center;">${med.disponible ? '✓' : '✗'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    console.error('Erreur:', error);
    medicamentsList.innerHTML = `
      <div class="alert alert-error">
        Erreur lors du chargement des médicaments
      </div>
    `;
  }
}

async function addMedicament(event) {
  event.preventDefault();

  const dashboardAlert = document.getElementById('dashboardAlert');
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const pharmacieData = JSON.parse(localStorage.getItem('pharmacie_data'));

  const data = {
    medicament_nom: document.getElementById('medNom').value,
    medicament_nom_generique: document.getElementById('medGenerique').value || document.getElementById('medNom').value,
    medicament_dosage: document.getElementById('medDosage').value,
    medicament_forme: document.getElementById('medForme').value,
    pharmacie_id: pharmacieData.id,
    prix: parseFloat(document.getElementById('medPrix').value)
  };

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="loading"></span> Ajout...';

  try {
    const response = await fetch(`${API_URL}/prix`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok) {
      dashboardAlert.innerHTML = `
        <div class="alert alert-success">
          Médicament ajouté avec succès !
        </div>
      `;

      document.getElementById('addMedicamentForm').reset();
      loadMedicaments(pharmacieData.id);

      setTimeout(() => {
        dashboardAlert.innerHTML = '';
      }, 3000);
    } else {
      dashboardAlert.innerHTML = `
        <div class="alert alert-error">
          ${result.error || 'Une erreur est survenue'}
        </div>
      `;
    }
  } catch (error) {
    console.error('Erreur:', error);
    dashboardAlert.innerHTML = `
      <div class="alert alert-error">
        Une erreur est survenue
      </div>
    `;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Ajouter le médicament';
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
