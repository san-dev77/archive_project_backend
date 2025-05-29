const TypeCompteDocument = require('../models/type_compte_type_doc');

// Créer une nouvelle liaison type compte-type document
exports.create = async (req, res) => {
    try {
        const typeCompteDoc = await TypeCompteDocument.create(req.body);
        res.status(201).json({
            success: true,
            data: typeCompteDoc
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer toutes les liaisons
exports.getAll = async (req, res) => {
    try {
        const typeCompteDocs = await TypeCompteDocument.findAll();
        res.status(200).json({
            success: true,
            data: typeCompteDocs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer une liaison par son ID
exports.getById = async (req, res) => {
    try {
        const typeCompteDoc = await TypeCompteDocument.findById(req.params.id);
        if (!typeCompteDoc) {
            return res.status(404).json({
                success: false,
                error: 'Liaison non trouvée'
            });
        }
        res.status(200).json({
            success: true,
            data: typeCompteDoc
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Supprimer une liaison
exports.delete = async (req, res) => {
    try {
        const typeCompteDoc = await TypeCompteDocument.delete(req.params.id);
        if (!typeCompteDoc) {
            return res.status(404).json({
                success: false,
                error: 'Liaison non trouvée'
            });
        }
        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer les types de documents par type de compte
exports.getByTypeCompteId = async (req, res) => {
    try {
        const typesDocuments = await TypeCompteDocument.findByTypeCompteId(req.params.typeCompteId);
        res.status(200).json({
            success: true,
            data: typesDocuments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
