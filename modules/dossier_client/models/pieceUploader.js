const db = require('../../../db');

const pieceUploaderModel = {
    // Récupérer tous les fichiers d'un dossier avec les informations complètes
    getAllFilesByDossierId: async (dossier_id) => {
        const query = `
            SELECT 
                dpf.id,
                dpf.file_name,
                dpf.created_at,
                p.id as piece_id,
                p.libelle as piece_libelle,
                p.code_piece,
                p.description as piece_description,
                CONCAT('/modules/dossier_client/upload/', dpf.file_name) as file_path,
                d.code_dossier,
                d.description as dossier_description,
                CASE 
                    WHEN dpf.expire = true THEN 'expire'
                    ELSE ''
                END as expire_status,
                (
                    SELECT json_agg(json_build_object(
                        'metadata_id', pm.id,
                        'libelle_metadata', pm.libelle_metadata,
                        'type_metadata', pm.type_metadata,
                        'valeur', pmv.valeur
                    ))
                    FROM dossier_client.piece_metadata pm
                    LEFT JOIN dossier_client.piece_meta_value pmv 
                        ON pmv.metadata_id = pm.id AND pmv.piece_file_id = dpf.id
                    WHERE pm.piece_id = p.id
                ) as metadata
            FROM dossier_client.dossier_piece_file dpf
            JOIN dossier_client.pieces p ON p.id = dpf.piece_id
            JOIN dossier_client.dossier d ON d.id = dpf.dossier_id
            WHERE dpf.dossier_id = $1
            ORDER BY p.libelle ASC, dpf.created_at DESC
        `;
        const result = await db.query(query, [dossier_id]);
        return result.rows;
    },

    // Récupérer tous les fichiers d'une pièce pour un dossier
    getFilesByDossierAndPiece: async (dossier_id, piece_id) => {
        const query = `
            SELECT 
                dpf.*,
                p.libelle as piece_libelle,
                p.code_piece,
                p.description as piece_description
            FROM dossier_client.dossier_piece_file dpf
            JOIN dossier_client.pieces p ON p.id = dpf.piece_id
            WHERE dpf.dossier_id = $1 AND dpf.piece_id = $2
            ORDER BY dpf.created_at DESC
        `;
        const result = await db.query(query, [dossier_id, piece_id]);
        return result.rows;
    },

    // Récupérer tous les fichiers d'un dossier avec les informations des pièces
    getPieceFilesByDossier: async (dossier_id) => {
        const query = `
            SELECT 
                dpf.*,
                p.libelle as piece_libelle,
                p.code_piece,
                p.description as piece_description,
                CONCAT('/dossier_client/upload/', dpf.file_name) as file_path
            FROM dossier_client.dossier_piece_file dpf
            JOIN dossier_client.pieces p ON p.id = dpf.piece_id
            WHERE dpf.dossier_id = $1
            ORDER BY dpf.created_at DESC
        `;
        const result = await db.query(query, [dossier_id]);
        return result.rows;
    },

    // Récupérer un fichier par son ID avec les informations de la pièce
    getPieceFileById: async (id) => {
        const query = `
            SELECT 
                dpf.*,
                p.libelle as piece_libelle,
                p.code_piece,
                p.description as piece_description,
                CONCAT('/dossier_client/upload/', dpf.file_name) as file_path
            FROM dossier_client.dossier_piece_file dpf
            JOIN dossier_client.pieces p ON p.id = dpf.piece_id
            WHERE dpf.id = $1
        `;
        const result = await db.query(query, [id]);
        return result.rows[0];
    },

    // Uploader un nouveau fichier
    // Adapté à la nouvelle structure : le front doit envoyer "expire" (boolean)
    uploadPieceFile: async (dossier_id, piece_id, file_name, expire, metadata) => {
        // Création du fichier
        const query = `
            INSERT INTO dossier_client.dossier_piece_file 
            (dossier_id, piece_id, file_name, expire) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *
        `;
        const result = await db.query(query, [dossier_id, piece_id, file_name, expire]);
        const file = result.rows[0];

        // Si metadata est fourni, on l'insère dans piece_meta_value
        if (file && metadata) {
            let metaArray = metadata;
            if (typeof metadata === 'string') {
                try {
                    metaArray = JSON.parse(metadata);
                } catch (e) {
                    metaArray = [];
                }
            }
            if (Array.isArray(metaArray) && metaArray.length > 0) {
                // On prépare les valeurs pour insertPieceMetaValues
                // On attend { meta_id, valeur }
                const metaValues = metaArray.map(meta => ({
                    metadata_id: meta.meta_id || meta.id, // supporte les deux noms
                    valeur: meta.valeur
                }));
                await pieceUploaderModel.insertPieceMetaValues(file.id, metaValues);
            }
        }

        return file;
    },

    // Insérer les valeurs des métadonnées d'une pièce pour un fichier donné
    insertPieceMetaValues: async (piece_file_id, metaValues) => {
        // metaValues: tableau d'objets { metadata_id, valeur }
        if (!Array.isArray(metaValues) || metaValues.length === 0) return [];
        const valuesClause = metaValues
            .map((_, idx) => `($1, $${2 + idx * 2}, $${3 + idx * 2})`)
            .join(', ');
        const params = [piece_file_id];
        metaValues.forEach(meta => {
            params.push(meta.metadata_id, meta.valeur);
        });
        const query = `
            INSERT INTO dossier_client.piece_meta_value (piece_file_id, metadata_id, valeur)
            VALUES ${valuesClause}
            RETURNING *
        `;
        const result = await db.query(query, params);
        return result.rows;
    },

    // Mettre à jour un fichier existant
    updatePieceFile: async (id, file_name) => {
        const query = `
            UPDATE dossier_client.dossier_piece_file 
            SET file_name = $1
            WHERE id = $2 
            RETURNING *
        `;
        const result = await db.query(query, [file_name, id]);
        return result.rows[0];
    },

    // Supprimer un fichier
    deletePieceFile: async (id) => {
        const query = `
            DELETE FROM dossier_client.dossier_piece_file 
            WHERE id = $1 
            RETURNING *
        `;
        const result = await db.query(query, [id]);
        return result.rows[0];
    }
};

module.exports = pieceUploaderModel;
