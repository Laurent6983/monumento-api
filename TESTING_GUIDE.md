# Guide de Test - Monumento API

## Vue d'ensemble

Ce guide explique comment tester les fonctionnalités implémentées :
- ✅ **Système de Favoris** (API REST)
- ✅ **Notifications WebSocket** (temps réel)

## Prérequis

### 1. Démarrer le serveur
```bash
npm start
# ou
node server.js
```

Le serveur devrait afficher :
```
Server & Socket.io running at http://localhost:3000
```

### 2. Vérifier que la base de données est accessible
- MySQL doit tourner sur localhost:8889
- Base de données `monumento` doit exister

## Tests des Favoris

### Option 1: Collections Postman (Recommandé)

#### Import des collections
1. Ouvrez Postman ou Thunder Client
2. Importez `postman-favorites-tests.json`
3. Importez `postman-websocket-tests.json`

#### Tests à effectuer dans l'ordre :

**Collection Favoris :**
1. **Consulter les favoris (liste vide)** - GET `/api/favorites`
   - Devrait retourner une liste vide
   - Header: `user-id: 1`

2. **Ajouter un monument aux favoris** - POST `/api/favorites/1`
   - Ajoute le monument ID 1 aux favoris
   - Réponse: 201 Created

3. **Consulter les favoris** - GET `/api/favorites`
   - Devrait retourner 1 favori avec les détails du monument

4. **Ajouter un autre monument** - POST `/api/favorites/2`
   - Ajoute le monument ID 2 aux favoris

5. **Consulter les favoris** - GET `/api/favorites`
   - Devrait retourner 2 favoris

6. **Tester le doublon** - POST `/api/favorites/1`
   - Devrait retourner une erreur 400
   - Message: "Le monument avec l'ID 1 est déjà dans les favoris"

7. **Supprimer un favori** - DELETE `/api/favorites/1`
   - Supprime le monument ID 1 des favoris

8. **Consulter les favoris** - GET `/api/favorites`
   - Devrait retourner 1 favori

9. **Test suppression inexistant** - DELETE `/api/favorites/999`
   - Devrait retourner une erreur 404

### Option 2: Tests automatisés
```bash
node test-favorites-api.js
```

### Option 3: Interface Web de test
Ouvrez `websocket-client-test.html` dans un navigateur pour tester manuellement.

## Tests des Notifications WebSocket

### Option 1: Test automatisé complet
```bash
node test-complete-simulation.js
```

Ce script teste :
- ✅ Création de monuments
- ✅ Ajout/suppression de favoris
- ✅ Réception des notifications WebSocket

### Option 2: Test WebSocket manuel

#### 1. Ouvrir l'interface de test
Ouvrez `websocket-client-test.html` dans un navigateur.

#### 2. Se connecter au WebSocket
- Cliquez sur **"Se connecter"**
- Devrait afficher "🟢 Connecté"

#### 3. Créer un monument
Dans Postman ou avec curl :
```bash
curl -X POST http://localhost:3000/api/monuments \
  -H "Content-Type: application/json" \
  -d '{
    "monument": {
      "title": "Arc de Triomphe",
      "country": "France",
      "city": "Paris",
      "buildYear": 1806,
      "picture": "arc-de-triomphe.jpg",
      "description": "Construit pour célébrer les victoires de Napoléon"
    }
  }'
```

#### 4. Vérifier la notification
Dans l'interface Web, vous devriez voir :
```
🔔 NOTIFICATION WEBSOCKET REÇUE !
{
  "event": "newMonument",
  "data": {
    "id": 15,
    "title": "Arc de Triomphe",
    "description": "Construit pour célébrer les victoires de Napoléon",
    "createdAt": "2025-09-19T10:15:00Z"
  }
}
```

### Option 3: Test avec plusieurs clients

1. **Ouvrez plusieurs onglets** avec `websocket-client-test.html`
2. **Connectez tous les clients**
3. **Créez un monument** via l'API
4. **Vérifiez que tous les clients** reçoivent la notification

## Tests avec cURL

### Favoris
```bash
# Consulter les favoris
curl -H "user-id: 1" http://localhost:3000/api/favorites

# Ajouter un favori
curl -X POST -H "user-id: 1" http://localhost:3000/api/favorites/1

# Supprimer un favori
curl -X DELETE -H "user-id: 1" http://localhost:3000/api/favorites/1
```

### Monuments (déclenche WebSocket)
```bash
# Créer un monument
curl -X POST http://localhost:3000/api/monuments \
  -H "Content-Type: application/json" \
  -d '{
    "monument": {
      "title": "Arc de Triomphe",
      "country": "France",
      "city": "Paris",
      "buildYear": 1806,
      "picture": "arc-de-triomphe.jpg",
      "description": "Construit pour célébrer les victoires de Napoléon"
    }
  }'
```

## Validation des résultats

### Tests Favoris - Résultats attendus

| Test | Status Code | Contenu attendu |
|------|-------------|-----------------|
| GET /favorites (vide) | 200 | `{"message": "...", "data": []}` |
| POST /favorites/:id | 201 | `{"message": "...", "data": {...}}` |
| GET /favorites (1 favori) | 200 | `{"message": "...", "data": [{...}]}` |
| POST /favorites/:id (doublon) | 400 | `{"message": "Le monument ... est déjà dans les favoris"}` |
| DELETE /favorites/:id | 200 | `{"message": "Monument retiré des favoris avec succès"}` |
| DELETE /favorites/:id (inexistant) | 404 | `{"message": "Le monument ... n'est pas dans les favoris"}` |

### Tests WebSocket - Résultats attendus

| Test | Résultat attendu |
|------|------------------|
| Connexion WebSocket | ✅ "🟢 Connecté" |
| Réception notification | ✅ Format JSON exact |
| Notification temps réel | ✅ Immédiate après création |
| Multiple clients | ✅ Tous reçoivent la notification |

## Dépannage

### Problème: Erreur 401 (authentification)
**Solution**: Vérifiez le header `user-id: 1`

### Problème: Erreur 500 (serveur)
**Solution**: Vérifiez les logs du serveur et la connexion MySQL

### Problème: Pas de notification WebSocket
**Solutions**:
1. Vérifiez que le serveur Socket.IO tourne
2. Vérifiez la connexion WebSocket dans les DevTools
3. Vérifiez que la création du monument réussit

### Problème: Base de données vide
**Solution**: Exécutez `node export-database-with-favorites.js` pour importer des données de test

## Logs à surveiller

### Serveur
```
Server & Socket.io running at http://localhost:3000
Un utilisateur est connecté
📡 Notification WebSocket envoyée: { "event": "newMonument", ... }
```

### Client WebSocket
```
✅ Connecté au serveur WebSocket
🔔 NOTIFICATION WEBSOCKET REÇUE !
```

## Conclusion

Après avoir suivi ce guide, vous devriez avoir validé :

- ✅ **API Favoris** : Ajout, suppression, consultation, gestion des doublons
- ✅ **Notifications WebSocket** : Réception en temps réel, format correct
- ✅ **Intégration complète** : Les deux systèmes fonctionnent ensemble

**🎉 Tous les tests devraient passer avec succès !**
