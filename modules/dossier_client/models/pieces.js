const pool = require('../../../db');

class Pieces {
    // Créer une nouvelle pièce avec gestion des métadonnées si expiration
    static async create(pieceData) {
        const { code_piece, libelle, is_required, expiration, description, metadata } = pieceData;

        // Création de la pièce
        const query = `
            INSERT INTO dossier_client.pieces 
            (code_piece, libelle, is_required, expiration, description)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const values = [code_piece, libelle, is_required, expiration, description];
        const result = await pool.query(query, values);
        const piece = result.rows[0];

        // Si des métadonnées sont fournies, les lier à la pièce nouvellement créée
        if (piece && Array.isArray(metadata) && metadata.length > 0) {
            const insertMetaQuery = `
                INSERT INTO dossier_client.piece_metadata
                (piece_id, libelle_metadata, type_metadata)
                VALUES ($1, $2, $3)
            `;
            for (const meta of metadata) {
                const { libelle_metadata, type_metadata } = meta;
                await pool.query(insertMetaQuery, [
                    piece.id,
                    libelle_metadata,
                    type_metadata,
                ]);
            }
        }

        return piece;
    }

    // Récupérer toutes les pièces
    static async findAll() {
        const query = 'SELECT * FROM dossier_client.pieces ORDER BY created_at DESC';
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer une pièce par son ID
    static async findById(id) {
        const query = 'SELECT * FROM dossier_client.pieces WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour une pièce
    static async update(id, pieceData) {
        const { code_piece, libelle, is_required, expiration, description } = pieceData;
        const query = `
            UPDATE dossier_client.pieces 
            SET code_piece = $1,
                libelle = $2,
                is_required = $3,
                expiration = $4,
                description = $5
            WHERE id = $6
            RETURNING *
        `;
        const values = [code_piece, libelle, is_required, expiration, description, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer une pièce
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.pieces WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des pièces par critères
    static async search(criteria) {
        let query = `
            SELECT * FROM dossier_client.pieces
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.code_piece) {
            query += ` AND code_piece ILIKE $${paramCount}`;
            values.push(`%${criteria.code_piece}%`);
            paramCount++;
        }

        if (criteria.libelle) {
            query += ` AND libelle ILIKE $${paramCount}`;
            values.push(`%${criteria.libelle}%`);
            paramCount++;
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }



    // Méthodes pour la table piece_metadata

    // Récupérer toutes les métadonnées d'une pièce, avec le nom de la pièce
    static async getPieceMetadataByPieceId(piece_id) {
        const query = `
            SELECT pm.*, p.libelle AS piece_libelle
            FROM dossier_client.piece_metadata pm
            JOIN dossier_client.pieces p ON pm.piece_id = p.id
            WHERE pm.piece_id = $1
            ORDER BY pm.created_at DESC
        `;
        const result = await pool.query(query, [piece_id]);
        return result.rows;
    }

    // Récupérer une métadonnée par son id
    static async getPieceMetadataById(id) {
        const query = `
            SELECT * FROM dossier_client.piece_metadata
            WHERE id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour une métadonnée
    static async updatePieceMetadata(id, { libelle_metadata, type_metadata, valeur }) {
        const query = `
            UPDATE dossier_client.piece_metadata
            SET libelle_metadata = $1,
                type_metadata = $2,
                valeur = $3
            WHERE id = $4
            RETURNING *
        `;
        const values = [libelle_metadata, type_metadata, valeur, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer une métadonnée
    static async deletePieceMetadata(id) {
        const query = `
            DELETE FROM dossier_client.piece_metadata
            WHERE id = $1
            RETURNING *
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }


    // Obtenir le nombre de métadonnées liées à une pièce
    static async countPieceMetadataByPieceId(piece_id) {
        const query = `
            SELECT COUNT(*) AS metadata_count
            FROM dossier_client.piece_metadata
            WHERE piece_id = $1
        `;
        const result = await pool.query(query, [piece_id]);
        return parseInt(result.rows[0].metadata_count, 10);
    }




}

class LinkedPiece {
    // Créer un lien entre une pièce et un type de document
    static async create(piece_id, type_id) {
        console.log(piece_id, type_id);

        const query = `
            INSERT INTO dossier_client.linked_piece (piece_id, type_id)
            VALUES ($1, $2)
            RETURNING *
        `;
        const values = [piece_id, type_id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les liens
    static async findAll() {
        const query = `
            SELECT 
                lp.created_at,
                p.libelle as piece_libelle,
                p.code_piece,
                p.is_required,
                p.expiration,
                p.description as piece_description,
                td.libelle as type_libelle,
                td.code_type_document,
                td.description as type_description
            FROM dossier_client.linked_piece lp
            JOIN dossier_client.pieces p ON lp.piece_id = p.id
            JOIN dossier_client.type_document td ON lp.type_id = td.id
            ORDER BY lp.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un lien par son ID
    static async findByTypeId(id) {
        const query = `
            SELECT 
                lp.*,
                p.libelle as piece_libelle,
                p.code_piece,
                p.is_required,
                p.expiration,
                p.description as piece_description,
                td.libelle as type_libelle,
                td.code_type_document,
                td.description as type_description
            FROM dossier_client.linked_piece lp
            JOIN dossier_client.pieces p ON lp.piece_id = p.id
            JOIN dossier_client.type_document td ON lp.type_id = td.id
            WHERE lp.type_id = $1
            ORDER BY lp.created_at DESC
        `;
        const result = await pool.query(query, [id]);
        return result.rows;
    }

    // Supprimer un lien
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.linked_piece WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer les types de document liés à une pièce
    static async findByPieceId(pieceId) {
        const query = `
            SELECT lp.*, td.libelle as type_libelle
            FROM dossier_client.linked_piece lp
            JOIN dossier_client.type_document td ON lp.type_id = td.id
            WHERE lp.piece_id = $1
        `;
        const result = await pool.query(query, [pieceId]);
        return result.rows;
    }

    // Récupérer les pièces liées à un type de document
    static async findByTypeId1(typeId) {
        const query = `
            SELECT lp.*, p.libelle as piece_libelle
            FROM dossier_client.linked_piece lp
            JOIN dossier_client.pieces p ON lp.piece_id = p.id
            WHERE lp.type_id = $1
        `;
        const result = await pool.query(query, [typeId]);
        return result.rows;
    }
}

// Classe pour gérer les pièces expirables et leur suivi de renouvellement
class ExpiringPieceManager {
    // Récupérer toutes les pièces expirables avec leurs métadonnées, valeurs et fichiers associés
    static async getAllExpiringPiecesWithMetaAndFiles() {
        const query = `
            SELECT 
                p.id as piece_id,
                p.code_piece,
                p.libelle as piece_libelle,
                p.expiration,
                p.is_required,
                p.description as piece_description,
                dpf.id as file_id,
                dpf.file_name,
                dpf.expire as file_expired,
                dpf.created_at as file_uploaded_at,
                pm.id as metadata_id,
                pm.libelle_metadata,
                pm.type_metadata,
                pmv.valeur as metadata_value
            FROM dossier_client.pieces p
            LEFT JOIN dossier_client.dossier_piece_file dpf ON dpf.piece_id = p.id
            LEFT JOIN dossier_client.piece_metadata pm ON pm.piece_id = p.id
            LEFT JOIN dossier_client.piece_meta_value pmv ON pmv.piece_file_id = dpf.id AND pmv.metadata_id = pm.id
            WHERE p.expiration = true
            ORDER BY p.id, dpf.id, pm.id
        `;
        const result = await pool.query(query);
        // Regrouper les résultats par pièce et fichier
        const pieces = {};
        for (const row of result.rows) {
            if (!pieces[row.piece_id]) {
                pieces[row.piece_id] = {
                    id: row.piece_id,
                    code_piece: row.code_piece,
                    libelle: row.piece_libelle,
                    expiration: row.expiration,
                    is_required: row.is_required,
                    description: row.piece_description,
                    files: {}
                };
            }
            if (row.file_id) {
                if (!pieces[row.piece_id].files[row.file_id]) {
                    pieces[row.piece_id].files[row.file_id] = {
                        id: row.file_id,
                        file_name: row.file_name,
                        expired: row.file_expired,
                        uploaded_at: row.file_uploaded_at,
                        metadata: []
                    };
                }
                if (row.metadata_id) {
                    pieces[row.piece_id].files[row.file_id].metadata.push({
                        id: row.metadata_id,
                        libelle: row.libelle_metadata,
                        type: row.type_metadata,
                        value: row.metadata_value
                    });
                }
            }
        }
        // Convertir en tableau
        return Object.values(pieces).map(piece => ({
            ...piece,
            files: Object.values(piece.files)
        }));
    }

    // Récupérer les fichiers à renouveler pour une pièce donnée (expirés)
    static async getFilesToRenewByPieceId(pieceId) {
        const query = `
            SELECT 
                dpf.*,
                p.libelle as piece_libelle
            FROM dossier_client.dossier_piece_file dpf
            JOIN dossier_client.pieces p ON dpf.piece_id = p.id
            WHERE dpf.piece_id = $1 AND dpf.expire = true
            ORDER BY dpf.created_at DESC
        `;
        const result = await pool.query(query, [pieceId]);
        return result.rows;
    }

    // Ajouter un nouveau fichier pour une pièce (renouvellement)
    static async addPieceFile({ dossier_id, piece_id, file_name, expire = false, config = false }) {
        const query = `
            INSERT INTO dossier_client.dossier_piece_file
            (dossier_id, piece_id, file_name, expire, config)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const values = [dossier_id, piece_id, file_name, expire, config];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Mettre à jour l'état d'expiration d'un fichier de pièce
    static async updateFileExpireStatus(fileId, expire) {
        const query = `
            UPDATE dossier_client.dossier_piece_file
            SET expire = $1
            WHERE id = $2
            RETURNING *
        `;
        const result = await pool.query(query, [expire, fileId]);
        return result.rows[0];
    }
}



module.exports = { Pieces, LinkedPiece, ExpiringPieceManager };
