import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Player } from '../../shared/models/player.model';
import { AvatarComponent } from '../../shared/components/avatar/avatar';

// Casilla de la ficha: nombre del dato y valor
interface DatoFicha {
  etiqueta: string;
  valor: string;
}

// Ficha del jugador seleccionado
@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [AvatarComponent],
  templateUrl: './detail.html',
  styleUrl: './detail.css',
})
export class DetailComponent {
  @Input() player: Player | null = null;
  @Output() closeDetail = new EventEmitter<void>();

  // Avisa a App para abrir el formulario de editar
  @Output() editPlayer = new EventEmitter<void>();

  // Prepara las casillas de la ficha para recorrerlas con @for en el HTML
  get datos(): DatoFicha[] {
    const p = this.player;
    if (!p) {
      return [];
    }
    return [
      { etiqueta: 'Edad', valor: `${p.edad} años` },
      { etiqueta: 'Altura', valor: `${(p.altura / 100).toFixed(2)} m` },
      { etiqueta: 'Dorsal', valor: `${p.dorsal}` },
      { etiqueta: 'Posición', valor: p.posicion },
      { etiqueta: 'Peso', valor: `${p.peso} kg` },
      { etiqueta: 'Nacionalidad', valor: p.nacionalidad },
      { etiqueta: 'Puntos', valor: p.puntosPorPartido.toFixed(1) },
    ];
  }

  cerrar(): void {
    this.closeDetail.emit();
  }
}
