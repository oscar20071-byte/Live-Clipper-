# Live Clipper — guía Windows (gratis)

## Iniciar el backend
1. Instala Node.js y FFmpeg.
2. Agrega FFmpeg `bin` a PATH de Windows.
3. Descarga/clona el repositorio y entra en `backend`.
4. Ejecuta `start-backend-windows.bat`.
5. Mantén la ventana abierta; la web usa `http://localhost:8080`.

## Exportar varios momentos
En la web: carga un archivo de video, pulsa **Detectar momentos**, revisa las sugerencias y después **Exportar todos los momentos en 9:16**. El detector es local y heurístico (picos de volumen); no entiende el contexto de lo que se dice. Revisa cada clip antes de publicar. La exportación va en cola secuencial para no saturar el equipo.

## Subtítulos automáticos (Whisper.cpp)
La transcripción es local y requiere descargar Whisper.cpp y un modelo Whisper compatible:
1. Descarga una compilación de Windows de Whisper.cpp desde su página oficial de releases.
2. Descarga un modelo GGML/GGUF compatible (por ejemplo, modelo base) desde el repositorio oficial de modelos de Whisper.cpp.
3. Descomprime ambos en una carpeta local. No hace falta subirlos a GitHub.
4. Abre CMD y configura rutas para esa sesión (cambia los ejemplos por tus rutas reales):
   ```bat
   set WHISPER_BIN=C:\\tools\\whisper.cpp\\whisper-cli.exe
   set WHISPER_MODEL=C:\\tools\\whisper.cpp\\models\\ggml-base.bin
   set PATH=%PATH%;C:\\tools\\ffmpeg\\bin
   npm start
   ```
   Si el ejecutable de Whisper tiene otro nombre, usa la ruta real.
5. Comprueba `http://localhost:8080/api/status`. `whisperAvailable` debe indicar `true` (el backend confirma que hay ejecutable configurado; el modelo también debe existir).
6. En el panel **Tus clips**, pulsa **Subtítulos IA** en un clip servidor. Descarga un archivo SRT; es subtítulo separado, no queda incrustado en el video.

## Privacidad y límites
Los videos seleccionados se suben al backend local de tu PC para exportar MP4. No se envían a un servicio externo de transcripción. El sitio de GitHub Pages no puede capturar arbitrariamente cualquier URL LIVE; usa solo entradas de streaming compatibles que controles o para las que tengas autorización. No se salta DRM, restricciones ni controles de acceso.
