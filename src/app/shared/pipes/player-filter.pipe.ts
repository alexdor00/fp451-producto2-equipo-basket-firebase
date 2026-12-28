import { Pipe, PipeTransform } from '@angular/core';
import { Player } from '../models/player.model';

// Filtra los jugadores por texto y por posición
//  - texto: nombre o apellidos, sin importar mayúsculas ni tildes
//  - posicion: la elegida en el desplegable ('' = todas)
@Pipe({
  name: 'playerFilter',
  standalone: true,
})
export class PlayerFilterPipe implements PipeTransform {
  transform(players: Player[] | null, texto = '', posicion = ''): Player[] {
    if (!players) {
      return [];
    }

    const busqueda = this.normalizar(texto);

    return players.filter((player) => {
      const nombreCompleto = this.normalizar(`${player.nombre} ${player.apellidos}`);
      const coincideTexto = !busqueda || nombreCompleto.includes(busqueda);
      const coincidePosicion = !posicion || player.posicion === posicion;
      return coincideTexto && coincidePosicion;
    });
  }

  // Pasa el texto a minúsculas y le quita las tildes, así 'jokic' encuentra a 'Jokić'
  private normalizar(valor: string): string {
    return valor
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }
}
