import villageBackdropImg from '../assets/images/aldea_navidena_fondo_1797223937041.jpg';

/**
 * ============================================================================
 * CONFIGURACIÓN DE LA FAMILIA (LISTO PARA GITHUB PAGES)
 * ============================================================================
 * Las fotos reales deben estar en `public/fotos/` en minúsculas y formato .jpeg
 * (mane.jpeg, arlen.jpeg, ..., abuelo-pancho.jpeg).
 * Si alguna foto todavía no existe o falla al cargar, la app muestra
 * automáticamente el retrato ilustrado navideño de respaldo.
 */

export type ElfPose = 'carryingGift' | 'dancing' | 'waving' | 'candyCane';

export interface FamilyMember {
  id: string;
  name: string;
  /** Ruta principal de la foto real dentro de public/fotos/ */
  avatarUrl: string;
  /** Rutas alternativas por si el nombre de archivo varía (ej. espacio o sin guion) */
  fallbackUrls?: string[];
  pose: ElfPose;
  suitColor: string;
  suitDark: string;
  trimColor: string;
  hatColor: string;
  swayDelay: string;
}

export const MAX_BUDGET_MXN = 200;

export const VILLAGE_BACKDROP_URL = villageBackdropImg;

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'mane',
    name: 'Mane',
    avatarUrl: './fotos/mane.jpeg',
    pose: 'carryingGift',
    suitColor: '#C62828',
    suitDark: '#8E1B1B',
    trimColor: '#F3D27A',
    hatColor: '#C62828',
    swayDelay: '0s',
  },
  {
    id: 'arlen',
    name: 'Arlen',
    avatarUrl: './fotos/arlen.jpeg',
    pose: 'waving',
    suitColor: '#9E2A4B',
    suitDark: '#6F1B33',
    trimColor: '#F6E0B5',
    hatColor: '#1E6B45',
    swayDelay: '-0.35s',
  },
  {
    id: 'fati',
    name: 'Fati',
    avatarUrl: './fotos/fati.jpeg',
    pose: 'candyCane',
    suitColor: '#B5382A',
    suitDark: '#7F241A',
    trimColor: '#F5E4C3',
    hatColor: '#B5382A',
    swayDelay: '-0.7s',
  },
  {
    id: 'paco',
    name: 'Paco',
    avatarUrl: './fotos/paco.jpeg',
    pose: 'dancing',
    suitColor: '#1E6B45',
    suitDark: '#13492E',
    trimColor: '#E8A838',
    hatColor: '#1E6B45',
    swayDelay: '-1.05s',
  },
  {
    id: 'susi',
    name: 'Susi',
    avatarUrl: './fotos/susi.jpeg',
    pose: 'carryingGift',
    suitColor: '#7D2847',
    suitDark: '#54192F',
    trimColor: '#F4D58D',
    hatColor: '#C62828',
    swayDelay: '-1.4s',
  },
  {
    id: 'gus',
    name: 'Gus',
    avatarUrl: './fotos/gus.jpeg',
    pose: 'waving',
    suitColor: '#1D5B79',
    suitDark: '#133E53',
    trimColor: '#F4C95D',
    hatColor: '#C62828',
    swayDelay: '-1.75s',
  },
  {
    id: 'itza',
    name: 'Itza',
    avatarUrl: './fotos/itza.jpeg',
    pose: 'dancing',
    suitColor: '#2B7A52',
    suitDark: '#1A5236',
    trimColor: '#F6E0B5',
    hatColor: '#9E2A4B',
    swayDelay: '-2.1s',
  },
  {
    id: 'alan',
    name: 'Alan',
    avatarUrl: './fotos/alan.jpeg',
    pose: 'candyCane',
    suitColor: '#255F6E',
    suitDark: '#17414C',
    trimColor: '#E8A838',
    hatColor: '#255F6E',
    swayDelay: '-2.45s',
  },
  {
    id: 'santi',
    name: 'Santi',
    avatarUrl: './fotos/santi.jpeg',
    pose: 'dancing',
    suitColor: '#C62828',
    suitDark: '#8E1B1B',
    trimColor: '#F4C95D',
    hatColor: '#1E6B45',
    swayDelay: '-0.2s',
  },
  {
    id: 'esme',
    name: 'Esme',
    avatarUrl: './fotos/esme.jpeg',
    pose: 'carryingGift',
    suitColor: '#1E6B45',
    suitDark: '#13492E',
    trimColor: '#F5E4C3',
    hatColor: '#C62828',
    swayDelay: '-0.55s',
  },
  {
    id: 'eber',
    name: 'Eber',
    avatarUrl: './fotos/eber.jpeg',
    pose: 'waving',
    suitColor: '#1D5B79',
    suitDark: '#133E53',
    trimColor: '#E8A838',
    hatColor: '#1D5B79',
    swayDelay: '-0.9s',
  },
  {
    id: 'luna',
    name: 'Luna',
    avatarUrl: './fotos/luna.jpeg',
    pose: 'candyCane',
    suitColor: '#9E2A4B',
    suitDark: '#6F1B33',
    trimColor: '#F4D58D',
    hatColor: '#9E2A4B',
    swayDelay: '-1.25s',
  },
  {
    id: 'laus',
    name: 'Laus',
    avatarUrl: './fotos/laus.jpeg',
    pose: 'waving',
    suitColor: '#2B7A52',
    suitDark: '#1A5236',
    trimColor: '#F4C95D',
    hatColor: '#C62828',
    swayDelay: '-1.6s',
  },
  {
    id: 'gil',
    name: 'Gil',
    avatarUrl: './fotos/gil.jpeg',
    pose: 'carryingGift',
    suitColor: '#B5382A',
    suitDark: '#7F241A',
    trimColor: '#E8A838',
    hatColor: '#1E6B45',
    swayDelay: '-1.95s',
  },
  {
    id: 'salatiel',
    name: 'Salatiel',
    avatarUrl: './fotos/salatiel.jpeg',
    pose: 'dancing',
    suitColor: '#255F6E',
    suitDark: '#17414C',
    trimColor: '#F5E4C3',
    hatColor: '#C62828',
    swayDelay: '-2.3s',
  },
  {
    id: 'abuelo-pancho',
    name: 'Abuelo Pancho',
    avatarUrl: './fotos/abuelo-pancho.jpeg',
    fallbackUrls: [
      './fotos/abuelo pancho.jpeg',
      './fotos/abuelopancho.jpeg',
      './fotos/pancho.jpeg',
    ],
    pose: 'candyCane',
    suitColor: '#7D2847',
    suitDark: '#54192F',
    trimColor: '#F4D58D',
    hatColor: '#C62828',
    swayDelay: '-2.65s',
  },
];
