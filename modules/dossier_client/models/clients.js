const pool = require('../../../db');

class Clients {
    // Créer un nouveau client
    static async create(clientData) {
        console.log(clientData);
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
            structure_id,
            // Données spécifiques aux clients moraux
            client_moral
        } = clientData;

        // Extraire les données du client moral si elles existent
        const type_societe = client_moral?.type_societe;
        const nom_societe = client_moral?.nom_societe;
        const date_creation_societe = client_moral?.date_creation_societe;
        const registre_commerce = client_moral?.registre_commerce;
        const date_rccm = client_moral?.date_rccm;
        const numero_fiscal = client_moral?.numero_fiscal;

        // Démarrer une transaction
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Insérer le client principal
            const clientQuery = `
                INSERT INTO dossier_client.clients 
                (code_client, nom_complet_client, date_naissance, lieu_naissance, sexe, 
                adresse, telephone, email, profession, type_client, gestionnaire_id, structure_id)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                RETURNING *
            `;
            const clientValues = [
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

            const clientResult = await client.query(clientQuery, clientValues);
            const newClient = clientResult.rows[0];

            // Si c'est un client moral, insérer les informations supplémentaires
            if (type_client === 'morale' && (type_societe || nom_societe || date_creation_societe || registre_commerce || date_rccm || numero_fiscal)) {
                const moralQuery = `
                    INSERT INTO dossier_client.clients_moraux 
                    (client_id, type_societe, nom_societe, date_creation_societe, registre_commerce, date_rccm, numero_fiscal)
                    VALUES ($1, $2, $3, $4, $5, $6, $7)
                    RETURNING *
                `;
                const moralValues = [
                    newClient.id,
                    type_societe,
                    nom_societe,
                    date_creation_societe,
                    registre_commerce,
                    date_rccm,
                    numero_fiscal
                ];

                const moralResult = await client.query(moralQuery, moralValues);
                newClient.client_moral = moralResult.rows[0];
            }

            await client.query('COMMIT');
            return newClient;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Récupérer tous les clients
    static async findAll() {
        const query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire, s.nom_structure,
                   cm.type_societe, cm.nom_societe, cm.date_creation_societe, cm.registre_commerce, 
                   cm.date_rccm, cm.numero_fiscal
            FROM dossier_client.clients c
            LEFT JOIN dossier_client.gestionnaire g ON c.gestionnaire_id = g.id
            LEFT JOIN dossier_client.structures s ON c.structure_id = s.id
            LEFT JOIN dossier_client.clients_moraux cm ON c.id = cm.client_id
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query);

        // Organiser les données pour chaque client
        return result.rows.map(client => {
            // Si c'est un client moral, organiser les données
            if (client.type_client === 'MORALE' && client.type_societe) {
                client.client_moral = {
                    type_societe: client.type_societe,
                    nom_societe: client.nom_societe,
                    date_creation_societe: client.date_creation_societe,
                    registre_commerce: client.registre_commerce,
                    date_rccm: client.date_rccm,
                    numero_fiscal: client.numero_fiscal
                };
                // Supprimer les champs de la table clients_moraux du niveau principal
                delete client.type_societe;
                delete client.nom_societe;
                delete client.date_creation_societe;
                delete client.registre_commerce;
                delete client.date_rccm;
                delete client.numero_fiscal;
            }
            return client;
        });
    }

    // Récupérer un client par son ID
    static async findById(id) {
        const query = `
            SELECT c.*, g.nom_complet as nom_gestionnaire, s.nom_structure,
                   cm.type_societe, cm.nom_societe, cm.date_creation_societe, cm.registre_commerce, 
                   cm.date_rccm, cm.numero_fiscal
            FROM dossier_client.clients c
            LEFT JOIN dossier_client.gestionnaire g ON c.gestionnaire_id = g.id
            LEFT JOIN dossier_client.structures s ON c.structure_id = s.id
            LEFT JOIN dossier_client.clients_moraux cm ON c.id = cm.client_id
            WHERE c.id = $1
        `;
        const result = await pool.query(query, [id]);

        if (result.rows[0]) {
            const client = result.rows[0];
            // Si c'est un client moral, organiser les données
            if (client.type_client === 'MORALE' && client.type_societe) {
                client.client_moral = {
                    type_societe: client.type_societe,
                    nom_societe: client.nom_societe,
                    date_creation_societe: client.date_creation_societe,
                    registre_commerce: client.registre_commerce,
                    date_rccm: client.date_rccm,
                    numero_fiscal: client.numero_fiscal
                };
                // Supprimer les champs de la table clients_moraux du niveau principal
                delete client.type_societe;
                delete client.nom_societe;
                delete client.date_creation_societe;
                delete client.registre_commerce;
                delete client.date_rccm;
                delete client.numero_fiscal;
            }
        }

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
            structure_id,
            // Données spécifiques aux clients moraux
            client_moral
        } = clientData;

        // Extraire les données du client moral si elles existent
        const type_societe = client_moral?.type_societe;
        const nom_societe = client_moral?.nom_societe;
        const date_creation_societe = client_moral?.date_creation_societe;
        const registre_commerce = client_moral?.registre_commerce;
        const date_rccm = client_moral?.date_rccm;
        const numero_fiscal = client_moral?.numero_fiscal;

        // Démarrer une transaction
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Mettre à jour le client principal
            const clientQuery = `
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
            const clientValues = [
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

            const clientResult = await client.query(clientQuery, clientValues);
            const updatedClient = clientResult.rows[0];

            // Si c'est un client moral, mettre à jour ou insérer les informations supplémentaires
            if (type_client === 'MORALE' && (type_societe || nom_societe || date_creation_societe || registre_commerce || date_rccm || numero_fiscal)) {
                // Vérifier si l'enregistrement existe déjà
                const checkQuery = 'SELECT id FROM dossier_client.clients_moraux WHERE client_id = $1';
                const checkResult = await client.query(checkQuery, [id]);

                if (checkResult.rows.length > 0) {
                    // Mettre à jour l'enregistrement existant
                    const moralQuery = `
                        UPDATE dossier_client.clients_moraux 
                        SET type_societe = $1, nom_societe = $2, date_creation_societe = $3, registre_commerce = $4, 
                            date_rccm = $5, numero_fiscal = $6
                        WHERE client_id = $7
                        RETURNING *
                    `;
                    const moralValues = [
                        type_societe || null,
                        nom_societe || null,
                        date_creation_societe || null,
                        registre_commerce || null,
                        date_rccm || null,
                        numero_fiscal || null,
                        id
                    ];

                    const moralResult = await client.query(moralQuery, moralValues);
                    updatedClient.client_moral = moralResult.rows[0];
                } else {
                    // Insérer un nouvel enregistrement
                    const moralQuery = `
                        INSERT INTO dossier_client.clients_moraux 
                        (client_id, type_societe, nom_societe, date_creation_societe, registre_commerce, date_rccm, numero_fiscal)
                        VALUES ($1, $2, $3, $4, $5, $6, $7)
                        RETURNING *
                    `;
                    const moralValues = [
                        id,
                        type_societe || null,
                        nom_societe || null,
                        date_creation_societe || null,
                        registre_commerce || null,
                        date_rccm || null,
                        numero_fiscal || null
                    ];

                    const moralResult = await client.query(moralQuery, moralValues);
                    updatedClient.client_moral = moralResult.rows[0];
                }
            }

            await client.query('COMMIT');
            return updatedClient;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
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
