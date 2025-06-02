const db = require('../../../db');

// Méthode pour récupérer toutes les agences
const getAllAgences = async () => {
    try {
        const result = await db.query('SELECT * FROM dossier_client.agences ORDER BY created_at DESC');
        return JSON.parse(JSON.stringify(result.rows));
    } catch (error) {
        throw error;
    }
};

// Méthode pour récupérer une agence par son ID
const getAgenceById = async (id) => {
    try {
        const result = await db.query('SELECT * FROM dossier_client.agences WHERE id = $1', [id]);
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour créer une nouvelle agence
const createAgence = async (agenceData) => {
    const { code_agence, nom_agence, description, adresse } = agenceData;
    try {
        const result = await db.query(
            'INSERT INTO dossier_client.agences (code_agence, nom_agence, description, adresse) VALUES ($1, $2, $3, $4) RETURNING *',
            [code_agence, nom_agence, description, adresse]
        );
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour mettre à jour une agence
const updateAgence = async (id, agenceData) => {
    const { code_agence, nom_agence, description, adresse } = agenceData;
    try {
        const result = await db.query(
            'UPDATE dossier_client.agences SET code_agence = $1, nom_agence = $2, description = $3, adresse = $4 WHERE id = $5 RETURNING *',
            [code_agence, nom_agence, description, adresse, id]
        );
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour supprimer une agence
const deleteAgence = async (id) => {
    try {
        const result = await db.query('DELETE FROM dossier_client.agences WHERE id = $1 RETURNING *', [id]);
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour rechercher des agences
const searchAgences = async (searchTerm) => {
    try {
        const result = await db.query(
            'SELECT * FROM dossier_client.agences WHERE code_agence ILIKE $1 OR nom_agence ILIKE $1 OR description ILIKE $1 OR adresse ILIKE $1',
            [`%${searchTerm}%`]
        );
        return JSON.parse(JSON.stringify(result.rows));
    } catch (error) {
        throw error;
    }
};

// Méthode pour récupérer les clients, gestionnaires et comptes d'une agence
const getAgenceDetails = async (agenceId) => {
    try {
        const query = `
            WITH gestionnaires_agence AS (
                SELECT id, code_gestionnaire, nom_complet, fonction
                FROM dossier_client.gestionnaire
                WHERE agence_id = $1
            ),
            clients_gestionnaires AS (
                SELECT 
                    c.id as client_id,
                    c.code_client,
                    c.nom_complet_client,
                    c.type_client,
                    g.id as gestionnaire_id,
                    g.code_gestionnaire,
                    g.nom_complet as nom_gestionnaire,
                    g.fonction
                FROM dossier_client.client c
                JOIN gestionnaires_agence g ON c.code_gestionnaire = g.id
            ),
            comptes_clients AS (
                SELECT 
                    cg.*,
                    co.id as compte_id,
                    co.numero_compte,
                    co.date_ouverture,
                    co.statut,
                    tc.code_type as type_compte_code,
                    tc.libelle as type_compte_libelle
                FROM clients_gestionnaires cg
                LEFT JOIN dossier_client.compte co ON co.client_id = cg.client_id
                LEFT JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
            )
            SELECT 
                a.id as agence_id,
                a.code_agence,
                a.nom_agence,
                json_agg(
                    json_build_object(
                        'client_id', client_id,
                        'code_client', code_client,
                        'nom_complet_client', nom_complet_client,
                        'type_client', type_client,
                        'gestionnaire', json_build_object(
                            'id', gestionnaire_id,
                            'code', code_gestionnaire,
                            'nom', nom_gestionnaire,
                            'fonction', fonction
                        ),
                        'comptes', (
                            SELECT json_agg(
                                json_build_object(
                                    'id', compte_id,
                                    'numero', numero_compte,
                                    'date_ouverture', date_ouverture,
                                    'statut', statut,
                                    'type', json_build_object(
                                        'code', type_compte_code,
                                        'libelle', type_compte_libelle
                                    )
                                )
                            )
                            FROM comptes_clients cc2
                            WHERE cc2.client_id = comptes_clients.client_id
                        )
                    )
                ) as clients
            FROM dossier_client.agences a
            LEFT JOIN comptes_clients ON true
            WHERE a.id = $1
            GROUP BY a.id, a.code_agence, a.nom_agence
        `;

        const result = await db.query(query, [agenceId]);
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};
const getTypeCompteDocuments = async (compteId) => {
    try {
        const query = `
            WITH compte_info AS (
                SELECT 
                    tc.id as type_compte_id,
                    tc.code_type as type_compte_code,
                    tc.libelle as type_compte_libelle,
                    c.client_id
                FROM dossier_client.compte c
                JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
                WHERE c.id = $1
            ),
            dossiers_info AS (
                SELECT 
                    d.id,
                    d.code_dossier,
                    d.description,
                    d.created_at,
                    td.libelle as type_document_libelle,
                    c.nom_complet_client,
                    c.type_client,
                    g.nom_complet as gestionnaire_nom,
                    g.fonction as gestionnaire_fonction,
                    a.code_agence,
                    a.nom_agence,
                    COALESCE(
                        json_agg(
                            CASE 
                                WHEN dm.id IS NOT NULL THEN
                                    json_build_object(
                                        'metadata_id', dm.metadata_id,
                                        'valeur', dm.valeur,
                                        'libelle', m.libelle,
                                        'type_metadata', m.type_metadata
                                    )
                                ELSE NULL
                            END
                        ) FILTER (WHERE dm.id IS NOT NULL),
                        '[]'
                    ) as metadata
                FROM dossier_client.dossier d
                LEFT JOIN dossier_client.type_document td ON d.type_id = td.id
                LEFT JOIN dossier_client.document_metadata dm ON d.id = dm.dossier_id
                LEFT JOIN dossier_client.metadata m ON dm.metadata_id = m.id
                LEFT JOIN dossier_client.client c ON d.client_id = c.id
                LEFT JOIN dossier_client.gestionnaire g ON c.code_gestionnaire = g.id
                LEFT JOIN dossier_client.agences a ON g.agence_id = a.id
                JOIN compte_info ci ON d.client_id = ci.client_id
                GROUP BY 
                    d.id, 
                    d.code_dossier,
                    d.description, 
                    d.created_at, 
                    td.libelle,
                    c.nom_complet_client,
                    c.type_client,
                    g.nom_complet,
                    g.fonction,
                    a.code_agence,
                    a.nom_agence
            ),
            type_documents AS (
                SELECT 
                    td.id as type_document_id,
                    td.code_type_document,
                    td.libelle as type_document_libelle,
                    td.description as type_document_description,
                    tcd.type_compte_id,
                    ci.type_compte_code,
                    ci.type_compte_libelle,
                    json_agg(
                        json_build_object(
                            'id', d.id,
                            'code_dossier', d.code_dossier,
                            'description', d.description,
                            'created_at', d.created_at,
                            'type_document_libelle', d.type_document_libelle,
                            'client', json_build_object(
                                'nom_complet_client', d.nom_complet_client,
                                'type_client', d.type_client
                            ),
                            'gestionnaire', json_build_object(
                                'nom_complet', d.gestionnaire_nom,
                                'fonction', d.gestionnaire_fonction
                            ),
                            'agence', json_build_object(
                                'code_agence', d.code_agence,
                                'nom_agence', d.nom_agence
                            ),
                            'metadata', d.metadata
                        )
                    ) as dossiers
                FROM dossier_client.type_document td
                JOIN dossier_client.type_compte_document tcd ON td.id = tcd.type_document_id
                JOIN compte_info ci ON tcd.type_compte_id = ci.type_compte_id
                LEFT JOIN dossiers_info d ON d.type_document_libelle = td.libelle
                GROUP BY td.id, td.code_type_document, td.libelle, td.description,
                         tcd.type_compte_id, ci.type_compte_code, ci.type_compte_libelle
            ),
            pieces_requises AS (
                SELECT 
                    td.type_document_id,
                    json_agg(
                        json_build_object(
                            'id', p.id,
                            'code', p.code_piece,
                            'libelle', p.libelle,
                            'description', p.description
                        )
                    ) as pieces
                FROM type_documents td
                LEFT JOIN dossier_client.linked_piece lp ON td.type_document_id = lp.type_id
                LEFT JOIN dossier_client.pieces p ON lp.piece_id = p.id
                GROUP BY td.type_document_id
            )
            SELECT 
                td.*,
                COALESCE(pr.pieces, '[]'::json) as pieces_requises
            FROM type_documents td
            LEFT JOIN pieces_requises pr ON td.type_document_id = pr.type_document_id
        `;

        const result = await db.query(query, [compteId]);
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};



module.exports = {
    getAllAgences,
    getAgenceById,
    createAgence,
    updateAgence,
    deleteAgence,
    searchAgences,
    getAgenceDetails,
    getTypeCompteDocuments
};
