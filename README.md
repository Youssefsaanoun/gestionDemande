# Gestion des demandes — Laravel + React + Docker

## Lancer le projet

```bash
docker compose up -d --build
```

| Service      | URL                          |
|--------------|------------------------------|
| Frontend     | http://localhost:3000        |
| Backend API  | http://localhost:8000/api    |
| phpMyAdmin   | http://localhost:8080        |
| MySQL        | localhost:3307 (root / root) |
| Prometheus   | http://localhost:9090         |
| Grafana      | http://localhost:3001         |

Grafana utilise `admin` / `admin` au premier démarrage. Définis `GRAFANA_ADMIN_PASSWORD`
dans l'environnement avant le déploiement pour remplacer ce mot de passe.

Prometheus collecte l'état HTTP de l'API Laravel (`/up`) et du frontend, les métriques
MySQL via `mysqld-exporter`, ainsi que les métriques CPU et mémoire des conteneurs via
cAdvisor. L'API expose `/api/metrics` avec `http_requests_total` (labels endpoint,
méthode et code HTTP), les compteurs de connexions réussies/échouées et le total des
requêtes. Grafana est préconfiguré avec la source Prometheus et un tableau de bord
« Gestion des demandes ».

Dans Prometheus ou Grafana, les métriques peuvent être filtrées avec PromQL. Par exemple,
`http_requests_total{method="post",instance="api-laravel"}` filtre les requêtes POST de
l'API. Pour les regrouper par endpoint :
`sum by (endpoint) (http_requests_total{method="post",instance="api-laravel"})`.
Les compteurs de connexion sont aussi disponibles :
`gestion_demande_login_success_total`, `gestion_demande_login_failure_total` et
`gestion_demande_login_attempts_total`.

Au démarrage, le backend lance automatiquement les migrations et le seeder.

## Comptes de test

| Rôle     | Email               | Mot de passe |
|----------|---------------------|--------------|
| admin    | admin@gmail.com     | admin123     |
| etudiant | etudiant@gmail.com  | etudiant123  |

## Fonctionnalités

- Login, inscription (rôle etudiant), changement de mot de passe, profil
- Admin : CRUD utilisateurs, voit toutes les demandes, change le statut
- Etudiant : CRUD sur ses propres demandes
- Notifications : l'admin est notifié à chaque nouvelle demande, l'étudiant quand le statut change
- Chat : widget en bas à droite pour l'étudiant avec un assistant automatique (aide, statut, creer, mot de passe, admin) ; l'admin répond depuis la page Chat

## Arrêter

```bash
docker compose down
```

Pour supprimer aussi la base : `docker compose down -v`

## Routes API

| Méthode | Route                        | Accès          |
|---------|------------------------------|----------------|
| POST    | /login                       | public         |
| POST    | /register                    | public         |
| POST    | /resetpassword               | public         |
| GET     | /me                          | connecté       |
| POST    | /logout                      | connecté       |
| GET     | /getalluser                  | admin          |
| POST    | /adduser                     | admin          |
| GET     | /getuserbyid/{id}            | admin          |
| PUT     | /changeuser/{id}             | admin          |
| DELETE  | /deletuser/{id}              | admin          |
| GET     | /getalleDemandes             | admin/etudiant |
| POST    | /addDemandes                 | admin/etudiant |
| GET     | /getDemandes/{id}            | admin/etudiant |
| PUT     | /changeDemandes/{id}         | admin/etudiant |
| DELETE  | /deleteDemande/{id}          | admin/etudiant |
| GET     | /getalleNotifications        | admin/etudiant |
| GET     | /getNotification/{id}        | admin/etudiant |
| PUT     | /changeNotification/{id}     | admin/etudiant |
| DELETE  | /deleteNotification/{id}     | admin/etudiant |
| POST    | /readNotif/{id}              | admin/etudiant |
| POST    | /readAllNotif                | admin/etudiant |
| GET     | /chat/unread                 | admin/etudiant |
| GET     | /chat/messages               | etudiant       |
| POST    | /chat/send                   | etudiant       |
| GET     | /chat/conversations          | admin          |
| GET     | /chat/conversation/{userId}  | admin          |
| POST    | /chat/reply/{userId}         | admin          |
