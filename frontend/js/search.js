const API_URL = 'http://localhost:3000/api';

let searchTimeout;
let selectedMedicament = null;

// Autocomplete functionality
const searchInput = document.getElementById('searchInput');
const autocompleteResults = document.getElementById('autocompleteResults');

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();

    clearTimeout(searchTimeout);

    if (query.length < 2) {
      autocompleteResults.classList.remove('show');
      return;
    }

    searchTimeout = setTimeout(() => {
      searchMedicaments(query);
    }, 300);
  });

  // Close autocomplete when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      autocompleteResults.classList.remove('show');
    }
  });
}

async function searchMedicaments(query) {
  try {
    const response = await fetch(`${API_URL}/medicaments/search?q=${encodeURIComponent(query)}`);
    const medicaments = await response.json();

    displayAutocomplete(medicaments);
  } catch (error) {
    console.error('Erreur de recherche:', error);
  }
}

function displayAutocomplete(medicaments) {
  if (medicaments.length === 0) {
    autocompleteResults.innerHTML = '<div class="autocomplete-item">Aucun résultat trouvé</div>';
    autocompleteResults.classList.add('show');
    return;
  }

  autocompleteResults.innerHTML = medicaments.map(med => `
    <div class="autocomplete-item" onclick="selectMedicament(${med.id}, '${escapeHtml(med.nom)}', '${escapeHtml(med.dosage)}', '${escapeHtml(med.forme)}')">
      <div class="medicament-name">${escapeHtml(med.nom)}</div>
      <div class="medicament-details">${escapeHtml(med.dosage)} - ${escapeHtml(med.forme)}</div>
    </div>
  `).join('');

  autocompleteResults.classList.add('show');
}

function selectMedicament(id, nom, dosage, forme) {
  selectedMedicament = { id, nom, dosage, forme };
  searchInput.value = `${nom} ${dosage} - ${forme}`;
  autocompleteResults.classList.remove('show');
  loadMedicamentPrices(id);
}

async function performSearch() {
  if (selectedMedicament) {
    loadMedicamentPrices(selectedMedicament.id);
  } else {
    const query = searchInput.value.trim();
    if (query.length >= 2) {
      const response = await fetch(`${API_URL}/medicaments/search?q=${encodeURIComponent(query)}`);
      const medicaments = await response.json();

      if (medicaments.length > 0) {
        selectMedicament(medicaments[0].id, medicaments[0].nom, medicaments[0].dosage, medicaments[0].forme);
      }
    }
  }
}

async function loadMedicamentPrices(medicamentId) {
  const resultsContainer = document.getElementById('resultsContainer');

  if (!resultsContainer) {
    // Redirect to search page if not already there
    window.location.href = `/recherche?id=${medicamentId}`;
    return;
  }

  resultsContainer.innerHTML = '<div class="text-center" style="padding: 3rem 0;"><div class="loading" style="width: 40px; height: 40px; border-width: 4px;"></div></div>';

  try {
    const response = await fetch(`${API_URL}/medicaments/${medicamentId}/prix`);
    const prices = await response.json();

    displayResults(selectedMedicament, prices);
  } catch (error) {
    console.error('Erreur:', error);
    resultsContainer.innerHTML = `
      <div class="alert alert-error">
        Une erreur est survenue lors de la récupération des prix
      </div>
    `;
  }
}

function displayResults(medicament, prices) {
  const resultsContainer = document.getElementById('resultsContainer');

  if (prices.length === 0) {
    resultsContainer.innerHTML = `
      <div class="results-header">
        <h2>${escapeHtml(medicament.nom)}</h2>
        <p style="color: #6b7280;">${escapeHtml(medicament.dosage)} - ${escapeHtml(medicament.forme)}</p>
      </div>
      <div class="alert alert-info">
        Aucun prix disponible pour ce médicament.
        <button class="btn btn-secondary mt-2" onclick="openAddPriceModal(${medicament.id}, '${escapeHtml(medicament.nom)}', '${escapeHtml(medicament.dosage)}', '${escapeHtml(medicament.forme)}')">
          Proposer un prix
        </button>
      </div>
    `;
    return;
  }

  const priceCards = prices.map((price, index) => `
    <div class="price-card">
      ${index === 0 ? '<span class="price-badge best-price">Meilleur prix</span>' : ''}
      <div class="price-amount">${price.prix} FDJ</div>
      <div class="pharmacy-name">${escapeHtml(price.pharmacie_nom)}</div>
      <div class="pharmacy-details">
        <p>📍 ${escapeHtml(price.pharmacie_adresse)}</p>
        ${price.pharmacie_quartier ? `<p>🏘️ ${escapeHtml(price.pharmacie_quartier)}</p>` : ''}
        <p>📞 ${escapeHtml(price.pharmacie_telephone)}</p>
        ${price.verifie ? '<p style="color: #10b981; font-weight: 500; margin-top: 0.5rem;">✓ Prix vérifié</p>' : ''}
      </div>
    </div>
  `).join('');

  resultsContainer.innerHTML = `
    <div class="results-header">
      <h2>${escapeHtml(medicament.nom)}</h2>
      <p style="color: #6b7280;">${escapeHtml(medicament.dosage)} - ${escapeHtml(medicament.forme)}</p>
    </div>

    <div class="medicament-info">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div>
          <h3 style="margin-bottom: 0.5rem;">Prix trouvés : ${prices.length} pharmacie(s)</h3>
          <p style="color: #6b7280;">Prix le plus bas : <strong style="color: #10b981; font-size: 1.25rem;">${prices[0].prix} FDJ</strong></p>
        </div>
        <button class="btn btn-secondary" onclick="openAddPriceModal(${medicament.id}, '${escapeHtml(medicament.nom)}', '${escapeHtml(medicament.dosage)}', '${escapeHtml(medicament.forme)}')">
          Proposer un prix
        </button>
      </div>
    </div>

    <div class="price-grid">
      ${priceCards}
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Check URL parameters on page load
window.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const medicamentId = urlParams.get('id');

  if (medicamentId) {
    loadMedicamentPrices(medicamentId);
  }
});
