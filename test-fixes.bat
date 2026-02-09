@echo off
REM Script de test rapide pour bill-recognition-v2 (Windows)
REM Vérifie que les fixes sont appliqués

setlocal enabledelayedexpansion

echo 🧪 [TEST] Verification des fixes bill-recognition-v2
echo ===============================================
echo.

REM Test 1: Vérifier que tfliteLocal.js a le fix Blob
echo 📋 Test 1: Verifier le fix FormData vers Blob...
findstr /M "uriToBlob" services\tfliteLocal.js >nul
if %errorlevel%==0 (
    echo ✅ Fonction uriToBlob trouvee
) else (
    echo ❌ Fonction uriToBlob NOT found
    exit /b 1
)

REM Test 2: Vérifier que FormData n'a plus l'objet uri
echo.
echo 📋 Test 2: Verifier que l'ancien format n'existe plus...
findstr /M "uri: result.uri" services\tfliteLocal.js >nul
if %errorlevel%==0 (
    echo ❌ ANCIEN FORMAT DETECTE (uri: result.uri) - Fix echoue!
    exit /b 1
) else (
    echo ✅ Ancien format supprime
)

REM Test 3: Vérifier que le nouveau format existe
echo.
echo 📋 Test 3: Verifier le nouveau format Blob...
findstr /M "formData.append('file', blob" services\tfliteLocal.js >nul
if %errorlevel%==0 (
    echo ✅ Nouveau format Blob trouve
) else (
    echo ❌ Nouveau format Blob NOT found
    exit /b 1
)

REM Test 4: Vérifier le fichier diagnostic
echo.
echo 📋 Test 4: Verifier le fichier diagnostic...
if exist "services\networkDiagnostics.js" (
    echo ✅ Fichier networkDiagnostics.js cree
) else (
    echo ❌ Fichier networkDiagnostics.js NOT found
    exit /b 1
)

REM Test 5: Vérifier le fichier troubleshooting
echo.
echo 📋 Test 5: Verifier le guide troubleshooting...
if exist "TROUBLESHOOTING_ABORTED_ERROR.md" (
    echo ✅ Fichier TROUBLESHOOTING_ABORTED_ERROR.md cree
) else (
    echo ❌ Fichier TROUBLESHOOTING_ABORTED_ERROR.md NOT found
    exit /b 1
)

echo.
echo ===============================================
echo ✅ TOUS LES TESTS REUSSIS!
echo.
echo 📚 Prochaines etapes:
echo 1. npm install (si besoin)
echo 2. expo start --clear
echo 3. Testez la prediction d'un billet
echo.

endlocal
