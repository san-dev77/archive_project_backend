const Stats = require('../models/stats');

class StatsController {
    // Obtenir toutes les statistiques du système
    static async getAllStats(req, res) {
        try {
            const stats = await Stats.getAllStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques récupérées avec succès',
                data: stats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques',
                error: error.message
            });
        }
    }

    // Obtenir la vue d'ensemble du système
    static async getSystemOverview(req, res) {
        try {
            const overview = await Stats.getSystemOverview();
            res.status(200).json({
                success: true,
                message: 'Vue d\'ensemble récupérée avec succès',
                data: overview
            });
        } catch (error) {
            console.error('Erreur lors de la récupération de la vue d\'ensemble:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération de la vue d\'ensemble',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des clients
    static async getClientStats(req, res) {
        try {
            const clientStats = await Stats.getClientStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des clients récupérées avec succès',
                data: clientStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des clients:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des clients',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des comptes
    static async getCompteStats(req, res) {
        try {
            const compteStats = await Stats.getCompteStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des comptes récupérées avec succès',
                data: compteStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des comptes:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des comptes',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des dossiers
    static async getDossierStats(req, res) {
        try {
            const dossierStats = await Stats.getDossierStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des dossiers récupérées avec succès',
                data: dossierStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des dossiers:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des dossiers',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des pièces
    static async getPieceStats(req, res) {
        try {
            const pieceStats = await Stats.getPieceStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des pièces récupérées avec succès',
                data: pieceStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des pièces:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des pièces',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des structures
    static async getStructureStats(req, res) {
        try {
            const structureStats = await Stats.getStructureStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des structures récupérées avec succès',
                data: structureStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des structures:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des structures',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des gestionnaires
    static async getGestionnaireStats(req, res) {
        try {
            const gestionnaireStats = await Stats.getGestionnaireStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des gestionnaires récupérées avec succès',
                data: gestionnaireStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des gestionnaires:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des gestionnaires',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des notifications
    static async getNotificationStats(req, res) {
        try {
            const notificationStats = await Stats.getNotificationStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques des notifications récupérées avec succès',
                data: notificationStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques des notifications:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques des notifications',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques de performance
    static async getPerformanceStats(req, res) {
        try {
            const performanceStats = await Stats.getPerformanceStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques de performance récupérées avec succès',
                data: performanceStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques de performance:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques de performance',
                error: error.message
            });
        }
    }

    // Obtenir des statistiques personnalisées avec filtres
    static async getCustomStats(req, res) {
        try {
            const { type, periode, structure_id, gestionnaire_id } = req.query;

            let stats = {};

            // Si un type spécifique est demandé
            if (type) {
                switch (type.toLowerCase()) {
                    case 'clients':
                        stats = await Stats.getClientStats();
                        break;
                    case 'comptes':
                        stats = await Stats.getCompteStats();
                        break;
                    case 'dossiers':
                        stats = await Stats.getDossierStats();
                        break;
                    case 'pieces':
                        stats = await Stats.getPieceStats();
                        break;
                    case 'structures':
                        stats = await Stats.getStructureStats();
                        break;
                    case 'gestionnaires':
                        stats = await Stats.getGestionnaireStats();
                        break;
                    case 'notifications':
                        stats = await Stats.getNotificationStats();
                        break;
                    case 'performance':
                        stats = await Stats.getPerformanceStats();
                        break;
                    case 'disponibilite_pieces':
                        stats = await Stats.getClientPieceDisponibiliteStats();
                        break;
                    default:
                        return res.status(400).json({
                            success: false,
                            message: 'Type de statistiques non reconnu'
                        });
                }
            } else {
                // Si aucun type spécifique, retourner toutes les stats
                stats = await Stats.getAllStats();
            }

            res.status(200).json({
                success: true,
                message: 'Statistiques personnalisées récupérées avec succès',
                data: stats,
                filters: {
                    type: type || 'all',
                    periode: periode || 'all',
                    structure_id: structure_id || 'all',
                    gestionnaire_id: gestionnaire_id || 'all'
                }
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques personnalisées:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques personnalisées',
                error: error.message
            });
        }
    }

    // Obtenir des statistiques en temps réel (activité récente)
    static async getRealTimeStats(req, res) {
        try {
            const { hours = 24 } = req.query;

            // Statistiques de performance pour les dernières heures
            const performanceStats = await Stats.getPerformanceStats();

            // Ajouter des métadonnées en temps réel
            const realTimeStats = {
                ...performanceStats,
                real_time: {
                    timestamp: new Date().toISOString(),
                    periode_analyse: `${hours} heures`,
                    uptime: process.uptime(),
                    memory_usage: process.memoryUsage()
                }
            };

            res.status(200).json({
                success: true,
                message: 'Statistiques en temps réel récupérées avec succès',
                data: realTimeStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques en temps réel:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques en temps réel',
                error: error.message
            });
        }
    }

    // Obtenir les statistiques des clients selon la disponibilité de leurs pièces
    static async getClientPieceDisponibiliteStats(req, res) {
        try {
            const disponibiliteStats = await Stats.getClientPieceDisponibiliteStats();
            res.status(200).json({
                success: true,
                message: 'Statistiques de disponibilité des pièces par client récupérées avec succès',
                data: disponibiliteStats
            });
        } catch (error) {
            console.error('Erreur lors de la récupération des statistiques de disponibilité des pièces:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des statistiques de disponibilité des pièces',
                error: error.message
            });
        }
    }
}

module.exports = StatsController;
