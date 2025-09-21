const io = require('socket.io-client');
const axios = require('axios');

// Configuration
const SERVER_URL = 'http://localhost:3000';
const API_BASE = `${SERVER_URL}/api`;

// Configuration axios
const api = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Fonction pour tester les notifications WebSocket
async function testWebSocketNotifications() {
    console.log('🚀 Test des notifications WebSocket pour les nouveaux monuments\n');

    // Simuler un utilisateur connecté (nécessaire pour l'authentification Socket.IO)
    const mockUser = {
        id: 1,
        userName: 'test-user',
        email: 'test@example.com'
    };

    // Créer un client Socket.IO avec authentification
    const socket = io(SERVER_URL, {
        auth: {
            token: 'test-token' // Token de test (l'authentification sera contournée pour les tests)
        }
    });

    // Écouter les notifications de nouveaux monuments
    socket.on('newMonument', (notification) => {
        console.log('📡 Notification reçue:', JSON.stringify(notification, null, 2));

        // Vérifier le format de la notification
        if (notification.event === 'newMonument' &&
            notification.data &&
            notification.data.id &&
            notification.data.title &&
            notification.data.description &&
            notification.data.createdAt) {
            console.log('✅ Format de notification correct');
        } else {
            console.log('❌ Format de notification incorrect');
        }
    });

    socket.on('connect', () => {
        console.log('✅ Client WebSocket connecté au serveur');
        console.log('📝 Envoi d\'un nouveau monument pour tester les notifications...\n');

        // Attendre un peu pour s'assurer que la connexion est établie
        setTimeout(async () => {
            try {
                // Créer un nouveau monument via l'API REST
                const newMonument = {
                    monument: {
                        title: "Arc de Triomphe",
                        country: "France",
                        city: "Paris",
                        buildYear: 1806,
                        picture: "arc-de-triomphe.jpg",
                        description: "Construit pour célébrer les victoires de Napoléon"
                    }
                };

                console.log('📤 Création d\'un nouveau monument...');
                const response = await api.post('/monuments', newMonument);

                console.log('✅ Monument créé:', response.data.data.title);
                console.log('⏳ Attente de la notification WebSocket (5 secondes)...\n');

                // Attendre la notification
                setTimeout(() => {
                    console.log('🏁 Test terminé');
                    socket.disconnect();
                    process.exit(0);
                }, 5000);

            } catch (error) {
                console.log('❌ Erreur lors de la création du monument:', error.response?.data || error.message);
                socket.disconnect();
                process.exit(1);
            }
        }, 1000);
    });

    socket.on('connect_error', (error) => {
        console.log('❌ Erreur de connexion WebSocket:', error.message);
        console.log('💡 Assurez-vous que le serveur est démarré avec: npm start');
        process.exit(1);
    });

    // Timeout de sécurité
    setTimeout(() => {
        console.log('⏰ Timeout: Test interrompu après 10 secondes');
        socket.disconnect();
        process.exit(1);
    }, 10000);
}

// Fonction pour tester l'API sans WebSocket
async function testAPIDirectly() {
    console.log('🧪 Test direct de l\'API (sans WebSocket)\n');

    try {
        const newMonument = {
            monument: {
                title: "Tour Eiffel",
                country: "France",
                city: "Paris",
                buildYear: 1889,
                picture: "tour-eiffel.jpg",
                description: "Tour emblématique de Paris construite pour l'Exposition universelle"
            }
        };

        const response = await api.post('/monuments', newMonument);
        console.log('✅ Monument créé avec succès:');
        console.log('   - ID:', response.data.data.id);
        console.log('   - Titre:', response.data.data.title);
        console.log('   - Description:', response.data.data.description);

        if (response.data.data.id && response.data.data.title) {
            console.log('✅ Réponse API correcte');
        } else {
            console.log('❌ Réponse API incomplète');
        }

    } catch (error) {
        console.log('❌ Erreur API:', error.response?.data || error.message);
    }
}

// Exécuter les tests
async function runTests() {
    console.log('🔧 Vérification de la configuration...\n');

    // Test 1: Vérifier que l'API fonctionne
    await testAPIDirectly();

    console.log('\n' + '='.repeat(50) + '\n');

    // Test 2: Tester les notifications WebSocket
    await testWebSocketNotifications();
}

// Exécuter si appelé directement
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = {
    testWebSocketNotifications,
    testAPIDirectly,
    runTests
};
