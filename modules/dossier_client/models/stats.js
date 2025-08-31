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
                JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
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
                SELECT COUNT(*) as count
                FROM dossier_client.pieces
                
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

    // Statistiques des clients selon la disponibilité de leurs pièces
    static async getClientPieceDisponibiliteStats() {
        try {
            const stats = {};

            // Analyse de conformité complète : clients avec TOUTES les pièces disponibles
            const conformiteCompleteQuery = `
                WITH pieces_requises AS (
                    SELECT 
                        td.id as type_document_id,
                        td.libelle as type_document,
                        COUNT(p.id) as total_pieces_requises
                    FROM dossier_client.type_document td
                    JOIN dossier_client.linked_piece lp ON td.id = lp.type_id
                    JOIN dossier_client.pieces p ON lp.piece_id = p.id
                    WHERE p.is_required = true
                    GROUP BY td.id, td.libelle
                ),
                conformite_client AS (
                    SELECT 
                        c.id,
                        c.code_client,
                        c.nom_complet_client,
                        c.type_client,
                        d.id as dossier_id,
                        d.code_dossier,
                        td.libelle as type_document,
                        pr.total_pieces_requises,
                        COUNT(CASE WHEN dpd.disponible = true THEN 1 END) as pieces_disponibles,
                        COUNT(CASE WHEN dpd.disponible = false THEN 1 END) as pieces_manquantes
                    FROM dossier_client.clients c
                    JOIN dossier_client.dossier d ON c.id = d.client_id
                    JOIN dossier_client.type_document td ON d.type_id = td.id
                    JOIN pieces_requises pr ON td.id = pr.type_document_id
                    LEFT JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
                    LEFT JOIN dossier_client.pieces p ON dpd.piece_id = p.id AND p.is_required = true
                    GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, 
                             d.id, d.code_dossier, td.libelle, pr.total_pieces_requises
                )
                SELECT 
                    id,
                    code_client,
                    nom_complet_client,
                    type_client,
                    dossier_id,
                    code_dossier,
                    type_document,
                    total_pieces_requises,
                    pieces_disponibles,
                    pieces_manquantes,
                    CASE 
                        WHEN pieces_disponibles >= total_pieces_requises THEN 'Conformité complète'
                        WHEN pieces_disponibles > 0 THEN 'Conformité partielle'
                        ELSE 'Non conforme'
                    END as statut_conformite,
                    ROUND((pieces_disponibles * 100.0 / NULLIF(total_pieces_requises, 0)), 2) as pourcentage_conformite
                FROM conformite_client
                ORDER BY pourcentage_conformite DESC, pieces_manquantes DESC
            `;
            const conformiteCompleteResult = await pool.query(conformiteCompleteQuery);
            stats.analyse_conformite_complete = conformiteCompleteResult.rows;

            // Résumé par niveau de conformité
            const resumeConformiteQuery = `
                WITH pieces_requises AS (
                    SELECT 
                        td.id as type_document_id,
                        COUNT(p.id) as total_pieces_requises
                    FROM dossier_client.type_document td
                    JOIN dossier_client.linked_piece lp ON td.id = lp.type_id
                    JOIN dossier_client.pieces p ON lp.piece_id = p.id
                    WHERE p.is_required = true
                    GROUP BY td.id
                ),
                conformite_client AS (
                    SELECT 
                        c.id,
                        c.code_client,
                        c.nom_complet_client,
                        c.type_client,
                        d.id as dossier_id,
                        d.code_dossier,
                        td.libelle as type_document,
                        pr.total_pieces_requises,
                        COUNT(CASE WHEN dpd.disponible = true THEN 1 END) as pieces_disponibles
                    FROM dossier_client.clients c
                    JOIN dossier_client.dossier d ON c.id = d.client_id
                    JOIN dossier_client.type_document td ON d.type_id = td.id
                    JOIN pieces_requises pr ON td.id = pr.type_document_id
                    LEFT JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
                    LEFT JOIN dossier_client.pieces p ON dpd.piece_id = p.id AND p.is_required = true
                    GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, 
                             d.id, d.code_dossier, td.libelle, pr.total_pieces_requises
                ),
                resume_par_niveau AS (
                    SELECT 
                        'Conformité complète' as niveau,
                        COUNT(*) as nombre_clients,
                        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM conformite_client), 2) as pourcentage,
                        1 as ordre
                                    FROM conformite_client
                WHERE pieces_disponibles >= total_pieces_requises
                    UNION ALL
                    SELECT 
                        'Conformité partielle (75-99%)' as niveau,
                        COUNT(*) as nombre_clients,
                        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM conformite_client), 2) as pourcentage,
                        2 as ordre
                    FROM conformite_client
                    WHERE pieces_disponibles >= total_pieces_requises * 0.75 AND pieces_disponibles < total_pieces_requises
                    UNION ALL
                    SELECT 
                        'Conformité partielle (50-74%)' as niveau,
                        COUNT(*) as nombre_clients,
                        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM conformite_client), 2) as pourcentage,
                        3 as ordre
                    FROM conformite_client
                    WHERE pieces_disponibles >= total_pieces_requises * 0.5 AND pieces_disponibles < total_pieces_requises * 0.75
                    UNION ALL
                    SELECT 
                        'Conformité partielle (25-49%)' as niveau,
                        COUNT(*) as nombre_clients,
                        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM conformite_client), 2) as pourcentage,
                        4 as ordre
                    FROM conformite_client
                    WHERE pieces_disponibles >= total_pieces_requises * 0.25 AND pieces_disponibles < total_pieces_requises * 0.5
                    UNION ALL
                    SELECT 
                        'Conformité partielle (1-24%)' as niveau,
                        COUNT(*) as nombre_clients,
                        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM conformite_client), 2) as pourcentage,
                        5 as ordre
                    FROM conformite_client
                    WHERE pieces_disponibles > 0 AND pieces_disponibles < total_pieces_requises * 0.25
                    UNION ALL
                    SELECT 
                        'Non conforme (0%)' as niveau,
                        COUNT(*) as nombre_clients,
                        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM conformite_client), 2) as pourcentage,
                        6 as ordre
                    FROM conformite_client
                    WHERE pieces_disponibles = 0
                )
                SELECT niveau, nombre_clients, pourcentage
                FROM resume_par_niveau
                ORDER BY ordre
            `;
            const resumeConformiteResult = await pool.query(resumeConformiteQuery);
            stats.resume_niveaux_conformite = resumeConformiteResult.rows;

            // Top 10 des clients avec le plus de pièces manquantes (priorité haute)
            const topClientsPrioriteQuery = `
                WITH pieces_requises AS (
                    SELECT 
                        td.id as type_document_id,
                        COUNT(p.id) as total_pieces_requises
                    FROM dossier_client.type_document td
                    JOIN dossier_client.linked_piece lp ON td.id = lp.type_id
                    JOIN dossier_client.pieces p ON lp.piece_id = p.id
                    WHERE p.is_required = true
                    GROUP BY td.id
                )
                SELECT 
                    c.id,
                    c.code_client,
                    c.nom_complet_client,
                    c.type_client,
                    d.code_dossier,
                    td.libelle as type_document,
                    pr.total_pieces_requises,
                    COUNT(CASE WHEN dpd.disponible = true THEN 1 END) as pieces_disponibles,
                    COUNT(CASE WHEN dpd.disponible = false THEN 1 END) as pieces_manquantes,
                    ROUND(
                        (COUNT(CASE WHEN dpd.disponible = false THEN 1 END) * 100.0 / 
                         NULLIF(pr.total_pieces_requises, 0)), 2
                    ) as pourcentage_manquant
                FROM dossier_client.clients c
                JOIN dossier_client.dossier d ON c.id = d.client_id
                JOIN dossier_client.type_document td ON d.type_id = td.id
                JOIN pieces_requises pr ON td.id = pr.type_document_id
                LEFT JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
                LEFT JOIN dossier_client.pieces p ON dpd.piece_id = p.id AND p.is_required = true
                GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, 
                         d.code_dossier, td.libelle, pr.total_pieces_requises
                HAVING COUNT(CASE WHEN dpd.disponible = false THEN 1 END) > 0
                ORDER BY pieces_manquantes DESC, pourcentage_manquant DESC
                LIMIT 10
            `;
            const topClientsPrioriteResult = await pool.query(topClientsPrioriteQuery);
            stats.top_clients_priorite = topClientsPrioriteResult.rows;

            // Analyse par type de document
            const analyseParTypeDocumentQuery = `
                WITH pieces_requises AS (
                    SELECT 
                        td.id as type_document_id,
                    td.libelle as type_document,
                    COUNT(p.id) as total_pieces_requises
                FROM dossier_client.type_document td
                JOIN dossier_client.linked_piece lp ON td.id = lp.type_id
                JOIN dossier_client.pieces p ON lp.piece_id = p.id
                WHERE p.is_required = true
                GROUP BY td.id, td.libelle
                )
                SELECT 
                    td.libelle as type_document,
                    pr.total_pieces_requises,
                    COUNT(DISTINCT d.id) as nombre_dossiers,
                    COUNT(CASE WHEN dpd.disponible = true THEN 1 END) as total_pieces_disponibles,
                    COUNT(CASE WHEN dpd.disponible = false THEN 1 END) as total_pieces_manquantes,
                    ROUND(
                        (COUNT(CASE WHEN dpd.disponible = true THEN 1 END) * 100.0 / 
                         NULLIF(pr.total_pieces_requises * COUNT(DISTINCT d.id), 0)), 2
                    ) as pourcentage_conformite_global
                FROM dossier_client.type_document td
                JOIN pieces_requises pr ON td.id = pr.type_document_id
                LEFT JOIN dossier_client.dossier d ON td.id = d.type_id
                LEFT JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
                LEFT JOIN dossier_client.pieces p ON dpd.piece_id = p.id AND p.is_required = true
                GROUP BY td.id, td.libelle, pr.total_pieces_requises
                ORDER BY pourcentage_conformite_global DESC
            `;
            const analyseParTypeDocumentResult = await pool.query(analyseParTypeDocumentQuery);
            stats.analyse_par_type_document = analyseParTypeDocumentResult.rows;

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
                LEFT JOIN dossier_client.gestionnaires g ON s.id = g.structure_id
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
                FROM dossier_client.gestionnaires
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
                LEFT JOIN dossier_client.gestionnaires g ON s.id = g.structure_id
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
                FROM dossier_client.gestionnaires g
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
                FROM dossier_client.gestionnaires g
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
                LEFT JOIN dossier_client.gestionnaires g ON s.id = g.structure_id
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

    // Statistiques des clients selon la disponibilité de leurs pièces
    // static async getClientPieceDisponibiliteStats() {
    //     try {
    //         const stats = {};

    //         // Clients avec pièces disponibles
    //         const clientsPiecesDisponiblesQuery = `
    //             SELECT 
    //                 c.id,
    //                 c.code_client,
    //                 c.nom_complet_client,
    //                 c.type_client,
    //                 s.nom_structure,
    //                 COUNT(dp.piece_id) as nombre_pieces_disponibles
    //             FROM dossier_client.clients c
    //             JOIN dossier_client.structures s ON c.structure_id = s.id
    //             JOIN dossier_client.dossier d ON c.id = d.client_id
    //             JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
    //             JOIN dossier_client.pieces p ON dpd.piece_id = p.id
    //             WHERE dpd.disponible = true
    //             GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, s.nom_structure
    //             ORDER BY nombre_pieces_disponibles DESC
    //         `;
    //         const clientsPiecesDisponiblesResult = await pool.query(clientsPiecesDisponiblesQuery);
    //         stats.clients_pieces_disponibles = clientsPiecesDisponiblesResult.rows;

    //         // Clients avec pièces non disponibles
    //         const clientsPiecesNonDisponiblesQuery = `
    //             SELECT 
    //                 c.id,
    //                 c.code_client,
    //                 c.nom_complet_client,
    //                 c.type_client,
    //                 s.nom_structure,
    //                 COUNT(dp.piece_id) as nombre_pieces_non_disponibles
    //             FROM dossier_client.clients c
    //             JOIN dossier_client.structures s ON c.structure_id = s.id
    //             JOIN dossier_client.dossier d ON c.id = d.client_id
    //             JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
    //             JOIN dossier_client.pieces p ON dpd.piece_id = p.id
    //             WHERE dpd.disponible = false
    //             GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, s.nom_structure
    //             ORDER BY nombre_pieces_non_disponibles DESC
    //         `;
    //         const clientsPiecesNonDisponiblesResult = await pool.query(clientsPiecesNonDisponiblesQuery);
    //         stats.clients_pieces_non_disponibles = clientsPiecesNonDisponiblesResult.rows;

    //         // Résumé global de la disponibilité des pièces par client
    //         const resumeDisponibiliteQuery = `
    //             SELECT 
    //                 c.id,
    //                 c.code_client,
    //                 c.nom_complet_client,
    //                 c.type_client,
    //                 s.nom_structure,
    //                 COUNT(CASE WHEN dpd.disponible = true THEN 1 END) as pieces_disponibles,
    //                 COUNT(CASE WHEN dpd.disponible = false THEN 1 END) as pieces_non_disponibles,
    //                 COUNT(dp.piece_id) as total_pieces
    //             FROM dossier_client.clients c
    //             JOIN dossier_client.structures s ON c.structure_id = s.id
    //             JOIN dossier_client.dossier d ON c.id = d.client_id
    //             JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
    //             JOIN dossier_client.pieces p ON dpd.piece_id = p.id
    //             GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, s.nom_structure
    //             ORDER BY total_pieces DESC
    //         `;
    //         const resumeDisponibiliteResult = await pool.query(resumeDisponibiliteQuery);
    //         stats.resume_disponibilite_par_client = resumeDisponibiliteResult.rows;

    //         // Statistiques par structure
    //         const statsParStructureQuery = `
    //             SELECT 
    //                 s.nom_structure,
    //                 s.type_structure,
    //                 COUNT(DISTINCT c.id) as nombre_clients,
    //                 COUNT(CASE WHEN dpd.disponible = true THEN 1 END) as total_pieces_disponibles,
    //                 COUNT(CASE WHEN dpd.disponible = false THEN 1 END) as total_pieces_non_disponibles,
    //                 ROUND(
    //                     (COUNT(CASE WHEN dpd.disponible = true THEN 1 END) * 100.0 / 
    //                      NULLIF(COUNT(dp.piece_id), 0)), 2
    //                 ) as pourcentage_disponibilite
    //             FROM dossier_client.structures s
    //             JOIN dossier_client.clients c ON s.id = c.structure_id
    //             JOIN dossier_client.dossier d ON c.id = d.client_id
    //             JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
    //             JOIN dossier_client.pieces p ON dpd.piece_id = p.id
    //             GROUP BY s.id, s.nom_structure, s.type_structure
    //             ORDER BY pourcentage_disponibilite DESC
    //         `;
    //         const statsParStructureResult = await pool.query(statsParStructureQuery);
    //         stats.stats_disponibilite_par_structure = statsParStructureResult.rows;

    //         // Top 10 des clients avec le plus de pièces non disponibles (à traiter en priorité)
    //         const topClientsPrioriteQuery = `
    //             SELECT 
    //                 c.id,
    //                 c.code_client,
    //                 c.nom_complet_client,
    //                 c.type_client,
    //                 s.nom_structure,
    //                 COUNT(CASE WHEN dpd.disponible = false THEN 1 END) as pieces_manquantes,
    //                 COUNT(dp.piece_id) as total_pieces,
    //                 ROUND(
    //                     (COUNT(CASE WHEN dpd.disponible = false THEN 1 END) * 100.0 / 
    //                      NULLIF(COUNT(dp.piece_id), 0)), 2
    //                 ) as pourcentage_manquant
    //             FROM dossier_client.clients c
    //             JOIN dossier_client.structures s ON c.structure_id = s.id
    //             JOIN dossier_client.dossier d ON c.id = d.client_id
    //             JOIN dossier_client.dossier_piece_disponibilite dpd ON d.id = dpd.dossier_id
    //             JOIN dossier_client.pieces p ON dpd.piece_id = p.id
    //             GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client, s.nom_structure
    //             HAVING COUNT(CASE WHEN dpd.disponible = false THEN 1 END) > 0
    //             ORDER BY pieces_manquantes DESC, pourcentage_manquant DESC
    //             LIMIT 10
    //         `;
    //         const topClientsPrioriteResult = await pool.query(topClientsPrioriteQuery);
    //         stats.top_clients_priorite = topClientsPrioriteResult.rows;

    //         return stats;
    //     } catch (error) {
    //         throw error;
    //     }
    // }
}

module.exports = Stats;
