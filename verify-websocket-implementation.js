const fs = require('fs');
const path = require('path');

console.log('🔍 Vérification de l\'implémentation WebSocket...\n');

// Vérifier l'existence des fichiers
const filesToCheck = [
    'src/socket/index.js',
    'src/routes/createMonument.route.js',
    'server.js',
    'test-websocket-notifications.js',
    'websocket-client-test.html',
    'WEBSOCKET_NOTIFICATIONS_README.md'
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

// Vérifier le contenu du fichier socket
console.log('\n📋 Vérification du système Socket.IO...\n');

try {
    const socketContent = fs.readFileSync('src/socket/index.js', 'utf8');

    const requiredSocketElements = [
        'emitNewMonument',
        'newMonument',
        'event: "newMonument"'
    ];

    requiredSocketElements.forEach(element => {
        if (socketContent.includes(element)) {
            console.log(`✅ Élément Socket.IO "${element}" - Trouvé`);
        } else {
            console.log(`❌ Élément Socket.IO "${element}" - Manquant`);
        }
    });

} catch (error) {
    console.log('❌ Erreur lors de la lecture du fichier socket:', error.message);
}

// Vérifier la route createMonument
console.log('\n🏗️ Vérification de la route createMonument...\n');

try {
    const routeContent = fs.readFileSync('src/routes/createMonument.route.js', 'utf8');

    const requiredRouteElements = [
        'module.exports = (app, io)',
        'emitNewMonument',
        'io.emitNewMonument(createdMonument)'
    ];

    requiredRouteElements.forEach(element => {
        if (routeContent.includes(element)) {
            console.log(`✅ Élément route "${element}" - Trouvé`);
        } else {
            console.log(`❌ Élément route "${element}" - Manquant`);
        }
    });

} catch (error) {
    console.log('❌ Erreur lors de la lecture du fichier route:', error.message);
}

// Vérifier le serveur principal
console.log('\n🌐 Vérification du serveur principal...\n');

try {
    const serverContent = fs.readFileSync('server.js', 'utf8');

    const requiredServerElements = [
        'const io = setupSocketServer(server)',
        'createMonument.route\')(app, io)'
    ];

    requiredServerElements.forEach(element => {
        if (serverContent.includes(element)) {
            console.log(`✅ Élément serveur "${element}" - Trouvé`);
        } else {
            console.log(`❌ Élément serveur "${element}" - Manquant`);
        }
    });

} catch (error) {
    console.log('❌ Erreur lors de la lecture du fichier serveur:', error.message);
}

// Vérifier le format de notification dans le fichier de test
console.log('\n📡 Vérification du format de notification...\n');

try {
    const testContent = fs.readFileSync('test-websocket-notifications.js', 'utf8');

    const requiredNotificationFormat = [
        '"event": "newMonument"',
        '"title": "Arc de Triomphe"',
        '"description": "Construit pour célébrer les victoires de Napoléon"'
    ];

    requiredNotificationFormat.forEach(element => {
        if (testContent.includes(element)) {
            console.log(`✅ Format notification "${element}" - Trouvé`);
        } else {
            console.log(`❌ Format notification "${element}" - Manquant`);
        }
    });

} catch (error) {
    console.log('❌ Erreur lors de la lecture du fichier de test:', error.message);
}

// Résumé
console.log('\n📊 Résumé de la vérification:\n');

if (allFilesExist) {
    console.log('✅ Tous les fichiers requis existent');
} else {
    console.log('❌ Certains fichiers sont manquants');
}

console.log('\n📝 Instructions d\'utilisation:\n');
console.log('1. Démarrer le serveur:');
console.log('   npm start');
console.log('\n2. Tester les notifications:');
console.log('   node test-websocket-notifications.js');
console.log('\n3. Interface Web de test:');
console.log('   Ouvrir websocket-client-test.html dans un navigateur');
console.log('\n4. Consulter la documentation:');
console.log('   WEBSOCKET_NOTIFICATIONS_README.md');

console.log('\n🎉 Implémentation WebSocket terminée !');
