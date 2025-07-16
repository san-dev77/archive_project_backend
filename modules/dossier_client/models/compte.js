const pool = require('../../../db');

// Classe pour gérer les types de compte
class TypeCompte {
    // Créer un nouveau type de compte
    static async create(typeCompteData) {
        console.log("response", typeCompteData);

        const { code_type, libelle, description } = typeCompteData;
        const query = `
            INSERT INTO dossier_client.type_compte 
            (code_type, libelle, description)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const values = [code_type, libelle, description];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les types de compte
    static async findAll() {
        const query = 'SELECT * FROM dossier_client.type_compte ORDER BY created_at DESC';
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un type de compte par son ID
    static async findById(id) {
        const query = 'SELECT * FROM dossier_client.type_compte WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un type de compte
    static async update(id, typeCompteData) {
        const { code_type, libelle, description } = typeCompteData;
        const query = `
            UPDATE dossier_client.type_compte 
            SET code_type = $1, libelle = $2, description = $3
            WHERE id = $4
            RETURNING *
        `;
        const values = [code_type, libelle, description, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un type de compte
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.type_compte WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer tous les comptes liés à un type de compte
    static async findComptesByTypeId(typeId) {

        const query = `
            SELECT 
                c.*,
                tc.code_type,
                tc.libelle as type_compte_libelle,
                tc.description as type_compte_description,
                cl.nom_complet_client
            FROM dossier_client.compte c
            INNER JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            WHERE tc.id = $1
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [typeId]);
        return result.rows;
    }


    static async findTypesComptesByAgenceId(id) {
        const query = `
        WITH client_info AS (
            SELECT 
                c.id as client_id,
                c.code_client,
                c.nom_complet_client,
                c.gestionnaire_id,
                c.structure_id
            FROM dossier_client.clients c
            JOIN dossier_client.compte co ON c.id = co.client_id
        ),
        gestionnaire_info AS (
            SELECT 
                g.id as gestionnaire_id,
                g.code_gestionnaire,
                g.nom_complet as gestionnaire_nom,
                g.structure_id
            FROM dossier_client.gestionnaires g
            JOIN client_info cli ON g.id = cli.gestionnaire_id
        ),
        structure_info AS (
            SELECT 
                s.id as structure_id,
                s.code_structure,
                s.nom_structure
            FROM dossier_client.structures s
        )
        SELECT 
            tc.id as type_compte_id,
            tc.code_type,
            tc.libelle as type_compte_libelle,
            tc.description as type_compte_description,
            json_agg(
                DISTINCT jsonb_build_object(
                    'document_id', td.id,
                    'code_document', td.code_type_document,
                    'libelle_document', td.libelle,
                    'metadata', (
                        SELECT json_agg(
                            jsonb_build_object(
                                'metadata_id', m.id,
                                'code_metadata', m.code_metadata,
                                'libelle', m.libelle,
                                'type_metadata', m.type_metadata,
                                'is_required', m.is_required,
                                'description', m.description
                            )
                        )
                        FROM dossier_client.metadata m
                        WHERE m.type_id = td.id
                    ),
                    'pieces', (
                        SELECT json_agg(
                            jsonb_build_object(
                                'piece_id', p.id,
                                'code_piece', p.code_piece,
                                'libelle', p.libelle,
                                'description', p.description,
                                'expiration', p.expiration,
                                'is_required', p.is_required
                            )
                        )
                        FROM dossier_client.linked_piece lp
                        JOIN dossier_client.pieces p ON lp.piece_id = p.id
                        WHERE lp.type_id = td.id
                    )
                ) 
            ) as documents_requis,
            json_agg(
                DISTINCT jsonb_build_object(
                    'client_id', c.client_id,
                    'code_client', c.code_client,
                    'nom_client', c.nom_complet_client,
                    'comptes', (
                        SELECT json_agg(
                            jsonb_build_object(
                                'compte_id', co.id,
                                'numero_compte', co.numero_compte,
                                'date_ouverture', co.date_ouverture,
                                'statut', co.statut
                            )
                        )
                        FROM dossier_client.compte co
                        WHERE co.client_id = c.client_id
                        AND co.type_compte_id = tc.id
                    )
                )
            ) as clients
        FROM dossier_client.type_compte tc
        LEFT JOIN dossier_client.type_compte_document tcd ON tc.id = tcd.type_compte_id
        LEFT JOIN dossier_client.type_document td ON tcd.type_document_id = td.id
        LEFT JOIN dossier_client.compte co ON tc.id = co.type_compte_id
        LEFT JOIN client_info c ON co.client_id = c.client_id
        LEFT JOIN gestionnaire_info g ON c.gestionnaire_id = g.gestionnaire_id
        LEFT JOIN structure_info s ON c.structure_id = s.structure_id
        WHERE s.structure_id = $1
        GROUP BY tc.id, tc.code_type, tc.libelle, tc.description
        ORDER BY tc.libelle;
        `;

        const result = await pool.query(query, [id]);
        return result.rows;
    }


}

// Classe pour gérer les comptes
class Compte {
    // Créer un nouveau compte
    static async create(compteData) {
        const {
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut
        } = compteData;

        // Vérifier si le type de compte existe
        const typeCompte = await TypeCompte.findById(type_compte_id);
        if (!typeCompte) {
            throw new Error('Type de compte non trouvé');
        }

        const query = `
            INSERT INTO dossier_client.compte 
            (numero_compte, type_compte_id, client_id, date_ouverture, statut)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const values = [
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut || 'ACTIF'
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les comptes
    static async findAll() {
        const query = `
            SELECT c.*, tc.libelle as type_compte_libelle, cl.nom_complet_client
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un compte par son ID
    static async findById(id) {
        const query = `
            SELECT c.*, tc.libelle as type_compte_libelle, cl.nom_complet_client
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            WHERE c.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un compte
    static async update(id, compteData) {
        const {
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut
        } = compteData;

        // Vérifier si le type de compte existe
        if (type_compte_id) {
            const typeCompte = await TypeCompte.findById(type_compte_id);
            if (!typeCompte) {
                throw new Error('Type de compte non trouvé');
            }
        }

        const query = `
            UPDATE dossier_client.compte 
            SET numero_compte = $1,
                type_compte_id = $2,
                client_id = $3,
                date_ouverture = $4,
                statut = $5
            WHERE id = $6
            RETURNING *
        `;
        const values = [
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut,
            id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un compte
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.compte WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des comptes par critères
    static async search(criteria) {
        let query = `
            SELECT c.*, tc.libelle as type_compte_libelle, cl.nom_complet_client
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.numero_compte) {
            query += ` AND c.numero_compte ILIKE $${paramCount}`;
            values.push(`%${criteria.numero_compte}%`);
            paramCount++;
        }

        if (criteria.type_compte_id) {
            query += ` AND c.type_compte_id = $${paramCount}`;
            values.push(criteria.type_compte_id);
            paramCount++;
        }

        if (criteria.client_id) {
            query += ` AND c.client_id = $${paramCount}`;
            values.push(criteria.client_id);
            paramCount++;
        }

        if (criteria.statut) {
            query += ` AND c.statut = $${paramCount}`;
            values.push(criteria.statut);
            paramCount++;
        }

        query += ' ORDER BY c.created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    // Récupérer les comptes par client
    static async findByClient(clientId) {
        const query = `
            SELECT c.*, tc.libelle as type_compte_libelle
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            WHERE c.client_id = $1
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [clientId]);
        return result.rows;
    }

    // Récupérer la hiérarchie complète
    static async getHierarchyByTypeCompteId(id) {
        const query = `
        WITH type_compte_info AS (
            SELECT 
                tc.id as type_compte_id,
                tc.code_type,
                tc.libelle as type_compte_libelle
            FROM dossier_client.type_compte tc
            WHERE tc.id = $1
        ),
        comptes_info AS (
            SELECT 
                co.id as compte_id,
                co.client_id,
                co.numero_compte,
                co.date_ouverture,
                co.statut,
                tc.libelle as type_compte_libelle
            FROM dossier_client.compte co
            JOIN type_compte_info tci ON co.type_compte_id = tci.type_compte_id
            LEFT JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
        ),
        client_info AS (
            SELECT 
                c.id as client_id,
                c.code_client,
                c.nom_complet_client,
                c.code_gestionnaire
            FROM dossier_client.client c
            JOIN comptes_info ci ON c.id = ci.client_id
        ),
        gestionnaire_info AS (
            SELECT 
                g.id as gestionnaire_id,
                g.code_gestionnaire,
                g.nom_complet as gestionnaire_nom,
                g.agence_id
            FROM dossier_client.gestionnaire g
            JOIN client_info cli ON g.id = cli.code_gestionnaire
        )
        SELECT 
            a.id as agence_id,
            a.code_agence,
            a.nom_agence,
            json_agg(
                DISTINCT jsonb_build_object(
                    'gestionnaire_id', g.gestionnaire_id,
                    'code_gestionnaire', g.code_gestionnaire,
                    'nom_gestionnaire', g.gestionnaire_nom,
                    'clients', (
                        SELECT json_agg(
                            jsonb_build_object(
                                'client_id', c.client_id,
                                'code_client', c.code_client,
                                'nom_client', c.nom_complet_client,
                                'comptes', (
                                    SELECT json_agg(
                                        jsonb_build_object(
                                            'compte_id', co.compte_id,
                                            'numero_compte', co.numero_compte,
                                            'type_compte', co.type_compte_libelle,
                                            'date_ouverture', co.date_ouverture,
                                            'statut', co.statut
                                        )
                                    )
                                    FROM comptes_info co
                                    WHERE co.client_id = c.client_id
                                )
                            )
                        )
                        FROM client_info c
                        WHERE c.code_gestionnaire = g.gestionnaire_id
                    )
                )
            ) as gestionnaires
        FROM dossier_client.agences a
        JOIN gestionnaire_info g ON g.agence_id = a.id
        GROUP BY a.id, a.code_agence, a.nom_agence
        ORDER BY a.nom_agence;
    `;

        const result = await pool.query(query, [id]);
        console.log(result.rows);
        return result.rows;
    };
}

module.exports = { TypeCompte, Compte };
