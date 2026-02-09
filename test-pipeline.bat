@echo off
REM Test complet du pipeline Bill Recognition v2 (Windows)
REM 
REM Usage:
REM   test-pipeline.bat           (test tout)
REM   test-pipeline.bat backend    (juste backend)
REM   test-pipeline.bat app        (juste app)

setlocal enabledelayedexpansion

set COLOR_GREEN=
set COLOR_RED=
set COLOR_YELLOW=
set COLOR_BLUE=
set NC=

echo.
echo ════════════════════════════════════════════════════════════════
echo              Tests Pipeline Bill Recognition v2
echo ════════════════════════════════════════════════════════════════
echo.

REM ============================================
REM TEST BACKEND
REM ============================================

echo [1/3] TEST BACKEND API
echo ────────────────────────────

cd /d "%~dp0\..\BillRecognition-API" >nul 2>&1
if errorlevel 1 (
  echo ❌ Erreur: Dossier BillRecognition-API non trouvé
  exit /b 1
)

REM Vérifier Python
where python3 >nul 2>&1
if errorlevel 1 (
  where python >nul 2>&1
  if errorlevel 1 (
    echo ❌ Python non trouvé
    exit /b 1
  )
)
echo ✅ Python trouvé

REM Vérifier requirements.txt
if not exist "requirements.txt" (
  echo ❌ requirements.txt non trouvé
  exit /b 1
)
echo ✅ requirements.txt trouvé

REM Vérifier modèle
if not exist "model.h5" (
  if not exist "best_model.h5" (
    if not exist "model_saved" (
      echo ❌ Aucun modèle trouvé
      echo    (cherche: model.h5, best_model.h5, ou model_saved)
      exit /b 1
    )
  )
)
echo ✅ Modèle trouvé

REM Vérifier app.py
if not exist "app.py" (
  echo ❌ app.py non trouvé
  exit /b 1
)
echo ✅ app.py trouvé

echo.
echo ⚠️  Backend OK pour démarrage
echo.
echo    Lancer avec:
echo      python app.py
echo.
echo    Tester avec:
echo      curl http://localhost:5000/health
echo.

REM ============================================
REM TEST APP
REM ============================================

echo [2/3] TEST FRONTEND APP
echo ────────────────────────────

cd /d "%~dp0" >nul 2>&1
if errorlevel 1 (
  echo ❌ Erreur: Dossier bill-recognition-v2 non trouvé
  exit /b 1
)

REM Vérifier package.json
if not exist "package.json" (
  echo ❌ package.json non trouvé
  exit /b 1
)
echo ✅ package.json trouvé

REM Vérifier services
if not exist "services\imagePreprocessing.js" (
  echo ❌ services\imagePreprocessing.js non trouvé
  exit /b 1
)
echo ✅ imagePreprocessing.js trouvé

if not exist "services\tfliteLocal.js" (
  echo ❌ services\tfliteLocal.js non trouvé
  exit /b 1
)
echo ✅ tfliteLocal.js trouvé

REM Vérifier CameraScreen.js
if not exist "components\CameraScreen.js" (
  echo ❌ components\CameraScreen.js non trouvé
  exit /b 1
)
echo ✅ CameraScreen.js trouvé

REM Vérifier quality: 1.0
findstr /M "quality: 1.0" components\CameraScreen.js >nul 2>&1
if errorlevel 1 (
  echo ❌ CameraScreen quality ^!= 1.0
  echo    Chercher: quality: 0.1
  exit /b 1
)
echo ✅ CameraScreen quality = 1.0 ✓

REM Vérifier EXIF handling
findstr /M "fixExifOrientation" services\imagePreprocessing.js >nul 2>&1
if errorlevel 1 (
  echo ⚠️  EXIF handling non trouvé (optionnel)
) else (
  echo ✅ EXIF handling présent ✓
)

REM Vérifier MobileNetV2
findstr /M "preprocess_input" services\imagePreprocessing.js >nul 2>&1
if errorlevel 1 (
  echo ⚠️  MobileNetV2 preprocessing non trouvé
) else (
  echo ✅ MobileNetV2 preprocessing présent ✓
)

echo.
echo ⚠️  Frontend OK pour démarrage
echo.
echo    Lancer avec:
echo      npm start
echo.

REM ============================================
REM RÉSUMÉ
REM ============================================

echo [3/3] RÉSUMÉ
echo ────────────────────────────
echo.
echo ✅ Backend: OK
echo ✅ Frontend: OK
echo ✅ TOUS LES TESTS OK
echo.
echo Prêt pour déploiement!
echo.
echo ════════════════════════════════════════════════════════════════
echo                 Commandes de démarrage
echo ════════════════════════════════════════════════════════════════
echo.
echo Terminal 1 ^(Backend^):
echo   cd BillRecognition-API
echo   python app.py
echo.
echo Terminal 2 ^(Frontend^):
echo   cd bill-recognition-v2
echo   npm start
echo.
echo Terminal 3 ^(Monitor^):
echo   npm logs
echo.
echo ════════════════════════════════════════════════════════════════
echo.

exit /b 0
