# SC MFD para LibreShard

<p align="center"><a href="README.md">English</a> · <b>Español</b></p>

Una pantalla multifunción (MFD), al estilo de una cabina, para el juego espacial SC (4.x) en tu tablet:
un shard de [LibreShard](https://github.com/libreshard/libreshard) con más de 170 acciones del juego
en siete pestañas (vuelo, combate, minería, salvamento, a pie, social y vehículos), con el estilo de
las pantallas de la cabina.

> Proyecto de fans no oficial, sin afiliación ni respaldo del grupo de empresas Cloud Imperium.
> No contiene material gráfico del juego: ver [NOTICE](NOTICE).

<p align="center">
  <img src="docs/images/full.png" alt="Vista completa: todas las secciones de la pestaña Flight" width="720"><br>
  <img src="docs/images/minimal.png" alt="Modo minimalista: una pantalla por pestaña" width="420">
  <img src="docs/images/themes.png" alt="Temas de color con nombres de fabricantes del juego" width="420">
</p>

## Características

- **Siete pestañas** con las teclas por defecto del juego: reparto de energía, escudos,
  contramedidas, fijación de objetivos, quantum, aterrizaje, puertas, cabezales de minería y
  salvamento, equipo, emotes y más.
- **Modo minimalista:** una pantalla por pestaña con las acciones principales en botones grandes, sin
  desplazarse.
- **Mantener y proteger:** las acciones que el juego distingue entre tocar y mantener (aterrizaje
  automático, energía al máximo, señuelos de pánico) se mantienen mientras el dedo está encima. Las
  peligrosas (autodestrucción, eyección, soltar la carga) necesitan un primer toque para armarse.
- **Tu distribución:** reordena las secciones de cada pestaña arrastrándolas, y elige tamaño de texto y
  tema de color. Todo se guarda en la tablet.
- **Solo en el juego:** LibreShard solo pulsa sus teclas mientras el juego es la app en primer plano.
- **Game Telemetry (opcional):** con la telemetría del propio juego, los botones se iluminan con el
  estado de tu nave, una pantalla de estado muestra sus instrumentos y avisos, y muchos botones
  funcionan sin asignar teclas. Ver [Game Telemetry](#game-telemetry).
- Inglés y español.

## Requisitos

- [LibreShard](https://github.com/libreshard/libreshard) 0.1.0 o posterior (0.5.0 o posterior para
  instalarlo desde la galería), en Windows.
- El juego (4.x) con la **asignación de teclas por defecto**. Los botones pulsan las teclas por
  defecto del juego; si cambiaste las tuyas, edita `layout.js` (ver [Personalizar](#personalizar)).
- Para Game Telemetry, que es opcional: el juego 5.0 o posterior, LibreShard 0.8.1 o posterior y el
  [conector de Star Citizen](https://github.com/libreshard/sc-connector).

## Instalación

1. En LibreShard, abre **Shards → Explorar la galería** e instala **SC MFD**. O descarga
   `sc-mfd-<versión>.libreshard` desde los
   [releases](https://github.com/libreshard/gallery-shards/releases?q=sc-mfd) de este repositorio y
   haz doble clic en él, o arrástralo a la ventana de LibreShard en tu PC.
2. LibreShard muestra una revisión con todas las teclas que el shard puede pulsar (173). Revísala e
   instala.

### Asignar las acciones que no tienen tecla por defecto

Algunas acciones (puertas, escudos por cara, modos de operador, emotes…) no tienen tecla por defecto
en el juego. El shard pulsa combinaciones libres para ellas (con **Ctrl derecho** o **Alt derecho**), y
el perfil de controles incluido, **LibreShard MFD**, las asigna en el juego:

1. En LibreShard, abre la carpeta del shard (**Shards → Abrir carpeta** en su tarjeta) y copia
   `LibreShard_MFD.xml` a `StarCitizen\LIVE\user\client\0\controls\mappings`.
2. En el juego: **Opciones → Asignación de teclas → Perfiles de control → LibreShard MFD**.

El perfil solo añade esas asignaciones; las demás acciones conservan su tecla por defecto. Los ajustes
del shard (el engranaje de su barra superior) repiten estos pasos.

## Game Telemetry

Desde la 5.0, el juego puede compartir el estado de tu nave con herramientas de tu PC (Game
Telemetry). Con el [conector de Star Citizen](https://github.com/libreshard/sc-connector) para
LibreShard, el MFD lo usa:

- **Botones iluminados:** luces, tren de aterrizaje, energía, puertas, asistencias de vuelo, modo
  maestro, modo de operador, cardanes y más se iluminan mientras están activos.
- **Estado de la nave:** una pantalla arriba de las pestañas Flight, Combat y Vehicle (y al final de
  Mining y Salvage) con velocidad, altitud, rumbo, G, casco, escudos por cara, combustible, impulso
  y las luces de aviso de la nave.
- **Contramedidas restantes** en los botones de señuelo y de ruido, y el estado del **motor
  cuántico** (carga, ETA y destino) bajo su botón.
- **Botones sin asignar teclas:** 57 botones (luces, puertas, tren, energía, modos, cabezales de
  minería y salvamento…) van al juego por el conector y muestran **TLM** en lugar de una tecla. Los
  que se mantienen, disparar, fijar objetivos y los misiles conservan sus teclas: el juego no los
  ofrece a la telemetría. Sin el conector, o con el juego cerrado, todos los botones vuelven a usar
  su tecla.
- **La pestaña sigue al juego:** cambia a Flight, Combat, Vehicle u On foot cuando te sientas, te
  levantas o cambias de modo de operador. Una pestaña elegida a mano se queda hasta que eso cambie.

Para configurarlo, instala el conector y sigue
[sus pasos](https://github.com/libreshard/sc-connector#set-it-up). Al instalar o actualizar el
MFD, LibreShard te pide permiso para que lea el conector y que apruebes sus acciones del juego. La
luz **TLM** de la barra superior indica si está conectado; tócala para ver los detalles. En los
ajustes del shard puedes apagar **Botones por la telemetría** (por ejemplo, si **Game Telemetry
Actions** está apagado en el juego) y **Seguir al juego**.

El MFD nunca hace una acción del juego por sí solo: solo cuando tocas un botón. Lee la telemetría
solo para dibujarla, no guarda nada y no la envía a ningún sitio. Las
[notas sobre datos](https://github.com/libreshard/sc-connector#your-data) del conector dicen qué
lee y adónde va. Es una herramienta no oficial, sin respaldo ni soporte de RSI ni de Cloud Imperium
Games; es gratis y lo será siempre. Dudas y problemas: **libreshard@gmail.com** o un
[issue](https://github.com/libreshard/gallery-shards/issues).

## Personalizar

Todo está en archivos de texto; no hace falta compilar nada para cambiar botones:

- `layout.js`: todas las pantallas y botones (etiqueta, tecla, acción del juego, icono, mantener/proteger).
- `telemetry.js`: qué botones van por el conector, cuáles se iluminan y qué muestran, y la pestaña
  para cada cosa que haces en el juego.
- `panels.js`: los paneles del modo Cockpit y cuáles tiene cada pestaña, hechos con botones de
  `layout.js`; `cockpit.js` los coloca.
- `instruments.js`: los instrumentos dibujados de los paneles de telemetría (velocidad, escudos, cuántico…).
- `ships.js`: el contorno de cada familia de naves, visto desde arriba, para el panel de escudos.
- `tools/icons.js`: el juego de iconos.

Después de editar, ejecuta desde esta carpeta (Node.js 22 o posterior):

```bash
node tools/build-profile.js   # regenera LibreShard_MFD.xml y las teclas y acciones del manifest
node tools/check-panels.js    # comprueba los paneles del Cockpit (con --map dibuja sus cuadrículas)
node tools/build-icons.js     # regenera icons.css si cambiaste tools/icons.js
node tools/check.js           # todas las comprobaciones, como las ejecuta la galería
```

Para probar los cambios en vivo, usa **Shards → Cargar en desarrollo…** en LibreShard: la tablet
recarga el shard cada vez que guardas. Si añades teclas, LibreShard te pedirá aprobarlas otra vez.

## Contribuir

Se aceptan issues y pull requests en
[libreshard/gallery-shards](https://github.com/libreshard/gallery-shards) (ver su
[CONTRIBUTING](../CONTRIBUTING.md)). Los commits deben llevar la firma del
[Developer Certificate of Origin](https://developercertificate.org/) (`git commit -s`). No añadas
material del juego ni de su fan kit oficial: sus condiciones no permiten redistribuirlo.

## Licencia

[Licencia Apache 2.0](LICENSE). Ver [NOTICE](NOTICE) para las notas sobre marcas y el proyecto de fans.
