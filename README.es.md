# Contador de Resonances

[English](README.md) | [Português](README.pt-BR.md) | **Español**

**[Abrir el sitio](https://gbllgh.github.io/ffr-resonance-counter/)**

Muestra cuántas Resonances has usado en **Final Fantasy Resonance** (Steam) y cuántas faltan para el logro _Resonance Rapid Fire_, que pide 400. El juego no muestra ese número, pero lo guarda en el save. El sitio lee el archivo y lo muestra.

| 362 de 400                                                         | 397 de 400                                                  | 400 de 400                                                                       |
| ------------------------------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| ![Contador en 362, con la punta del cristal vacía](img/es/362.png) | ![Contador en 397, a falta de 3 Resonances](img/es/397.png) | ![Contador en 400, con el cristal lleno y el logro desbloqueado](img/es/400.png) |

_Los tres momentos vienen de saves reales, hasta desbloquear el logro._

- Lee el save en tu propio navegador, sin enviar ni modificar el archivo.
- Llena un cristal de 400 facetas a medida que sube el total.
- También muestra los staggers, que tienen un logro de 1.000.
- Disponible en español, inglés y portugués. El idioma inicial es el del navegador, y los botones PT/EN/ES lo cambian.

## Cómo usarlo

1. Abre [el sitio](https://gbllgh.github.io/ffr-resonance-counter/). Para usarlo sin internet, descarga el proyecto y abre `index.html`.
2. En el explorador de archivos, pega `%LOCALAPPDATA%\FFRS\Steam` y entra en la carpeta con el número de tu cuenta.
3. Arrastra un archivo `GameSaveData` a la página o haz clic en **Abrir save**. Un archivo a la vez. `GameSaveData0.sav` es el autosave.

El número solo cambia después de guardar en el juego y volver a abrir el archivo.

## Estructura

HTML, CSS y JavaScript puros, sin compilación y sin nada que instalar.

| Archivo             | Función                                                           |
| ------------------- | ----------------------------------------------------------------- |
| `index.html`        | Estructura de la página                                           |
| `css/style.css`     | Apariencia; los colores son variables en `:root`                  |
| `css/vt323.woff2`   | Fuente VT323, incluida en el proyecto, con su licencia al lado    |
| `js/save-reader.js` | Descifra el save y extrae los datos del jugador                   |
| `js/crystal.js`     | Cristal en SVG con 400 facetas, una por Resonance                 |
| `js/i18n.js`        | Textos del sitio en portugués, inglés y español                   |
| `js/app.js`         | Conecta todo con la página: botones, contador y mensajes de error |

## Cómo se lee el save

El `.sav` tiene una cabecera de 32 bytes, seguida de un save de Unreal Engine 5 (GVAS) cifrado con AES-256-ECB.

| Bytes          | Contenido                   |
| -------------- | --------------------------- |
| 0 a 3          | Firma `SVHD`                |
| 4 a 7          | Versión del contenedor      |
| 8 a 27         | SHA-1 de los datos cifrados |
| 28 a 31        | Ceros                       |
| 32 en adelante | Datos cifrados              |

1. El lector comprueba la firma, el tamaño y el SHA-1.
2. Descifra con Web Crypto. Como solo ofrece CBC, el código deshace el XOR entre bloques para llegar al resultado de ECB.
3. Salta las propiedades según su tamaño declarado hasta encontrar el bloque `Player`.
4. Lee los campos siguientes.

| Campo             | Significado                  |
| ----------------- | ---------------------------- |
| `finishblowCount` | Resonances usadas            |
| `breakCount`      | Staggers                     |
| `PlayTime`        | Tiempo de juego, en segundos |
| `SavedDateTime`   | Fecha y hora del save        |

`finishblowCount` se comprobó en el juego en diciembre de 2026: subió 1 con cada Resonance guardada, de 375 a 400, cuando se desbloqueó el logro.

## Privacidad

- El save se lee en el navegador de quien lo usa y no se envía a nadie.
- El navegador guarda solo el nombre del archivo, el total, los staggers, el tiempo de juego, la fecha del último save abierto y el idioma elegido. No hay cookies.
- El sitio no carga nada externo. Una regla en `index.html` (Content Security Policy) impide que el código de la página envíe datos.
- No publiques tu archivo `.sav`.

## Límites

- El sitio recuerda solo el último save abierto, en el `localStorage` de ese navegador.
- Hecho para los saves de Steam. PlayStation y Xbox no se han probado.
- Una actualización del juego puede cambiar el formato del save.

## Créditos

Este sitio solo fue posible gracias a los proyectos [ffr-save-tracker](https://github.com/zabo-dev/ffr-save-tracker) y [ffr-save-editor](https://github.com/jesus-seijas-sp/ffr-save-editor), que muestran cómo leer el save del juego. La idea se inspiró en [Tablet Shard Finder](https://heydavee.github.io/ffr-shard-finder/).

Proyecto de fans, sin relación con Square Enix.
