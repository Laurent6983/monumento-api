@echo off
echo 🚀 Démarrage rapide des tests - Monumento API
echo ==============================================

REM Vérifier si le serveur tourne
echo 📡 Vérification du serveur...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Serveur déjà démarré
) else (
    echo ❌ Serveur non démarré. Démarrez-le avec: npm start
    pause
    exit /b 1
)

echo.
echo 🧪 Options de test disponibles:
echo 1. Test automatisé complet (simulation favoris + WebSocket)
echo 2. Test des favoris uniquement
echo 3. Test des notifications WebSocket uniquement
echo 4. Interface Web de test
echo 5. Collections Postman
echo.

set /p choice="Choisissez une option (1-5): "

if "%choice%"=="1" (
    echo 🎯 Lancement du test automatisé complet...
    node test-complete-simulation.js
) else if "%choice%"=="2" (
    echo 🧪 Lancement des tests de favoris...
    node test-favorites-api.js
) else if "%choice%"=="3" (
    echo 📡 Lancement des tests WebSocket...
    node test-websocket-notifications.js
) else if "%choice%"=="4" (
    echo 🌐 Ouverture de l'interface Web de test...
    echo 📝 Ouvrez websocket-client-test.html dans votre navigateur
    echo 🔗 URL: file://%cd%/websocket-client-test.html
) else if "%choice%"=="5" (
    echo 📮 Collections Postman disponibles:
    echo    - postman-favorites-tests.json
    echo    - postman-websocket-tests.json
    echo.
    echo 💡 Importez ces fichiers dans Postman ou Thunder Client
    echo 📖 Consultez TESTING_GUIDE.md pour les instructions détaillées
) else (
    echo ❌ Option invalide
    pause
    exit /b 1
)

echo.
echo 📖 Pour plus d'informations, consultez TESTING_GUIDE.md
pause
