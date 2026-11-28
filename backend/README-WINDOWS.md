# Live Clipper — guía Windows (gratis)

## Iniciar el backend
1. Instala Node.js y FFmpeg.
2. Agrega FFmpeg `bin` a PATH de Windows.
3. Descarga/clona el repositorio y entra en `backend`.
4. Ejecuta `start-backend-windows.bat`.
5. Mantén la ventana abierta; la web usa `http://localhost:8080`.

## Exportar varios momentos
En la web: carga un archivo de video, pulsa **Detectar momentos**, revisa las sugerencias y después **Exportar todos los momentos en 9:16**. El detector es local y heurístico (picos de volumen); no entiende el contexto de lo que se dice. Revisa cada clip antes de publicar. La exportación va en cola secuencial para no saturar el equipo.

## Privacidad y límites
Los videos seleccionados se suben al backend local de tu PC para exportar MP4. No se envían a un servicio externo de transcripción. El sitio de GitHub Pages no puede capturar arbitrariamente cualquier URL LIVE; usa solo entradas de streaming compatibles que controles o para las que tengas autorización. No se salta DRM, restricciones ni controles de acceso.
