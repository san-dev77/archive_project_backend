const pool = require('../../../db');

class Gestionnaire {
    // Créer un nouveau gestionnaire
    static async create(gestionnaireData) {
        console.log("response", gestionnaireData);

        const { code_gestionnaire, nom_complet, sexe, adresse, telephone, email, fonction, agence_id } = gestionnaireData;
        const query = `
            INSERT INTO dossier_client.gestionnaire 
            (code_gestionnaire, nom_complet, sexe, adresse, telephone, email, fonction, agence_id)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *
        `;
        const values = [code_gestionnaire, nom_complet, sexe, adresse, telephone, email, fonction, agence_id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les gestionnaires
    static async findAll() {
        const query = `
            SELECT g.*, a.nom_agence 
            FROM dossier_client.gestionnaire g
            LEFT JOIN dossier_client.agences a ON g.agence_id = a.id
            ORDER BY g.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un gestionnaire par son ID
    static async findById(id) {
        console.log("resonse", id);

        const query = `
            SELECT g.*, a.nom_agence 
            FROM dossier_client.gestionnaire g
            LEFT JOIN dossier_client.agences a ON g.agence_id = a.id
            WHERE g.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un gestionnaire
    static async update(id, gestionnaireData) {
        const { code_gestionnaire, nom_complet, sexe, adresse, telephone, email, fonction, agence_id } = gestionnaireData;
        const query = `
            UPDATE dossier_client.gestionnaire 
            SET code_gestionnaire = $1,
                nom_complet = $2,
                sexe = $3,
                adresse = $4,
                telephone = $5,
                email = $6,
                fonction = $7,
                agence_id = $8
            WHERE id = $9
            RETURNING *
        `;
        const values = [code_gestionnaire, nom_complet, sexe, adresse, telephone, email, fonction, agence_id, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un gestionnaire
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.gestionnaire WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des gestionnaires par critères
    static async search(criteria) {
        let query = `
            SELECT g.*, a.nom_agence 
            FROM dossier_client.gestionnaire g
            LEFT JOIN dossier_client.agences a ON g.agence_id = a.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.code_gestionnaire) {
            query += ` AND g.code_gestionnaire ILIKE $${paramCount}`;
            values.push(`%${criteria.code_gestionnaire}%`);
            paramCount++;
        }

        if (criteria.nom_complet) {
            query += ` AND g.nom_complet ILIKE $${paramCount}`;
            values.push(`%${criteria.nom_complet}%`);
            paramCount++;
        }

        if (criteria.agence_id) {
            query += ` AND g.agence_id = $${paramCount}`;
            values.push(criteria.agence_id);
            paramCount++;
        }

        query += ' ORDER BY g.created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    // Récupérer les gestionnaires par agence
    static async findByAgence(agenceId) {
        const query = `
            SELECT g.*, a.nom_agence 
            FROM dossier_client.gestionnaire g
            LEFT JOIN dossier_client.agences a ON g.agence_id = a.id
            WHERE g.agence_id = $1
            ORDER BY g.created_at DESC
        `;
        const result = await pool.query(query, [agenceId]);
        return result.rows;
    }
}



class Gestionnaires {
    // Créer un nouveau gestionnaire
    static async create(gestionnaireData) {
        const {
            code_gestionnaire,
            nom_complet,
            sexe,
            adresse,
            telephone,
            email,
            fonction,
            structure_id
        } = gestionnaireData;

        const query = `
            INSERT INTO dossier_client.gestionnaires 
            (code_gestionnaire, nom_complet, sexe, adresse, telephone, email, fonction, structure_id)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *
        `;
        const values = [
            code_gestionnaire,
            nom_complet,
            sexe,
            adresse,
            telephone,
            email,
            fonction,
            structure_id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les gestionnaires
    static async findAllNew() {
        const query = `
            SELECT g.*, s.nom_structure
            FROM dossier_client.gestionnaires g
            LEFT JOIN dossier_client.structures s ON g.structure_id = s.id
            ORDER BY g.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un gestionnaire par son ID
    static async findById(id) {
        const query = `
            SELECT g.*, s.nom_structure
            FROM dossier_client.gestionnaires g
            LEFT JOIN dossier_client.structures s ON g.structure_id = s.id
            WHERE g.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un gestionnaire
    static async update(id, gestionnaireData) {
        const {
            code_gestionnaire,
            nom_complet,
            sexe,
            adresse,
            telephone,
            email,
            fonction,
            structure_id
        } = gestionnaireData;

        const query = `
            UPDATE dossier_client.gestionnaires 
            SET code_gestionnaire = $1,
                nom_complet = $2,
                sexe = $3,
                adresse = $4,
                telephone = $5,
                email = $6,
                fonction = $7,
                structure_id = $8
            WHERE id = $9
            RETURNING *
        `;
        const values = [
            code_gestionnaire,
            nom_complet,
            sexe,
            adresse,
            telephone,
            email,
            fonction,
            structure_id,
            id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un gestionnaire
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.gestionnaires WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}



module.exports = { Gestionnaire, Gestionnaires };
