import { Injectable, inject } from '@angular/core';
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
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';
import { Player } from '../models/player.model';
import { PLAYERS_DATA } from '../../data/players.mock';

// Servicio que habla con Firebase: aquí está todo lo de leer, guardar y borrar jugadores.
@Injectable({ providedIn: 'root' })
export class PlayersService {
  private firestore = inject(Firestore);
  private storage = inject(Storage);

  // La colección "players" de Firestore
  private coleccion = collection(this.firestore, 'players');

  // Lista de jugadores en tiempo real: cada vez que algo cambia en Firestore, llega la lista nueva
  getPlayers(): Observable<Player[]> {
    return collectionData(this.coleccion, { idField: 'id' }) as Observable<Player[]>;
  }

  // Añadir un jugador nuevo (Firestore le pone el id solo)
  addPlayer(jugador: Omit<Player, 'id'>) {
    return addDoc(this.coleccion, jugador);
  }

  // Guardar los cambios de un jugador
  updatePlayer(id: string, datos: Partial<Player>) {
    const documento = doc(this.firestore, 'players', id);
    return updateDoc(documento, datos);
  }

  // Borrar un jugador
  deletePlayer(id: string) {
    const documento = doc(this.firestore, 'players', id);
    return deleteDoc(documento);
  }

  // Subir una foto o un vídeo a Storage y devolver su URL de descarga
  async subirArchivo(archivo: File, carpeta: string): Promise<string> {
    const ruta = carpeta + '/' + Date.now() + '-' + archivo.name;
    const referencia = ref(this.storage, ruta);
    await uploadBytes(referencia, archivo);
    return getDownloadURL(referencia);
  }

  // Carga los jugadores del Producto 1 en Firestore

  // Antes sube su foto y su vídeo a Storage para que todo esté en Firebase
  async cargarJugadoresIniciales(): Promise<void> {
    for (const jugador of PLAYERS_DATA) {
      const fotoUrl = await this.subirArchivoDeAssets(jugador.fotoUrl, 'fotos');
      const videoUrl = await this.subirArchivoDeAssets(jugador.videoUrl, 'videos');

      // Quitamos el id del mock: Firestore pondrá el suyo
      const { id, ...datos } = jugador;
      await this.addPlayer({ ...datos, fotoUrl, videoUrl });
    }
  }

  // Coge un archivo de la carpeta assets del proyecto y lo sube a Storage
  private async subirArchivoDeAssets(rutaLocal: string, carpeta: string): Promise<string> {
    const respuesta = await fetch(rutaLocal);
    const contenido = await respuesta.blob();
    const nombre = rutaLocal.substring(rutaLocal.lastIndexOf('/') + 1);
    const archivo = new File([contenido], nombre, { type: contenido.type });
    return this.subirArchivo(archivo, carpeta);
  }
}
