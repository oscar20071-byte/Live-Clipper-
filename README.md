# Live Clipper V2

Prototipo web gratuito para revisar y crear clips a partir de archivos de video que el usuario tenga permiso de editar.

## Funciones V2
- Importar video local y previsualizarlo.
- Recorte manual por segundos.
- Analizador de audio local: sugiere hasta 8 segmentos con picos de volumen (heurística; no entiende la conversación y puede omitir momentos).
- Seleccionar una sugerencia y cargar sus tiempos en el editor.
- Crear y descargar clips WebM desde el navegador compatible.
- Escribir un texto de subtítulo y descargarlo como archivo SRT independiente.
- PWA, interfaz móvil y modo sin servidor para la parte local.

## Limitaciones actuales
- El campo de enlace LIVE solo recibe el URL; no captura ni procesa transmisiones.
- No genera transcripción ni subtítulos automáticos por voz. El SRT es texto manual.
- El recorte se realiza localmente y el formato de salida WebM depende de las capacidades del navegador.
- La detección de momentos se basa en volumen de audio, no en contenido, emoción o contexto.

## LIVE desde enlaces
La captura real de LIVE necesita un servidor de procesamiento, fuente compatible, permisos para reutilizar el contenido y una implementación de backend segura. No se debe intentar eludir controles de acceso ni descargar contenido privado.

## Publicación
En GitHub: Settings → Pages → Deploy from a branch → main → /(root) → Save.
