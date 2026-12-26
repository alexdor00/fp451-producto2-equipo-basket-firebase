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

  onSelectPlayer(player: Player): void {
    this.playerSelected.emit(player);
  }

  limpiarFiltros(): void {
    this.texto = '';
    this.posicion = '';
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
