const TypeDocument = require('../models/type_document');

// Créer un nouveau type de document
exports.create = async (req, res) => {
    try {
        console.log(req.body);

        const typeDocument = await TypeDocument.create(req.body);
        res.status(201).json(typeDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer tous les types de document
exports.findAll = async (req, res) => {
    try {
        const typesDocument = await TypeDocument.findAll();
        res.status(200).json(typesDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer un type de document par son ID
exports.findById = async (req, res) => {
    try {
        const typeDocument = await TypeDocument.findById(req.params.id);
        if (!typeDocument) {
            return res.status(404).json({ message: 'Type de document non trouvé' });
        }
        res.status(200).json(typeDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour un type de document
exports.update = async (req, res) => {
    try {
        const typeDocument = await TypeDocument.update(req.params.id, req.body);
        if (!typeDocument) {
            return res.status(404).json({ message: 'Type de document non trouvé' });
        }
        res.status(200).json(typeDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un type de document
exports.delete = async (req, res) => {
    try {
        const typeDocument = await TypeDocument.delete(req.params.id);
        if (!typeDocument) {
            return res.status(404).json({ message: 'Type de document non trouvé' });
        }
        res.status(200).json({ message: 'Type de document supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rechercher des types de document
exports.search = async (req, res) => {
    try {
        const typesDocument = await TypeDocument.search(req.query);
        res.status(200).json(typesDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
