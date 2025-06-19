const pool = require('../../../db');

class Clients {
    // Créer un nouveau client
    static async create(clientData) {
        const {
            code_client,
            nom_complet_client,
            date_naissance,
            lieu_naissance,
            sexe,
            adresse,
            telephone,
            email,
            profession,
            type_client,
            gestionnaire_id,
            structure_id
        } = clientData;

        const query = `
            INSERT INTO dossier_client.clients 
            (code_client, nom_complet_client, date_naissance, lieu_naissance, sexe, 
            adresse, telephone, email, profession, type_client, gestionnaire_id, structure_id)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;
        const values = [
            code_client,
            nom_complet_client,
            date_naissance,
            lieu_naissance,
            sexe,
            adresse,
            telephone,
            email,
            profession,
            type_client,
            gestionnaire_id,
            structure_id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les clients
    static async findAll() {
        const query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire, s.nom_structure
            FROM dossier_client.clients c
            LEFT JOIN dossier_client.gestionnaire g ON c.gestionnaire_id = g.id
            LEFT JOIN dossier_client.structures s ON c.structure_id = s.id
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un client par son ID
    static async findById(id) {
        const query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire, s.nom_structure
            FROM dossier_client.clients c
            LEFT JOIN dossier_client.gestionnaire g ON c.gestionnaire_id = g.id
            LEFT JOIN dossier_client.structures s ON c.structure_id = s.id
            WHERE c.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un client
    static async update(id, clientData) {
        const {
            code_client,
            nom_complet_client,
            date_naissance,
            lieu_naissance,
            sexe,
            adresse,
            telephone,
            email,
            profession,
            type_client,
            gestionnaire_id,
            structure_id
        } = clientData;

        const query = `
            UPDATE dossier_client.clients 
            SET code_client = $1,
                nom_complet_client = $2,
                date_naissance = $3,
                lieu_naissance = $4,
                sexe = $5,
                adresse = $6,
                telephone = $7,
                email = $8,
                profession = $9,
                type_client = $10,
                gestionnaire_id = $11,
                structure_id = $12
            WHERE id = $13
            RETURNING *
        `;
        const values = [
            code_client,
            nom_complet_client,
            date_naissance,
            lieu_naissance,
            sexe,
            adresse,
            telephone,
            email,
            profession,
            type_client,
            gestionnaire_id,
            structure_id,
            id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un client
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.clients WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}

module.exports = Clients;
