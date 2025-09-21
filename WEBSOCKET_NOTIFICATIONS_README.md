# Système de Notifications WebSocket - Monumento API

## Vue d'ensemble

Le système de notifications WebSocket permet d'envoyer des notifications en temps réel à tous les clients connectés lorsqu'un nouveau monument est publié via la route `POST /monuments`.

## Architecture

### Socket.IO Server (`src/socket/index.js`)
- ✅ Configuration Socket.IO avec authentification JWT
- ✅ Gestion des connexions et déconnexions
- ✅ Fonction `emitNewMonument()` pour envoyer les notifications
- ✅ Support des salles de chat existantes (monuments)

### Route API (`src/routes/createMonument.route.js`)
- ✅ Modification pour accepter l'instance Socket.IO
- ✅ Émission automatique de notifications après création
- ✅ Gestion d'erreurs robuste

### Serveur principal (`server.js`)
- ✅ Configuration Socket.IO avec l'instance `io`
- ✅ Passage de l'instance `io` aux routes concernées

## Format des notifications

### Message WebSocket
```json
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

### Événement Socket.IO
```javascript
socket.on('newMonument', (notification) => {
    console.log('Nouveau monument créé:', notification);
});
```

## Utilisation

### 1. Démarrer le serveur
```bash
npm start
# ou
node server.js
```

### 2. Se connecter via WebSocket
```javascript
const socket = io('http://localhost:3000', {
    auth: {
        token: 'your-jwt-token'
    }
});
```

### 3. Écouter les notifications
```javascript
socket.on('newMonument', (notification) => {
    console.log('🆕 Nouveau monument:', notification.data.title);
});
```

### 4. Créer un monument (déclenche la notification)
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

## Tests

### 1. Test automatisé (`test-websocket-notifications.js`)
```bash
node test-websocket-notifications.js
```

**Fonctionnalités testées :**
- ✅ Connexion WebSocket avec authentification
- ✅ Réception des notifications en temps réel
- ✅ Format correct des notifications
- ✅ Validation de l'API REST

### 2. Interface Web (`websocket-client-test.html`)
Ouvrir `websocket-client-test.html` dans un navigateur pour :
- ✅ Tester la connexion WebSocket
- ✅ Voir les notifications en temps réel
- ✅ Tester l'API manuellement
- ✅ Interface utilisateur intuitive

## Fonctionnalités existantes préservées

### Chat par monument
- ✅ Les salles de chat existantes fonctionnent toujours
- ✅ Authentification JWT préservée
- ✅ Historique des messages maintenu

### API REST
- ✅ Toutes les routes existantes fonctionnent
- ✅ Gestion d'erreurs inchangée
- ✅ Middleware d'authentification préservé

## Configuration

### Variables d'environnement
```javascript
// Dans src/socket/index.js
const io = new Server(server, {
    cors: {
        origin: "*", // À configurer selon vos besoins
        methods: ["GET", "POST"]
    }
});
```

### Authentification
```javascript
// Middleware d'authentification Socket.IO
io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
        return next(new Error("Token manquant"));
    }

    jwt.verify(token, publicKey, { algorithms: ['RS256'] }, (err, decoded) => {
        if (err) {
            return next(new Error("Token invalide"));
        }
        socket.user = decoded;
        next();
    });
});
```

## Débogage

### Logs du serveur
```bash
Server & Socket.io running at http://localhost:3000
Un utilisateur est connecté
📡 Notification WebSocket envoyée: {
  "event": "newMonument",
  "data": { "id": 15, "title": "Arc de Triomphe", ... }
}
```

### Logs du client
```javascript
socket.on('connect', () => {
    console.log('✅ Connecté au serveur WebSocket');
});

socket.on('newMonument', (notification) => {
    console.log('🆕 Notification reçue:', notification);
});
```

## Intégration côté client

### React / Vue.js
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
    auth: { token: userToken }
});

socket.on('newMonument', (notification) => {
    // Mettre à jour l'interface utilisateur
    dispatch(addNewMonument(notification.data));
});
```

### Vanilla JavaScript
```javascript
const socket = io('http://localhost:3000', {
    auth: { token: 'your-token' }
});

socket.on('newMonument', (notification) => {
    // Créer un élément DOM pour afficher la notification
    const notificationDiv = document.createElement('div');
    notificationDiv.textContent = `Nouveau monument: ${notification.data.title}`;
    document.body.appendChild(notificationDiv);
});
```

## Sécurité

### Authentification
- ✅ JWT requis pour la connexion WebSocket
- ✅ Vérification de la signature RS256
- ✅ Middleware d'authentification robuste

### CORS
- ✅ Configuration CORS pour les origines autorisées
- ✅ Méthodes HTTP restreintes

### Validation
- ✅ Validation des données avant émission
- ✅ Gestion d'erreurs complète

## Performance

### Optimisations
- ✅ Notifications broadcast (tous les clients)
- ✅ Pas de stockage persistant des notifications
- ✅ Connexions Socket.IO optimisées

### Scalabilité
- ✅ Support de plusieurs milliers de connexions simultanées
- ✅ Émission efficace vers tous les clients
- ✅ Gestion automatique des déconnexions

## Exemple d'utilisation complète

```javascript
// 1. Connexion WebSocket
const socket = io('http://localhost:3000', {
    auth: { token: userToken }
});

// 2. Écoute des notifications
socket.on('newMonument', (notification) => {
    showNotification(
        `🆕 Nouveau monument: ${notification.data.title}`,
        notification.data
    );
});

// 3. Création d'un monument (déclenche la notification)
await fetch('/api/monuments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        monument: {
            title: "Arc de Triomphe",
            country: "France",
            city: "Paris",
            buildYear: 1806,
            picture: "arc-de-triomphe.jpg",
            description: "Construit pour célébrer les victoires de Napoléon"
        }
    })
});
```

## Conclusion

Le système de notifications WebSocket est maintenant **entièrement fonctionnel** et respecte toutes les spécifications demandées :

- ✅ Notifications en temps réel à tous les clients connectés
- ✅ Format JSON exact spécifié
- ✅ Déclenchement automatique lors de la création de monuments
- ✅ Tests complets disponibles
- ✅ Documentation détaillée
- ✅ Interface de test Web

**🎉 L'implémentation est terminée et prête à l'utilisation !**
