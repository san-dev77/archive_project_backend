const agenceModel = require('../models/agences');

// Récupérer toutes les agences
const getAllAgences = async (req, res) => {
    try {
        const agences = await agenceModel.getAllAgences();
        res.json(agences);
    } catch (error) {
        console.error('Erreur lors de la récupération des agences:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des agences' });
    }
};

// Récupérer une agence par son ID
const getAgenceById = async (req, res) => {
    try {
        const agence = await agenceModel.getAgenceById(req.params.id);
        if (!agence) {
            return res.status(404).json({ message: 'Agence non trouvée' });
        }
        res.json(agence);
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'agence:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération de l\'agence' });
    }
};

// Créer une nouvelle agence
const createAgence = async (req, res) => {
    try {
        const newAgence = await agenceModel.createAgence(req.body);
        res.status(201).json(newAgence);
    } catch (error) {
        console.error('Erreur lors de la création de l\'agence:', error);
        res.status(500).json({ message: 'Erreur lors de la création de l\'agence' });
    }
};

// Mettre à jour une agence
const updateAgence = async (req, res) => {
    try {
        const updatedAgence = await agenceModel.updateAgence(req.params.id, req.body);
        if (!updatedAgence) {
            return res.status(404).json({ message: 'Agence non trouvée' });
        }
        res.json(updatedAgence);
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'agence:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour de l\'agence' });
    }
};

// Supprimer une agence
const deleteAgence = async (req, res) => {
    try {
        const deletedAgence = await agenceModel.deleteAgence(req.params.id);
        if (!deletedAgence) {
            return res.status(404).json({ message: 'Agence non trouvée' });
        }
        res.json({ message: 'Agence supprimée avec succès' });
    } catch (error) {
        console.error('Erreur lors de la suppression de l\'agence:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression de l\'agence' });
    }
};

// Rechercher des agences
const searchAgences = async (req, res) => {
    try {
        const searchTerm = req.query.q;
        if (!searchTerm) {
            return res.status(400).json({ message: 'Le terme de recherche est requis' });
        }
        const agences = await agenceModel.searchAgences(searchTerm);
        res.json(agences);
    } catch (error) {
        console.error('Erreur lors de la recherche des agences:', error);
        res.status(500).json({ message: 'Erreur lors de la recherche des agences' });
    }
};

// Récupérer les détails d'une agence (clients, gestionnaires, comptes)
const getAgenceDetails = async (req, res) => {
    try {
        const agenceDetails = await agenceModel.getAgenceDetails(req.params.id);
        if (!agenceDetails) {
            return res.status(404).json({ message: 'Agence non trouvée' });
        }
        res.json(agenceDetails);
    } catch (error) {
        console.error('Erreur lors de la récupération des détails de l\'agence:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des détails de l\'agence' });
    }
};


// Récupérer les documents requis pour un type de compte
const getTypeCompteDocuments = async (req, res) => {
    try {
        console.log(req.params);

        const compteId = req.params.compteId;

        if (!compteId) {
            return res.status(400).json({ message: 'L\'identifiant du compte est requis' });
        }

        const documents = await agenceModel.getTypeCompteDocuments(compteId);
        if (!documents || documents.length === 0) {
            return res.status(404).json({ message: 'Aucun document trouvé pour ce compte' });
        }

        res.json(documents);
    } catch (error) {
        console.error('Erreur lors de la récupération des documents du compte:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des documents du compte' });
    }
};


const getTypeCompteDocType = async (req, res) => {
    try {
        console.log(req.params);

        const compteId = req.params.compteId;
        const docType = await agenceModel.getTypeCompteDocType(compteId);
        res.json(docType);
    } catch (error) {
        console.error('Erreur lors de la récupération des types de documents du compte:', error);
    }
};

const getTypePiecesLinked = async (req, res) => {
    try {
        console.log(req.params);

        const compteId = req.params.compteId;
        const pieces = await agenceModel.getTypePiecesLinked(compteId);
        res.json(pieces);
    } catch (error) {
        console.error('Erreur lors de la récupération des pièces liées au compte:', error);
    }
};

const getDossierByClientId = async (req, res) => {
    try {
        console.log(req.params);

        const clientId = req.params.clientId;
        const dossier = await agenceModel.getDossierByClientId(clientId);
        res.json(dossier);
    } catch (error) {
        console.error('Erreur lors de la récupération des dossiers du client:', error);
    }
};

module.exports = {
    getAllAgences,
    getAgenceById,
    createAgence,
    updateAgence,
    deleteAgence,
    searchAgences,
    getAgenceDetails,
    getTypeCompteDocuments,
    getTypeCompteDocType,
    getTypePiecesLinked,
    getDossierByClientId
};
