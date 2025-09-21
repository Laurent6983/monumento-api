# Système de Favoris - Monumento API

## Vue d'ensemble

Le système de favoris permet aux utilisateurs d'ajouter et de gérer leurs monuments préférés. Cette fonctionnalité utilise une relation many-to-many entre les entités `User` et `Monument` via une table de jointure `Favorite`.

## Structure de la base de données

### Table `favorites`
```sql
CREATE TABLE `favorites` (
    `id` int NOT NULL AUTO_INCREMENT,
    `userId` int NOT NULL,
    `monumentId` int NOT NULL,
    `createdAt` datetime NOT NULL,
    `updatedAt` datetime NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_user_monument_favorite` (`userId`, `monumentId`),
    KEY `monumentId` (`monumentId`),
    CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`monumentId`) REFERENCES `monuments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Modèles Sequelize

### FavoriteModel
- **Fichier**: `src/models/favorite.js`
- **Champs**:
  - `id`: Clé primaire auto-incrémentée
  - `userId`: Clé étrangère vers User
  - `monumentId`: Clé étrangère vers Monument
- **Timestamps**: `createdAt` et `updatedAt`
- **Index unique**: Combinaison `userId` + `monumentId` pour éviter les doublons

## Relations configurées

### Dans `src/db/sequelize-new.js`:
```javascript
// Relations pour les favoris (Many-to-Many)
UserModel.belongsToMany(MonumentModel, {
    through: FavoriteModel,
    foreignKey: 'userId',
    otherKey: 'monumentId',
    as: 'favorites'
});

MonumentModel.belongsToMany(UserModel, {
    through: FavoriteModel,
    foreignKey: 'monumentId',
    otherKey: 'userId',
    as: 'favoritedBy'
});

// Relations directes avec Favorite
UserModel.hasMany(FavoriteModel, { foreignKey: 'userId', as: 'userFavorites' });
FavoriteModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });

MonumentModel.hasMany(FavoriteModel, { foreignKey: 'monumentId', as: 'monumentFavorites' });
FavoriteModel.belongsTo(MonumentModel, { foreignKey: 'monumentId', as: 'monument' });
```

## API Routes

### Fichier: `src/routes/favorites.route.js`

#### GET /favorites
Récupérer tous les favoris d'un utilisateur
- **Authentification**: Requise (header `user-id`)
- **Réponse**: Liste des favoris avec détails des monuments

#### POST /favorites
Ajouter un monument aux favoris
- **Body**: `{ "monumentId": 1 }`
- **Authentification**: Requise
- **Réponse**: Favori créé avec détails

#### DELETE /favorites/:monumentId
Retirer un monument des favoris
- **Authentification**: Requise
- **Réponse**: Confirmation de suppression

#### GET /favorites/check/:monumentId
Vérifier si un monument est en favoris
- **Authentification**: Requise
- **Réponse**: `{ "isFavorite": true/false }`

## Utilisation des routes

### Exemples d'utilisation:

#### 1. Ajouter un favori
```bash
POST /favorites
Headers: { "user-id": "1" }
Body: { "monumentId": 2 }
```

#### 2. Récupérer les favoris
```bash
GET /favorites
Headers: { "user-id": "1" }
```

#### 3. Vérifier un favori
```bash
GET /favorites/check/2
Headers: { "user-id": "1" }
```

#### 4. Supprimer un favori
```bash
DELETE /favorites/2
Headers: { "user-id": "1" }
```

## Export de données

### Fichier d'export: `export-database-with-favorites.js`

Génère un fichier SQL complet incluant:
- Structure de toutes les tables
- Données d'exemple pour users, monuments, anecdotes
- Données d'exemple pour favorites

### Exécution:
```bash
node export-database-with-favorites.js
```

## Données d'exemple

### Utilisateurs:
- ID 1: admin (admin@example.com)
- ID 2: user1 (user1@example.com)

### Monuments:
- ID 1: Tour Eiffel (Paris, France)
- ID 2: Statue de la Liberté (New York, USA)

### Favoris:
- Admin (ID 1) aime: Tour Eiffel et Statue de la Liberté
- User1 (ID 2) aime: Tour Eiffel

## Intégration avec le serveur

Pour intégrer les routes de favoris dans votre serveur Express:

```javascript
const favoritesRoutes = require('./src/routes/favorites.route');
app.use('/api/favorites', favoritesRoutes);
```

## Notes importantes

1. **Authentification**: Les routes nécessitent un header `user-id` (à remplacer par un système JWT complet)
2. **Contraintes**: Un utilisateur ne peut pas ajouter deux fois le même monument en favoris
3. **Cascade**: La suppression d'un utilisateur supprime automatiquement ses favoris
4. **Performance**: Index unique sur la combinaison userId + monumentId

## Prochaines étapes

1. Implémenter l'authentification JWT complète
2. Ajouter la validation des permissions
3. Créer des tests unitaires
4. Ajouter la pagination pour les listes de favoris
5. Implémenter des statistiques (nombre de favoris par monument, etc.)
