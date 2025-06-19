const db = require('../../../db');

class Structure {
    // Créer une nouvelle structure
    static async create(structureData) {
        const { code_structure, nom_structure, type_structure, description, adresse, parent_id } = structureData;
        const query = `
            INSERT INTO dossier_client.structures 
            (code_structure, nom_structure, type_structure, description, adresse, parent_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const values = [code_structure, nom_structure, type_structure, description, adresse, parent_id || null];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Récupérer toutes les structures
    static async findAll() {
        const query = 'SELECT * FROM dossier_client.structures ORDER BY created_at DESC';
        const result = await db.query(query);
        return result.rows;
    }

    // Récupérer une structure par son ID
    static async findById(id) {
        const query = 'SELECT * FROM dossier_client.structures WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer une structure par son code
    static async findByCode(code) {
        const query = 'SELECT * FROM dossier_client.structures WHERE code_structure = $1';
        const result = await db.query(query, [code]);
        return result.rows[0];
    }

    // Mettre à jour une structure
    static async update(id, structureData) {
        const { code_structure, nom_structure, type_structure, description, adresse, parent_id } = structureData;
        const query = `
            UPDATE dossier_client.structures 
            SET code_structure = $1,
                nom_structure = $2,
                type_structure = $3,
                description = $4,
                adresse = $5,
                parent_id = $6
            WHERE id = $7
            RETURNING *
        `;
        const values = [code_structure, nom_structure, type_structure, description, adresse, parent_id || null, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Supprimer une structure
    static async delete(id) {
        const query = 'DELETE FROM dossier_client.structures WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Récupérer les structures par type
    static async findByType(type) {
        const query = 'SELECT * FROM dossier_client.structures WHERE type_structure = $1';
        const result = await db.query(query, [type]);
        return result.rows;
    }

    // Récupérer les structures enfants d'une structure parent
    static async findChildren(parentId) {
        const query = 'SELECT * FROM dossier_client.structures WHERE parent_id = $1';
        const result = await db.query(query, [parentId]);
        return result.rows;
    }

    s
    // Récupérer les gestionnaires d'une structure
    static async findGestionnairesByAgenceId(structureId) {
        const query = `
            SELECT g.* 
            FROM dossier_client.gestionnaires g
            INNER JOIN dossier_client.structures s ON g.structure_id = s.id
            WHERE g.structure_id = $1 AND s.type_structure = 'AGENCE'
        `;
        const result = await db.query(query, [structureId]);
        return result.rows;
    }


    // Récupérer tous les gestionnaires avec les informations de leur structure
    static async findAllGestionnairesWithStructure() {
        const query = `
            SELECT g.*, s.nom_structure, s.code_structure, s.type_structure, s.description, s.adresse as adresse_structure
            FROM dossier_client.gestionnaires g
            LEFT JOIN dossier_client.structures s ON g.structure_id = s.id
            ORDER BY g.nom_complet
        `;
        const result = await db.query(query);
        return result.rows;
    }

}



module.exports = Structure;

