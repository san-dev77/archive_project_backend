const pool = require('../../../db');
const { login } = require('../controllers/login_controller');

exports.checkGestionnaire = async (codeGestionnaire) => {
    try {
        // Nettoyer le code gestionnaire
        console.log(codeGestionnaire);

        const codeGestionnaireClean = codeGestionnaire.toLowerCase().trim();

        // Requête pour récupérer les informations du gestionnaire avec son agence
        const query = `
            SELECT g.id as gestionnaire_id, g.*, s.*
            FROM dossier_client.gestionnaires g
            LEFT JOIN dossier_client.structures s ON g.structure_id = s.id
            WHERE LOWER(g.code_gestionnaire) = $1
        `;


        const result = await pool.query(query, [codeGestionnaireClean]);
        console.log(result.rows);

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
                    c.date_naissance,
                    c.lieu_naissance,
                    c.sexe as client_sexe,
                    c.adresse as client_adresse,
                    c.telephone as client_telephone,
                    c.email as client_email,
                    c.profession,
                    s_c.id as client_structure_id,
                    s_c.nom_structure as client_structure_nom,
                    s_c.type_structure as client_structure_type,
                    g.id as gestionnaire_id,
                    g.nom_complet as gestionnaire_nom,
                    g.fonction as gestionnaire_fonction,
                    g.sexe as gestionnaire_sexe,
                    g.adresse as gestionnaire_adresse,
                    g.telephone as gestionnaire_telephone,
                    g.email as gestionnaire_email,
                    s_g.id as gestionnaire_structure_id,
                    s_g.nom_structure as gestionnaire_structure_nom,
                    s_g.type_structure as gestionnaire_structure_type
                FROM dossier_client.clients c
                LEFT JOIN dossier_client.structures s_c ON c.structure_id = s_c.id
                LEFT JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
                LEFT JOIN dossier_client.structures s_g ON g.structure_id = s_g.id
                WHERE c.gestionnaire_id = $1
            ),
            compte_data AS (
                SELECT 
                    cp.id as compte_id,
                    cp.numero_compte,
                    cp.type_compte_id,
                    tc.libelle as type_compte_libelle,
                    cp.client_id
                FROM dossier_client.compte cp
                LEFT JOIN dossier_client.type_compte tc ON cp.type_compte_id = tc.id
                WHERE cp.client_id IN (SELECT client_id FROM client_data)
            ),
            piece_data AS (
                SELECT 
                    dpf.dossier_id,
                    json_agg(
                        json_build_object(
                            'piece_id', p.id,
                            'code_piece', p.code_piece,
                            'libelle', p.libelle,
                            'description', p.description
                        )
                    ) as pieces
                FROM dossier_client.dossier_piece_file dpf
                JOIN dossier_client.pieces p ON dpf.piece_id = p.id
                GROUP BY dpf.dossier_id
            ),
            dossier_data AS (
                SELECT 
                    d.compte_id,
                    json_agg(
                        jsonb_build_object(
                            'dossier_id', d.id,
                            'code_dossier', d.code_dossier,
                            'description', d.description,
                            'created_at', d.created_at,
                            'type_document', jsonb_build_object(
                                'id', td.id,
                                'code_type_document', td.code_type_document,
                                'libelle', td.libelle
                            ),
                            'metadata', COALESCE(metadata_agg.metadata, '[]'),
                            'pieces', COALESCE(pd.pieces, '[]'::json)
                        )
                    ) as dossiers
                FROM dossier_client.dossier d
                LEFT JOIN dossier_client.type_document td ON d.type_id = td.id
                LEFT JOIN (
                    SELECT 
                        dm.dossier_id,
                        json_agg(
                            json_build_object(
                                'metadata_id', dm.metadata_id,
                                'valeur', dm.valeur,
                                'libelle', m.libelle,
                                'type_metadata', m.type_metadata
                            )
                        ) as metadata
                    FROM dossier_client.document_metadata dm
                    LEFT JOIN dossier_client.metadata m ON dm.metadata_id = m.id
                    GROUP BY dm.dossier_id
                ) metadata_agg ON metadata_agg.dossier_id = d.id
                LEFT JOIN piece_data pd ON d.id = pd.dossier_id
                WHERE d.compte_id IN (SELECT compte_id FROM compte_data)
                GROUP BY d.compte_id
            )
            SELECT 
                cd.*,
                COALESCE(
                    json_agg(
                        jsonb_build_object(
                            'compte_id', cp.compte_id,
                            'numero_compte', cp.numero_compte,
                            'type_compte_id', cp.type_compte_id,
                            'type_compte_libelle', cp.type_compte_libelle,
                            'dossiers', COALESCE(dd.dossiers, '[]'::json)
                        )
                    ) FILTER (WHERE cp.compte_id IS NOT NULL),
                    '[]'::json
                ) as comptes
            FROM client_data cd
            LEFT JOIN compte_data cp ON cd.client_id = cp.client_id
            LEFT JOIN dossier_data dd ON cp.compte_id = dd.compte_id
            GROUP BY 
                cd.client_id, cd.code_client, cd.nom_complet_client, cd.type_client, cd.date_naissance, cd.lieu_naissance, cd.client_sexe, cd.client_adresse, cd.client_telephone, cd.client_email, cd.profession,
                cd.client_structure_id, cd.client_structure_nom, cd.client_structure_type,
                cd.gestionnaire_id, cd.gestionnaire_nom, cd.gestionnaire_fonction, cd.gestionnaire_sexe, cd.gestionnaire_adresse, cd.gestionnaire_telephone, cd.gestionnaire_email,
                cd.gestionnaire_structure_id, cd.gestionnaire_structure_nom, cd.gestionnaire_structure_type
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
