# 📊 API des Statistiques Digi-Doc

## Vue d'ensemble

L'API des statistiques fournit un accès complet aux données analytiques du système Digi-Doc, permettant de surveiller et analyser l'activité du système en temps réel.

## Base URL

```
http://localhost:3001/dossier_client/stats
```

## Endpoints disponibles

### 1. 📋 Vue d'ensemble du système

**GET** `/overview`

Retourne un résumé des entités principales du système.

**Réponse :**

```json
{
  "success": true,
  "message": "Vue d'ensemble récupérée avec succès",
  "data": {
    "total_clients": 150,
    "total_gestionnaires": 25,
    "total_structures": 8,
    "total_dossiers": 300,
    "total_comptes": 450,
    "total_pieces": 1200
  }
}
```

### 2. 👥 Statistiques des clients

**GET** `/clients`

Fournit des statistiques détaillées sur les clients.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_par_type": [
      { "type_client": "PHYSIQUE", "count": "120" },
      { "type_client": "MORALE", "count": "30" }
    ],
    "repartition_par_sexe": [
      { "sexe": "M", "count": "65" },
      { "sexe": "F", "count": "55" }
    ],
    "clients_par_structure": [
      { "nom_structure": "Agence Centrale", "count": "45" },
      { "nom_structure": "Service Commercial", "count": "35" }
    ],
    "evolution_mensuelle": [
      { "mois": "2024-01-01", "nouveaux_clients": "12" },
      { "mois": "2024-02-01", "nouveaux_clients": "18" }
    ]
  }
}
```

### 3. 💰 Statistiques des comptes

**GET** `/comptes`

Statistiques sur les comptes bancaires.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_par_type": [
      { "libelle": "Compte Courant", "count": "250" },
      { "libelle": "Compte Épargne", "count": "200" }
    ],
    "repartition_par_statut": [
      { "statut": "ACTIF", "count": "400" },
      { "statut": "INACTIF", "count": "50" }
    ],
    "comptes_par_client": [
      { "nom_complet_client": "Jean Dupont", "nombre_comptes": "3" },
      { "nom_complet_client": "Marie Martin", "nombre_comptes": "2" }
    ]
  }
}
```

### 4. 📁 Statistiques des dossiers

**GET** `/dossiers`

Analyse des dossiers clients.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_par_type": [
      { "libelle": "Ouverture de compte", "count": "150" },
      { "libelle": "Demande de crédit", "count": "100" },
      { "libelle": "Résiliation", "count": "50" }
    ],
    "dossiers_par_client": [
      { "nom_complet_client": "Jean Dupont", "nombre_dossiers": "2" },
      { "nom_complet_client": "Marie Martin", "nombre_dossiers": "1" }
    ]
  }
}
```

### 5. 📄 Statistiques des pièces

**GET** `/pieces`

Analyse des pièces documentaires.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_disponibilite": [
      { "disponible": true, "count": "1000" },
      { "disponible": false, "count": "200" }
    ],
    "repartition_expiration": [
      { "expiration": true, "count": "800" },
      { "expiration": false, "count": "400" }
    ],
    "repartition_obligatoire": [
      { "is_required": true, "count": "600" },
      { "is_required": false, "count": "600" }
    ]
  }
}
```

### 6. 🏢 Statistiques des structures

**GET** `/structures`

Analyse des structures organisationnelles.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_par_type": [
      { "type_structure": "AGENCE", "count": "5" },
      { "type_structure": "SERVICE", "count": "2" },
      { "type_structure": "DIRECTION", "count": "1" }
    ],
    "structures_avec_gestionnaires": [
      {
        "nom_structure": "Agence Centrale",
        "type_structure": "AGENCE",
        "nombre_gestionnaires": "8"
      },
      {
        "nom_structure": "Service Commercial",
        "type_structure": "SERVICE",
        "nombre_gestionnaires": "5"
      }
    ]
  }
}
```

### 7. 👨‍💼 Statistiques des gestionnaires

**GET** `/gestionnaires`

Analyse de la charge de travail des gestionnaires.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_par_sexe": [
      { "sexe": "M", "count": "15" },
      { "sexe": "F", "count": "10" }
    ],
    "charge_travail_gestionnaires": [
      {
        "nom_complet": "Pierre Durand",
        "nombre_clients": "25",
        "nombre_comptes": "35"
      },
      {
        "nom_complet": "Sophie Martin",
        "nombre_clients": "20",
        "nombre_comptes": "28"
      }
    ]
  }
}
```

### 8. 🔔 Statistiques des notifications

**GET** `/notifications`

Analyse des notifications système.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "repartition_par_statut": [
      { "statut": "NON_LU", "count": "45" },
      { "statut": "LU", "count": "120" },
      { "statut": "ARCHIVE", "count": "35" }
    ],
    "repartition_par_type": [
      { "type_notification": "INFO", "count": "80" },
      { "type_notification": "ALERTE", "count": "60" },
      { "type_notification": "ACTION", "count": "60" }
    ]
  }
}
```

### 9. ⚡ Statistiques de performance

**GET** `/performance`

Métriques de performance et d'activité.

**Réponse :**

```json
{
  "success": true,
  "data": {
    "activite_24h": [
      { "entite": "clients", "count": "5" },
      { "entite": "comptes", "count": "8" },
      { "entite": "dossiers", "count": "12" }
    ],
    "top_gestionnaires": [
      {
        "nom_complet": "Pierre Durand",
        "nombre_clients": "25",
        "nombre_comptes": "35"
      },
      {
        "nom_complet": "Sophie Martin",
        "nombre_clients": "20",
        "nombre_comptes": "28"
      }
    ]
  }
}
```

### 10. 🎯 Statistiques personnalisées

**GET** `/custom?type=clients&periode=30`

Permet de filtrer les statistiques selon différents critères.

**Paramètres de requête :**

- `type` : Type de statistiques (clients, comptes, dossiers, etc.)
- `periode` : Période d'analyse en jours
- `structure_id` : ID de la structure
- `gestionnaire_id` : ID du gestionnaire

**Exemple :**

```bash
GET /custom?type=clients&periode=30&structure_id=1
```

### 11. ⏰ Statistiques en temps réel

**GET** `/realtime?hours=24`

Statistiques en temps réel avec métadonnées système.

**Paramètres de requête :**

- `hours` : Nombre d'heures pour l'analyse (défaut: 24)

**Réponse :**

```json
{
  "success": true,
  "data": {
    "activite_24h": [...],
    "real_time": {
      "timestamp": "2024-01-15T10:30:00.000Z",
      "periode_analyse": "24 heures",
      "uptime": 86400,
      "memory_usage": {...}
    }
  }
}
```

### 12. 📊 Toutes les statistiques

**GET** `/all`

Récupère toutes les statistiques en une seule requête.

## Gestion des erreurs

Toutes les réponses d'erreur suivent ce format :

```json
{
  "success": false,
  "message": "Description de l'erreur",
  "error": "Détails techniques de l'erreur"
}
```

**Codes de statut HTTP :**

- `200` : Succès
- `400` : Requête invalide
- `500` : Erreur serveur interne

## Exemples d'utilisation

### Dashboard en temps réel

```javascript
// Récupérer les statistiques toutes les 30 secondes
setInterval(async () => {
  const response = await fetch("/dossier_client/stats/realtime?hours=1");
  const data = await response.json();
  updateDashboard(data);
}, 30000);
```

### Analyse comparative

```javascript
// Comparer les performances par structure
const structureStats = await fetch("/dossier_client/stats/structures");
const performanceStats = await fetch("/dossier_client/stats/performance");
// Analyser et comparer les données...
```

### Export des données

```javascript
// Récupérer toutes les statistiques pour export
const allStats = await fetch("/dossier_client/stats/all");
const statsData = await allStats.json();
exportToExcel(statsData.data);
```

## Notes techniques

- Toutes les requêtes sont asynchrones
- Les données sont mises en cache pendant 5 minutes pour optimiser les performances
- Les statistiques incluent un horodatage de génération
- Support des requêtes avec filtres et paramètres personnalisés
- Gestion automatique des erreurs de base de données

## Support

Pour toute question ou problème avec l'API des statistiques, consultez la documentation technique ou contactez l'équipe de développement.
