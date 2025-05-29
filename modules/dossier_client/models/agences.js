const db = require('../../../db');

// Méthode pour récupérer toutes les agences
const getAllAgences = async () => {
    try {

        const result = await db.query('SELECT * FROM dossier_client.agences ORDER BY created_at DESC');
        return JSON.parse(JSON.stringify(result.rows));
    } catch (error) {
        throw error;
    }
};

// Méthode pour récupérer une agence par son ID
const getAgenceById = async (id) => {
    try {
        const result = await db.query('SELECT * FROM dossier_client.agences WHERE id = $1', [id]);
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour créer une nouvelle agence
const createAgence = async (agenceData) => {
    const { code_agence, nom_agence, description, adresse } = agenceData;
    try {
        const result = await db.query(
            'INSERT INTO dossier_client.agences (code_agence, nom_agence, description, adresse) VALUES ($1, $2, $3, $4) RETURNING *',
            [code_agence, nom_agence, description, adresse]
        );
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour mettre à jour une agence
const updateAgence = async (id, agenceData) => {
    const { code_agence, nom_agence, description, adresse } = agenceData;
    try {
        const result = await db.query(
            'UPDATE dossier_client.agences SET code_agence = $1, nom_agence = $2, description = $3, adresse = $4 WHERE id = $5 RETURNING *',
            [code_agence, nom_agence, description, adresse, id]
        );
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour supprimer une agence
const deleteAgence = async (id) => {
    try {
        const result = await db.query('DELETE FROM dossier_client.agences WHERE id = $1 RETURNING *', [id]);
        return JSON.parse(JSON.stringify(result.rows[0]));
    } catch (error) {
        throw error;
    }
};

// Méthode pour rechercher des agences
const searchAgences = async (searchTerm) => {
    try {
        const result = await db.query(
            'SELECT * FROM dossier_client.agences WHERE code_agence ILIKE $1 OR nom_agence ILIKE $1 OR description ILIKE $1 OR adresse ILIKE $1',
            [`%${searchTerm}%`]
        );
        return JSON.parse(JSON.stringify(result.rows));
    } catch (error) {
        throw error;
    }
};

module.exports = {
    getAllAgences,
    getAgenceById,
    createAgence,
    updateAgence,
    deleteAgence,
    searchAgences
};
