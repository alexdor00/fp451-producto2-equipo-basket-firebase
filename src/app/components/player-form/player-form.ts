import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Player, Posicion } from '../../shared/models/player.model';
import { POSICIONES } from '../../data/players.mock';
import { PlayersService } from '../../shared/services/players.service';

// Formulario para crear un jugador nuevo o editar uno que ya existe
@Component({
  selector: 'app-player-form',
  imports: [ReactiveFormsModule],
  templateUrl: './player-form.html',
  styleUrl: './player-form.css',
})
export class PlayerFormComponent implements OnInit {
  private playersService = inject(PlayersService);

  // Si llega un jugador, el formulario sirve para editarlo; si no, para crear uno nuevo
  @Input() player: Player | null = null;

  // Avisos para el componente padre
  @Output() guardado = new EventEmitter<string>();
  @Output() cancelado = new EventEmitter<void>();

  posiciones = POSICIONES;

  // Campos del formulario con sus validaciones
  formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    apellidos: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    posicion: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    nacionalidad: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    edad: new FormControl<number | null>(null, [Validators.required, Validators.min(15), Validators.max(50)]),
    altura: new FormControl<number | null>(null, [Validators.required, Validators.min(150), Validators.max(250)]),
    peso: new FormControl<number | null>(null, [Validators.required, Validators.min(50), Validators.max(200)]),
    dorsal: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(99)]),
    puntosPorPartido: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    infoUrl: new FormControl('', { nonNullable: true }),
    biografia: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  // Archivos elegidos desde el ordenador
  foto: File | null = null;
  video: File | null = null;

  // Estado del formulario
  enviado = signal(false);
  guardando = signal(false);
  error = signal('');

  // Al abrir el formulario para editar, se rellenan los campos con los datos del jugador
  ngOnInit(): void {
    if (this.player) {
      this.formulario.patchValue(this.player);
    }
  }

  // true si hay que mostrar el mensaje de error de un campo
  campoInvalido(nombreCampo: string): boolean {
    const campo = this.formulario.get(nombreCampo);
    if (!campo) {
      return false;
    }
    return campo.invalid && (campo.touched || this.enviado());
  }

  // La foto y el vídeo son obligatorios al crear un jugador (al editar se puede mantener el actual)
  faltaFoto(): boolean {
    return this.enviado() && !this.player && !this.foto;
  }

  faltaVideo(): boolean {
    return this.enviado() && !this.player && !this.video;
  }

  onFotoElegida(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.foto = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  onVideoElegido(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.video = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  async guardar(): Promise<void> {
    this.enviado.set(true);

    // Si falta algo, no se guarda y se muestran los mensajes de error
    if (this.formulario.invalid || this.faltaFoto() || this.faltaVideo()) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set('');

    try {
      // Si se ha elegido un archivo nuevo, se sube a Storage; si no, se mantiene el que había
      let fotoUrl = this.player ? this.player.fotoUrl : '';
      let videoUrl = this.player ? this.player.videoUrl : '';
      if (this.foto) {
        fotoUrl = await this.playersService.subirArchivo(this.foto, 'fotos');
      }
      if (this.video) {
        videoUrl = await this.playersService.subirArchivo(this.video, 'videos');
      }

      const datos = this.formulario.getRawValue();
      const jugador = {
        nombre: datos.nombre.trim(),
        apellidos: datos.apellidos.trim(),
        posicion: datos.posicion as Posicion,
        nacionalidad: datos.nacionalidad.trim(),
        edad: Number(datos.edad),
        altura: Number(datos.altura),
        peso: Number(datos.peso),
        dorsal: Number(datos.dorsal),
        puntosPorPartido: Number(datos.puntosPorPartido),
        infoUrl: datos.infoUrl.trim(),
        biografia: datos.biografia.trim(),
        fotoUrl: fotoUrl,
        videoUrl: videoUrl,
      };

      if (this.player) {
        await this.playersService.updatePlayer(this.player.id, jugador);
        this.guardado.emit('Jugador actualizado correctamente');
      } else {
        await this.playersService.addPlayer(jugador);
        this.guardado.emit('Jugador guardado correctamente');
      }
    } catch (e) {
      console.error(e);
      this.error.set('No se ha podido guardar el jugador. Mira la consola (F12).');
    }

    this.guardando.set(false);
  }

  cancelar(): void {
    this.cancelado.emit();
  }
}
