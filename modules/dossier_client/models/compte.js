const pool = require('../../../db');

// Classe pour gérer les types de compte
class TypeCompte {
    // Créer un nouveau type de compte
    static async create(typeCompteData) {
        console.log("response", typeCompteData);

        const { code_type, libelle, description } = typeCompteData;
        const query = `
            INSERT INTO dossier_client.type_compte 
            (code_type, libelle, description)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const values = [code_type, libelle, description];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les types de compte
    static async findAll() {
        const query = 'SELECT * FROM dossier_client.type_compte ORDER BY created_at DESC';
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un type de compte par son ID
    static async findById(id) {
        const query = 'SELECT * FROM dossier_client.type_compte WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un type de compte
    static async update(id, typeCompteData) {
        const { code_type, libelle, description } = typeCompteData;
        const query = `
            UPDATE dossier_client.type_compte 
            SET code_type = $1, libelle = $2, description = $3
            WHERE id = $4
            RETURNING *
        `;
        const values = [code_type, libelle, description, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un type de compte
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.type_compte WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer tous les comptes liés à un type de compte
    static async findComptesByTypeId(typeId) {
        console.log(typeId);

        const query = `
            SELECT 
                c.*,
                tc.code_type,
                tc.libelle as type_compte_libelle,
                tc.description as type_compte_description,
                cl.nom_complet_client
            FROM dossier_client.compte c
            INNER JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            WHERE tc.id = $1
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [typeId]);
        return result.rows;
    }
}

// Classe pour gérer les comptes
class Compte {
    // Créer un nouveau compte
    static async create(compteData) {
        const {
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut
        } = compteData;

        // Vérifier si le type de compte existe
        const typeCompte = await TypeCompte.findById(type_compte_id);
        if (!typeCompte) {
            throw new Error('Type de compte non trouvé');
        }

        const query = `
            INSERT INTO dossier_client.compte 
            (numero_compte, type_compte_id, client_id, date_ouverture, statut)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const values = [
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut || 'ACTIF'
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Récupérer tous les comptes
    static async findAll() {
        const query = `
            SELECT c.*, tc.libelle as type_compte_libelle, cl.nom_complet_client
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Récupérer un compte par son ID
    static async findById(id) {
        const query = `
            SELECT c.*, tc.libelle as type_compte_libelle, cl.nom_complet_client
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            WHERE c.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Mettre à jour un compte
    static async update(id, compteData) {
        const {
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut
        } = compteData;

        // Vérifier si le type de compte existe
        if (type_compte_id) {
            const typeCompte = await TypeCompte.findById(type_compte_id);
            if (!typeCompte) {
                throw new Error('Type de compte non trouvé');
            }
        }

        const query = `
            UPDATE dossier_client.compte 
            SET numero_compte = $1,
                type_compte_id = $2,
                client_id = $3,
                date_ouverture = $4,
                statut = $5
            WHERE id = $6
            RETURNING *
        `;
        const values = [
            numero_compte,
            type_compte_id,
            client_id,
            date_ouverture,
            statut,
            id
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Supprimer un compte
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.compte WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Rechercher des comptes par critères
    static async search(criteria) {
        let query = `
            SELECT c.*, tc.libelle as type_compte_libelle, cl.nom_complet_client
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            LEFT JOIN dossier_client.client cl ON c.client_id = cl.id
            WHERE 1=1
        `;
        const values = [];
        let paramCount = 1;

        if (criteria.numero_compte) {
            query += ` AND c.numero_compte ILIKE $${paramCount}`;
            values.push(`%${criteria.numero_compte}%`);
            paramCount++;
        }

        if (criteria.type_compte_id) {
            query += ` AND c.type_compte_id = $${paramCount}`;
            values.push(criteria.type_compte_id);
            paramCount++;
        }

        if (criteria.client_id) {
            query += ` AND c.client_id = $${paramCount}`;
            values.push(criteria.client_id);
            paramCount++;
        }

        if (criteria.statut) {
            query += ` AND c.statut = $${paramCount}`;
            values.push(criteria.statut);
            paramCount++;
        }

        query += ' ORDER BY c.created_at DESC';

        const result = await pool.query(query, values);
        return result.rows;
    }

    // Récupérer les comptes par client
    static async findByClient(clientId) {
        const query = `
            SELECT c.*, tc.libelle as type_compte_libelle
            FROM dossier_client.compte c
            LEFT JOIN dossier_client.type_compte tc ON c.type_compte_id = tc.id
            WHERE c.client_id = $1
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [clientId]);
        return result.rows;
    }
}

module.exports = { TypeCompte, Compte };
