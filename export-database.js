const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

const sequelize = new Sequelize(
    'monumento',
    'root',
    'root',
    {
        host: 'localhost',
        port: 8889,
        dialect: 'mysql',
        logging: console.log
    }
);

async function exportDatabase() {
    try {
        // Test de connexion
        await sequelize.authenticate();
        console.log('✅ Connexion à la base de données établie avec succès');

        // Récupérer toutes les tables
        const tables = await sequelize.getQueryInterface().showAllTables();
        console.log('📋 Tables trouvées:', tables);

        // Créer le dossier d'export s'il n'existe pas
        const exportDir = path.join(__dirname, 'database-export');
        if (!fs.existsSync(exportDir)) {
            fs.mkdirSync(exportDir);
        }

        // Générer le fichier SQL d'export
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `monumento-export-${timestamp}.sql`;
        const filepath = path.join(exportDir, filename);

        let sqlContent = `-- Export de la base de données Monumento
-- Généré le: ${new Date().toISOString()}
-- Serveur: localhost:8889
-- Base de données: monumento

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

`;

        // Ajouter la structure et les données de chaque table
        for (const tableName of tables) {
            console.log(`📤 Export de la table: ${tableName}`);

            // Structure de la table
            const createTableSQL = await sequelize.getQueryInterface().createTableQuery(tableName);
            sqlContent += `\n-- Structure de la table \`${tableName}\`\n`;
            sqlContent += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
            sqlContent += `${createTableSQL.replace('CREATE TABLE', 'CREATE TABLE IF NOT EXISTS')};\n\n`;

            // Vérifier s'il y a des données dans la table
            const [results] = await sequelize.query(`SELECT COUNT(*) as count FROM \`${tableName}\``);
            const rowCount = results[0].count;

            if (rowCount > 0) {
                console.log(`   📊 ${rowCount} enregistrements trouvés`);

                // Données de la table
                sqlContent += `-- Données de la table \`${tableName}\`\n`;

                // Récupérer toutes les données
                const [rows] = await sequelize.query(`SELECT * FROM \`${tableName}\``);

                if (rows.length > 0) {
                    // Générer les instructions INSERT
                    const columns = Object.keys(rows[0]);
                    sqlContent += `INSERT INTO \`${tableName}\` (\`${columns.join('`, `')}\`) VALUES\n`;

                    const values = rows.map(row => {
                        const rowValues = columns.map(col => {
                            const value = row[col];
                            if (value === null) return 'NULL';
                            if (typeof value === 'string') {
                                return `'${value.replace(/'/g, "''")}'`;
                            }
                            if (value instanceof Date) {
                                return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
                            }
                            return value;
                        });
                        return `(${rowValues.join(', ')})`;
                    });

                    sqlContent += values.join(',\n') + ';\n\n';
                }
            } else {
                console.log(`   📭 Table vide`);
            }
        }

        sqlContent += `COMMIT;\n`;

        // Écrire le fichier
        fs.writeFileSync(filepath, sqlContent, 'utf8');
        console.log(`\n🎉 Export terminé avec succès !`);
        console.log(`📁 Fichier créé: ${filepath}`);
        console.log(`📊 Taille du fichier: ${(fs.statSync(filepath).size / 1024).toFixed(2)} KB`);

        // Afficher les instructions pour phpMyAdmin
        console.log(`\n📋 Instructions pour importer dans phpMyAdmin:`);
        console.log(`1. Ouvrez phpMyAdmin dans votre navigateur`);
        console.log(`2. Sélectionnez la base de données 'monumento'`);
        console.log(`3. Allez dans l'onglet "Importer"`);
        console.log(`4. Choisissez le fichier: ${filename}`);
        console.log(`5. Cliquez sur "Exécuter"`);

    } catch (error) {
        console.error('❌ Erreur lors de l\'export:', error);
    } finally {
        await sequelize.close();
    }
}

// Exécuter l'export
exportDatabase();
