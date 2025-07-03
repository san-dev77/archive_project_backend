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

    // Récupérer les clients par gestionnaire avec nombre de comptes par type
    static async findByGestionnaire(gestionnaireId) {
        const query = `
            SELECT 
                c.*,
                g.nom_complet as nom_gestionnaire,
                s.nom_structure,
                COALESCE(json_object_agg(tc.libelle, compte_count), '{}') as nombre_comptes_par_type,
                COALESCE(
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'compte_id', co.id,
                            'numero_compte', co.numero_compte,
                            'type_compte', jsonb_build_object(
                                'id', tc2.id,
                                'code_type', tc2.code_type,
                                'libelle', tc2.libelle
                            ),
                            'date_ouverture', co.date_ouverture,
                            'statut', co.statut
                        )
                    ) FILTER (WHERE co.id IS NOT NULL), '[]'
                ) as comptes
            FROM dossier_client.clients c
            LEFT JOIN dossier_client.gestionnaire g ON c.gestionnaire_id = g.id
            LEFT JOIN dossier_client.structures s ON c.structure_id = s.id
            LEFT JOIN (
                SELECT 
                    co.client_id, 
                    tc.libelle, 
                    COUNT(co.id) as compte_count
                FROM dossier_client.compte co
                LEFT JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
                GROUP BY co.client_id, tc.libelle
            ) compte_stats ON compte_stats.client_id = c.id
            LEFT JOIN dossier_client.type_compte tc ON compte_stats.libelle = tc.libelle
            LEFT JOIN dossier_client.compte co ON co.client_id = c.id
            LEFT JOIN dossier_client.type_compte tc2 ON co.type_compte_id = tc2.id
            WHERE c.gestionnaire_id = $1
            GROUP BY c.id, g.nom_complet, s.nom_structure
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [gestionnaireId]);
        // On parse le champ nombre_comptes_par_type pour chaque client
        return result.rows.map(row => ({
            ...row,
            nombre_comptes_par_type: row.nombre_comptes_par_type ? row.nombre_comptes_par_type : {}
        }));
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

    //recuperer tous les clients qui ont des comptes par types de comptes regrouper sans doublons
    static async findByGestionnaireWithComptes() {
        const query = `
            SELECT 
                c.*, 
                co.id as compte_id, 
                co.numero_compte, 
                co.date_ouverture, 
                co.statut, 
                tc.libelle as type_compte_libelle, 
                tc.code_type as type_compte_code, 
                tc.id as type_compte_id
            FROM dossier_client.clients c
            INNER JOIN dossier_client.compte co ON c.id = co.client_id
            LEFT JOIN dossier_client.type_compte tc ON co.type_compte_id = tc.id
        `;
        const result = await pool.query(query);

        // Regrouper les comptes par client pour éviter les doublons
        const clientsMap = new Map();

        for (const row of result.rows) {
            const clientId = row.id;
            if (!clientsMap.has(clientId)) {
                // Créer l'objet client sans les infos du compte
                const {
                    compte_id, numero_compte, date_ouverture, statut,
                    type_compte_libelle, type_compte_code, type_compte_id,
                    ...clientData
                } = row;

                clientsMap.set(clientId, {
                    ...clientData,
                    comptes: []
                });
            }
            // Ajouter le compte à la liste des comptes du client
            clientsMap.get(clientId).comptes.push({
                compte_id: row.compte_id,
                numero_compte: row.numero_compte,
                date_ouverture: row.date_ouverture,
                statut: row.statut,
                type_compte_libelle: row.type_compte_libelle,
                type_compte_code: row.type_compte_code,
                type_compte_id: row.type_compte_id
            });
        }

        // Retourner la liste des clients regroupés avec leurs comptes
        return Array.from(clientsMap.values());
    }
}

module.exports = Clients;
