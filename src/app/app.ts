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

// Componente principal: lee los jugadores y decide qué se ve a la derecha (ficha o formulario)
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

  // Jugadores de Firestore en tiempo real. Valen undefined mientras se están cargando
  jugadores = toSignal(this.playersService.getPlayers());

  // Del jugador seleccionado solo se guarda el id
  idSeleccionado = signal('');

  // Se busca en la lista por su id, así la ficha se actualiza sola si cambia en Firebase
  jugadorSeleccionado = computed(() => {
    const lista = this.jugadores() ?? [];
    const jugador = lista.find((j) => j.id === this.idSeleccionado());
    return jugador ?? null;
  });

  // Qué se muestra en la columna derecha
  modo = signal<'ficha' | 'nuevo' | 'editar'>('ficha');

  // Mensaje de guardado (vacío = oculto)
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

  // Cierra el formulario y muestra el mensaje 4 segundos
  onGuardado(texto: string): void {
    this.modo.set('ficha');
    this.mensaje.set(texto);
    setTimeout(() => this.mensaje.set(''), 4000);
  }

  onCancelarFormulario(): void {
    this.modo.set('ficha');
  }
}
