/**
 * Configuration partagée entre la popup et le script de contenu.
 * Pour ajouter un nouvel élément : ajoutez une entrée ici, le reste s'adapte automatiquement.
 */
const ELEMENTS_REDDIT = [
  {
    id: 'barreGauche',
    libelle: 'Barre latérale gauche',
    selecteur: '#left-sidebar-container',
    masqueParDefaut: true,
  },
  {
    id: 'barreDroite',
    libelle: 'Barre latérale droite',
    selecteur: '#right-sidebar-container',
    masqueParDefaut: true,
  },
  {
    id: 'entete',
    libelle: 'En-tête',
    selecteur: 'reddit-header-large',
    masqueParDefaut: true,
  },
];

const SELECTEURS_CONTENU_PRINCIPAL = [
  'main#main-content',
  'main',
  'shreddit-app',
  '#subgrid-container',
  '.grid-container',
  '[data-testid="subreddit-posts"]',
  '[data-testid="posts-list"]',
];

const CLE_STOCKAGE = 'preferencesRedditEpure';

/** Retourne les préférences par défaut (tout masqué, pleine largeur activée). */
function obtenirPreferencesParDefaut() {
  const preferences = { pleineLargeur: true };
  for (const element of ELEMENTS_REDDIT) {
    preferences[element.id] = !element.masqueParDefaut;
  }
  return preferences;
}
