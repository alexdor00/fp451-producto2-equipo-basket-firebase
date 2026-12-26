import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Player, Posicion } from '../../shared/models/player.model';
import { POSICIONES } from '../../data/players.mock';
import { PlayerFilterPipe } from '../../shared/pipes/player-filter.pipe';
import { AvatarComponent } from '../../shared/components/avatar/avatar';
import { PlayersService } from '../../shared/services/players.service';

/** Listado de jugadores con buscador y filtro por posición. */
@Component({
  selector: 'app-players',
  standalone: true,
  imports: [CommonModule, FormsModule, PlayerFilterPipe, AvatarComponent],
  templateUrl: './players.html',
  styleUrl: './players.css',
})
export class PlayersComponent {
  private playersService = inject(PlayersService);

  // Jugadores de Firestore en tiempo real (el $ del final indica que es un Observable)
  players$ = this.playersService.getPlayers();
  posiciones: Posicion[] = POSICIONES;

  /** Parámetros del pipe de filtrado. */
  texto = '';
  posicion = '';

  // Estado del botón "Cargar jugadores iniciales"
  cargando = signal(false);
  error = signal('');

  /** Jugador seleccionado (lo controla el componente padre). */
  @Input() selectedPlayer: Player | null = null;
  @Output() playerSelected = new EventEmitter<Player>();

  // Aviso al padre: se ha pulsado el botón "Nuevo jugador"
  @Output() nuevoJugador = new EventEmitter<void>();

  onSelectPlayer(player: Player): void {
    this.playerSelected.emit(player);
  }

  limpiarFiltros(): void {
    this.texto = '';
    this.posicion = '';
  }

  // Id del jugador que se quiere borrar (mientras se pide confirmación)
  idParaBorrar = signal('');

  // Al pulsar la papelera: se muestran los botones "Borrar" y "Cancelar" en esa fila
  pedirConfirmacion(player: Player): void {
    this.idParaBorrar.set(player.id);
  }

  cancelarBorrado(): void {
    this.idParaBorrar.set('');
  }

  // Al pulsar "Borrar": se borra el jugador de Firestore
  async borrarJugador(player: Player): Promise<void> {
    try {
      await this.playersService.deletePlayer(player.id);
    } catch (e) {
      console.error(e);
      this.error.set('No se ha podido borrar el jugador. Mira la consola (F12).');
    }
    this.idParaBorrar.set('');
  }

  // Sube los jugadores del Producto 1 a Firebase (solo se usa con la base de datos vacía)
  async cargarJugadoresIniciales(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      await this.playersService.cargarJugadoresIniciales();
    } catch (e) {
      console.error(e);
      this.error.set('No se han podido cargar los jugadores. Mira la consola (F12).');
    }
    this.cargando.set(false);
  }
}
