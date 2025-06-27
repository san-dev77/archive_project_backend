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

    // Récupérer les gestionnaires d'une structure, les clients de chaque gestionnaire,
    // l'agence de chaque client, et le nombre et type de comptes de chaque client
    static async getGestionnairesClientsComptesByStructureId(structureId) {
        const query = `
            SELECT 
                g.id AS gestionnaire_id,
                g.code_gestionnaire,
                g.nom_complet AS gestionnaire_nom,
                g.sexe AS gestionnaire_sexe,
                g.adresse AS gestionnaire_adresse,
                g.telephone AS gestionnaire_telephone,
                g.email AS gestionnaire_email,
                g.fonction AS gestionnaire_fonction,
                s.id AS structure_id,
                s.nom_structure AS structure_nom,
                s.type_structure AS structure_type,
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
                agence.id AS agence_id,
                agence.nom_structure AS agence_nom,
                agence.code_structure AS agence_code,
                compte.id AS compte_id,
                compte.numero_compte,
                tc.id AS type_compte_id,
                tc.libelle AS type_compte_libelle,
                tc.code_type AS type_compte_code
            FROM dossier_client.gestionnaires g
            INNER JOIN dossier_client.structures s ON g.structure_id = s.id
            LEFT JOIN dossier_client.clients c ON c.gestionnaire_id = g.id
            LEFT JOIN dossier_client.structures agence ON agence.id = c.structure_id AND agence.type_structure = 'AGENCE'
            LEFT JOIN dossier_client.compte compte ON compte.client_id = c.id
            LEFT JOIN dossier_client.type_compte tc ON compte.type_compte_id = tc.id
            WHERE g.structure_id = $1
            ORDER BY g.id, c.id
        `
        const result = await db.query(query, [structureId]);

        // Organiser les résultats en structure imbriquée
        const gestionnairesMap = {};
        for (const row of result.rows) {
            if (!row.gestionnaire_id) continue;
            if (!gestionnairesMap[row.gestionnaire_id]) {
                gestionnairesMap[row.gestionnaire_id] = {
                    id: row.gestionnaire_id,
                    code_gestionnaire: row.code_gestionnaire,
                    nom_complet: row.gestionnaire_nom,
                    sexe: row.gestionnaire_sexe,
                    adresse: row.gestionnaire_adresse,
                    telephone: row.gestionnaire_telephone,
                    email: row.gestionnaire_email,
                    fonction: row.gestionnaire_fonction,
                    structure: {
                        id: row.structure_id,
                        nom: row.structure_nom,
                        type: row.structure_type
                    },
                    clients: {}
                };
            }
            if (row.client_id) {
                if (!gestionnairesMap[row.gestionnaire_id].clients[row.client_id]) {
                    gestionnairesMap[row.gestionnaire_id].clients[row.client_id] = {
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
                        agence: row.agence_id ? {
                            id: row.agence_id,
                            nom: row.agence_nom,
                            code: row.agence_code
                        } : null,
                        comptes: [],
                        nombre_comptes_par_type: {}
                    };
                }
                if (row.compte_id) {
                    const compteType = row.type_compte_libelle || 'Inconnu';
                    gestionnairesMap[row.gestionnaire_id].clients[row.client_id].comptes.push({
                        id: row.compte_id,
                        numero_compte: row.numero_compte,
                        type: {
                            code: row.type_compte_code,
                            libelle: compteType
                        }
                    });
                    // Comptage par type
                    if (!gestionnairesMap[row.gestionnaire_id].clients[row.client_id].nombre_comptes_par_type[compteType]) {
                        gestionnairesMap[row.gestionnaire_id].clients[row.client_id].nombre_comptes_par_type[compteType] = 0;
                    }
                    gestionnairesMap[row.gestionnaire_id].clients[row.client_id].nombre_comptes_par_type[compteType]++;
                }
            }
        }

        // Convertir en tableau et organiser les clients et comptes
        const gestionnaires = Object.values(gestionnairesMap).map(g => {
            g.clients = Object.values(g.clients).map(c => {
                // Ajouter le nombre de comptes
                c.nombre_comptes = c.comptes.length;
                return c;
            });
            return g;
        });

        return gestionnaires;
    }
}

module.exports = Structure;

