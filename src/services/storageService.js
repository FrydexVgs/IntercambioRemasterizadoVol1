/**
 * ============================================================================
 * storageService.js — Persistencia de Listas de Deseos y Puntajes
 * ============================================================================
 * INSTRUCCIONES PARA GITHUB PAGES CON FIREBASE EN TIEMPO REAL:
 * 1. Crea un proyecto gratuito en https://console.firebase.google.com/
 * 2. Habilita Cloud Firestore (en modo prueba o con reglas para la colección `elves`).
 * 3. Pega tus llaves en el objeto `firebaseConfig` de abajo.
 *
 * MODO AUTOMÁTICO SIN CONFIGURACIÓN:
 * Si `firebaseConfig` tiene valores vacíos o de ejemplo ("TU_API_KEY", etc.),
 * esta app usará automáticamente `localStorage` sin mostrar errores para que
 * puedas probar todas las funciones y minijuegos de inmediato.
 */

import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  increment,
  serverTimestamp,
} from 'firebase/firestore';

// ----------------------------------------------------------------------------
// PEGA AQUÍ TU CONFIGURACIÓN DE FIREBASE (opcional para probar localmente)
// ----------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: 'AIzaSyD_6QUws6QfA-963i2uJaVbq_nWq999JQ0',
  authDomain: 'intercambiovol1.firebaseapp.com',
  projectId: 'intercambiovol1',
  storageBucket: 'intercambiovol1.firebasestorage.app',
  messagingSenderId: '459546107403',
  appId: '1:459546107403:web:b6e3c333390fae6c6ab10e',
};

const COLLECTION_NAME = 'elves';
const LOCAL_STORAGE_KEY = 'taller_duendes_navidenos_v2';

// Estado inicial limpio para los integrantes reales de la familia
const INITIAL_DEMO_DATA = {};

function isFirebaseConfigured() {
  const { apiKey, projectId, appId } = firebaseConfig;
  const hasRealValue = (val) =>
    typeof val === 'string' &&
    val.trim().length > 0 &&
    !val.startsWith('TU_') &&
    !val.includes('YOUR_') &&
    !val.includes('EJEMPLO');

  return hasRealValue(apiKey) && hasRealValue(projectId) && hasRealValue(appId);
}

let firestoreDb = null;
const usingFirebase = isFirebaseConfigured();

if (usingFirebase) {
  try {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    firestoreDb = getFirestore(app);
  } catch (error) {
    console.warn('No se pudo inicializar Firebase, cambiando a localStorage:', error);
    firestoreDb = null;
  }
}

// Suscriptores en memoria para actualizaciones instantáneas en modo localStorage
const localListeners = new Set();

function readLocalData() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
      return { ...INITIAL_DEMO_DATA };
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return { ...INITIAL_DEMO_DATA };
  }
}

function writeLocalData(nextData) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextData));
  } catch (error) {
    console.warn('No se pudo guardar en localStorage:', error);
  }
  localListeners.forEach((listener) => {
    try {
      listener(nextData);
    } catch {
      // Ignorar errores de listeners individuales
    }
  });
}

function sanitizeWishes(wishes) {
  if (!Array.isArray(wishes)) return [];
  return wishes
    .slice(0, 4)
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, 140) : ''))
    .filter((item) => item.length > 0);
}

/**
 * Devuelve `true` si se está usando Firestore real o `false` si opera en modo localStorage.
 */
export function isUsingCloudStorage() {
  return Boolean(firestoreDb);
}

/**
 * Escucha en tiempo real todos los registros de duendes (listas de deseos y puntajes).
 * Retorna una función `unsubscribe()` para limpiar la suscripción.
 */
export function subscribeToElvesData(callback) {
  if (firestoreDb) {
    const colRef = collection(firestoreDb, COLLECTION_NAME);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const result = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          result[docSnap.id] = {
            wishes: Array.isArray(data.wishes) ? data.wishes : [],
            score: typeof data.score === 'number' ? data.score : 0,
            updatedAt: data.updatedAt?.toMillis?.() ?? Date.now(),
          };
        });
        callback(result);
      },
      (error) => {
        console.warn('Error escuchando Firestore, respaldando con localStorage:', error);
        callback(readLocalData());
      }
    );
    return unsubscribe;
  }

  // Modo localStorage: emisión inmediata + escucha de cambios en otras pestañas
  callback(readLocalData());
  localListeners.add(callback);

  const onStorageEvent = (event) => {
    if (event.key === LOCAL_STORAGE_KEY) {
      callback(readLocalData());
    }
  };
  window.addEventListener('storage', onStorageEvent);

  return () => {
    localListeners.delete(callback);
    window.removeEventListener('storage', onStorageEvent);
  };
}

/**
 * Guarda hasta 4 opciones de regalo en texto plano para un duende.
 */
export async function saveElfWishlist(elfId, wishes) {
  const cleanWishes = sanitizeWishes(wishes);

  if (firestoreDb) {
    try {
      const elfRef = doc(firestoreDb, COLLECTION_NAME, elfId);
      await setDoc(
        elfRef,
        {
          wishes: cleanWishes,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      return cleanWishes;
    } catch (error) {
      console.warn('Error guardando en Firestore, respaldando en localStorage:', error);
    }
  }

  const current = readLocalData();
  const prev = current[elfId] || { wishes: [], score: 0 };
  const updated = {
    ...current,
    [elfId]: {
      ...prev,
      wishes: cleanWishes,
      updatedAt: Date.now(),
    },
  };
  writeLocalData(updated);
  return cleanWishes;
}

/**
 * Suma los puntos ganados en un minijuego al puntaje acumulado del duende.
 */
export async function addElfScore(elfId, pointsEarned) {
  const safePoints = Math.max(0, Math.round(Number(pointsEarned) || 0));
  if (safePoints <= 0) return 0;

  if (firestoreDb) {
    try {
      const elfRef = doc(firestoreDb, COLLECTION_NAME, elfId);
      await setDoc(
        elfRef,
        {
          score: increment(safePoints),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      return safePoints;
    } catch (error) {
      console.warn('Error sumando puntaje en Firestore, respaldando en localStorage:', error);
    }
  }

  const current = readLocalData();
  const prev = current[elfId] || { wishes: [], score: 0 };
  const nextScore = (typeof prev.score === 'number' ? prev.score : 0) + safePoints;
  const updated = {
    ...current,
    [elfId]: {
      ...prev,
      score: nextScore,
      updatedAt: Date.now(),
    },
  };
  writeLocalData(updated);
  return nextScore;
}
