const axios = require('axios');

// Configuration de base
const BASE_URL = 'http://localhost:3000/api/favorites';
const USER_ID = '1'; // ID de l'utilisateur pour les tests

// Configuration axios avec l'header d'authentification
const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'user-id': USER_ID,
        'Content-Type': 'application/json'
    }
});

// Fonction pour tester l'ajout d'un favori
async function testAddFavorite(monumentId) {
    try {
        console.log(`\n🧪 Test: Ajouter le monument ${monumentId} aux favoris`);
        const response = await api.post(`/${monumentId}`);
        console.log('✅ Succès:', response.data);
        return response.data;
    } catch (error) {
        if (error.response) {
            console.log(`❌ Erreur ${error.response.status}:`, error.response.data);
        } else {
            console.log('❌ Erreur réseau:', error.message);
        }
        return null;
    }
}

// Fonction pour tester la récupération des favoris
async function testGetFavorites() {
    try {
        console.log('\n🧪 Test: Récupérer la liste des favoris');
        const response = await api.get('/');
        console.log('✅ Succès:', response.data);
        return response.data;
    } catch (error) {
        if (error.response) {
            console.log(`❌ Erreur ${error.response.status}:`, error.response.data);
        } else {
            console.log('❌ Erreur réseau:', error.message);
        }
        return null;
    }
}

// Fonction pour tester la suppression d'un favori
async function testRemoveFavorite(monumentId) {
    try {
        console.log(`\n🧪 Test: Supprimer le monument ${monumentId} des favoris`);
        const response = await api.delete(`/${monumentId}`);
        console.log('✅ Succès:', response.data);
        return response.data;
    } catch (error) {
        if (error.response) {
            console.log(`❌ Erreur ${error.response.status}:`, error.response.data);
        } else {
            console.log('❌ Erreur réseau:', error.message);
        }
        return null;
    }
}

// Fonction pour tester le doublon (devrait retourner 400)
async function testDuplicateFavorite(monumentId) {
    try {
        console.log(`\n🧪 Test: Tenter d'ajouter deux fois le même monument ${monumentId} (devrait échouer)`);
        const response = await api.post(`/${monumentId}`);
        console.log('❌ Échec: Le doublon aurait dû être rejeté');
        return response.data;
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log('✅ Succès: Doublon correctement rejeté avec erreur 400');
            console.log('Message:', error.response.data);
        } else {
            console.log('❌ Échec: Le doublon n\'a pas été géré correctement');
        }
        return null;
    }
}

// Fonction principale de test
async function runTests() {
    console.log('🚀 Démarrage des tests de l\'API Favoris\n');

    // Test 1: Récupérer les favoris (liste vide au départ)
    await testGetFavorites();

    // Test 2: Ajouter un favori (monument ID 1)
    await testAddFavorite(1);

    // Test 3: Ajouter un autre favori (monument ID 2)
    await testAddFavorite(2);

    // Test 4: Récupérer les favoris (devrait maintenant en avoir 2)
    await testGetFavorites();

    // Test 5: Tenter d'ajouter un doublon (devrait échouer)
    await testDuplicateFavorite(1);

    // Test 6: Supprimer un favori
    await testRemoveFavorite(1);

    // Test 7: Récupérer les favoris (devrait maintenant n'en avoir qu'1)
    await testGetFavorites();

    // Test 8: Tenter de supprimer un favori qui n'existe pas
    await testRemoveFavorite(999);

    console.log('\n🏁 Tests terminés');
}

// Exécuter les tests si le fichier est appelé directement
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = {
    testAddFavorite,
    testGetFavorites,
    testRemoveFavorite,
    testDuplicateFavorite,
    runTests
};
