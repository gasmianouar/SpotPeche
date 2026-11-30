/**
 * Design tokens : les couleurs, typos et espacements de la maquette Spot.
 * Un seul endroit à modifier pour changer le look de toute l'app.
 */
export const colors = {
  ground: '#F2F5F4', // fond des écrans
  surface: '#FFFFFF',
  ink: '#10282C', // texte principal
  muted: '#4F6468', // texte secondaire
  border: '#DCE4E3',
  borderStrong: '#C9D3D2', // bordure des boutons clairs (secondaires, Google)
  primary: '#0E5A63',
  primarySoft: '#D8ECEE',
  accent: '#E9A23B', // bouton « + »
  night: '#0C3438', // fond de l'écran de connexion
  nightText: '#B7D3D6',
  mine: '#137A42', // marqueurs verts : mes spots (épingle « poisson »)
  community: '#E9A23B', // marqueurs orange : spots des autres (épingle « poisson », même orange que l'app)
  facebook: '#1877F2',
  apple: '#000000',
  googleText: '#1F1F1F', // bouton Google clair
  googleBorder: '#DADCE0',
  danger: '#B42318', // actions destructrices (supprimer, bloquer)
  dangerSoft: '#FDECEA',
  userLocation: '#1F6FEB',
} as const;

export const fonts = {
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  display: 'SpaceGrotesk_600SemiBold',
  displayBold: 'SpaceGrotesk_700Bold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/**
 * Arrondis « version pro » (maquette, écran 8 · Règles de design) :
 * - xs 4 : badges, étiquettes.
 * - sm 6 : miniatures, éléments internes d'un bouton segmenté.
 * - md 8 : boutons, champs, puces, boutons icône.
 * - lg 12 : cartes.
 * - xl 16 : panneaux qui montent du bas.
 * - pill : seulement pour ce qui est rond par nature (avatars, pastilles, bulles).
 */
export const radius = { xs: 4, sm: 6, md: 8, lg: 12, xl: 16, pill: 999 } as const;

/** Bordure fine des cartes : remplace les ombres. */
export const cardBorder = { borderWidth: 1, borderColor: colors.border } as const;

/** Hauteur standard d'un bouton. */
export const buttonHeight = 48;

/** Taille minimale d'une zone tactile (recommandation Apple / Google). */
export const touchTarget = 44;
