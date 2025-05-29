const pool = require('../../../db');

class Pieces {
    // Créer une nouvelle pièce
    static async create(pieceData) {
        const { code_piece, libelle, description } = pieceData;
        const query = `
            INSERT INTO dossier_client.pieces 
            (code_piece, libelle, description)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const values = [code_piece, libelle, description];
        const result = await pool.query(query, values);
        return result.rows[0];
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
        const { code_piece, libelle, description } = pieceData;
        const query = `
            UPDATE dossier_client.pieces 
            SET code_piece = $1,
                libelle = $2,
                description = $3
            WHERE id = $4
            RETURNING *
        `;
        const values = [code_piece, libelle, description, id];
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

module.exports = { Pieces, LinkedPiece };
