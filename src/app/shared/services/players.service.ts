import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
} from '@angular/fire/firestore';
import { Storage, ref, uploadBytes, getDownloadURL, deleteObject } from '@angular/fire/storage';
import { Player } from '../models/player.model';
import { PLAYERS_DATA } from '../../data/players.mock';

// Servicio con todo lo relacionado con Firebase: jugadores y archivos
// Los componentes lo usan a él en vez de conectarse a Firebase directamente
@Injectable({ providedIn: 'root' })
export class PlayersService {
  private firestore = inject(Firestore);
  private storage = inject(Storage);
  private injector = inject(Injector);

  // Colección de jugadores en Firestore
  private coleccion = collection(this.firestore, 'players');

  // Ejecuta las funciones de Firebase dentro de Angular, como pide AngularFire
  // Hace falta después de un await, si no sale un aviso en la consola
  private dentroDeAngular<T>(funcion: () => T): T {
    return runInInjectionContext(this.injector, funcion);
  }

  // Lista de jugadores en tiempo real: se vuelve a recibir cada vez que algo cambia
  getPlayers(): Observable<Player[]> {
    return collectionData(this.coleccion, { idField: 'id' }) as Observable<Player[]>;
  }

  // Añade un jugador (el id lo pone Firestore)
  addPlayer(jugador: Omit<Player, 'id'>) {
    return this.dentroDeAngular(() => addDoc(this.coleccion, jugador));
  }

  // Guarda los cambios de un jugador
  updatePlayer(id: string, datos: Partial<Player>) {
    return this.dentroDeAngular(() => updateDoc(doc(this.firestore, 'players', id), datos));
  }

  // Borra el jugador y también su foto y su vídeo, para no dejar archivos sueltos en Storage
  async deletePlayer(jugador: Player): Promise<void> {
    await this.dentroDeAngular(() => deleteDoc(doc(this.firestore, 'players', jugador.id)));
    await this.borrarArchivo(jugador.fotoUrl);
    await this.borrarArchivo(jugador.videoUrl);
  }

  // Borra un archivo de Storage a partir de su URL
  async borrarArchivo(url: string | undefined): Promise<void> {
    if (!url || !url.includes('firebasestorage')) {
      return;
    }
    try {
      await this.dentroDeAngular(() => deleteObject(ref(this.storage, url)));
    } catch (e) {
      // Si el archivo ya no existía, solo se avisa
      console.warn('No se ha podido borrar el archivo de Storage', e);
    }
  }

  // Sube un archivo a Storage y devuelve su URL
  // La fecha delante del nombre evita que dos archivos con el mismo nombre se pisen
  async subirArchivo(archivo: File, carpeta: string): Promise<string> {
    const ruta = carpeta + '/' + Date.now() + '-' + archivo.name;
    const referencia = this.dentroDeAngular(() => ref(this.storage, ruta));
    await this.dentroDeAngular(() => uploadBytes(referencia, archivo));
    return this.dentroDeAngular(() => getDownloadURL(referencia));
  }

  // Carga los jugadores del Producto 1. Antes sube sus fotos y vídeos a Storage
  async cargarJugadoresIniciales(): Promise<void> {
    for (const jugador of PLAYERS_DATA) {
      const fotoUrl = await this.subirArchivoDeAssets(jugador.fotoUrl, 'fotos');
      const videoUrl = await this.subirArchivoDeAssets(jugador.videoUrl, 'videos');

      // Se quita el id del mock, Firestore pone el suyo
      const { id, ...datos } = jugador;
      await this.addPlayer({ ...datos, fotoUrl, videoUrl });
    }
  }

  // Sube a Storage un archivo de la carpeta assets
  private async subirArchivoDeAssets(rutaLocal: string, carpeta: string): Promise<string> {
    const respuesta = await fetch(rutaLocal);
    const contenido = await respuesta.blob();
    const nombre = rutaLocal.substring(rutaLocal.lastIndexOf('/') + 1);
    const archivo = new File([contenido], nombre, { type: contenido.type });
    return this.subirArchivo(archivo, carpeta);
  }
}
