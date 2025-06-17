const pool = require('../../../db');

class TypeDocument {
    // Créer un nouveau type de document
    static async create(typeDocumentData) {
        console.log(typeDocumentData);

        const { code_type, libelle, description } = typeDocumentData;
        const query = `
            INSERT INTO dossier_client.type_document 
            (code_type_document, libelle, description)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const values = [code_type, libelle, description];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les types de document
    static async findAll() {
        const query = 'SELECT * FROM dossier_client.type_document ORDER BY created_at DESC';
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un type de document par son ID
    static async findById(id) {
        const query = 'SELECT * FROM dossier_client.type_document WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un type de document
    static async update(id, typeDocumentData) {
        const { code_type_document, libelle, description } = typeDocumentData;
        const query = `
            UPDATE dossier_client.type_document 
            SET code_type_document = $1,
                libelle = $2,
                description = $3
            WHERE id = $4
            RETURNING *
        `;
        const values = [code_type_document, libelle, description, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un type de document
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.type_document WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des types de document par critères
    static async search(criteria) {
        let query = `
            SELECT * FROM dossier_client.type_document
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.code_type_document) {
            query += ` AND code_type_document ILIKE $${paramCount}`;
            values.push(`%${criteria.code_type_document}%`);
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

module.exports = TypeDocument;
