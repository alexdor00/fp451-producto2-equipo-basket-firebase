import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { HeaderComponent } from './shared/components/header/header';
import { FooterComponent } from './shared/components/footer/footer';
import { PlayersComponent } from './components/players/players';
import { DetailComponent } from './components/detail/detail';
import { MediaComponent } from './components/media/media';
import { PlayerFormComponent } from './components/player-form/player-form';
import { Player } from './shared/models/player.model';
import { PlayersService } from './shared/services/players.service';
import { TEAM_NAME, TEAM_SUBTITLE } from './data/team.config';

// Componente raíz: decide qué se ve en la columna derecha (ficha o formulario)
@Component({
  selector: 'app-root',
  imports: [HeaderComponent, FooterComponent, PlayersComponent, DetailComponent, MediaComponent, PlayerFormComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private playersService = inject(PlayersService);

  readonly teamName = TEAM_NAME;
  readonly teamSubtitle = TEAM_SUBTITLE;

  // Lista de jugadores de Firestore en tiempo real, convertida en signal
  private jugadores = toSignal(this.playersService.getPlayers(), { initialValue: [] });

  // Solo guardamos el id del jugador seleccionado...
  idSeleccionado = signal('');

  // ...y lo buscamos en la lista. Así, si cambia en Firestore, la ficha se actualiza sola
  jugadorSeleccionado = computed(() => {
    const jugador = this.jugadores().find((j) => j.id === this.idSeleccionado());
    return jugador ?? null;
  });

  // Qué se ve en la columna derecha
  modo = signal<'ficha' | 'nuevo' | 'editar'>('ficha');

  // Mensaje de "guardado correctamente"
  mensaje = signal('');

  constructor() {
    inject(Title).setTitle(this.teamName);
  }

  onPlayerSelected(player: Player): void {
    this.idSeleccionado.set(player.id);
    this.modo.set('ficha');
  }

  onCloseDetail(): void {
    this.idSeleccionado.set('');
  }

  onNuevoJugador(): void {
    this.idSeleccionado.set('');
    this.modo.set('nuevo');
  }

  onEditarJugador(): void {
    this.modo.set('editar');
  }

  // El formulario ha guardado: se cierra y se muestra el mensaje unos segundos
  onGuardado(texto: string): void {
    this.modo.set('ficha');
    this.mensaje.set(texto);
    setTimeout(() => this.mensaje.set(''), 4000);
  }

  onCancelarFormulario(): void {
    this.modo.set('ficha');
  }
}
