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
            console.log(dossierData);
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
            s_g.type_structure as gestionnaire_structure_type,

            COALESCE(dossiers_agg.dossiers, '[]') as dossiers

        FROM dossier_client.clients c
        LEFT JOIN dossier_client.structures s_c ON c.structure_id = s_c.id
        LEFT JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
        LEFT JOIN dossier_client.structures s_g ON g.structure_id = s_g.id
        LEFT JOIN (
            SELECT 
                d.client_id,
                json_agg(
                    json_build_object(
                        'type_document', json_build_object(
                            'id', td.id,
                            'libelle', td.libelle,
                            'code_type_document', td.code_type_document
                        ),
                        'dossier_id', d.id,
                        'code_dossier', d.code_dossier,
                        'description', d.description,
                        'created_at', d.created_at,
                        'metadata', COALESCE(metadata_agg.metadata, '[]')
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
            GROUP BY d.client_id
        ) dossiers_agg ON dossiers_agg.client_id = c.id
        WHERE c.id IN (SELECT DISTINCT client_id FROM dossier_client.dossier)
        ORDER BY c.nom_complet_client ASC;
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
        LEFT JOIN dossier_client.clients c ON d.client_id = c.id
        LEFT JOIN dossier_client.gestionnaires g ON c.gestionnaire_id = g.id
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
        let query = `            SELECT d.*, td.libelle as type_document_libelle,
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
    /**
     * Récupère les pièces configurées pour un type de document donné,
     * en ramenant pour chaque pièce :
     *  - son état de disponibilité pour un dossier donné (via dossier_piece_disponibilite)
     *  - les fichiers chargés pour cette pièce et ce dossier
     * 
     * @param {number} typeDocumentId - l'id du type de document
     * @param {number} dossierId - l'id du dossier courant
     * @returns {Promise<Array>} Liste des pièces avec disponibilité et fichiers chargés
     */
    static async getPiecesByTypeDocument(typeDocumentId, dossier_id) {

        const query = `
            SELECT 
                p.id, 
                p.code_piece, 
                p.libelle, 
                p.description, 
                p.created_at,
                -- Etat de disponibilité pour ce dossier (true/false, jamais null : si pas de ligne, alors false)
                COALESCE(dpd.disponible, false) AS disponible,
                dpd.id as disponibilite_id,
                -- Nombre de fichiers chargés pour cette pièce et ce dossier
                COUNT(dpf.id) AS nb_fichiers_charges,
                -- Liste des fichiers chargés pour cette pièce et ce dossier
                COALESCE(
                    json_agg(
                        CASE 
                            WHEN dpf.id IS NOT NULL THEN 
                                json_build_object(
                                    'id', dpf.id,
                                    'file_name', dpf.file_name,
                                    'file_path', CONCAT('/upload/', dpf.dossier_id, '/', dpf.file_name),
                                    'dossier_id', dpf.dossier_id,
                                    'created_at', dpf.created_at
                                )
                            ELSE NULL
                        END
                    ) FILTER (WHERE dpf.id IS NOT NULL), 
                    '[]'
                ) AS fichiers
            FROM dossier_client.pieces p
            INNER JOIN dossier_client.linked_piece lp ON lp.piece_id = p.id
            -- Jointure pour récupérer la disponibilité de la pièce pour ce dossier
            LEFT JOIN dossier_client.dossier_piece_disponibilite dpd 
                ON dpd.piece_id = p.id AND dpd.dossier_id = $2
            -- Jointure pour récupérer les fichiers chargés pour cette pièce et ce dossier
            LEFT JOIN dossier_client.dossier_piece_file dpf 
                ON dpf.piece_id = p.id AND dpf.dossier_id = $2
            WHERE lp.type_id = $1
            GROUP BY p.id, p.code_piece, p.libelle, p.description, p.created_at, dpd.disponible, dpd.id
            ORDER BY p.libelle ASC
        `;
        const values = [typeDocumentId, dossier_id];
        const result = await pool.query(query, values);
        return result.rows;
    }

    // methode pour set l'etat d'une piece a dispo ou non avec remarque
    static async setPieceDisponible(dossier_id, piece_id, disponible) {
        console.log(dossier_id, piece_id, disponible);

        const query = `
            insert into dossier_client.dossier_piece_disponibilite (dossier_id, piece_id, disponible)
            values ($1, $2, $3)
            on conflict (dossier_id, piece_id) do update
            set disponible = $3
        `;
        const values = [dossier_id, piece_id, disponible];
        const result = await pool.query(query, values);
        return result.rows[0];
    }
}

module.exports = Dossier;
