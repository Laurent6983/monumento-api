const fs = require('fs');
const path = require('path');

// Configuration de la base de données
const dbConfig = {
    host: 'localhost',
    port: 8889,
    database: 'monumento',
    username: 'root',
    password: 'root'
};

// Données d'exemple pour la démonstration
const sampleData = {
    users: [
        {
            id: 1,
            username: 'admin',
            email: 'admin@example.com',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
        },
        {
            id: 2,
            username: 'user1',
            email: 'user1@example.com',
            createdAt: '2024-01-02T00:00:00.000Z',
            updatedAt: '2024-01-02T00:00:00.000Z'
        }
    ],
    monuments: [
        {
            id: 1,
            title: 'Tour Eiffel',
            country: 'France',
            city: 'Paris',
            buildYear: 1889,
            picture: 'tour_eiffel.jpg',
            description: 'La Tour Eiffel est une tour de fer puddlé de 330 m de hauteur',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
        },
        {
            id: 2,
            title: 'Statue de la Liberté',
            country: 'États-Unis',
            city: 'New York',
            buildYear: 1886,
            picture: 'statue_liberte.jpg',
            description: 'La Statue de la Liberté est un monument situé à New York',
            createdAt: '2024-01-02T00:00:00.000Z',
            updatedAt: '2024-01-02T00:00:00.000Z'
        }
    ],
    anecdotes: [
        {
            id: 1,
            title: 'Construction de la Tour Eiffel',
            content: 'La Tour Eiffel a été construite pour l\'Exposition universelle de 1889',
            monument_id: 1,
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
        },
        {
            id: 2,
            title: 'Cadeau de la France',
            content: 'La Statue de la Liberté a été offerte par la France aux États-Unis',
            monument_id: 2,
            createdAt: '2024-01-02T00:00:00.000Z',
            updatedAt: '2024-01-02T00:00:00.000Z'
        }
    ],
    favorites: [
        {
            id: 1,
            userId: 1,
            monumentId: 1,
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z'
        },
        {
            id: 2,
            userId: 1,
            monumentId: 2,
            createdAt: '2024-01-02T00:00:00.000Z',
            updatedAt: '2024-01-02T00:00:00.000Z'
        },
        {
            id: 3,
            userId: 2,
            monumentId: 1,
            createdAt: '2024-01-03T00:00:00.000Z',
            updatedAt: '2024-01-03T00:00:00.000Z'
        }
    ]
};

function generateSQLExport() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `monumento-with-favorites-${timestamp}.sql`;
    const filepath = path.join(__dirname, 'database-export', filename);

    let sqlContent = `-- Export de la base de données Monumento avec table Favorite
-- Généré le: ${new Date().toISOString()}
-- Base de données: ${dbConfig.database}
-- Configuration: ${dbConfig.host}:${dbConfig.port}

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

`;

    // Générer les instructions CREATE DATABASE et USE
    sqlContent += `-- Création de la base de données
CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\`;
USE \`${dbConfig.database}\`;

`;

    // Fonction pour échapper les valeurs SQL
    function escapeSql(value) {
        if (value === null || value === undefined) return 'NULL';
        if (typeof value === 'string') {
            return `'${value.replace(/'/g, "''").replace(/\\/g, "\\\\")}'`;
        }
        if (value instanceof Date) {
            return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
        }
        return value;
    }

    // Exporter les utilisateurs
    if (sampleData.users.length > 0) {
        sqlContent += `-- Table: users
DROP TABLE IF EXISTS \`users\`;
CREATE TABLE \`users\` (
    \`id\` int NOT NULL AUTO_INCREMENT,
    \`username\` varchar(255) NOT NULL,
    \`email\` varchar(255) NOT NULL,
    \`createdAt\` datetime NOT NULL,
    \`updatedAt\` datetime NOT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`username\` (\`username\`),
    UNIQUE KEY \`email\` (\`email\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

`;

        sqlContent += `INSERT INTO \`users\` (\`id\`, \`username\`, \`email\`, \`createdAt\`, \`updatedAt\`) VALUES
`;
        const userValues = sampleData.users.map(user =>
            `(${user.id}, ${escapeSql(user.username)}, ${escapeSql(user.email)}, ${escapeSql(user.createdAt)}, ${escapeSql(user.updatedAt)})`
        );
        sqlContent += userValues.join(',\n') + ';\n\n';
    }

    // Exporter les monuments
    if (sampleData.monuments.length > 0) {
        sqlContent += `-- Table: monuments
DROP TABLE IF EXISTS \`monuments\`;
CREATE TABLE \`monuments\` (
    \`id\` int NOT NULL AUTO_INCREMENT,
    \`title\` varchar(255) NOT NULL,
    \`country\` varchar(255) NOT NULL,
    \`city\` varchar(255) NOT NULL,
    \`buildYear\` int NOT NULL,
    \`picture\` varchar(255) DEFAULT NULL,
    \`description\` text,
    \`createdAt\` datetime NOT NULL,
    \`updatedAt\` datetime NOT NULL,
    PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

`;

        sqlContent += `INSERT INTO \`monuments\` (\`id\`, \`title\`, \`country\`, \`city\`, \`buildYear\`, \`picture\`, \`description\`, \`createdAt\`, \`updatedAt\`) VALUES
`;
        const monumentValues = sampleData.monuments.map(monument =>
            `(${monument.id}, ${escapeSql(monument.title)}, ${escapeSql(monument.country)}, ${escapeSql(monument.city)}, ${monument.buildYear}, ${escapeSql(monument.picture)}, ${escapeSql(monument.description)}, ${escapeSql(monument.createdAt)}, ${escapeSql(monument.updatedAt)})`
        );
        sqlContent += monumentValues.join(',\n') + ';\n\n';
    }

    // Exporter les anecdotes
    if (sampleData.anecdotes.length > 0) {
        sqlContent += `-- Table: anecdotes
DROP TABLE IF EXISTS \`anecdotes\`;
CREATE TABLE \`anecdotes\` (
    \`id\` int NOT NULL AUTO_INCREMENT,
    \`title\` varchar(255) NOT NULL,
    \`content\` text NOT NULL,
    \`monument_id\` int NOT NULL,
    \`createdAt\` datetime NOT NULL,
    \`updatedAt\` datetime NOT NULL,
    PRIMARY KEY (\`id\`),
    KEY \`monument_id\` (\`monument_id\`),
    CONSTRAINT \`anecdotes_ibfk_1\` FOREIGN KEY (\`monument_id\`) REFERENCES \`monuments\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

`;

        sqlContent += `INSERT INTO \`anecdotes\` (\`id\`, \`title\`, \`content\`, \`monument_id\`, \`createdAt\`, \`updatedAt\`) VALUES
`;
        const anecdoteValues = sampleData.anecdotes.map(anecdote =>
            `(${anecdote.id}, ${escapeSql(anecdote.title)}, ${escapeSql(anecdote.content)}, ${anecdote.monument_id}, ${escapeSql(anecdote.createdAt)}, ${escapeSql(anecdote.updatedAt)})`
        );
        sqlContent += anecdoteValues.join(',\n') + ';\n\n';
    }

    // Exporter les favoris
    if (sampleData.favorites.length > 0) {
        sqlContent += `-- Table: favorites
DROP TABLE IF EXISTS \`favorites\`;
CREATE TABLE \`favorites\` (
    \`id\` int NOT NULL AUTO_INCREMENT,
    \`userId\` int NOT NULL,
    \`monumentId\` int NOT NULL,
    \`createdAt\` datetime NOT NULL,
    \`updatedAt\` datetime NOT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`unique_user_monument_favorite\` (\`userId\`, \`monumentId\`),
    KEY \`monumentId\` (\`monumentId\`),
    CONSTRAINT \`favorites_ibfk_1\` FOREIGN KEY (\`userId\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,
    CONSTRAINT \`favorites_ibfk_2\` FOREIGN KEY (\`monumentId\`) REFERENCES \`monuments\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

`;

        sqlContent += `INSERT INTO \`favorites\` (\`id\`, \`userId\`, \`monumentId\`, \`createdAt\`, \`updatedAt\`) VALUES
`;
        const favoriteValues = sampleData.favorites.map(favorite =>
            `(${favorite.id}, ${favorite.userId}, ${favorite.monumentId}, ${escapeSql(favorite.createdAt)}, ${escapeSql(favorite.updatedAt)})`
        );
        sqlContent += favoriteValues.join(',\n') + ';\n\n';
    }

    sqlContent += `COMMIT;\n`;

    // Créer le dossier d'export s'il n'existe pas
    const exportDir = path.join(__dirname, 'database-export');
    if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
    }

    // Écrire le fichier
    fs.writeFileSync(filepath, sqlContent, 'utf8');

    return { filepath, filename };
}

function main() {
    console.log('🚀 Génération du fichier SQL d\'export avec table Favorite pour phpMyAdmin...\n');

    try {
        const { filepath, filename } = generateSQLExport();

        console.log('✅ Export SQL avec table Favorite généré avec succès !');
        console.log(`📁 Fichier créé: ${filepath}`);
        console.log(`📊 Taille du fichier: ${(fs.statSync(filepath).size / 1024).toFixed(2)} KB\n`);

        console.log('📋 Instructions pour importer dans phpMyAdmin:');
        console.log('1. Installez XAMPP ou un serveur MySQL avec phpMyAdmin');
        console.log('2. Démarrez MySQL et Apache');
        console.log('3. Ouvrez phpMyAdmin dans votre navigateur (généralement http://localhost/phpmyadmin)');
        console.log('4. Créez une nouvelle base de données nommée "monumento"');
        console.log('5. Allez dans l\'onglet "Importer"');
        console.log(`6. Choisissez le fichier: ${filename}`);
        console.log('7. Cliquez sur "Exécuter"\n');

        console.log('💡 Alternative: Vous pouvez aussi utiliser Docker:');
        console.log('   docker run --name monumento-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=monumento -p 8889:3306 -d mysql:8.0');
        console.log('   docker run --name monumento-phpmyadmin -e PMA_HOST=mysql -p 8080:80 -d phpmyadmin/phpmyadmin');

    } catch (error) {
        console.error('❌ Erreur lors de la génération:', error);
    }
}

// Exécuter l'export
main();
