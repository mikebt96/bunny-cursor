# Bunny Cursor

Lucy y Jacksi son dos conejos animados que acompañan al puntero en macOS. Elige uno desde el icono 🐰 en la barra de menús. Desde ahí también puedes pausar la mascota o cerrar la app.

## Compilar en tu Mac

Necesitas macOS 12 o posterior y una versión reciente de las herramientas de desarrollo de Apple con Swift 5.7 o posterior. Si aún no las tienes, ejecuta `xcode-select --install` en Terminal y espera a que termine la instalación.

```sh
git clone https://github.com/mikebt96/bunny-cursor.git
cd bunny-cursor
bash build.sh --open
```

Si descargaste el ZIP desde GitHub, descomprímelo, abre Terminal en la carpeta del proyecto y ejecuta solo el último comando.

El script crea **Bunny-Mac.zip** para Apple Silicon e Intel. Con `--open` abre una copia temporal para probarla. Para conservarla, sal desde el menú 🐰, descomprime el ZIP y arrastra **Bunny Cursor.app** a Aplicaciones.

## Gestos

| Gesto | Reacción |
| --- | --- |
| Mover el mouse | Cambia de ritmo y dirección |
| Carrera rápida | Salto de alegría |
| Clic izquierdo o derecho | Levanta la patita del lado correspondiente |
| Doble clic izquierdo | Besito |
| Triple clic izquierdo | Pisotón con sonido |
| Arrastrar | Simula tirar del objeto |
| Círculos | Gira y se marea |
| Vaivén | Sacude las orejas o da un pisotón |
| Desplazamiento vertical | Se asoma o excava |
| Dejar el mouse quieto | Se duerme |

Los clics y el desplazamiento siguen actuando en la ventana que está debajo. Prueba los gestos sobre un espacio vacío. El puntero de macOS sigue visible.

## Funcionamiento y privacidad

Bunny.swift crea una ventana transparente con AppKit y WebKit. Consulta la posición y los botones del mouse y observa el desplazamiento. La app procesa esos datos localmente, sin guardarlos ni enviarlos. Pack.swift incorpora las ilustraciones y el motor de animación en un solo HTML al compilar. No se necesita un servidor.

La compilación local utiliza firma ad hoc. Este proyecto no incluye certificados ni una versión notarizada para distribución. La comprobación de GitHub Actions compila y verifica el archivo, sin ejecutar la interfaz gráfica.

## Licencia

MIT. Las ilustraciones de Lucy y Jacksi se generaron con ayuda de IA para este proyecto.
