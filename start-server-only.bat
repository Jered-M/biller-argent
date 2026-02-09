@echo off
REM Script pour démarrer uniquement le serveur local

echo ========================================
echo  SERVEUR LOCAL - MODE 100%% OFFLINE
echo ========================================
echo.

REM Vérifier Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Python non installe
    pause
    exit /b 1
)

echo [1/2] Installation des dependances...
cd server
python -m pip install -r requirements.txt --quiet
cd ..
echo      OK
echo.

echo [2/2] Demarrage du serveur...
echo.
echo ========================================
echo  URL: http://localhost:5000
echo  Mode: 100%% HORS LIGNE
echo  Appuyez sur Ctrl+C pour arreter
echo ========================================
echo.

python server\local_server.py

pause
