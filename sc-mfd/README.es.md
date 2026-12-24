# SC MFD para LibreShard

<p align="center"><a href="README.md">English</a> · <b>Español</b></p>

Una pantalla multifunción (MFD), al estilo de una cabina, para el juego espacial SC (5.0) en tu tablet:
un shard de [LibreShard](https://github.com/libreshard/libreshard) con más de 200 acciones del juego
en diez pestañas (vuelo, cuántico, escaneo, combate, minería, salvamento, repostaje, a pie, social y
vehículos), con el estilo de las pantallas de la cabina.

> Proyecto de fans no oficial, sin afiliación ni respaldo del grupo de empresas Cloud Imperium.
> No contiene material gráfico del juego: ver [NOTICE](NOTICE).

<p align="center">
  <img src="docs/images/cockpit.png" alt="Modo Cockpit en una tablet: los paneles de sistemas y piloto de la pestaña Flight, con el estado de la nave por Game Telemetry" width="720"><br>
  <img src="docs/images/strip.png" alt="Modo Cockpit en una tira 32:9: escudos alrededor de la silueta de la nave, avisos, objetivos y energía, con los colores de Anvil" width="860"><br>
  <img src="docs/images/phone.png" alt="Modo Cockpit en un teléfono: el panel de constantes vitales a pie" width="200">
  <img src="docs/images/themes.png" alt="Temas de color con nombres de fabricantes del juego" width="420">
  <img src="docs/images/full.png" alt="Vista completa: todas las secciones de la pestaña Flight" width="420">
</p>

## Características

- **Siete pestañas** con las teclas por defecto del juego: reparto de energía, escudos,
  contramedidas, fijación de objetivos, quantum, aterrizaje, puertas, cabezales de minería y
  salvamento, equipo, emotes y más.
- **Modo Cockpit:** cada pestaña es un conjunto de paneles, y la pantalla muestra tantos uno al lado
  del otro como quepan: 2 en una tablet, 3 en un monitor, 4 o 5 en una tira ancha, 1 en un teléfono.
  Desliza a los lados con dos dedos para cambiar de pestaña. Ver [Modo Cockpit](#modo-cockpit).
- **Vista completa:** todas las secciones de una pestaña a la vez, con todos sus botones.
- **Mantener y proteger:** las acciones que el juego distingue entre tocar y mantener (aterrizaje
  automático, energía al máximo, señuelos de pánico) se mantienen mientras el dedo está encima. Las
  peligrosas (autodestrucción, eyección, soltar la carga) necesitan un primer toque para armarse.
- **Tu distribución:** ordena los paneles del Cockpit y las secciones de la vista completa
  arrastrándolos, y elige el tamaño del texto y un tema de color con el nombre de un fabricante de
  naves. Todo se guarda en la tablet.
- **Solo en el juego:** LibreShard solo pulsa sus teclas mientras el juego es la app en primer plano.
- **Game Telemetry (opcional):** con la telemetría del propio juego, los botones muestran el estado de
  tu nave, el Cockpit dibuja sus instrumentos, los colores siguen al fabricante de tu nave y muchos
  botones funcionan sin asignar teclas. Ver [Game Telemetry](#game-telemetry).
- Inglés y español.

## Requisitos

- [LibreShard](https://github.com/libreshard/libreshard) 0.1.0 o posterior (0.5.0 o posterior para
  instalarlo desde la galería), en Windows.
- El juego (5.0) con la **asignación de teclas por defecto**. Los botones pulsan las teclas por
  defecto del juego; si cambiaste las tuyas, edita `layout.js` (ver [Personalizar](#personalizar)).
- Para Game Telemetry, que es opcional: el juego 5.0 o posterior, LibreShard 0.8.1 o posterior y el
  [conector de Star Citizen](https://github.com/libreshard/sc-connector). Los paneles de constantes
  vitales, contrato y armamento necesitan el conector 1.1.0 o posterior, que necesita LibreShard
  0.8.2 o posterior.

## Instalación

1. En LibreShard, abre **Shards → Explorar la galería** e instala **SC MFD**. O descarga
   `sc-mfd-<versión>.libreshard` desde los
   [releases](https://github.com/libreshard/gallery-shards/releases?q=sc-mfd) de este repositorio y
   haz doble clic en él, o arrástralo a la ventana de LibreShard en tu PC.
2. LibreShard muestra una revisión con todas las teclas que el shard puede pulsar (169), y el ratón,
   que usan cinco botones. Revísala e instala.

### Asignar las acciones que no tienen tecla por defecto

Algunas acciones (puertas, escudos por cara, modos de operador, emotes…) no tienen tecla por defecto
en el juego. El shard pulsa combinaciones libres para ellas (con **Ctrl derecho** o **Alt derecho**), y
el perfil de controles incluido, **LibreShard MFD**, las asigna en el juego:

1. En LibreShard, abre la carpeta del shard (**Shards → Abrir carpeta** en su tarjeta) y copia
   `LibreShard_MFD.xml` a `StarCitizen\LIVE\user\client\0\controls\mappings`.
2. En el juego: **Opciones → Asignación de teclas → Perfiles de control → LibreShard MFD**.

El perfil solo añade esas asignaciones; las demás acciones conservan su tecla por defecto. Cinco
botones (Engage quantum, Next mode, Launch, Fire laser y Power +) mandan en su lugar la entrada de
ratón por defecto del juego, porque una tecla en el perfil la reemplazaría. Con Game Telemetry, los
de un modo de operador se apagan en los demás, para que su clic izquierdo no dispare las armas. Los
ajustes del shard (el engranaje de su barra superior) repiten estos pasos. Tras una actualización del
juego o una versión nueva del shard, vuelve a cargar el perfil: una actualización puede borrar
asignaciones, y SC 5.0 movió algunas acciones.

## Modo Cockpit

El Cockpit es la vista con la que abre una instalación nueva. Cada pestaña (Flight, Combat,
Mining…) es una lista de paneles, como las pantallas de una cabina real, y la pantalla muestra los
primeros que caben, según su forma y no según el dispositivo:

| Pantalla | Paneles a la vez |
|---|---|
| Teléfono, en vertical | 1, deslizando al siguiente |
| Tablet (4:3, 16:10) | 2 |
| Monitor (16:9) | 3 |
| Tira ancha (32:9) | 4 |
| 4:1 o más ancha | 5 |

- **La barra lateral** empieza en el botón flotante de LibreShard. Con Game Telemetry tiene las
  pestañas de lo que estás haciendo (volar, minar, ir a pie…); sin ella, o con **Seguir al juego**
  apagado, tiene todas. **TODO** abre todas las pestañas, **Seguir al juego**, **Ordenar paneles**,
  la vista completa, el tema y los ajustes.
- **Cambiar de pestaña:** desliza a los lados con dos dedos en cualquier sitio, incluso desde un
  botón que se mantiene, como pulsar para hablar, que se suelta al empezar el gesto.
- **Cambiar un panel:** toca su título y elige otro para ese hueco.
- **Ordenar paneles:** arrastra paneles entre los huecos y la reserva de abajo, fija uno para que
  esté en todas las pestañas y elige cuántos se ven a la vez en cada pestaña. Lo que ordenas se
  guarda para cada forma de pantalla, así que una tablet y una tira ancha conservan cada una lo suyo.

Sin Game Telemetry, cada pestaña tiene paneles solo con botones. En cuanto el juego se conecta, las
pestañas pasan a los paneles con instrumentos, y el shard lo recuerda.

## Game Telemetry

Desde la 5.0, el juego puede compartir el estado de tu nave con herramientas de tu PC (Game
Telemetry). Con el [conector de Star Citizen](https://github.com/libreshard/sc-connector) para
LibreShard, el MFD lo usa:

- **Botones con su estado:** luces, tren de aterrizaje, energía, puertas, asistencias de vuelo, modo
  maestro, modo de operador, cardanes y más muestran su estado en grande (ON u OFF, DOWN, NAV…) y se
  iluminan mientras están activos. Los botones de señuelo y de ruido muestran las contramedidas que
  quedan, y los de escudos la carga de cada cara.
- **Instrumentos** en el Cockpit, dibujos propios que crecen con el panel:
  - **Piloto:** rumbo, velocidad, altura sobre el suelo, velocidad vertical, G e impulso.
  - **Escudos:** cada cara alrededor de la silueta de tu nave, con el casco y el total. Cada nave y
    vehículo del juego tiene su silueta, unas pocas líneas trazadas a partir de las vistas desde
    arriba de la comunidad.
  - **Viaje cuántico:** carga, destino, distancia, tiempo restante y combustible.
  - **Avisos:** master caution y las diez luces de aviso de la nave.
  - **Estado de la nave**, **armamento** (qué armas están listas), **constantes vitales** (salud,
    oxígeno, comida, agua, pulso, temperatura y gravedad) y el **contrato** con su cuenta atrás.

  Si el juego no está conectado muestran guiones y no cambian de tamaño, así que los botones no se
  mueven. Con el movimiento reducido activado en el sistema, nada late ni parpadea.
- **Estado de la nave** en la vista completa: una pantalla arriba de las pestañas Flight, Combat y
  Vehicle (y al final de Mining y Salvage) con velocidad, altitud, rumbo, G, casco, escudos por cara,
  combustible, impulso y las luces de aviso de la nave, y el estado del **motor cuántico** bajo su
  botón.
- **Colores de tu nave:** en una nave, el tema pasa al de su fabricante. A pie, o en una nave cuyo
  fabricante no tiene tema aquí, muestra el tema que elegiste. Si eliges un fabricante a mano en una
  nave, se queda hasta que dejes esa nave.
- **Botones sin asignar teclas:** más de 60 botones (luces, puertas, tren, energía, modos, cabezales de
  minería y salvamento…) van al juego por el conector y muestran **TLM** en lugar de una tecla. Los
  que se mantienen, disparar, fijar objetivos y los misiles conservan sus teclas: el juego no los
  ofrece a la telemetría. Sin el conector, o con el juego cerrado, todos los botones vuelven a usar
  su tecla.
- **La pestaña sigue al juego:** cambia a la pestaña de tu modo de operador (Flight, Quantum,
  Scanning, Combat, Mining, Salvage o Refuel), a Vehicle o a On foot cuando te sientas, te levantas
  o cambias de modo de operador. Una pestaña elegida a mano se queda hasta que eso cambie. Mining,
  Salvage y Refuel aparecen en la barra lateral cuando la nave ya ha usado ese modo. El juego no manda algunos vehículos terrestres, como el Ursa: tras 10 segundos
  sentado sin vehículo, el MFD pasa a Vehicle.

Para configurarlo, instala el conector y sigue
[sus pasos](https://github.com/libreshard/sc-connector#set-it-up). Al instalar o actualizar el
MFD, LibreShard te pide permiso para que lea el conector y que apruebes sus acciones del juego. La
luz **TLM** de la barra superior indica si está conectado; tócala para ver los detalles. En los
ajustes del shard puedes apagar **Botones por la telemetría** (por ejemplo, si **Game Telemetry
Actions** está apagado en el juego), **Seguir al juego** y **Colores de tu nave**.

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
