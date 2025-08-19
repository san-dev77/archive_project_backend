const pool = require('../../../db');

class Stats {
    // Statistiques générales du système
    static async getSystemOverview() {
        try {
            const stats = {};

            // Compter les entités principales
            const clientsCount = await pool.query('SELECT COUNT(*) FROM dossier_client.clients');
            const gestionnairesCount = await pool.query('SELECT COUNT(*) FROM dossier_client.gestionnaires');
            const structuresCount = await pool.query('SELECT COUNT(*) FROM dossier_client.structures');
            const dossiersCount = await pool.query('SELECT COUNT(*) FROM dossier_client.dossier');
            const comptesCount = await pool.query('SELECT COUNT(*) FROM dossier_client.compte');
            const piecesCount = await pool.query('SELECT COUNT(*) FROM dossier_client.pieces');

            stats.total_clients = parseInt(clientsCount.rows[0].count);
            stats.total_gestionnaires = parseInt(gestionnairesCount.rows[0].count);
            stats.total_structures = parseInt(structuresCount.rows[0].count);
            stats.total_dossiers = parseInt(dossiersCount.rows[0].count);
            stats.total_comptes = parseInt(comptesCount.rows[0].count);
            stats.total_pieces = parseInt(piecesCount.rows[0].count);

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des clients
    static async getClientStats() {
        try {
            const stats = {};

            // Répartition par type de client
            const typeClientQuery = `
                SELECT type_client, COUNT(*) as count
                FROM dossier_client.clients
                GROUP BY type_client
            `;
            const typeClientResult = await pool.query(typeClientQuery);
            stats.repartition_par_type = typeClientResult.rows;

            // Répartition par sexe
            const sexeQuery = `
                SELECT sexe, COUNT(*) as count
                FROM dossier_client.clients
                WHERE sexe IS NOT NULL
                GROUP BY sexe
            `;
            const sexeResult = await pool.query(sexeQuery);
            stats.repartition_par_sexe = sexeResult.rows;

            // Clients par structure
            const structureQuery = `
                SELECT s.nom_structure, COUNT(c.id) as count
                FROM dossier_client.clients c
                JOIN dossier_client.structures s ON c.structure_id = s.id
                GROUP BY s.id, s.nom_structure
                ORDER BY count DESC
            `;
            const structureResult = await pool.query(structureQuery);
            stats.clients_par_structure = structureResult.rows;

            // Clients par gestionnaire
            const gestionnaireQuery = `
                SELECT g.nom_complet, COUNT(c.id) as count
                FROM dossier_client.clients c
                JOIN dossier_client.gestionnaire g ON c.gestionnaire_id = g.id
                GROUP BY g.id, g.nom_complet
                ORDER BY count DESC
            `;
            const gestionnaireResult = await pool.query(gestionnaireQuery);
            stats.clients_par_gestionnaire = gestionnaireResult.rows;

            // Évolution des clients dans le temps (par mois)
            const evolutionQuery = `
                SELECT 
                    DATE_TRUNC('month', created_at) as mois,
                    COUNT(*) as nouveaux_clients
                FROM dossier_client.clients
                WHERE created_at >= CURRENT_DATE - INTERVAL '12 months'
                GROUP BY DATE_TRUNC('month', created_at)
                ORDER BY mois
            `;
            const evolutionResult = await pool.query(evolutionQuery);
            stats.evolution_mensuelle = evolutionResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des comptes
    static async getCompteStats() {
        try {
            const stats = {};

            // Répartition par type de compte
            const typeCompteQuery = `
                SELECT tc.libelle, COUNT(c.id) as count
                FROM dossier_client.compte c
                JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
                GROUP BY tc.id, tc.libelle
                ORDER BY count DESC
            `;
            const typeCompteResult = await pool.query(typeCompteQuery);
            stats.repartition_par_type = typeCompteResult.rows;

            // Répartition par statut
            const statutQuery = `
                SELECT statut, COUNT(*) as count
                FROM dossier_client.compte
                GROUP BY statut
            `;
            const statutResult = await pool.query(statutQuery);
            stats.repartition_par_statut = statutResult.rows;

            // Comptes par client
            const comptesParClientQuery = `
                SELECT 
                    c.nom_complet_client,
                    COUNT(co.id) as nombre_comptes
                FROM dossier_client.clients c
                LEFT JOIN dossier_client.compte co ON c.id = co.client_id
                GROUP BY c.id, c.nom_complet_client
                ORDER BY nombre_comptes DESC
            `;
            const comptesParClientResult = await pool.query(comptesParClientQuery);
            stats.comptes_par_client = comptesParClientResult.rows;

            // Évolution des ouvertures de comptes
            const evolutionQuery = `
                SELECT 
                    DATE_TRUNC('month', created_at) as mois,
                    COUNT(*) as nouveaux_comptes
                FROM dossier_client.compte
                WHERE created_at >= CURRENT_DATE - INTERVAL '12 months'
                GROUP BY DATE_TRUNC('month', created_at)
                ORDER BY mois
            `;
            const evolutionResult = await pool.query(evolutionQuery);
            stats.evolution_ouvertures = evolutionResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des dossiers
    static async getDossierStats() {
        try {
            const stats = {};

            // Répartition par type de document
            const typeDocumentQuery = `
                SELECT td.libelle, COUNT(d.id) as count
                FROM dossier_client.dossier d
                JOIN dossier_client.type_document td ON d.type_id = td.id
                GROUP BY td.id, td.libelle
                ORDER BY count DESC
            `;
            const typeDocumentResult = await pool.query(typeDocumentQuery);
            stats.repartition_par_type = typeDocumentResult.rows;

            // Dossiers par client
            const dossiersParClientQuery = `
                SELECT 
                    c.nom_complet_client,
                    COUNT(d.id) as nombre_dossiers
                FROM dossier_client.clients c
                LEFT JOIN dossier_client.dossier d ON c.id = d.client_id
                GROUP BY c.id, c.nom_complet_client
                ORDER BY nombre_dossiers DESC
            `;
            const dossiersParClientResult = await pool.query(dossiersParClientQuery);
            stats.dossiers_par_client = dossiersParClientResult.rows;

            // Évolution des dossiers
            const evolutionQuery = `
                SELECT 
                    DATE_TRUNC('month', created_at) as mois,
                    COUNT(*) as nouveaux_dossiers
                FROM dossier_client.dossier
                WHERE created_at >= CURRENT_DATE - INTERVAL '12 months'
                GROUP BY DATE_TRUNC('month', created_at)
                ORDER BY mois
            `;
            const evolutionResult = await pool.query(evolutionQuery);
            stats.evolution_mensuelle = evolutionResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des pièces
    static async getPieceStats() {
        try {
            const stats = {};

            // Répartition des pièces par disponibilité
            const disponibiliteQuery = `
                SELECT disponible, COUNT(*) as count
                FROM dossier_client.pieces
                GROUP BY disponible
            `;
            const disponibiliteResult = await pool.query(disponibiliteQuery);
            stats.repartition_disponibilite = disponibiliteResult.rows;

            // Pièces avec expiration
            const expirationQuery = `
                SELECT expiration, COUNT(*) as count
                FROM dossier_client.pieces
                GROUP BY expiration
            `;
            const expirationResult = await pool.query(expirationQuery);
            stats.repartition_expiration = expirationResult.rows;

            // Pièces obligatoires
            const obligatoireQuery = `
                SELECT is_required, COUNT(*) as count
                FROM dossier_client.pieces
                GROUP BY is_required
            `;
            const obligatoireResult = await pool.query(obligatoireQuery);
            stats.repartition_obligatoire = obligatoireResult.rows;

            // Pièces par dossier
            const piecesParDossierQuery = `
                SELECT 
                    d.code_dossier,
                    COUNT(dp.piece_id) as nombre_pieces
                FROM dossier_client.dossier d
                LEFT JOIN dossier_client.dossier_piece_file dp ON d.id = dp.dossier_id
                GROUP BY d.id, d.code_dossier
                ORDER BY nombre_pieces DESC
            `;
            const piecesParDossierResult = await pool.query(piecesParDossierQuery);
            stats.pieces_par_dossier = piecesParDossierResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des structures
    static async getStructureStats() {
        try {
            const stats = {};

            // Répartition par type de structure
            const typeStructureQuery = `
                SELECT type_structure, COUNT(*) as count
                FROM dossier_client.structures
                GROUP BY type_structure
            `;
            const typeStructureResult = await pool.query(typeStructureQuery);
            stats.repartition_par_type = typeStructureResult.rows;

            // Structures avec leurs gestionnaires
            const structureGestionnaireQuery = `
                SELECT 
                    s.nom_structure,
                    s.type_structure,
                    COUNT(g.id) as nombre_gestionnaires
                FROM dossier_client.structures s
                LEFT JOIN dossier_client.gestionnaire g ON s.id = g.structure_id
                GROUP BY s.id, s.nom_structure, s.type_structure
                ORDER BY nombre_gestionnaires DESC
            `;
            const structureGestionnaireResult = await pool.query(structureGestionnaireQuery);
            stats.structures_avec_gestionnaires = structureGestionnaireResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des gestionnaires
    static async getGestionnaireStats() {
        try {
            const stats = {};

            // Répartition par sexe
            const sexeQuery = `
                SELECT sexe, COUNT(*) as count
                FROM dossier_client.gestionnaire
                GROUP BY sexe
            `;
            const sexeResult = await pool.query(sexeQuery);
            stats.repartition_par_sexe = sexeResult.rows;

            // Gestionnaires par structure
            const gestionnaireStructureQuery = `
                SELECT 
                    s.nom_structure,
                    COUNT(g.id) as nombre_gestionnaires
                FROM dossier_client.structures s
                LEFT JOIN dossier_client.gestionnaire g ON s.id = g.structure_id
                GROUP BY s.id, s.nom_structure
                ORDER BY nombre_gestionnaires DESC
            `;
            const gestionnaireStructureResult = await pool.query(gestionnaireStructureQuery);
            stats.gestionnaires_par_structure = gestionnaireStructureResult.rows;

            // Charge de travail des gestionnaires
            const chargeTravailQuery = `
                SELECT 
                    g.nom_complet,
                    COUNT(c.id) as nombre_clients,
                    COUNT(co.id) as nombre_comptes
                FROM dossier_client.gestionnaire g
                LEFT JOIN dossier_client.clients c ON g.id = c.gestionnaire_id
                LEFT JOIN dossier_client.compte co ON c.id = co.client_id
                GROUP BY g.id, g.nom_complet
                ORDER BY nombre_clients DESC
            `;
            const chargeTravailResult = await pool.query(chargeTravailQuery);
            stats.charge_travail_gestionnaires = chargeTravailResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques des notifications
    static async getNotificationStats() {
        try {
            const stats = {};

            // Répartition par statut
            const statutQuery = `
                SELECT statut, COUNT(*) as count
                FROM dossier_client.notification
                GROUP BY statut
            `;
            const statutResult = await pool.query(statutQuery);
            stats.repartition_par_statut = statutResult.rows;

            // Répartition par type
            const typeQuery = `
                SELECT type_notification, COUNT(*) as count
                FROM dossier_client.notification
                WHERE type_notification IS NOT NULL
                GROUP BY type_notification
            `;
            const typeResult = await pool.query(typeQuery);
            stats.repartition_par_type = typeResult.rows;

            // Notifications par mois
            const evolutionQuery = `
                SELECT 
                    DATE_TRUNC('month', created_at) as mois,
                    COUNT(*) as nombre_notifications
                FROM dossier_client.notification
                WHERE created_at >= CURRENT_DATE - INTERVAL '12 months'
                GROUP BY DATE_TRUNC('month', created_at)
                ORDER BY mois
            `;
            const evolutionResult = await pool.query(evolutionQuery);
            stats.evolution_mensuelle = evolutionResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques complètes du système
    static async getAllStats() {
        try {
            const stats = {
                system_overview: await this.getSystemOverview(),
                clients: await this.getClientStats(),
                comptes: await this.getCompteStats(),
                dossiers: await this.getDossierStats(),
                pieces: await this.getPieceStats(),
                structures: await this.getStructureStats(),
                gestionnaires: await this.getGestionnaireStats(),
                notifications: await this.getNotificationStats(),
                generated_at: new Date().toISOString()
            };

            return stats;
        } catch (error) {
            throw error;
        }
    }

    // Statistiques de performance et d'activité
    static async getPerformanceStats() {
        try {
            const stats = {};

            // Activité récente (dernières 24h)
            const activite24hQuery = `
                SELECT 
                    'clients' as entite,
                    COUNT(*) as count
                FROM dossier_client.clients
                WHERE created_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
                UNION ALL
                SELECT 
                    'comptes' as entite,
                    COUNT(*) as count
                FROM dossier_client.compte
                WHERE created_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
                UNION ALL
                SELECT 
                    'dossiers' as entite,
                    COUNT(*) as count
                FROM dossier_client.dossier
                WHERE created_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
            `;
            const activite24hResult = await pool.query(activite24hQuery);
            stats.activite_24h = activite24hResult.rows;

            // Top 5 des gestionnaires les plus actifs
            const topGestionnairesQuery = `
                SELECT 
                    g.nom_complet,
                    COUNT(c.id) as nombre_clients,
                    COUNT(co.id) as nombre_comptes
                FROM dossier_client.gestionnaire g
                LEFT JOIN dossier_client.clients c ON g.id = c.gestionnaire_id
                LEFT JOIN dossier_client.compte co ON c.id = co.client_id
                GROUP BY g.id, g.nom_complet
                ORDER BY nombre_clients DESC
                LIMIT 5
            `;
            const topGestionnairesResult = await pool.query(topGestionnairesQuery);
            stats.top_gestionnaires = topGestionnairesResult.rows;

            // Top 5 des structures les plus actives
            const topStructuresQuery = `
                SELECT 
                    s.nom_structure,
                    s.type_structure,
                    COUNT(c.id) as nombre_clients,
                    COUNT(g.id) as nombre_gestionnaires
                FROM dossier_client.structures s
                LEFT JOIN dossier_client.clients c ON s.id = c.structure_id
                LEFT JOIN dossier_client.gestionnaire g ON s.id = g.structure_id
                GROUP BY s.id, s.nom_structure, s.type_structure
                ORDER BY nombre_clients DESC
                LIMIT 5
            `;
            const topStructuresResult = await pool.query(topStructuresQuery);
            stats.top_structures = topStructuresResult.rows;

            return stats;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Stats;
