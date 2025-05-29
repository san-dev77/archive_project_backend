const { Pieces, LinkedPiece } = require('../models/pieces');

// Créer une nouvelle pièce
exports.create = async (req, res) => {
    try {
        const piece = await Pieces.create(req.body);
        res.status(201).json(piece);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer toutes les pièces
exports.findAll = async (req, res) => {
    try {
        const pieces = await Pieces.findAll();
        res.status(200).json(pieces);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer une pièce par son ID
exports.findById = async (req, res) => {
    try {
        const piece = await Pieces.findById(req.params.id);
        if (!piece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }
        res.status(200).json(piece);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour une pièce
exports.update = async (req, res) => {
    try {
        const piece = await Pieces.update(req.params.id, req.body);
        if (!piece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }
        res.status(200).json(piece);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer une pièce
exports.delete = async (req, res) => {
    try {
        const piece = await Pieces.delete(req.params.id);
        if (!piece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }
        res.status(200).json({ message: 'Pièce supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rechercher des pièces
exports.search = async (req, res) => {
    try {
        const pieces = await Pieces.search(req.query);
        res.status(200).json(pieces);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Créer un lien entre une pièce et un type de document
exports.createLink = async (req, res) => {
    try {
        const { piece_ids, type_id } = req.body;

        // Créer toutes les liaisons en parallèle
        const createdLinks = await Promise.all(
            piece_ids.map(piece_id => LinkedPiece.create(piece_id, type_id))
        );

        res.status(201).json(createdLinks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer tous les liens
exports.findAllLinks = async (req, res) => {
    try {
        const links = await LinkedPiece.findAll();
        res.status(200).json(links);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer un lien par son ID
exports.findLinkById = async (req, res) => {
    try {
        const link = await LinkedPiece.findByTypeId(req.params.id);
        if (!link) {
            return res.status(404).json({ message: 'Lien non trouvé' });
        }
        res.status(200).json(link);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un lien
exports.deleteLink = async (req, res) => {
    try {
        const link = await LinkedPiece.delete(req.params.id);
        if (!link) {
            return res.status(404).json({ message: 'Lien non trouvé' });
        }
        res.status(200).json({ message: 'Lien supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les types de document liés à une pièce
exports.findTypesByPieceId = async (req, res) => {
    try {
        const types = await LinkedPiece.findByPieceId(req.params.pieceId);
        res.status(200).json(types);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
