# CardScore · Preguntas en clase con tarjetas

Cada alumno levanta una tarjeta impresa girada según su respuesta (A, B, C o D). El profesor apunta a la clase con la cámara del smartphone y las respuestas aparecen al momento en la pizarra digital. No hace falta que los alumnos tengan dispositivos.

**Demo:** https://pablomoraga.github.io/cardscore/  
**Infografía (cómo funciona y cómo replicarlo):** https://pablomoraga.github.io/cardscore/infografia.html

---

## 1. Cómo funciona

```
 Tarjetas impresas          Smartphone del profesor          Pizarra (ordenador + proyector)
 ┌─────────┐  cámara   ┌──────────────────────┐   votos   ┌──────────────────────────────┐
 │ ▣ + A   │ ───────►  │ scan.html            │ ───────►  │ index.html                   │
 │ B ▣ D   │           │ lee los marcadores y │  Firebase │ muestra la pregunta, quién   │
 │    C    │           │ la letra por el giro │ ◄──────── │ ha respondido, revela, nota  │
 └─────────┘           └──────────────────────┘  estado   └──────────────────────────────┘
```

- **Cada tarjeta** tiene un marcador cuadrado de 5×5 celdas (estilo Plickers: borde negro y 3×3 celdas de datos), distinto para cada número (1 a 58), y las letras A, B, C y D en los bordes, pequeñas y en gris suave para que el compañero de al lado no la lea.
- **El alumno responde girando la tarjeta**: la letra que elige queda arriba.
- **El smartphone** (`scan.html`) lee a la vez todas las tarjetas que ve la cámara y deduce la letra por el giro de cada marcador. Cada celda mide ~14 mm, así que se lee desde unos 5–6 m (en pruebas simuladas, el 98 % de las tarjetas a esa escala y sin confundir ninguna). Un marcador con una celda mal leída se descarta en vez de confundirse con otra tarjeta. Hay dos modos: automático, y «Elegir y pulsar» (escaneas la tarjeta y tocas la letra).
- **La pizarra** (`index.html`) proyecta la pregunta y cuenta quién ha respondido sin mostrar qué. Con R revela la respuesta correcta y con G muestra el gráfico. Guarda el historial y calcula el porcentaje y la nota de 0 a 10.
- **Firebase Realtime Database** comunica los dos dispositivos en tiempo real: cada voto llega al momento y, si la conexión en directo falla, se consulta cada segundo. Solo se suben las preguntas (sin la respuesta correcta), el estado y los votos por número de tarjeta. **Los nombres de los alumnos y las notas nunca salen del navegador de la pizarra.**

Son dos archivos HTML, sin instalación ni servidor propio: se alojan gratis en GitHub Pages. El mando se puede usar en el navegador del smartphone o **instalar como app** (botón «📲 Instalar» en Android; en iPhone, Compartir → «Añadir a pantalla de inicio»).

### Novedades
- **Lectura más fiable:** cada tarjeta se confirma en 3 imágenes seguidas antes de contar el voto, para no registrar una letra mientras se gira.
- **Sin red no se pierde nada:** si el wifi se cae, el mando guarda los votos y los envía al volver la conexión.
- **Cuenta atrás (T):** elige 10–90 s o pon `TIEMPO: 30` en una pregunta. Al llegar a 0 se cierra la votación sin revelar; con T se reabre. Con «auto», empieza sola al pasar de pregunta.
- **Pregunta rápida (Q):** A/B/C/D, Verdadero/Falso o Sí/No al momento, sin banco. Si no marcas respuesta correcta, es un sondeo y no cuenta para la nota.
- **Mezclar** preguntas o respuestas (las de 2 opciones, como Verdadero/Falso, no se tocan).
- **Varias clases**, cada una con su listado y su historial; las mismas tarjetas sirven para todas.
- **Análisis por pregunta** en Evaluación: las más falladas primero y el error más elegido.
- **Evolución** de cada alumno (nota por sesión) en el informe para familias.
- **Quién falta** también en el smartphone, con nombres si lo eliges: van en el QR, tras «#», y no pasan por Firebase.
- **Borrar una respuesta** mal leída: desde el mando o pulsando en el alumno en la pizarra.
- **Copia de seguridad completa** (Firebase y Sala): un archivo para llevarlo todo a otro ordenador.
- **Evaluaciones** (inicial, 1.ª, 2.ª, 3.ª) y **guardado en una carpeta del ordenador**, ordenado por clase y evaluación.
- **Limpieza de Firebase:** los votos se borran al guardar la sesión, al cambiar de sala y al pasar a modo local.

---

## 2. Qué necesitas

| Qué | Para qué | Coste |
|---|---|---|
| Cuenta de **GitHub** | Publicar la web con https; el smartphone lo exige para usar la cámara | Gratis |
| Cuenta de **Google** (Gmail) | Crear la base de datos Firebase | Gratis (plan Spark, sin tarjeta) |
| Ordenador + proyector | Pizarra | — |
| Smartphone (Android o iPhone) con Chrome o Safari | Escáner | — |
| Impresora y cartulina mate | Tarjetas | — |

---

## 3. Pasos para replicarlo

### Paso 1 · Copiar el proyecto en tu GitHub
1. Entra en https://github.com/pablomoraga/cardscore y pulsa **Fork**. Si no quieres hacer fork, crea un repositorio público y sube todos los archivos y carpetas del proyecto.
2. En tu repositorio, ve a **Settings → Pages**.
3. En **Source**, elige **Deploy from a branch**; luego, la rama **main** y la carpeta **/ (root)**, y pulsa **Save**.
4. En 1–2 minutos tendrás la web en `https://TU-USUARIO.github.io/cardscore/`.

### Paso 2 · Crear la base de datos Firebase
1. Entra en https://console.firebase.google.com y pulsa **Crear un proyecto**. Puedes desactivar Google Analytics y la asistencia de Gemini.
2. En el menú, abre **Compilación → Realtime Database** y pulsa **Crear base de datos**.
   - **Ubicación:** Bélgica (`europe-west1`), para que los datos queden en la UE.
   - Elige **Comenzar en modo bloqueado**.
3. En la pestaña **Reglas**, borra lo que haya, pega esto y pulsa **Publicar**:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "salas": {
      "$sala": {
        ".read": true,
        ".write": true,
        "resp": {
          "$p": {
            "$qr": {
              ".validate": "newData.isString() && newData.val().matches(/^[ABCD]$/)"
            }
          }
        }
      }
    }
  }
}
```

   Con estas reglas, nadie puede ver la lista de salas y los votos solo admiten A, B, C o D.

4. Copia la URL que aparece en la pestaña **Datos**, sin la barra final. Por ejemplo: `https://tu-proyecto-default-rtdb.europe-west1.firebasedatabase.app`

### Paso 3 · Conectar la pizarra
1. Abre `https://TU-USUARIO.github.io/cardscore/` en el ordenador del aula.
2. En la pestaña **Firebase y Sala**, pega la URL y pulsa **Conectar**. Arriba aparecerá «Firebase activo».
3. El código de sala se genera solo y es difícil de adivinar. Se guarda en ese navegador.

### Paso 4 · Preparar la clase
1. **Alumnos:** por defecto hay 20 tarjetas (QR-01 a QR-20). Escribe el nombre de cada alumno o pega un listado `QR-01;Ana López;4ºA`. Para tener más tarjetas, usa **Tarjetas QR → Añadir N tarjetas nuevas**: siguen la numeración sin borrar nada.
2. **Tarjetas:** en **Tarjetas QR**, elige el tamaño y pulsa **Imprimir tarjetas**. Recomendado: **A5** (tarjeta de 14 cm, 1 por hoja A5; o «A5 en folio A4», 2 por folio para cortar por la mitad). Con A5 cada celda del marcador mide ~2,2 cm y se lee hasta unos 8 m; con la pequeña de 9 cm, hasta unos 5–6 m. Imprime al 100 % (sin «ajustar a página») en cartulina mate (máximo 58 tarjetas distintas) y recorta por la línea discontinua sin quitar el margen blanco. A cada alumno le toca siempre la misma tarjeta.
3. **Preguntas:** en **Preguntas**, pega o carga un archivo TXT o JSON. En `bancos/` hay un ejemplo de 20 preguntas sobre el tiempo y el clima para 4.º de Primaria.

**Formato TXT** (bloques separados por `---`; C, D, IMAGEN y TIEMPO —segundos de cuenta atrás— son opcionales):
```
PREGUNTA: ¿Con qué aparato medimos la temperatura?
A: Pluviómetro
B: Veleta
C: Anemómetro
D: Termómetro
CORRECTA: D
IMAGEN: imagenes/termometro.png
TIEMPO: 30
---
PREGUNTA: Siguiente pregunta…
```

**Imágenes y gráficos:** cada pregunta puede llevar una imagen (PNG, JPG, GIF, WebP) o un gráfico **SVG**:
- en **Añadir pregunta manual**, con **🖼 Subir imagen o SVG**;
- en la tabla de preguntas, con el botón **🖼** de cada fila (para añadirla o cambiarla) o **✕🖼** (para quitarla);
- en TXT o JSON, escribiendo en `IMAGEN` una ruta (`imagenes/x.png`), una URL `https://…` o el código `<svg>…</svg>` completo en una sola línea.

Las imágenes subidas se guardan dentro del navegador (unos 5 MB en total): las fotos grandes se reducen automáticamente, y conviene usar SVG o imágenes ligeras. No se envían a Firebase.

**Formato JSON:**
```json
[{ "pregunta": "¿Con qué aparato medimos la temperatura?",
   "opciones": { "A": "Pluviómetro", "B": "Veleta", "C": "Anemómetro", "D": "Termómetro" },
   "correcta": "D", "imagen": "", "tiempo": 30 }]
```

### Paso 5 · En clase
1. En **Pizarra**, pulsa **Abrir vista smartphone** y escanea el QR con la cámara del smartphone. El mando se abre ya conectado a la sala.
2. En el smartphone, pulsa **📷 Activar cámara** y acepta el permiso.
3. Proyecta la pregunta. Los alumnos levantan la tarjeta con su letra arriba.
4. Recorre la clase con el smartphone apuntando a las tarjetas. Cada lectura se confirma con un pitido y un destello verde, y la pizarra marca a quién le falta responder.
5. Pulsa **Revelar (R)** para mostrar la respuesta correcta; se cierra la votación de esa pregunta. Con **Gráfico (G)** ves cuántos han elegido cada opción. Después pulsa **Siguiente →**.
6. Al terminar, pulsa **Guardar sesión y reiniciar**: la sesión pasa al historial.

### Paso 6 · Evaluar
En **Evaluación** tienes, por alumno, las respuestas, los aciertos, el porcentaje de acierto y una **nota de 0 a 10** (100 % = 10). También hay un resumen por sesión. Puedes exportarlo a CSV, que se abre en Excel, o a JSON.

**Evaluaciones (trimestres):** en **Evaluación**, elige la *evaluación en curso* (inicial, 1.ª, 2.ª o 3.ª); cada sesión guardada queda marcada con ella. Con **Ver** consultas una evaluación o todo el curso: las tablas, el análisis y los informes se filtran. **Cerrar evaluación →** guarda la partida, guarda los datos en la carpeta y pasa a la siguiente sin borrar nada.

**Guardar en una carpeta del ordenador** (Chrome o Edge de escritorio): en **Evaluación → 📁 Elegir carpeta**, elige por ejemplo *Documentos*. CardScore crea dentro una carpeta `CardScore` con una subcarpeta por clase y por evaluación (`resumen.csv`, `detalle.csv`, `sesiones.json` e `informes/` con un informe por alumno que se abre con el navegador) y una copia de seguridad diaria en `copias/`. Pulsa **💾 Guardar ahora** cuando quieras, o activa el guardado automático al «Guardar sesión y reiniciar». Tras reiniciar el navegador, el primer guardado vuelve a pedir permiso. En otros navegadores, usa «Descargar copia completa».

**Informes para familias:** en **Evaluación → Informes para familias**, elige un alumno (o «Todos») y pulsa **PDF / Imprimir** (en la ventana de impresión, elige «Guardar como PDF») o **CSV**. Cada informe incluye solo los datos de ese alumno: resumen, nota y el detalle de cada pregunta.

---

## 4. Consejos y problemas frecuentes

| Problema | Solución |
|---|---|
| La cámara no se abre en el smartphone | La web tiene que abrirse con **https** (GitHub Pages lo es). En Android (Chrome): toca el icono junto a la dirección → Permisos → Cámara → Permitir. En iPhone (Safari): Ajustes → Safari → Cámara → «Preguntar» o «Permitir». |
| No lee tarjetas lejanas | Más allá de ~6 m, acércate unos pasos. Que levanten la tarjeta por encima de la cabeza, sujetándola por el margen blanco **sin tapar el cuadrado negro**. Imprime en papel mate y evita los reflejos de ventanas y focos. |
| Pone «Modo local» | Falta pegar la URL de Firebase en **Firebase y Sala** de ese navegador. |
| El smartphone no recibe la pregunta | Comprueba que el smartphone y la pizarra usan el mismo código de sala: vuelve a escanear el QR de **Abrir vista smartphone**. |
| Cambio de ordenador | Todo se guarda en el navegador. En **Firebase y Sala → Copia de seguridad**, descarga la copia completa y restáurala en el otro ordenador. No la subas al repositorio: lleva nombres. |
| Se cae el wifi | El mando sigue leyendo y guarda los votos («📶 N votos pendientes»); los envía solo al volver la conexión. |

**Privacidad:** no escribas nombres de alumnos en las preguntas. A Firebase solo llegan números de tarjeta y letras.

---

## 5. Archivos

```
cardscore/
├── index.html        Pizarra: preguntas, alumnos, tarjetas, evaluación y Firebase
├── scan.html         Mando del smartphone: lector de marcadores y controles
├── lib/              qrcode.js (QR del mando) y tiempo-real.js (conexión en directo con Firebase)
├── manifest.webmanifest, sw.js, iconos/   Para instalar el mando como app y abrirlo sin red
├── bancos/           Bancos de preguntas de ejemplo (TXT y JSON)
└── README.md         Esta ficha
```

Librería externa: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), solo para el QR que abre el mando en el smartphone. Va incluida en `lib/`; si no se pudiera cargar, se usa la copia del CDN. El lector de marcadores está escrito dentro de `scan.html`, sin dependencias.

---

© 2026 Pablo Moraga · **Licencia [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es)**: puedes usarlo y compartirlo tal cual con fines educativos citando al autor, pero no modificarlo, venderlo ni usarlo con fines comerciales.
