/**
 * Reddit cleaner — Script de contenu
 *
 * Lit les préférences utilisateur (chrome.storage) et masque ou affiche
 * les éléments Reddit en conséquence. Un MutationObserver garantit que
 * les éléments recréés dynamiquement respectent toujours ces préférences.
 */

let preferencesCourantes = obtenirPreferencesParDefaut();

// ── Application des préférences sur le DOM ─────────────────────────────────

/** Masque un élément via style inline !important. */
function masquerElement(element) {
  if (!element) return;
  element.style.setProperty('display', 'none', 'important');
  element.dataset.masqueParExtension = 'true';
}

/** Réaffiche un élément en supprimant les styles imposés par l'extension. */
function afficherElement(element) {
  if (!element) return;
  element.style.removeProperty('display');
  delete element.dataset.masqueParExtension;
}

/** Applique la visibilité d'un élément selon les préférences. */
function appliquerVisibilite(element, visible) {
  if (visible) {
    afficherElement(element);
  } else {
    masquerElement(element);
  }
}

/** Parcourt le DOM et applique les préférences de visibilité. */
function appliquerPreferencesElements(racine = document) {
  for (const element of ELEMENTS_REDDIT) {
    const visible = preferencesCourantes[element.id];

    if (racine instanceof Element && racine.matches(element.selecteur)) {
      appliquerVisibilite(racine, visible);
    }
    racine.querySelectorAll(element.selecteur).forEach((noeud) => {
      appliquerVisibilite(noeud, visible);
    });
  }
}

/** Étend ou restaure la mise en page du contenu principal. */
function appliquerMiseEnPage(racine = document) {
  const pleineLargeur = preferencesCourantes.pleineLargeur;

  for (const selecteur of SELECTEURS_CONTENU_PRINCIPAL) {
    const noeuds = racine instanceof Element && racine.matches(selecteur)
      ? [racine, ...racine.querySelectorAll(selecteur)]
      : [...racine.querySelectorAll(selecteur)];

    for (const noeud of noeuds) {
      if (pleineLargeur) {
        noeud.style.setProperty('max-width', '100%', 'important');
        noeud.style.setProperty('width', '100%', 'important');
        const affichage = getComputedStyle(noeud).display;
        if (affichage === 'grid' || noeud.classList.contains('grid-container')) {
          noeud.style.setProperty('grid-template-columns', '1fr', 'important');
        }
      } else {
        noeud.style.removeProperty('max-width');
        noeud.style.removeProperty('width');
        noeud.style.removeProperty('grid-template-columns');
      }
    }
  }
}

/** Applique l'ensemble des préférences sur la page. */
function appliquerPreferences(racine = document) {
  appliquerPreferencesElements(racine);
  appliquerMiseEnPage(racine);
}

// ── MutationObserver ─────────────────────────────────────────────────────────

/**
 * Surveille le DOM : Reddit recrée souvent ses composants lors de la navigation.
 * Chaque ajout ou modification d'attribut déclenche une réapplication des préférences.
 */
function demarrerObservateur() {
  const observateur = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        for (const noeud of mutation.addedNodes) {
          if (noeud.nodeType !== Node.ELEMENT_NODE) continue;
          appliquerPreferences(noeud);
        }
      }

      if (mutation.type === 'attributes' && mutation.target.nodeType === Node.ELEMENT_NODE) {
        appliquerPreferencesElements(mutation.target);
      }
    }
  });

  observateur.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class'],
  });
}

// ── Écoute des changements de préférences ────────────────────────────────────

/** Recharge les préférences depuis le stockage et les applique à la page. */
async function chargerEtAppliquerPreferences() {
  const resultat = await chrome.storage.sync.get(CLE_STOCKAGE);
  preferencesCourantes = { ...obtenirPreferencesParDefaut(), ...resultat[CLE_STOCKAGE] };
  appliquerPreferences();
}

chrome.storage.onChanged.addListener((changements, zone) => {
  if (zone === 'sync' && changements[CLE_STOCKAGE]) {
    preferencesCourantes = {
      ...obtenirPreferencesParDefaut(),
      ...changements[CLE_STOCKAGE].newValue,
    };
    appliquerPreferences();
  }
});

// ── Initialisation ───────────────────────────────────────────────────────────

async function initialiser() {
  await chargerEtAppliquerPreferences();
  demarrerObservateur();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialiser);
} else {
  initialiser();
}
