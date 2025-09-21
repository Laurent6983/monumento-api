#!/bin/bash

echo "🚀 Démarrage rapide des tests - Monumento API"
echo "=============================================="

# Vérifier si le serveur tourne
echo "📡 Vérification du serveur..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Serveur déjà démarré"
else
    echo "❌ Serveur non démarré. Démarrez-le avec: npm start"
    exit 1
fi

echo ""
echo "🧪 Options de test disponibles:"
echo "1. Test automatisé complet (simulation favoris + WebSocket)"
echo "2. Test des favoris uniquement"
echo "3. Test des notifications WebSocket uniquement"
echo "4. Interface Web de test"
echo "5. Collections Postman"
echo ""

read -p "Choisissez une option (1-5): " choice

case $choice in
    1)
        echo "🎯 Lancement du test automatisé complet..."
        node test-complete-simulation.js
        ;;
    2)
        echo "🧪 Lancement des tests de favoris..."
        node test-favorites-api.js
        ;;
    3)
        echo "📡 Lancement des tests WebSocket..."
        node test-websocket-notifications.js
        ;;
    4)
        echo "🌐 Ouverture de l'interface Web de test..."
        echo "📝 Ouvrez websocket-client-test.html dans votre navigateur"
        echo "🔗 URL: file://$(pwd)/websocket-client-test.html"
        ;;
    5)
        echo "📮 Collections Postman disponibles:"
        echo "   - postman-favorites-tests.json"
        echo "   - postman-websocket-tests.json"
        echo ""
        echo "💡 Importez ces fichiers dans Postman ou Thunder Client"
        echo "📖 Consultez TESTING_GUIDE.md pour les instructions détaillées"
        ;;
    *)
        echo "❌ Option invalide"
        exit 1
        ;;
esac

echo ""
echo "📖 Pour plus d'informations, consultez TESTING_GUIDE.md"
