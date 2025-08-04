const pool = require('../../../db');



async function searchClients({ code_client, nom_complet_client, type_client }) {
    let query = `
        SELECT 
            c.id AS client_id,
            c.code_client,
            c.nom_complet_client,
            c.date_naissance,
            c.lieu_naissance,
            c.sexe,
            c.adresse,
            c.telephone,
            c.email,
            c.profession,
            c.type_client,
            g.id AS gestionnaire_id,
            g.code_gestionnaire,
            g.nom_complet AS gestionnaire_nom_complet,
            g.sexe AS gestionnaire_sexe,
            g.adresse AS gestionnaire_adresse,
            g.telephone AS gestionnaire_telephone,
            g.email AS gestionnaire_email,
            g.fonction AS gestionnaire_fonction,
            s.id AS structure_id,
            s.code_structure,
            s.nom_structure,
            s.type_structure,
            s.adresse AS structure_adresse
        FROM dossier_client.clients c
        LEFT JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
        LEFT JOIN dossier_client.structures s ON c.structure_id = s.id
        WHERE 1=1
    `;
    const params = [];
    if (code_client) {
        params.push(`%${code_client}%`);
        query += ` AND LOWER(c.code_client) LIKE LOWER($${params.length})`;
    }
    if (nom_complet_client) {
        params.push(`%${nom_complet_client}%`);
        query += ` AND LOWER(c.nom_complet_client) LIKE LOWER($${params.length})`;
    }
    if (type_client) {
        params.push(type_client);
        query += ` AND c.type_client = $${params.length}`;
    }
    query += ` ORDER BY c.nom_complet_client`;

    const { rows } = await pool.query(query, params);

    // Regrouper les résultats par nom d'agence (structure)
    const result = {};
    rows.forEach(row => {
        const agence = row.nom_structure || 'Inconnu';
        if (!result[agence]) result[agence] = [];
        result[agence].push({
            client_id: row.client_id,
            code_client: row.code_client,
            nom_complet_client: row.nom_complet_client,
            date_naissance: row.date_naissance,
            lieu_naissance: row.lieu_naissance,
            sexe: row.sexe,
            adresse: row.adresse,
            telephone: row.telephone,
            email: row.email,
            profession: row.profession,
            type_client: row.type_client,
            gestionnaire: {
                id: row.gestionnaire_id,
                code_gestionnaire: row.code_gestionnaire,
                nom_complet: row.gestionnaire_nom_complet,
                sexe: row.gestionnaire_sexe,
                adresse: row.gestionnaire_adresse,
                telephone: row.gestionnaire_telephone,
                email: row.gestionnaire_email,
                fonction: row.gestionnaire_fonction
            },
            structure: {
                id: row.structure_id,
                code_structure: row.code_structure,
                nom_structure: row.nom_structure,
                type_structure: row.type_structure,
                adresse: row.structure_adresse
            }
        });
    });

    // Pour chaque agence, donner la liste des noms de clients trouvés
    const summary = Object.entries(result).map(([agence, clients]) => ({
        agence,
        clients: clients.map(c => ({
            nom_complet_client: c.nom_complet_client,
            data: c
        }))
    }));

    return summary;
}




async function getClientsByStructureWithDetails(structureId) {
    const query = `
        SELECT 
            c.id AS client_id,
            c.code_client,
            c.nom_complet_client,
            c.date_naissance,
            c.lieu_naissance,
            c.sexe,
            c.adresse,
            c.telephone,
            c.email,
            c.profession,
            c.type_client,
            g.id AS gestionnaire_id,
            g.code_gestionnaire,
            g.nom_complet AS gestionnaire_nom_complet,
            g.sexe AS gestionnaire_sexe,
            g.adresse AS gestionnaire_adresse,
            g.telephone AS gestionnaire_telephone,
            g.email AS gestionnaire_email,
            g.fonction AS gestionnaire_fonction,
            -- Nombre de dossiers par client
            (
                SELECT COUNT(*) 
                FROM dossier_client.dossier d 
                WHERE d.compte_id IN (
                    SELECT co.id FROM dossier_client.compte co WHERE co.client_id = c.id
                )
            ) AS nb_dossiers,
            -- Nombre de comptes par type pour ce client (tableau JSON)
            (
                SELECT json_agg(json_build_object(
                    'type_compte_id', compte_types.type_compte_id,
                    'code_type', compte_types.code_type,
                    'libelle', compte_types.libelle,
                    'nb_comptes', compte_types.compte_count
                ))
                FROM (
                    SELECT 
                        co.type_compte_id,
                        tc.code_type,
                        tc.libelle,
                        COUNT(*) AS compte_count
                    FROM dossier_client.compte co
                    JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
                    WHERE co.client_id = c.id
                    GROUP BY co.type_compte_id, tc.code_type, tc.libelle
                ) AS compte_types
            ) AS comptes_par_type
        FROM dossier_client.clients c
        LEFT JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
        WHERE c.structure_id = $1
        ORDER BY c.nom_complet_client
    `;
    const result = await pool.query(query, [structureId]);
    return result.rows;
}


/**
 * Récupère pour un client donné :
 * - ses comptes groupés par type,
 * - pour chaque compte, les types de documents liés à ce type de compte,
 * - pour chaque type de document, le nombre de dossiers de ce type pour ce compte.
 * @param {number} clientId
 * @returns {Promise<Array>}
 */
async function getComptesParTypeEtDocuments(clientId) {
    const query = `
        SELECT
            tc.id AS type_compte_id,
            tc.code_type,
            tc.libelle AS type_compte_libelle,
            json_agg(
                json_build_object(
                    'compte_id', co.id,
                    'numero_compte', co.numero_compte,
                    'date_ouverture', co.date_ouverture,
                    'created_at', co.created_at,
                    'documents', docs.docs
                )
            ) AS comptes
        FROM dossier_client.compte co
        JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
        LEFT JOIN LATERAL (
            SELECT
                json_agg(
                    json_build_object(
                        'type_document_id', td.id,
                        'code_type_document', td.code_type_document,
                        'libelle', td.libelle,
                        'nb_dossiers', COALESCE(d.nb_dossiers, 0)
                    )
                ) AS docs
            FROM dossier_client.type_compte_document tcd
            JOIN dossier_client.type_document td ON tcd.type_document_id = td.id
            LEFT JOIN LATERAL (
                SELECT COUNT(*) AS nb_dossiers
                FROM dossier_client.dossier d
                WHERE d.compte_id = co.id AND d.type_id = td.id
            ) d ON TRUE
            WHERE tcd.type_compte_id = tc.id
        ) docs ON TRUE
        WHERE co.client_id = $1
        GROUP BY tc.id, tc.code_type, tc.libelle
        ORDER BY tc.libelle
    `;
    const result = await pool.query(query, [clientId]);
    return result.rows;
}

/**
 * Récupère pour un client donné :
 * - ses comptes groupés par type,
 * - pour chaque compte, les types de dossier (type_document) associés,
 * - pour chaque dossier, les données du dossier (dossier + document_metadata).
 * @param {number} clientId
 * @returns {Promise<Array>}
 */
async function getComptesParTypeEtDossiersAvecData(clientId) {
    const query = `
        SELECT
            tc.id AS type_compte_id,
            tc.code_type,
            tc.libelle AS type_compte_libelle,
            json_agg(
                json_build_object(
                    'compte_id', co.id,
                    'numero_compte', co.numero_compte,
                    'date_ouverture', co.date_ouverture,
                    'created_at', co.created_at,
                    'dossiers', dossiers.dossiers
                )
            ) AS comptes
        FROM dossier_client.compte co
        JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
        LEFT JOIN LATERAL (
            SELECT
                json_agg(
                    json_build_object(
                        'dossier_id', d.id,
                        'code_dossier', d.code_dossier,
                        'type_document_id', td.id,
                        'code_type_document', td.code_type_document,
                        'libelle_type_document', td.libelle,
                        'description', d.description,
                        'created_at', d.created_at,
                        'metadatas', (
                            SELECT COALESCE(json_agg(
                                json_build_object(
                                    'metadata_id', dm.metadata_id,
                                    'code_metadata', m.code_metadata,
                                    'libelle', m.libelle,
                                    'valeur', dm.valeur,
                                    'type_metadata', m.type_metadata
                                )
                            ), '[]'::json)
                            FROM dossier_client.document_metadata dm
                            JOIN dossier_client.metadata m ON dm.metadata_id = m.id
                            WHERE dm.dossier_id = d.id
                        )
                    )
                ) AS dossiers
            FROM dossier_client.dossier d
            JOIN dossier_client.type_document td ON d.type_id = td.id
            WHERE d.compte_id = co.id
        ) dossiers ON TRUE
        WHERE co.client_id = $1
        GROUP BY tc.id, tc.code_type, tc.libelle
        ORDER BY tc.libelle
    `;
    const result = await pool.query(query, [clientId]);
    return result.rows;
}


module.exports = {
    getClientsByStructureWithDetails,
    getComptesParTypeEtDocuments,
    searchClients,
    getComptesParTypeEtDossiersAvecData
};