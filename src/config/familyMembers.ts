import villageBackdropImg from '../assets/images/aldea_navidena_fondo_1797223937041.jpg';
import retratoFatimaImg from '../assets/images/retrato_fatima_1797223939092.jpg';
import retratoPapaImg from '../assets/images/retrato_papa_1797223938412.jpg';
import retratoMamaImg from '../assets/images/retrato_mama_1797223938167.jpg';
import retratoRicardoImg from '../assets/images/retrato_ricardo_1797223938168.jpg';

/**
 * ============================================================================
 * CONFIGURACIÓN DE LA FAMILIA (LISTO PARA GITHUB PAGES)
 * ============================================================================
 * - Para usar las fotos reales de cada integrante, colócalas dentro de
 *   `public/fotos/` y cambia `avatarUrl` (ej. './fotos/mane.jpg') poniendo
 *   `isDefaultMedallion: false` en los que tenían retrato incluido.
 * - Si una foto todavía no existe o falla al cargar, la app muestra
 *   automáticamente el retrato ilustrado navideño de respaldo.
 */

export type ElfPose = 'carryingGift' | 'dancing' | 'waving' | 'candyCane';

export interface FamilyMember {
  id: string;
  name: string;
  /** Ruta de la foto real (ej. "./fotos/mane.jpg") o retrato ilustrado por defecto */
  avatarUrl: string;
  /** True solo para los retratos circulares incluidos por defecto */
  isDefaultMedallion?: boolean;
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
    // Para usar foto real: './fotos/mane.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/arlen.jpg'
    avatarUrl: '',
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
    // Para usar foto real cambia por './fotos/fati.jpg' y quita isDefaultMedallion
    avatarUrl: retratoFatimaImg,
    isDefaultMedallion: true,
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
    // Para usar foto real cambia por './fotos/paco.jpg' y quita isDefaultMedallion
    avatarUrl: retratoPapaImg,
    isDefaultMedallion: true,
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
    // Para usar foto real cambia por './fotos/susi.jpg' y quita isDefaultMedallion
    avatarUrl: retratoMamaImg,
    isDefaultMedallion: true,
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
    // Para usar foto real: './fotos/gus.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/itza.jpg'
    avatarUrl: '',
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
    // Para usar foto real cambia por './fotos/alan.jpg' y quita isDefaultMedallion
    avatarUrl: retratoRicardoImg,
    isDefaultMedallion: true,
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
    // Para usar foto real: './fotos/santi.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/esme.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/eber.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/luna.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/laus.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/gil.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/salatiel.jpg'
    avatarUrl: '',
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
    // Para usar foto real: './fotos/abuelo-pancho.jpg'
    avatarUrl: '',
    pose: 'candyCane',
    suitColor: '#7D2847',
    suitDark: '#54192F',
    trimColor: '#F4D58D',
    hatColor: '#C62828',
    swayDelay: '-2.65s',
  },
];
