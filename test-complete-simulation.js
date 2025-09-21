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

console.log('🚀 Simulation complète des tests Favoris + Notifications WebSocket\n');

// Fonction pour créer des monuments de test
async function createTestMonuments() {
    console.log('📝 Création des monuments de test...\n');

    const monuments = [
        {
            title: "Tour Eiffel",
            country: "France",
            city: "Paris",
            buildYear: 1889,
            picture: "tour-eiffel.jpg",
            description: "Tour emblématique de Paris construite pour l'Exposition universelle"
        },
        {
            title: "Arc de Triomphe",
            country: "France",
            city: "Paris",
            buildYear: 1806,
            picture: "arc-de-triomphe.jpg",
            description: "Construit pour célébrer les victoires de Napoléon Bonaparte"
        },
        {
            title: "Statue de la Liberté",
            country: "États-Unis",
            city: "New York",
            buildYear: 1886,
            picture: "statue-liberte.jpg",
            description: "Symbole de liberté offert par la France aux États-Unis"
        }
    ];

    const createdMonuments = [];

    for (const monument of monuments) {
        try {
            const response = await api.post('/monuments', { monument });
            createdMonuments.push(response.data.data);
            console.log(`✅ Monument créé: ${response.data.data.title} (ID: ${response.data.data.id})`);
        } catch (error) {
            console.log(`❌ Erreur création monument ${monument.title}:`, error.response?.data || error.message);
        }
    }

    return createdMonuments;
}

// Fonction pour tester les favoris
async function testFavorites(monumentId) {
    console.log(`\n🧪 Test des favoris pour le monument ID ${monumentId}...\n`);

    const userId = '1';

    try {
        // 1. Consulter les favoris (vide)
        console.log('1️⃣ Consultation des favoris (vide):');
        const getResponse1 = await axios.get('/favorites', {
            headers: { 'user-id': userId }
        });
        console.log(`   📭 Favoris trouvés: ${getResponse1.data.data.length}`);

        // 2. Ajouter aux favoris
        console.log('2️⃣ Ajout aux favoris:');
        const postResponse = await axios.post(`/favorites/${monumentId}`, {}, {
            headers: { 'user-id': userId }
        });
        console.log(`   ✅ Monument ajouté: ${postResponse.data.data.monument.title}`);

        // 3. Consulter les favoris (avec un favori)
        console.log('3️⃣ Consultation des favoris (avec un favori):');
        const getResponse2 = await axios.get('/favorites', {
            headers: { 'user-id': userId }
        });
        console.log(`   📋 Favoris trouvés: ${getResponse2.data.data.length}`);

        // 4. Tester le doublon (devrait échouer)
        console.log('4️⃣ Test du doublon (devrait échouer):');
        try {
            await axios.post(`/favorites/${monumentId}`, {}, {
                headers: { 'user-id': userId }
            });
            console.log('   ❌ Le doublon aurait dû être rejeté');
        } catch (error) {
            if (error.response?.status === 400) {
                console.log('   ✅ Doublon correctement rejeté avec erreur 400');
            } else {
                console.log('   ❌ Erreur inattendue:', error.response?.data || error.message);
            }
        }

        // 5. Supprimer des favoris
        console.log('5️⃣ Suppression des favoris:');
        const deleteResponse = await axios.delete(`/favorites/${monumentId}`, {
            headers: { 'user-id': userId }
        });
        console.log('   ✅ Monument retiré des favoris');

        // 6. Consulter les favoris (vide à nouveau)
        console.log('6️⃣ Consultation des favoris (vide à nouveau):');
        const getResponse3 = await axios.get('/favorites', {
            headers: { 'user-id': userId }
        });
        console.log(`   📭 Favoris trouvés: ${getResponse3.data.data.length}`);

        console.log('✅ Tests des favoris terminés avec succès\n');

    } catch (error) {
        console.log('❌ Erreur lors des tests de favoris:', error.response?.data || error.message);
    }
}

// Fonction pour tester les notifications WebSocket
async function testWebSocketNotifications() {
    console.log('📡 Test des notifications WebSocket...\n');

    return new Promise((resolve) => {
        // Créer un client Socket.IO
        const socket = io(SERVER_URL, {
            auth: {
                token: 'test-token'
            }
        });

        let notificationReceived = false;

        socket.on('connect', () => {
            console.log('✅ Client WebSocket connecté au serveur');

            // Créer un monument pour déclencher la notification
            setTimeout(async () => {
                try {
                    console.log('📤 Création d\'un monument pour tester les notifications...');

                    const newMonument = {
                        monument: {
                            title: "Colisée",
                            country: "Italie",
                            city: "Rome",
                            buildYear: 80,
                            picture: "colisee.jpg",
                            description: "Amphithéâtre romain antique, l'un des monuments les plus célèbres au monde"
                        }
                    };

                    const response = await api.post('/monuments', newMonument);
                    console.log(`✅ Monument créé: ${response.data.data.title}`);

                    // Attendre la notification
                    console.log('⏳ Attente de la notification WebSocket (5 secondes)...');

                } catch (error) {
                    console.log('❌ Erreur création monument:', error.response?.data || error.message);
                }
            }, 1000);
        });

        socket.on('newMonument', (notification) => {
            console.log('\n🔔 NOTIFICATION WEBSOCKET REÇUE !');
            console.log('📨 Format de la notification:');
            console.log(JSON.stringify(notification, null, 2));

            // Vérifier le format
            if (notification.event === 'newMonument' &&
                notification.data &&
                notification.data.id &&
                notification.data.title &&
                notification.data.description &&
                notification.data.createdAt) {
                console.log('✅ Format de notification correct');
                notificationReceived = true;
            } else {
                console.log('❌ Format de notification incorrect');
            }

            // Fermer le test
            setTimeout(() => {
                socket.disconnect();
                resolve(notificationReceived);
            }, 1000);
        });

        socket.on('connect_error', (error) => {
            console.log('❌ Erreur de connexion WebSocket:', error.message);
            resolve(false);
        });

        // Timeout de sécurité
        setTimeout(() => {
            if (!notificationReceived) {
                console.log('⏰ Timeout: Aucune notification reçue');
                socket.disconnect();
                resolve(false);
            }
        }, 8000);
    });
}

// Fonction principale
async function runCompleteSimulation() {
    console.log('🎯 SIMULATION COMPLÈTE - FAVORIS + NOTIFICATIONS WEBSOCKET\n');
    console.log('='.repeat(60));

    try {
        // 1. Créer des monuments de test
        const monuments = await createTestMonuments();

        if (monuments.length === 0) {
            console.log('❌ Aucun monument créé, arrêt des tests');
            return;
        }

        // 2. Tester les favoris avec le premier monument
        await testFavorites(monuments[0].id);

        // 3. Tester les notifications WebSocket
        const notificationSuccess = await testWebSocketNotifications();

        // 4. Résumé final
        console.log('\n' + '='.repeat(60));
        console.log('📊 RÉSUMÉ DE LA SIMULATION\n');

        console.log('✅ Monuments créés:', monuments.length);
        monuments.forEach(m => console.log(`   - ${m.title} (ID: ${m.id})`));

        if (notificationSuccess) {
            console.log('✅ Notifications WebSocket: FONCTIONNELLES');
        } else {
            console.log('❌ Notifications WebSocket: PROBLÈME DÉTECTÉ');
        }

        console.log('\n🎉 Simulation terminée !');
        console.log('\n💡 Instructions pour les tests manuels:');
        console.log('1. Importez les collections Postman:');
        console.log('   - postman-favorites-tests.json');
        console.log('   - postman-websocket-tests.json');
        console.log('2. Ouvrez websocket-client-test.html dans un navigateur');
        console.log('3. Exécutez les requêtes dans l\'ordre indiqué');

    } catch (error) {
        console.log('❌ Erreur lors de la simulation:', error.message);
    }
}

// Exécuter la simulation
if (require.main === module) {
    runCompleteSimulation().catch(console.error);
}

module.exports = {
    createTestMonuments,
    testFavorites,
    testWebSocketNotifications,
    runCompleteSimulation
};
