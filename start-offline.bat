@echo off
REM Script de démarrage pour bill-recognition-v2 - Mode 100% HORS LIGNE
REM Ce script démarre le serveur local ET l'application Expo

echo ========================================
echo  BILL RECOGNITION V2 - MODE OFFLINE
echo ========================================
echo.

REM Vérifier si Python est installé
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Python n'est pas installé ou pas dans le PATH
    echo Veuillez installer Python depuis https://www.python.org/
    pause
    exit /b 1
)

echo [1/4] Verification Python... OK
echo.

REM Vérifier si les dépendances Python sont installées
echo [2/4] Installation des dependances Python...
cd server
python -m pip install -r requirements.txt --quiet
if %errorlevel% neq 0 (
    echo [ERREUR] Impossible d'installer les dependances Python
    pause
    exit /b 1
)
cd ..
echo      Dependances Python... OK
echo.

REM Démarrer le serveur local en arrière-plan
echo [3/4] Demarrage du serveur local (localhost:5000)...
start "Serveur Local - Bill Recognition" python server\local_server.py
timeout /t 3 /nobreak >nul
echo      Serveur local... OK
echo.

REM Démarrer Expo
echo [4/4] Demarrage de l'application Expo...
echo.
echo ========================================
echo  SERVEUR LOCAL: http://localhost:5000
echo  MODE: 100%% HORS LIGNE (pas d'internet)
echo ========================================
echo.

npm start

REM Si Expo s'arrête, arrêter aussi le serveur
echo.
echo Arret du serveur local...
taskkill /FI "WINDOWTITLE eq Serveur Local - Bill Recognition*" /T /F >nul 2>&1
echo.
echo Application fermee.
pause
