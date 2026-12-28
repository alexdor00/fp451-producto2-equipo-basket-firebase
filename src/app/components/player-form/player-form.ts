import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Player, Posicion, POSICIONES } from '../../shared/models/player.model';
import { PlayersService } from '../../shared/services/players.service';

// Formulario para crear o editar un jugador
@Component({
  selector: 'app-player-form',
  imports: [ReactiveFormsModule],
  templateUrl: './player-form.html',
  styleUrl: './player-form.css',
})
export class PlayerFormComponent implements OnInit {
  private playersService = inject(PlayersService);

  // Si llega un jugador se edita, si no se crea uno nuevo
  @Input() player: Player | null = null;

  // Avisos para App: guardado o cancelado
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

  // Foto y vídeo elegidos (null si no hay)
  foto: File | null = null;
  video: File | null = null;

  // Tamaño máximo de los archivos
  private readonly maxFotoMB = 5;
  private readonly maxVideoMB = 50;
  errorFoto = signal('');
  errorVideo = signal('');

  // Estado del formulario
  enviado = signal(false);
  guardando = signal(false);
  error = signal('');

  // Al editar, rellena los campos con los datos del jugador
  ngOnInit(): void {
    if (this.player) {
      this.formulario.patchValue(this.player);
    }
  }

  // Indica si hay que mostrar el error de un campo
  // Solo se muestra si ya se ha tocado o se ha pulsado Guardar, para no llenarlo todo de rojo al abrir
  campoInvalido(nombreCampo: string): boolean {
    const campo = this.formulario.get(nombreCampo);
    if (!campo) {
      return false;
    }
    return campo.invalid && (campo.touched || this.enviado());
  }

  // La foto y el vídeo solo son obligatorios al crear. Al editar se puede mantener el que había
  faltaFoto(): boolean {
    return this.enviado() && !this.player && !this.foto;
  }

  faltaVideo(): boolean {
    return this.enviado() && !this.player && !this.video;
  }

  onFotoElegida(event: Event): void {
    const archivo = this.archivoElegido(event);
    const error = this.comprobarArchivo(archivo, 'image', this.maxFotoMB);
    this.errorFoto.set(error);
    this.foto = error ? null : archivo;
  }

  onVideoElegido(event: Event): void {
    const archivo = this.archivoElegido(event);
    const error = this.comprobarArchivo(archivo, 'video', this.maxVideoMB);
    this.errorVideo.set(error);
    this.video = error ? null : archivo;
  }

  // Devuelve el archivo elegido en el input (o null si no se ha elegido ninguno)
  private archivoElegido(event: Event): File | null {
    const input = event.target as HTMLInputElement;
    return input.files && input.files.length > 0 ? input.files[0] : null;
  }

  // Comprueba el tipo y el tamaño del archivo. Devuelve el mensaje de error, o '' si vale
  private comprobarArchivo(archivo: File | null, tipo: 'image' | 'video', maxMB: number): string {
    if (!archivo) {
      return '';
    }
    if (!archivo.type.startsWith(tipo + '/')) {
      return tipo === 'image' ? 'El archivo tiene que ser una imagen' : 'El archivo tiene que ser un vídeo';
    }
    if (archivo.size > maxMB * 1024 * 1024) {
      return 'El archivo no puede pasar de ' + maxMB + ' MB';
    }
    return '';
  }

  async guardar(): Promise<void> {
    this.enviado.set(true);

    // Si falta algo, se muestran los errores y no se guarda
    if (this.formulario.invalid || this.faltaFoto() || this.faltaVideo()) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set('');

    try {
      // Sube los archivos nuevos o mantiene los que había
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
        // Si se ha cambiado la foto o el vídeo, se borra el archivo antiguo de Storage
        if (this.foto) {
          await this.playersService.borrarArchivo(this.player.fotoUrl);
        }
        if (this.video) {
          await this.playersService.borrarArchivo(this.player.videoUrl);
        }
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
