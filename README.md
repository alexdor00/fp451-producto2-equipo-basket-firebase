# Equipo Basket - Producto 2 (FP.451)

Proyecto de la asignatura **FP.451 - Desarrollo front-end con frameworks avanzados en entornos móviles** de la UOC.

Es una aplicación hecha con **Angular 21** que muestra la plantilla de un equipo de baloncesto: un listado de jugadores con buscador y filtro por posición, la ficha de cada jugador y un reproductor de vídeo.

En el Producto 1 los datos estaban en un array local. En este Producto 2 se guardan en **Firebase**, así que los cambios se mantienen y se ven desde cualquier sitio.

## Qué hace el Producto 2

- Los jugadores se leen de **Firestore en tiempo real**: si algo cambia en Firebase, la lista y la ficha se actualizan solas sin recargar.
- **Borrar**: cada jugador tiene una papelera que pide confirmación antes de borrar.
- **Editar**: el botón Editar de la ficha permite cambiar todos los campos, la foto y el vídeo.
- **Nuevo**: el botón Nuevo jugador abre un formulario con validaciones y mensajes de error.
- La foto y el vídeo se suben desde el ordenador a **Firebase Storage**.
- Las reglas de seguridad solo permiten la colección de jugadores y comprueban los datos y los archivos.

## Cómo ponerlo en marcha

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Arrancar el servidor de desarrollo:

   ```bash
   npm start
   ```

3. Abrir http://localhost:4200 en el navegador.

## Tecnologías

- Angular 21
- Bootstrap 5 y Bootstrap Icons
- Firebase (Firestore y Storage)

## Autor

Alexandru Dorobat
