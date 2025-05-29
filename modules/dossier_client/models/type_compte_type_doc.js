const pool = require('../../../db');

class TypeCompteDocument {
    // Créer une nouvelle liaison type compte-type document
    static async create(typeCompteDocData) {
        console.log("response", typeCompteDocData);

        const { type_compte_id, type_document_id } = typeCompteDocData;

        const query = `
            INSERT INTO dossier_client.type_compte_document 
            (type_compte_id, type_document_id)
            VALUES ($1, $2)
            RETURNING *
        `;
        const values = [type_compte_id, type_document_id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer toutes les liaisons
    static async findAll() {
        const query = `
            SELECT tcd.*, tc.code_type, td.libelle as type_document_libelle
            FROM dossier_client.type_compte_document tcd
            LEFT JOIN dossier_client.type_compte tc ON tcd.type_compte_id = tc.id
            LEFT JOIN dossier_client.type_document td ON tcd.type_document_id = td.id
            ORDER BY tcd.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer une liaison par son ID
    static async findById(id) {
        const query = `
            SELECT tcd.*, tc.code_type, td.libelle as type_document_libelle
            FROM dossier_client.type_compte_document tcd
            LEFT JOIN dossier_client.type_compte tc ON tcd.type_compte_id = tc.id
            LEFT JOIN dossier_client.type_document td ON tcd.type_document_id = td.id
            WHERE tcd.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Supprimer une liaison
    static async delete(id) {
        const query = `
            DELETE FROM dossier_client.type_compte_document
            WHERE id = $1
            RETURNING *
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer les types de documents par type de compte
    static async findByTypeCompteId(typeCompteId) {
        const query = `
            SELECT td.*
            FROM dossier_client.type_document td
            INNER JOIN dossier_client.type_compte_document tcd ON td.id = tcd.type_document_id
            WHERE tcd.type_compte_id = $1
        `;
        const result = await pool.query(query, [typeCompteId]);
        return result.rows;
    }
}

module.exports = TypeCompteDocument;
