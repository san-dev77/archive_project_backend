const express = require('express');
const router = express.Router();
const StatsController = require('../controllers/statsController');

// Route pour obtenir toutes les statistiques du système
router.get('/all', StatsController.getAllStats);

// Route pour obtenir la vue d'ensemble du système
router.get('/overview', StatsController.getSystemOverview);

// Route pour obtenir les statistiques des clients
router.get('/clients', StatsController.getClientStats);

// Route pour obtenir les statistiques des comptes
router.get('/comptes', StatsController.getCompteStats);

// Route pour obtenir les statistiques des dossiers
router.get('/dossiers', StatsController.getDossierStats);

// Route pour obtenir les statistiques des pièces
router.get('/pieces', StatsController.getPieceStats);

// Route pour obtenir les statistiques des structures
router.get('/structures', StatsController.getStructureStats);

// Route pour obtenir les statistiques des gestionnaires
router.get('/gestionnaires', StatsController.getGestionnaireStats);

// Route pour obtenir les statistiques des notifications
router.get('/notifications', StatsController.getNotificationStats);

// Route pour obtenir les statistiques de performance
router.get('/performance', StatsController.getPerformanceStats);

// Route pour obtenir des statistiques personnalisées avec filtres
router.get('/custom', StatsController.getCustomStats);

// Route pour obtenir des statistiques en temps réel
router.get('/realtime', StatsController.getRealTimeStats);

// Route pour obtenir les statistiques de disponibilité des pièces par client
router.get('/disponibilite-pieces', StatsController.getClientPieceDisponibiliteStats);

// Route racine - redirige vers la vue d'ensemble
router.get('/', (req, res) => {
    res.json({
        message: 'API des statistiques Digi-Doc',
        endpoints: {
            'GET /all': 'Toutes les statistiques du système',
            'GET /overview': 'Vue d\'ensemble du système',
            'GET /clients': 'Statistiques des clients',
            'GET /comptes': 'Statistiques des comptes',
            'GET /dossiers': 'Statistiques des dossiers',
            'GET /pieces': 'Statistiques des pièces',
            'GET /structures': 'Statistiques des structures',
            'GET /gestionnaires': 'Statistiques des gestionnaires',
            'GET /notifications': 'Statistiques des notifications',
            'GET /performance': 'Statistiques de performance',
            'GET /custom': 'Statistiques personnalisées avec filtres',
            'GET /realtime': 'Statistiques en temps réel',
            'GET /disponibilite-pieces': 'Statistiques de disponibilité des pièces par client'
        },
        usage: {
            'GET /custom?type=clients': 'Statistiques des clients uniquement',
            'GET /custom?type=comptes&periode=30': 'Statistiques des comptes sur 30 jours',
            'GET /custom?type=disponibilite_pieces': 'Statistiques de disponibilité des pièces',
            'GET /realtime?hours=48': 'Statistiques en temps réel sur 48 heures'
        }
    });
});

module.exports = router;
