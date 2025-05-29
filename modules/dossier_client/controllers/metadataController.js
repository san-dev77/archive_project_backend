const Metadata = require('../models/metadata');

// Créer une nouvelle metadata
exports.create = async (req, res) => {
    try {
        // Vérifier si req.body est un tableau ou un objet unique
        const metadataArray = Array.isArray(req.body) ? req.body : [req.body];

        // Créer toutes les metadata en parallèle
        const createdMetadata = await Promise.all(
            metadataArray.map(metadata => Metadata.create(metadata))
        );

        res.status(201).json(createdMetadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer toutes les metadata
exports.findAll = async (req, res) => {
    try {
        const metadata = await Metadata.findAll();
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer une metadata par son ID
exports.findById = async (req, res) => {
    try {
        const metadata = await Metadata.findById(req.params.id);
        if (!metadata) {
            return res.status(404).json({ message: 'Metadata non trouvée' });
        }
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour une metadata
exports.update = async (req, res) => {
    try {
        const metadata = await Metadata.update(req.params.id, req.body);
        if (!metadata) {
            return res.status(404).json({ message: 'Metadata non trouvée' });
        }
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer une metadata
exports.delete = async (req, res) => {
    try {
        const metadata = await Metadata.delete(req.params.id);
        if (!metadata) {
            return res.status(404).json({ message: 'Metadata non trouvée' });
        }
        res.status(200).json({ message: 'Metadata supprimée avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rechercher des metadata
exports.search = async (req, res) => {
    try {
        const metadata = await Metadata.search(req.query);
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les metadata par type de document
exports.findByType = async (req, res) => {
    try {
        const metadata = await Metadata.findByType(req.params.typeId);
        res.status(200).json(metadata);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
