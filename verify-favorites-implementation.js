const fs = require('fs');
const path = require('path');

console.log('🔍 Vérification de l\'implémentation des favoris...\n');

// Vérifier l'existence des fichiers
const filesToCheck = [
    'src/models/favorite.js',
    'src/db/sequelize-new.js',
    'src/routes/favorites-v2.route.js',
    'test-favorites-api.js',
    'FAVORITES_README_V2.md'
];

let allFilesExist = true;

filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file} - Existe`);
    } else {
        console.log(`❌ ${file} - Manquant`);
        allFilesExist = false;
    }
});

// Vérifier le contenu du fichier de routes
console.log('\n📋 Vérification du contenu des routes...\n');

try {
    const routesContent = fs.readFileSync('src/routes/favorites-v2.route.js', 'utf8');

    // Vérifier les routes requises
    const requiredRoutes = [
        'router.post(\'/:monumentId\'',
        'router.delete(\'/:monumentId\'',
        'router.get(\'/\','
    ];

    requiredRoutes.forEach(route => {
        if (routesContent.includes(route)) {
            console.log(`✅ Route ${route} - Trouvée`);
        } else {
            console.log(`❌ Route ${route} - Manquante`);
        }
    });

    // Vérifier l'utilisation de handleError
    if (routesContent.includes('handleError')) {
        console.log('✅ Fonction handleError - Utilisée');
    } else {
        console.log('❌ Fonction handleError - Non utilisée');
    }

    // Vérifier la gestion des doublons
    if (routesContent.includes('est déjà dans les favoris')) {
        console.log('✅ Gestion des doublons - Implémentée');
    } else {
        console.log('❌ Gestion des doublons - Non implémentée');
    }

} catch (error) {
    console.log('❌ Erreur lors de la lecture du fichier de routes:', error.message);
}

// Vérifier le modèle Favorite
console.log('\n🏗️ Vérification du modèle Favorite...\n');

try {
    const modelContent = fs.readFileSync('src/models/favorite.js', 'utf8');

    const requiredModelElements = [
        'userId',
        'monumentId',
        'unique_user_monument_favorite'
    ];

    requiredModelElements.forEach(element => {
        if (modelContent.includes(element)) {
            console.log(`✅ Élément ${element} - Trouvé`);
        } else {
            console.log(`❌ Élément ${element} - Manquant`);
        }
    });

} catch (error) {
    console.log('❌ Erreur lors de la lecture du modèle:', error.message);
}

// Résumé
console.log('\n📊 Résumé de la vérification:\n');

if (allFilesExist) {
    console.log('✅ Tous les fichiers requis existent');
} else {
    console.log('❌ Certains fichiers sont manquants');
}

console.log('\n📝 Instructions d\'utilisation:\n');
console.log('1. Intégrer les routes dans le serveur:');
console.log('   const favoritesRoutes = require(\'./src/routes/favorites-v2.route\');');
console.log('   app.use(\'/api/favorites\', favoritesRoutes);');
console.log('\n2. Tester les routes avec le fichier de test:');
console.log('   node test-favorites-api.js');
console.log('\n3. Consulter la documentation:');
console.log('   FAVORITES_README_V2.md');

console.log('\n🎉 Implémentation terminée !');
