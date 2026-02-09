@echo off
REM ================================================
REM Bill Recognition V2 - Démarrage TFLite Local
REM ================================================

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║ 🚀 Bill Recognition V2 - TFLite Local Mode        ║
echo ╚════════════════════════════════════════════════════╝
echo.

cd /d "C:\Users\HP\Pictures\ML\bill-recognition-v2" || exit /b 1

echo ✅ Localisation: %CD%
echo.

REM =========== VÉRIFICATIONS ===========
echo 📋 Vérifications:
echo.

REM Vérifier le modèle
if exist "assets\model.tflite" (
    for %%A in (assets\model.tflite) do (
        set "size=%%~zA"
        setlocal enabledelayedexpansion
        set /a size_mb=!size! / 1048576
        echo   ✅ Modèle TFLite: !size_mb! MB
        endlocal
    )
) else (
    echo   ❌ Modèle TFLite: MANQUANT
    goto :error
)

REM Vérifier le service local
findstr /M "predictLocalBill" "services\tfliteLocal.js" >nul 2>&1
if %errorlevel% equ 0 (
    echo   ✅ Service TFLite Local: OK
) else (
    echo   ❌ Service TFLite Local: PROBLEME
    goto :error
)

REM Vérifier node_modules
if exist "node_modules" (
    echo   ✅ Dépendances npm: Installées
) else (
    echo   ⚠️  Dépendances npm: À installer
    echo.
    echo 📦 Installation des dépendances...
    call npm install
    if %errorlevel% neq 0 (
        echo   ❌ Erreur d'installation
        goto :error
    )
    echo   ✅ Installation terminée
)

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║ 📱 Prêt à démarrer!                              ║
echo ╚════════════════════════════════════════════════════╝
echo.
echo 🎯 Commandes:
echo.
echo   npm start          → Démarrer en mode développement
echo   npm run android    → Build pour Android
echo   npm run ios        → Build pour iOS
echo   npm run web        → Lancer sur le web
echo.
echo 🔧 Options Expo au démarrage:
echo   a → Android
echo   i → iOS
echo   w → Web
echo   r → Recharger
echo   j → Débugger
echo   ? → Aide
echo.
echo ⏱️  Durée première exécution: 30-60 secondes
echo    (chargement du modèle TFLite)
echo.

REM Proposer de démarrer
echo.
choice /C YN /M "Démarrer npm start maintenant (Y/N)?"
if errorlevel 2 goto :end
if errorlevel 1 goto :start

:start
echo.
echo 🚀 Démarrage de l'app Expo...
echo.
call npm start
goto :end

:error
echo.
echo ❌ Erreur! Vérifiez l'installation.
pause
exit /b 1

:end
echo.
echo ✅ Fait!
pause
