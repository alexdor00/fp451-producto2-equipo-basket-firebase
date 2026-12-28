import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Player, Posicion, POSICIONES } from '../../shared/models/player.model';
import { PlayerFilterPipe } from '../../shared/pipes/player-filter.pipe';
import { AvatarComponent } from '../../shared/components/avatar/avatar';
import { PlayersService } from '../../shared/services/players.service';

// Listado de jugadores con filtros, botón de nuevo y papelera
@Component({
  selector: 'app-players',
  standalone: true,
  imports: [DecimalPipe, FormsModule, PlayerFilterPipe, AvatarComponent],
  templateUrl: './players.html',
  styleUrl: './players.css',
})
export class PlayersComponent {
  private playersService = inject(PlayersService);

  // Jugadores que le pasa App. Valen undefined mientras se están cargando
  @Input() players: Player[] | undefined = undefined;
  posiciones: Posicion[] = POSICIONES;

  // Parámetros del pipe de filtrado
  texto = '';
  posicion = '';

  // Estado del botón de cargar jugadores
  cargando = signal(false);
  error = signal('');

  // Jugador seleccionado y aviso al pulsar uno
  @Input() selectedPlayer: Player | null = null;
  @Output() playerSelected = new EventEmitter<Player>();

  // Avisa a App para abrir el formulario de nuevo jugador
  @Output() nuevoJugador = new EventEmitter<void>();

  onSelectPlayer(player: Player): void {
    this.playerSelected.emit(player);
  }

  limpiarFiltros(): void {
    this.texto = '';
    this.posicion = '';
  }

  // Jugador pendiente de confirmar el borrado
  idParaBorrar = signal('');

  // La papelera no borra directamente, primero muestra "Borrar" y "Cancelar" en esa fila
  pedirConfirmacion(player: Player): void {
    this.idParaBorrar.set(player.id);
  }

  cancelarBorrado(): void {
    this.idParaBorrar.set('');
  }

  // Borra el jugador después de confirmar. La lista se actualiza sola
  async borrarJugador(player: Player): Promise<void> {
    try {
      await this.playersService.deletePlayer(player);
    } catch (e) {
      console.error(e);
      this.error.set('No se ha podido borrar el jugador. Mira la consola (F12).');
    }
    this.idParaBorrar.set('');
  }

  // Carga los jugadores del Producto 1 (el botón solo sale si no hay ninguno)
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
