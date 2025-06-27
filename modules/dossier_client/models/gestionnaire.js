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

    // Récupérer les clients d'un gestionnaire, leur nombre de comptes, et le nombre de comptes par type
    static async getClientsComptesByGestionnaireId(gestionnaireId) {
        const query = `
            SELECT 
                c.id AS client_id,
                c.code_client,
                c.nom_complet_client,
                c.date_naissance,
                c.lieu_naissance,
                c.sexe AS client_sexe,
                c.adresse AS client_adresse,
                c.telephone AS client_telephone,
                c.email AS client_email,
                c.profession,
                c.type_client,
                compte.id AS compte_id,
                compte.numero_compte,
                tc.id AS type_compte_id,
                tc.libelle AS type_compte_libelle,
                tc.code_type AS type_compte_code
            FROM dossier_client.clients c
            LEFT JOIN dossier_client.compte compte ON compte.client_id = c.id
            LEFT JOIN dossier_client.type_compte tc ON compte.type_compte_id = tc.id
            WHERE c.gestionnaire_id = $1
            ORDER BY c.id
        `;
        const result = await pool.query(query, [gestionnaireId]);

        // Organiser les résultats en structure imbriquée
        const clientsMap = {};
        for (const row of result.rows) {
            if (!row.client_id) continue;
            if (!clientsMap[row.client_id]) {
                clientsMap[row.client_id] = {
                    id: row.client_id,
                    code_client: row.code_client,
                    nom_complet: row.nom_complet_client,
                    date_naissance: row.date_naissance,
                    lieu_naissance: row.lieu_naissance,
                    sexe: row.client_sexe,
                    adresse: row.client_adresse,
                    telephone: row.client_telephone,
                    email: row.client_email,
                    profession: row.profession,
                    type_client: row.type_client,
                    comptes: [],
                    nombre_comptes_par_type: {}
                };
            }
            if (row.compte_id) {
                const compteType = row.type_compte_libelle || 'Inconnu';
                clientsMap[row.client_id].comptes.push({
                    id: row.compte_id,
                    numero_compte: row.numero_compte,
                    type: {
                        code: row.type_compte_code,
                        libelle: compteType
                    }
                });
                // Comptage par type
                if (!clientsMap[row.client_id].nombre_comptes_par_type[compteType]) {
                    clientsMap[row.client_id].nombre_comptes_par_type[compteType] = 0;
                }
                clientsMap[row.client_id].nombre_comptes_par_type[compteType]++;
            }
        }

        // Convertir en tableau et organiser les clients et comptes
        const clients = Object.values(clientsMap).map(c => {
            c.nombre_comptes = c.comptes.length;
            return c;
        });

        return clients;
    }
}



module.exports = { Gestionnaire, Gestionnaires };
