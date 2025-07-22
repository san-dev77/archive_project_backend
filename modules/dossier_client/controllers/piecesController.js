const { Pieces, LinkedPiece, } = require('../models/pieces');

// Créer une nouvelle pièce
exports.create = async (req, res) => {
    try {
        console.log(req.body);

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


// Contrôleur : Récupérer toutes les métadonnées d'une pièce
exports.getPieceMetadataByPieceId = async (req, res) => {
    try {
        const { pieceId } = req.params;
        if (!pieceId) {
            return res.status(400).json({ message: "L'identifiant de la pièce est requis" });
        }
        const metadata = await Pieces.getPieceMetadataByPieceId(pieceId);
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Contrôleur : Récupérer une métadonnée par son id
exports.getPieceMetadataById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ message: "L'identifiant de la métadonnée est requis" });
        }
        const metadata = await Pieces.getPieceMetadataById(id);
        if (!metadata) {
            return res.status(404).json({ message: "Métadonnée non trouvée" });
        }
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Contrôleur : Récupérer le nombre de métadonnées liées à une pièce

exports.countPieceMetadataByPieceId = async (req, res) => {
    try {
        const { pieceId } = req.params;
        if (!pieceId) {
            return res.status(400).json({ message: "L'identifiant de la pièce est requis" });
        }
        const count = await Pieces.countPieceMetadataByPieceId(pieceId);
        res.status(200).json({ count });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Contrôleur : Mettre à jour une métadonnée
exports.updatePieceMetadata = async (req, res) => {
    try {
        const { id } = req.params;
        const { libelle_metadata, type_metadata, valeur } = req.body;
        if (!id) {
            return res.status(400).json({ message: "L'identifiant de la métadonnée est requis" });
        }
        const updated = await Pieces.updatePieceMetadata(id, { libelle_metadata, type_metadata, valeur });
        if (!updated) {
            return res.status(404).json({ message: "Métadonnée non trouvée" });
        }
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Contrôleur : Supprimer une métadonnée
exports.deletePieceMetadata = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ message: "L'identifiant de la métadonnée est requis" });
        }
        const deleted = await Pieces.deletePieceMetadata(id);
        if (!deleted) {
            return res.status(404).json({ message: "Métadonnée non trouvée" });
        }
        res.status(200).json({ message: "Métadonnée supprimée avec succès" });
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



// Contrôleurs pour ExpiringPieceManager

const { ExpiringPieceManager } = require('../models/pieces');

// Récupérer toutes les pièces expirables avec leurs métadonnées et fichiers
exports.getAllExpiringPieces = async (req, res) => {
    try {
        const pieces = await ExpiringPieceManager.getAllExpiringPiecesWithMetaAndFiles();
        res.status(200).json(pieces);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les fichiers expirés à renouveler pour une pièce donnée
exports.getFilesToRenewByPieceId = async (req, res) => {
    try {
        const files = await ExpiringPieceManager.getFilesToRenewByPieceId(req.params.pieceId);
        res.status(200).json(files);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Ajouter un nouveau fichier pour une pièce (renouvellement)
exports.addPieceFile = async (req, res) => {
    try {
        const { dossier_id, piece_id, file_name, expire, config } = req.body;
        const file = await ExpiringPieceManager.addPieceFile({ dossier_id, piece_id, file_name, expire, config });
        res.status(201).json(file);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour l'état d'expiration d'un fichier de pièce
exports.updateFileExpireStatus = async (req, res) => {
    try {
        const { expire } = req.body;
        const file = await ExpiringPieceManager.updateFileExpireStatus(req.params.fileId, expire);
        if (!file) {
            return res.status(404).json({ message: 'Fichier non trouvé' });
        }
        res.status(200).json(file);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};