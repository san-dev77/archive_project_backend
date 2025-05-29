const pool = require('../../../db');

class Metadata {
    // Créer une nouvelle metadata
    static async create(metadataData) {
        console.log(metadataData);

        const { code_metadata, libelle, type_id, type_metadata, is_required, description } = metadataData;
        const query = `
            INSERT INTO dossier_client.metadata 
            (code_metadata, libelle, type_id, type_metadata, is_required, description)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const values = [code_metadata, libelle, type_id, type_metadata, is_required, description];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer toutes les metadata
    static async findAll() {
        const query = `
            SELECT m.*, td.libelle as type_document_libelle
            FROM dossier_client.metadata m
            LEFT JOIN dossier_client.type_document td ON m.type_id = td.id
            ORDER BY m.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer une metadata par son ID
    static async findById(id) {
        const query = `
            SELECT m.*, td.libelle as type_document_libelle
            FROM dossier_client.metadata m
            LEFT JOIN dossier_client.type_document td ON m.type_id = td.id
            WHERE m.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour une metadata
    static async update(id, metadataData) {
        const { code_metadata, libelle, type_id, type_metadata, is_required, description } = metadataData;
        const query = `
            UPDATE dossier_client.metadata 
            SET code_metadata = $1,
                libelle = $2,
                type_id = $3,
                type_metadata = $4,
                is_required = $5,
                description = $6
            WHERE id = $7
            RETURNING *
        `;
        const values = [code_metadata, libelle, type_id, type_metadata, is_required, description, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer une metadata
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.metadata WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des metadata par critères
    static async search(criteria) {
        let query = `
            SELECT m.*, td.libelle as type_document_libelle
            FROM dossier_client.metadata m
            LEFT JOIN dossier_client.type_document td ON m.type_id = td.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.code_metadata) {
            query += ` AND m.code_metadata ILIKE $${paramCount}`;
            values.push(`%${criteria.code_metadata}%`);
            paramCount++;
        }

        if (criteria.libelle) {
            query += ` AND m.libelle ILIKE $${paramCount}`;
            values.push(`%${criteria.libelle}%`);
            paramCount++;
        }

        if (criteria.type_id) {
            query += ` AND m.type_id = $${paramCount}`;
            values.push(criteria.type_id);
            paramCount++;
        }

        if (criteria.type_metadata) {
            query += ` AND m.type_metadata = $${paramCount}`;
            values.push(criteria.type_metadata);
            paramCount++;
        }

        if (criteria.is_required !== undefined) {
            query += ` AND m.is_required = $${paramCount}`;
            values.push(criteria.is_required);
            paramCount++;
        }

        query += ' ORDER BY m.created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    // Récupérer les metadata par type de document
    static async findByType(typeId) {
        const query = `
            SELECT m.*, td.libelle as type_document_libelle
            FROM dossier_client.metadata m
            LEFT JOIN dossier_client.type_document td ON m.type_id = td.id
            WHERE m.type_id = $1
            ORDER BY m.created_at DESC
        `;
        const result = await pool.query(query, [typeId]);
        return result.rows;
    }
}

module.exports = Metadata;
