const Dossier = require('../models/dossier');
const { validationResult } = require('express-validator');

// Créer un nouveau dossier
exports.create = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const dossier = await Dossier.create(req.body);
        res.status(201).json(dossier);
    } catch (error) {
        console.error('Erreur lors de la création du dossier:', error);
        res.status(500).json({ message: 'Erreur lors de la création du dossier' });
    }
};

// Récupérer tous les dossiers
exports.findAll = async (req, res) => {
    try {
        const dossiers = await Dossier.findAll();
        res.json(dossiers);
    } catch (error) {
        console.error('Erreur lors de la récupération des dossiers:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des dossiers' });
    }
};

// Récupérer un dossier par son ID
exports.findById = async (req, res) => {
    try {
        const dossier = await Dossier.findById(req.params.id);
        if (!dossier) {
            return res.status(404).json({ message: 'Dossier non trouvé' });
        }
        res.json(dossier);
    } catch (error) {
        console.error('Erreur lors de la récupération du dossier:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération du dossier' });
    }
};

// Récupérer un dossier et ses datas en fonction de l'id d'un client
exports.findByClientId = async (req, res) => {
    try {
        const dossier = await Dossier.findByClientId(req.params.id);
        if (!dossier) {
            return res.status(404).json({ message: 'Dossier non trouvé' });
        }
        res.json(dossier);
    } catch (error) {
        console.error('Erreur lors de la récupération du dossier:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération du dossier' });
    }
};

// Mettre à jour un dossier
exports.update = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const dossier = await Dossier.update(req.params.id, req.body);
        if (!dossier) {
            return res.status(404).json({ message: 'Dossier non trouvé' });
        }
        res.json(dossier);
    } catch (error) {
        console.error('Erreur lors de la mise à jour du dossier:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour du dossier' });
    }
};

// Supprimer un dossier
exports.delete = async (req, res) => {
    try {
        const dossier = await Dossier.delete(req.params.id);
        if (!dossier) {
            return res.status(404).json({ message: 'Dossier non trouvé' });
        }
        res.json({ message: 'Dossier supprimé avec succès' });
    } catch (error) {
        console.error('Erreur lors de la suppression du dossier:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression du dossier' });
    }
};

// Rechercher des dossiers
exports.search = async (req, res) => {
    try {
        const dossiers = await Dossier.search(req.query);
        res.json(dossiers);
    } catch (error) {
        console.error('Erreur lors de la recherche des dossiers:', error);
        res.status(500).json({ message: 'Erreur lors de la recherche des dossiers' });
    }
};

// Récupérer les dossiers par client
exports.findByClient = async (req, res) => {
    try {
        const dossiers = await Dossier.findByClient(req.params.clientId);
        res.json(dossiers);
    } catch (error) {
        console.error('Erreur lors de la récupération des dossiers du client:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des dossiers du client' });
    }
};

// Récupérer les dossiers par type
exports.findByType = async (req, res) => {
    try {
        const dossiers = await Dossier.findByType(req.params.typeId);
        res.json(dossiers);
    } catch (error) {
        console.error('Erreur lors de la récupération des dossiers par type:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des dossiers par type' });
    }
};

// Récupérer les dossiers par date de création
exports.findByDateRange = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const dossiers = await Dossier.findByDateRange(startDate, endDate);
        res.json(dossiers);
    } catch (error) {
        console.error('Erreur lors de la récupération des dossiers par date:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des dossiers par date' });
    }
};

// Récupérer les pièces liées à un type de document
exports.getPiecesByTypeDocument = async (req, res) => {

    try {
        const { id } = req.params;
        const { dossier_id } = req.body
        if (!id) {
            return res.status(400).json({ message: 'typeDocumentId manquant' });
        }
        const pieces = await Dossier.getPiecesByTypeDocument(id, dossier_id);
        res.json(pieces);
    } catch (error) {
        console.error('Erreur lors de la récupération des pièces par type de document:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des pièces par type de document' });
    }
};

exports.setPieceDisponible = async (req, res) => {
    console.log("test", req.body);
    try {
        const { dossier_id, piece_id, disponible } = req.body;
        const piece = await Dossier.setPieceDisponible(dossier_id, piece_id, disponible);
        res.json(piece);
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la disponibilité de la pièce:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour de la disponibilité de la pièce' });
    }
};