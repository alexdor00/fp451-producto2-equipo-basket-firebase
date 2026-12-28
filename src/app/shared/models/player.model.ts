// Posiciones posibles de un jugador
export type Posicion = 'Base' | 'Escolta' | 'Alero' | 'Ala-Pívot' | 'Pívot';

// Lista de posiciones para los desplegables
export const POSICIONES: Posicion[] = ['Base', 'Escolta', 'Alero', 'Ala-Pívot', 'Pívot'];

// Datos de un jugador
export interface Player {
  id: string; // Identificador del documento en Firestore
  nombre: string;
  apellidos: string;
  posicion: Posicion;
  edad: number;
  altura: number; // En centímetros
  peso: number; // En kilos
  dorsal: number;
  nacionalidad: string;
  puntosPorPartido: number;
  fotoUrl: string;
  videoUrl: string;
  infoUrl: string;
  biografia: string;
}
