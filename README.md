# CardScore · Preguntas en clase con tarjetas QR

Cada alumno levanta una tarjeta impresa girada según su respuesta (A, B, C o D). El profesor apunta a la clase con la cámara del iPhone y las respuestas aparecen al momento en la pizarra digital. No hace falta que los alumnos tengan dispositivos.

**Demo:** https://pablomoraga.github.io/cardscore/

---

## 1. Cómo funciona

```
 Tarjetas impresas          iPhone del profesor              Pizarra (ordenador + proyector)
 ┌─────────┐  cámara   ┌──────────────────────┐   votos   ┌──────────────────────────────┐
 │ QR + A  │ ───────►  │ scan.html            │ ───────►  │ index.html                   │
 │ B ▣ D   │           │ lee el QR y deduce   │  Firebase │ muestra la pregunta, quién   │
 │    C    │           │ la letra por el giro │ ◄──────── │ ha respondido, revela, nota  │
 └─────────┘           └──────────────────────┘  estado   └──────────────────────────────┘
```

- **Cada tarjeta** tiene un código QR con su número (QR-01, QR-02…) y las letras A, B, C y D en los bordes, pequeñas y en gris suave para que el compañero de al lado no la lea.
- **El alumno responde girando la tarjeta**: la letra que elige queda arriba.
- **El iPhone** (`scan.html`) lee varios códigos a la vez y deduce la letra por la orientación del QR. Hay dos modos: automático, y «Elegir y pulsar» (escaneas la tarjeta y tocas la letra).
- **La pizarra** (`index.html`) proyecta la pregunta y cuenta quién ha respondido sin mostrar qué. Con R revela la respuesta correcta y con G muestra el gráfico. Guarda el historial y calcula el porcentaje y la nota de 0 a 10.
- **Firebase Realtime Database** comunica los dos dispositivos. Solo se suben las preguntas (sin la respuesta correcta), el estado y los votos por número de tarjeta. **Los nombres de los alumnos y las notas nunca salen del navegador de la pizarra.**

Son dos archivos HTML, sin instalación ni servidor propio: se alojan gratis en GitHub Pages.

---

## 2. Qué necesitas

| Qué | Para qué | Coste |
|---|---|---|
| Cuenta de **GitHub** | Publicar la web con https; el iPhone lo exige para usar la cámara | Gratis |
| Cuenta de **Google** (Gmail) | Crear la base de datos Firebase | Gratis (plan Spark, sin tarjeta) |
| Ordenador + proyector | Pizarra | — |
| iPhone o Android con Safari o Chrome | Escáner | — |
| Impresora y cartulina mate | Tarjetas | — |

---

## 3. Pasos para replicarlo

### Paso 1 · Copiar el proyecto en tu GitHub
1. Entra en https://github.com/pablomoraga/cardscore y pulsa **Fork**. Si no quieres hacer fork, crea un repositorio público y sube `index.html`, `scan.html` y la carpeta `bancos/`.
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
2. **Tarjetas:** en **Tarjetas QR**, pulsa **Imprimir tarjetas**. Imprime al 100 % (sin «ajustar a página») en cartulina mate y recorta por la línea discontinua sin quitar el margen blanco. A cada alumno le toca siempre la misma tarjeta.
3. **Preguntas:** en **Preguntas**, pega o carga un archivo TXT o JSON. En `bancos/` hay un ejemplo de 20 preguntas sobre el tiempo y el clima para 4.º de Primaria.

**Formato TXT** (bloques separados por `---`; C, D e IMAGEN son opcionales):
```
PREGUNTA: ¿Con qué aparato medimos la temperatura?
A: Pluviómetro
B: Veleta
C: Anemómetro
D: Termómetro
CORRECTA: D
IMAGEN: imagenes/termometro.png
---
PREGUNTA: Siguiente pregunta…
```

**Formato JSON:**
```json
[{ "pregunta": "¿Con qué aparato medimos la temperatura?",
   "opciones": { "A": "Pluviómetro", "B": "Veleta", "C": "Anemómetro", "D": "Termómetro" },
   "correcta": "D", "imagen": "" }]
```

### Paso 5 · En clase
1. En **Pizarra**, pulsa **Abrir vista iPhone** y escanea el QR con la cámara del iPhone. El mando se abre ya conectado a la sala.
2. En el iPhone, pulsa **📷 Activar cámara** y acepta el permiso.
3. Proyecta la pregunta. Los alumnos levantan la tarjeta con su letra arriba.
4. Recorre la clase con el iPhone apuntando a las tarjetas. Cada lectura se confirma con un pitido y un destello verde, y la pizarra marca a quién le falta responder.
5. Pulsa **Revelar (R)** para mostrar la respuesta correcta; se cierra la votación de esa pregunta. Con **Gráfico (G)** ves cuántos han elegido cada opción. Después pulsa **Siguiente →**.
6. Al terminar, pulsa **Guardar sesión y reiniciar**: la sesión pasa al historial.

### Paso 6 · Evaluar
En **Evaluación** tienes, por alumno, las respuestas, los aciertos, el porcentaje de acierto y una **nota de 0 a 10** (100 % = 10). También hay un resumen por sesión. Puedes exportarlo a CSV, que se abre en Excel, o a JSON.

**Informes para familias:** en **Evaluación → Informes para familias**, elige un alumno (o «Todos») y pulsa **PDF / Imprimir** (en la ventana de impresión, elige «Guardar como PDF») o **CSV**. Cada informe incluye solo los datos de ese alumno: resumen, nota y el detalle de cada pregunta.

---

## 4. Consejos y problemas frecuentes

| Problema | Solución |
|---|---|
| La cámara no se abre en el iPhone | La web tiene que abrirse con **https** (GitHub Pages lo es). En Ajustes → Safari → Cámara, elige «Preguntar» o «Permitir». |
| No lee tarjetas lejanas | Acércate o pide a los alumnos que levanten la tarjeta. Imprime en papel mate y evita los reflejos de ventanas y focos. |
| Pone «Modo local» | Falta pegar la URL de Firebase en **Firebase y Sala** de ese navegador. |
| El iPhone no recibe la pregunta | Comprueba que el iPhone y la pizarra usan el mismo código de sala: vuelve a escanear el QR de **Abrir vista iPhone**. |
| Cambio de ordenador | Los alumnos, las preguntas y el historial se guardan en el navegador. Exporta el listado y la evaluación antes de cambiar. |

**Privacidad:** no escribas nombres de alumnos en las preguntas. A Firebase solo llegan números de tarjeta y letras.

---

## 5. Archivos

```
cardscore/
├── index.html        Pizarra: preguntas, alumnos, tarjetas, evaluación y Firebase
├── scan.html         Mando del iPhone: escáner QR y controles
├── bancos/           Bancos de preguntas de ejemplo (TXT y JSON)
└── README.md         Esta ficha
```

Librerías externas, cargadas desde CDN: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (crear QR) y [jsQR](https://github.com/cozmo/jsQR) (leer QR).

---

© 2026 Pablo Moraga · **Licencia [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.es)**: puedes usarlo, copiarlo y adaptarlo libremente con fines educativos citando al autor, pero no venderlo ni usarlo con fines comerciales.
