const { getClientsByStructureWithDetails, getComptesParTypeEtDocuments } = require('../models/search');

async function searchClientsByStructure(req, res) {
    try {
        const { structureId } = req.params;
        if (!structureId) {
            return res.status(400).json({ error: 'structureId requis' });
        }
        const clients = await getClientsByStructureWithDetails(structureId);
        res.json(clients);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
}



async function getComptesParTypeEtDocumentsController(req, res) {
    try {
        const { clientId } = req.params;
        if (!clientId) {
            return res.status(400).json({ error: 'clientId requis' });
        }
        const result = await getComptesParTypeEtDocuments(clientId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
}

const { searchClients } = require('../models/search');

async function searchClientsController(req, res) {
    try {
        const { code_client, nom_complet_client, type_client } = req.body;
        const results = await searchClients({ code_client, nom_complet_client, type_client });
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
}


const { getComptesParTypeEtDossiersAvecData } = require('../models/search');

/**
 * Contrôleur pour récupérer, pour un client donné :
 * - ses comptes groupés par type,
 * - pour chaque compte, les types de dossier (type_document) associés,
 * - pour chaque dossier, les données du dossier (dossier + document_metadata).
 */
async function getComptesParTypeEtDossiersAvecDataController(req, res) {
    try {
        const { clientId } = req.params;
        if (!clientId) {
            return res.status(400).json({ error: 'clientId requis' });
        }
        const result = await getComptesParTypeEtDossiersAvecData(clientId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
}


module.exports = { searchClientsByStructure, getComptesParTypeEtDocumentsController, searchClientsController, getComptesParTypeEtDossiersAvecDataController };