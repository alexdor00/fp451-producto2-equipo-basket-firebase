import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

// Foto redonda del jugador (si no carga, muestra las iniciales)
@Component({
  selector: 'app-avatar',
  standalone: true,
  templateUrl: './avatar.html',
  styleUrl: './avatar.css',
})
export class AvatarComponent implements OnChanges {
  @Input({ required: true }) src = '';
  @Input({ required: true }) alt = '';
  // Tamaño: mediano o grande
  @Input() size: 'md' | 'lg' = 'md';
  // Borde naranja (jugador seleccionado)
  @Input() acento = false;

  imagenRota = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) {
      this.imagenRota = false;
    }
  }

  get iniciales(): string {
    return this.alt
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0].toUpperCase())
      .join('');
  }
}
