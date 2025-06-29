const pool = require('../../../db');

class Dossier {
    // Créer un nouveau dossier avec ses metadata
    static async create(dossierData) {


        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Vérifier si le code_dossier existe déjà
            const checkQuery = 'SELECT id FROM dossier_client.dossier WHERE code_dossier = $1';
            const checkResult = await client.query(checkQuery, [dossierData.code_dossier]);

            if (checkResult.rows.length > 0) {
                throw new Error(`Un dossier avec le code ${dossierData.code_dossier} existe déjà`);
            }

            // Insérer le dossier
            const { code_dossier, client_id, type_id, description } = dossierData;
            const dossierQuery = `
                INSERT INTO dossier_client.dossier 
                (code_dossier, client_id, type_id, description)
                VALUES ($1, $2, $3, $4)
                RETURNING *
            `;
            const dossierValues = [code_dossier, client_id, type_id, description];
            const dossierResult = await client.query(dossierQuery, dossierValues);
            const dossier = dossierResult.rows[0];

            // Insérer les metadata si présentes
            if (dossierData.metadata && dossierData.metadata.length > 0) {
                const metadataQuery = `
                    INSERT INTO dossier_client.document_metadata 
                    (dossier_id, metadata_id, valeur)
                    VALUES ($1, $2, $3)
                    RETURNING *
                `;

                for (const meta of dossierData.metadata) {
                    const metadataValues = [dossier.id, meta.metadata_id, meta.valeur];
                    await client.query(metadataQuery, metadataValues);
                }
            }

            await client.query('COMMIT');

            // Récupérer le dossier complet avec ses métadonnées
            const completeDossierQuery = `
                SELECT 
                    d.*,
                    td.libelle as type_document_libelle,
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
                WHERE d.id = $1
                GROUP BY 
                    d.id, 
                    d.code_dossier,
                    d.client_id,
                    d.type_id, 
                    d.description, 
                    d.created_at, 
                    td.libelle
            `;

            const completeDossierResult = await client.query(completeDossierQuery, [dossier.id]);
            return completeDossierResult.rows[0];

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Récupérer tous les dossiers avec leurs metadata
    static async findAll() {
        const query = `
           SELECT 
            d.id,
            d.code_dossier,
            d.description,
            d.created_at,
            td.libelle as type_document_libelle,
            td.id as type_document_id,

            c.id as client_id,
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
            s_g.type_structure as gestionnaire_structure_type,

            -- Comptes du client (agrégés)
            COALESCE(comptes_agg.comptes, '[]') as comptes,
            COALESCE(comptes_agg.nombre_comptes_par_type, '{}') as nombre_comptes_par_type,

            -- Metadata (agrégées)
            COALESCE(metadata_agg.metadata, '[]') as metadata

        FROM dossier_client.dossier d
        LEFT JOIN dossier_client.type_document td ON d.type_id = td.id
        LEFT JOIN dossier_client.clients c ON d.client_id = c.id
        LEFT JOIN dossier_client.structures s_c ON c.structure_id = s_c.id
        LEFT JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
        LEFT JOIN dossier_client.structures s_g ON g.structure_id = s_g.id

        -- Sous-requête pour les comptes et le nombre de comptes par type
        LEFT JOIN (
            SELECT 
                cp.client_id,
                json_agg(
                    json_build_object(
                        'id', cp.id,
                        'numero_compte', cp.numero_compte,
                        'type', json_build_object(
                            'id', tc.id,
                            'libelle', tc.libelle,
                            'code', tc.code_type
                        )
                    )
                ) as comptes,
                json_object_agg(tc.libelle, compte_count) as nombre_comptes_par_type
            FROM dossier_client.compte cp
            LEFT JOIN dossier_client.type_compte tc ON cp.type_compte_id = tc.id
            LEFT JOIN (
                SELECT client_id, type_compte_id, COUNT(*) as compte_count
                FROM dossier_client.compte
                GROUP BY client_id, type_compte_id
            ) compte_stats ON compte_stats.client_id = cp.client_id AND compte_stats.type_compte_id = cp.type_compte_id
            GROUP BY cp.client_id
        ) comptes_agg ON comptes_agg.client_id = c.id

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

        ORDER BY d.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }
    static async findByClientId(clientId) {
        const query = `
           SELECT 
            d.id,
            d.code_dossier,
            d.description,
            d.created_at,
            td.libelle as type_document_libelle,
            td.id as type_document_id,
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
        WHERE d.client_id = $1
        GROUP BY 
            d.id, 
            d.code_dossier,
            d.description, 
            d.created_at, 
            td.libelle,
            td.id,
            c.nom_complet_client,
            c.type_client,
            g.nom_complet,
            g.fonction,
            a.code_agence,
            a.nom_agence
        ORDER BY d.created_at DESC
        `;
        const result = await pool.query(query, [clientId]);
        return result.rows;
    }

    // Récupérer un dossier par son ID avec ses metadata
    static async findById(id) {
        const query = `
            SELECT d.*, td.libelle as type_document_libelle,
                   json_agg(
                       json_build_object(
                           'id', dm.id,
                           'metadata_id', dm.metadata_id,
                           'valeur', dm.valeur,
                           'metadata', json_build_object(
                               'code_metadata', m.code_metadata,
                               'libelle', m.libelle,
                               'type_metadata', m.type_metadata
                           )
                       )
                   ) as metadata
            FROM dossier_client.dossier d
            LEFT JOIN dossier_client.type_document td ON d.type_id = td.id
            LEFT JOIN dossier_client.document_metadata dm ON d.id = dm.dossier_id
            LEFT JOIN dossier_client.metadata m ON dm.metadata_id = m.id
            WHERE d.id = $1
            GROUP BY d.id, td.libelle
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un dossier et ses metadata
    static async update(id, dossierData) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Mettre à jour le dossier
            const { code_dossier, client_id, type_id, description } = dossierData;
            const dossierQuery = `
                UPDATE dossier_client.dossier 
                SET code_dossier = $1,
                    client_id = $2,
                    type_id = $3,
                    description = $4
                WHERE id = $5
                RETURNING *
            `;
            const dossierValues = [code_dossier, client_id, type_id, description, id];
            const dossierResult = await client.query(dossierQuery, dossierValues);
            const dossier = dossierResult.rows[0];

            // Supprimer les anciennes metadata
            await client.query('DELETE FROM dossier_client.document_metadata WHERE dossier_id = $1', [id]);

            // Insérer les nouvelles metadata si présentes
            if (dossierData.metadata && dossierData.metadata.length > 0) {
                const metadataQuery = `
                    INSERT INTO dossier_client.document_metadata 
                    (dossier_id, metadata_id, valeur)
                    VALUES ($1, $2, $3)
                    RETURNING *
                `;

                for (const meta of dossierData.metadata) {
                    const metadataValues = [id, meta.metadata_id, meta.valeur];
                    await client.query(metadataQuery, metadataValues);
                }
            }

            await client.query('COMMIT');
            return dossier;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Supprimer un dossier et ses metadata
    static async delete(id) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Supprimer les metadata associées
            await client.query('DELETE FROM dossier_client.document_metadata WHERE dossier_id = $1', [id]);

            // Supprimer le dossier
            const query = 'DELETE FROM dossier_client.dossier WHERE id = $1 RETURNING *';
            const result = await client.query(query, [id]);

            await client.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Rechercher des dossiers par critères
    static async search(criteria) {
        let query = `
            SELECT d.*, td.libelle as type_document_libelle,
                   json_agg(
                       json_build_object(
                           'id', dm.id,
                           'metadata_id', dm.metadata_id,
                           'valeur', dm.valeur,
                           'metadata', json_build_object(
                               'code_metadata', m.code_metadata,
                               'libelle', m.libelle,
                               'type_metadata', m.type_metadata
                           )
                       )
                   ) as metadata
            FROM dossier_client.dossier d
            LEFT JOIN dossier_client.type_document td ON d.type_id = td.id
            LEFT JOIN dossier_client.document_metadata dm ON d.id = dm.dossier_id
            LEFT JOIN dossier_client.metadata m ON dm.metadata_id = m.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.code_dossier) {
            query += ` AND d.code_dossier ILIKE $${paramCount}`;
            values.push(`%${criteria.code_dossier}%`);
            paramCount++;
        }

        if (criteria.client_id) {
            query += ` AND d.client_id = $${paramCount}`;
            values.push(criteria.client_id);
            if (criteria.type_id) {
                query += ` AND d.type_id = $${paramCount}`;
                values.push(criteria.type_id);
                paramCount++;
            }

            query += ' GROUP BY d.id, td.libelle ORDER BY d.created_at DESC';

            const result = await pool.query(query, values);
            return result.rows;
        }
    }

    // Méthode pour obtenir les pièces liées à un type de document
    static async getPiecesByTypeDocument(typeDocumentId) {
        const query = `
            SELECT 
                p.id, 
                p.code_piece, 
                p.libelle, 
                p.description, 
                p.created_at
            FROM dossier_client.pieces p
            INNER JOIN dossier_client.linked_piece lp ON lp.piece_id = p.id
            WHERE lp.type_id = $1
            ORDER BY p.libelle ASC
        `;
        const values = [typeDocumentId];
        const result = await pool.query(query, values);
        return result.rows;
    }
}

module.exports = Dossier;