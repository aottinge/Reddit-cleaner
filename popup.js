/**
 * Popup — Interface de contrôle de l'extension.
 * Chaque bouton bascule la visibilité d'un élément Reddit et sauvegarde le choix.
 */

const listeElements = document.getElementById('liste-elements');

/** Crée un bouton bascule pour un élément configurable. */
function creerBouton(element) {
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'bouton-bascule';
  bouton.dataset.id = element.id;
  bouton.setAttribute('aria-pressed', 'false');
  bouton.innerHTML = `
    <span class="bouton-libelle">${element.libelle}</span>
    <span class="bouton-etat">Masqué</span>
  `;
  return bouton;
}

/** Met à jour l'apparence d'un bouton selon l'état visible/masqué. */
function mettreAJourBouton(bouton, visible) {
  const estPleineLargeur = bouton.dataset.id === 'pleineLargeur';
  bouton.setAttribute('aria-pressed', String(visible));
  bouton.querySelector('.bouton-etat').textContent = estPleineLargeur
    ? (visible ? 'Activé' : 'Désactivé')
    : (visible ? 'Affiché' : 'Masqué');
}

/** Bascule une préférence et la sauvegarde dans chrome.storage. */
async function basculerPreference(id, bouton) {
  const resultat = await chrome.storage.sync.get(CLE_STOCKAGE);
  const preferences = { ...obtenirPreferencesParDefaut(), ...resultat[CLE_STOCKAGE] };
  preferences[id] = !preferences[id];
  await chrome.storage.sync.set({ [CLE_STOCKAGE]: preferences });
  mettreAJourBouton(bouton, preferences[id]);
}

/** Charge les préférences sauvegardées et initialise les boutons. */
async function initialiserPopup() {
  for (const element of ELEMENTS_REDDIT) {
    listeElements.appendChild(creerBouton(element));
  }

  const resultat = await chrome.storage.sync.get(CLE_STOCKAGE);
  const preferences = { ...obtenirPreferencesParDefaut(), ...resultat[CLE_STOCKAGE] };

  document.querySelectorAll('.bouton-bascule').forEach((bouton) => {
    const id = bouton.dataset.id;
    mettreAJourBouton(bouton, preferences[id]);
    bouton.addEventListener('click', () => basculerPreference(id, bouton));
  });
}

initialiserPopup();
