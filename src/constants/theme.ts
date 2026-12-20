/**
 * Couleurs de l'application en mode clair et en mode sombre (reprises du starter Expo).
 */

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    error: '#C62828',
    border: '#E1E4E8', // bordure des champs (même gris que la version web d'Expo UI)
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    error: '#FF6B6B',
    border: '#30363D',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Largeur maximale du contenu des écrans. Sur téléphone elle n'a aucun effet ;
 * sur tablette et sur le web, le contenu reste centré au lieu de s'étirer.
 */
export const MAX_CONTENT_WIDTH = 700;