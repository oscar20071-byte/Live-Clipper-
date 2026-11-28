@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js no esta instalado o no esta en PATH.
  echo Instala Node.js LTS y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo FFmpeg no esta en PATH. Instala FFmpeg y agrega su carpeta bin al PATH de Windows.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Instalando dependencias por primera vez...
  call npm install
  if errorlevel 1 (
    echo npm install fallo.
    pause
    exit /b 1
  )
)
if not exist clips mkdir clips
set CLIP_DIR=%CD%\clips
set PORT=8080
set HOST=127.0.0.1
set HLS_URL=
echo.
set /p HLS_URL=Pega URL directa HLS autorizada (deja vacio para desactivar LIVE):
echo.
echo.
echo Live Clipper API iniciando en http://localhost:8080
echo Deja esta ventana abierta mientras usas la app.
echo.
call npm start
pause
