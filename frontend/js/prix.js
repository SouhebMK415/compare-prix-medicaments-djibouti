const API_URL = 'http://localhost:3000/api';

let pharmaciesList = [];

// Load pharmacies when page loads
async function loadPharmacies() {
  try {
    const response = await fetch(`${API_URL}/pharmacies`);
    pharmaciesList = await response.json();

    const select = document.getElementById('modalPharmacie');
    if (select) {
      select.innerHTML = '<option value="">Sélectionnez une pharmacie</option>' +
        pharmaciesList.map(p => `
          <option value="${p.id}">${escapeHtml(p.nom)} - ${escapeHtml(p.quartier)}</option>
        `).join('');
    }
  } catch (error) {
    console.error('Erreur chargement pharmacies:', error);
  }
}

function openAddPriceModal(medicamentId, nom, dosage, forme) {
  const modal = document.getElementById('addPriceModal');
  const modalAlert = document.getElementById('modalAlert');

  if (!modal) return;

  // Load pharmacies if not loaded yet
  if (pharmaciesList.length === 0) {
    loadPharmacies();
  }

  // Set medicament info
  document.getElementById('modalMedicamentId').value = medicamentId;
  document.getElementById('modalMedicamentNom').value = nom;
  document.getElementById('modalMedicamentDosage').value = dosage;
  document.getElementById('modalMedicamentForme').value = forme;
  document.getElementById('modalMedicamentDisplay').textContent = `${nom} ${dosage} - ${forme}`;

  // Reset form and alert
  document.getElementById('addPriceForm').reset();
  modalAlert.innerHTML = '';

  // Show modal
  modal.classList.add('show');
}

function closeAddPriceModal() {
  const modal = document.getElementById('addPriceModal');
  if (modal) {
    modal.classList.remove('show');
  }
}

async function submitPrice(event) {
  event.preventDefault();

  const modalAlert = document.getElementById('modalAlert');
  const submitBtn = event.target.querySelector('button[type="submit"]');

  const data = {
    medicament_nom: document.getElementById('modalMedicamentNom').value,
    medicament_dosage: document.getElementById('modalMedicamentDosage').value,
    medicament_forme: document.getElementById('modalMedicamentForme').value,
    pharmacie_id: parseInt(document.getElementById('modalPharmacie').value),
    prix: parseFloat(document.getElementById('modalPrix').value)
  };

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="loading"></span> Envoi...';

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
      modalAlert.innerHTML = `
        <div class="alert alert-success">
          Prix proposé avec succès ! Il sera vérifié avant publication.
        </div>
      `;

      setTimeout(() => {
        closeAddPriceModal();
        // Reload prices if we're on the results page
        if (selectedMedicament && selectedMedicament.id === parseInt(document.getElementById('modalMedicamentId').value)) {
          loadMedicamentPrices(selectedMedicament.id);
        }
      }, 2000);
    } else {
      modalAlert.innerHTML = `
        <div class="alert alert-error">
          ${result.error || 'Une erreur est survenue'}
        </div>
      `;
    }
  } catch (error) {
    console.error('Erreur:', error);
    modalAlert.innerHTML = `
      <div class="alert alert-error">
        Une erreur est survenue lors de l'envoi
      </div>
    `;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Soumettre le prix';
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
  const modal = document.getElementById('addPriceModal');
  if (e.target === modal) {
    closeAddPriceModal();
  }
});
