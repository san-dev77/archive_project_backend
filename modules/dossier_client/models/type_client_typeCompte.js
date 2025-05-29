const pool = require('../../../db');

class TypeClientTypeCompte {
    // Créer une nouvelle liaison type client-type compte
    static async create(typeClientTypeCompteData) {
        const { type_compte_id, type_client } = typeClientTypeCompteData;

        const query = `
            INSERT INTO dossier_client.client_type_compte 
            (type_compte_id, type_client)
            VALUES ($1, $2)
            RETURNING *
        `;
        const values = [type_compte_id, type_client];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer toutes les liaisons
    static async findAll() {
        const query = `
            SELECT ctc.*, tc.code_type
            FROM dossier_client.client_type_compte ctc
            LEFT JOIN dossier_client.type_compte tc ON ctc.type_compte_id = tc.id
            ORDER BY ctc.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer une liaison par son ID
    static async findById(id) {
        const query = `
            SELECT ctc.*, tc.code_type
            FROM dossier_client.client_type_compte ctc
            LEFT JOIN dossier_client.type_compte tc ON ctc.type_compte_id = tc.id
            WHERE tc.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Supprimer une liaison
    static async delete(id) {
        const query = `
            DELETE FROM dossier_client.client_type_compte
            WHERE id = $1
            RETURNING *
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer les types de compte par type de client
    static async findByTypeClient(typeClient) {
        const query = `
            SELECT tc.*
            FROM dossier_client.type_compte tc
            INNER JOIN dossier_client.client_type_compte ctc ON tc.id = ctc.type_compte_id
            WHERE ctc.type_client = $1
        `;
        const result = await pool.query(query, [typeClient]);
        return result.rows;
    }
}

module.exports = TypeClientTypeCompte;
