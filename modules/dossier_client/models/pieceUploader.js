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
                d.description as dossier_description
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
    uploadPieceFile: async (dossier_id, piece_id, file_name) => {
        const query = `
            INSERT INTO dossier_client.dossier_piece_file 
            (dossier_id, piece_id, file_name) 
            VALUES ($1, $2, $3) 
            RETURNING *
        `;
        const result = await db.query(query, [dossier_id, piece_id, file_name]);
        return result.rows[0];
    },

    // Mettre à jour un fichier existant
    updatePieceFile: async (id, file_name) => {
        const query = `
            UPDATE dossier_client.dossier_piece_file 
            SET file_name = $1, original_name = $2 
            WHERE id = $3 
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
