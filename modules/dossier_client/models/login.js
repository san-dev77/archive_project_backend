const pool = require('../../../db');
const { login } = require('../controllers/login_controller');

exports.checkGestionnaire = async (codeGestionnaire) => {
    try {
        // Nettoyer le code gestionnaire
        console.log(codeGestionnaire);

        const codeGestionnaireClean = codeGestionnaire.toLowerCase().trim();

        // Requête pour récupérer les informations du gestionnaire avec son agence
        const query = `
            SELECT g.id as gestionnaire_id, g.*, a.*
            FROM dossier_client.gestionnaire g
            LEFT JOIN dossier_client.agences a ON g.agence_id = a.id
            WHERE LOWER(g.code_gestionnaire) = $1
        `;


        const result = await pool.query(query, [codeGestionnaireClean]);

        if (result.rows.length === 0) {
            return {
                success: false,
                message: 'Gestionnaire non trouvé',
                data: null
            };
        }

        // Retourner les informations complètes
        return {
            success: true,
            message: 'Gestionnaire trouvé',
            data: result.rows[0]
        };

    } catch (error) {
        return {
            success: false,
            message: `Erreur lors de la vérification du gestionnaire: ${error.message}`,
            data: null
        };
    }
};



exports.getGestionnaireClients = async (gestionnaireId) => {
    try {
        const query = `
            WITH client_data AS (
                SELECT 
                    c.id as client_id,
                    c.code_client,
                    c.nom_complet_client,
                    c.type_client,
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'compte_id', co.id,
                            'numero_compte', co.numero_compte,
                            'type_compte', jsonb_build_object(
                                'id', tc.id,
                                'code_type', tc.code_type,
                                'libelle', tc.libelle
                            ),
                            'date_ouverture', co.date_ouverture,
                            'statut', co.statut
                        )
                    ) as comptes
                FROM dossier_client.client c
                LEFT JOIN dossier_client.compte co ON c.id = co.client_id
                LEFT JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
                WHERE c.code_gestionnaire = $1
                GROUP BY c.id, c.code_client, c.nom_complet_client, c.type_client
            ),
            dossier_data AS (
                SELECT 
                    d.client_id,
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'dossier_id', d.id,
                            'code_dossier', d.code_dossier,
                            'description', d.description,
                            'type_document', jsonb_build_object(
                                'id', td.id,
                                'code_type_document', td.code_type_document,
                                'libelle', td.libelle
                            ),
                            'created_at', d.created_at
                        )
                    ) as dossiers
                FROM dossier_client.dossier d
                JOIN dossier_client.type_document td ON d.type_id = td.id
                WHERE d.client_id IN (SELECT client_id FROM client_data)
                GROUP BY d.client_id
            )
            SELECT 
                cd.*,
                COALESCE(dd.dossiers, '[]'::json) as dossiers
            FROM client_data cd
            LEFT JOIN dossier_data dd ON cd.client_id = dd.client_id
            ORDER BY cd.nom_complet_client;
        `;

        const result = await pool.query(query, [gestionnaireId]);

        return {
            success: true,
            message: 'Données récupérées avec succès',
            data: result.rows
        };

    } catch (error) {
        return {
            success: false,
            message: `Erreur lors de la récupération des données: ${error.message}`,
            data: null
        };
    }
};
