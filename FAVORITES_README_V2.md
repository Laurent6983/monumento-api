# Système de Favoris - Monumento API (Version 2)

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

## API Routes (Version 2 - Spécifications finales)

### Fichier: `src/routes/favorites-v2.route.js`

#### POST /favorites/:monumentId
Ajouter un monument aux favoris de l'utilisateur connecté
- **Authentification**: Requise (header `user-id`)
- **Paramètre**: `monumentId` (dans l'URL)
- **Réponse succès (201)**:
  ```json
  {
    "message": "Monument ajouté aux favoris avec succès",
    "data": { /* détails du favori avec monument */ }
  }
  ```
- **Erreur doublon (400)**:
  ```json
  {
    "message": "Le monument avec l'ID X est déjà dans les favoris"
  }
  ```

#### DELETE /favorites/:monumentId
Supprimer un monument des favoris
- **Authentification**: Requise
- **Paramètre**: `monumentId` (dans l'URL)
- **Réponse succès (200)**:
  ```json
  {
    "message": "Monument retiré des favoris avec succès"
  }
  ```
- **Erreur non trouvé (404)**:
  ```json
  {
    "message": "Le monument avec l'ID X n'est pas dans les favoris"
  }
  ```

#### GET /favorites
Récupérer la liste des monuments favoris de l'utilisateur connecté
- **Authentification**: Requise
- **Réponse succès (200)**:
  ```json
  {
    "message": "Liste des favoris récupérée avec succès",
    "data": [ /* liste des favoris avec détails des monuments */ ]
  }
  ```

## Gestion des erreurs

Toutes les routes utilisent la fonction `handleError` du fichier `helper.js` pour une gestion d'erreur cohérente :

- **Erreurs de validation Sequelize (400)**: Retourne les messages d'erreur détaillés
- **Erreurs de contrainte unique (400)**: Retourne les messages d'erreur détaillés
- **Erreurs serveur (500)**: Message générique avec log de l'erreur

## Règles de validation implémentées

✅ **Pas de doublons**: Un même monument ne peut pas être ajouté deux fois par le même utilisateur
✅ **Erreur 400 pour doublons**: Retournée avec un message explicite
✅ **Gestion d'erreurs via handleError**: Toutes les erreurs passent par cette fonction
✅ **Authentification requise**: Toutes les routes nécessitent un utilisateur connecté

## Utilisation des routes

### Exemples d'utilisation:

#### 1. Ajouter un favori
```bash
POST /api/favorites/2
Headers: { "user-id": "1" }
```

#### 2. Récupérer les favoris
```bash
GET /api/favorites
Headers: { "user-id": "1" }
```

#### 3. Supprimer un favori
```bash
DELETE /api/favorites/2
Headers: { "user-id": "1" }
```

## Tests

### Fichier de test: `test-favorites-api.js`

Le fichier de test vérifie :
- ✅ Ajout de favoris
- ✅ Récupération de la liste
- ✅ Gestion des doublons (erreur 400)
- ✅ Suppression de favoris
- ✅ Gestion des erreurs 404

#### Exécution des tests:
```bash
node test-favorites-api.js
```

## Intégration avec le serveur

Pour intégrer les routes de favoris dans votre serveur Express:

```javascript
const favoritesRoutes = require('./src/routes/favorites-v2.route');
app.use('/api/favorites', favoritesRoutes);
```

## Notes importantes

1. **Authentification**: Les routes nécessitent un header `user-id` (à remplacer par un système JWT complet)
2. **Contraintes**: Un utilisateur ne peut pas ajouter deux fois le même monument en favoris (erreur 400)
3. **Cascade**: La suppression d'un utilisateur supprime automatiquement ses favoris
4. **Performance**: Index unique sur la combinaison userId + monumentId
5. **Gestion d'erreurs**: Utilise la fonction `handleError` pour une gestion cohérente
