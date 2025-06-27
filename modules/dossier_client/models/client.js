const pool = require('../../../db');

class Client {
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
            code_gestionnaire
        } = clientData;

        console.log(code_gestionnaire);

        const query = `
            INSERT INTO dossier_client.client 
            (code_client, nom_complet_client, date_naissance, lieu_naissance, sexe, 
            adresse, telephone, email, profession, type_client, code_gestionnaire)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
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
            code_gestionnaire
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les clients
    static async findAll() {
        const query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire, g.code_gestionnaire as code_gestionnaire_text
            FROM dossier_client.client c
            LEFT JOIN dossier_client.gestionnaire g ON c.code_gestionnaire = g.id
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un client par son ID
    static async findById(id) {

        const query = `
            SELECT c.*, g.id as id_gestionnaire, g.nom_complet as nom_gestionnaire 
            FROM dossier_client.client c
            LEFT JOIN dossier_client.gestionnaire g ON c.code_gestionnaire = g.id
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
            code_gestionnaire
        } = clientData;

        const query = `
            UPDATE dossier_client.client 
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
                code_gestionnaire = $11
            WHERE id = $12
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
            code_gestionnaire,
            id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un client
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.client WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des clients par critères
    static async search(criteria) {
        let query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire 
            FROM dossier_client.client c
            LEFT JOIN dossier_client.gestionnaire g ON c.code_gestionnaire = g.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.code_client) {
            query += ` AND c.code_client ILIKE $${paramCount}`;
            values.push(`%${criteria.code_client}%`);
            paramCount++;
        }

        if (criteria.nom_complet_client) {
            query += ` AND c.nom_complet_client ILIKE $${paramCount}`;
            values.push(`%${criteria.nom_complet_client}%`);
            paramCount++;
        }

        if (criteria.code_gestionnaire) {
            query += ` AND c.code_gestionnaire = $${paramCount}`;
            values.push(criteria.code_gestionnaire);
            paramCount++;
        }

        query += ' ORDER BY c.created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    // Récupérer les clients par gestionnaire
    static async findByGestionnaire(gestionnaireId) {
        const query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire 
            FROM dossier_client.client c
            LEFT JOIN dossier_client.gestionnaire g ON c.code_gestionnaire = g.id
            WHERE c.code_gestionnaire = $1
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [gestionnaireId]);
        return result.rows;
    }


}

module.exports = Client;
