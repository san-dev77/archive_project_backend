const TypeClientTypeCompte = require('../models/type_client_typeCompte');

// Créer une nouvelle liaison type client-type compte
exports.create = async (req, res) => {
    try {
        const typeClientTypeCompte = await TypeClientTypeCompte.create(req.body);
        res.status(201).json({
            success: true,
            data: typeClientTypeCompte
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
        const typeClientTypeComptes = await TypeClientTypeCompte.findAll();
        res.status(200).json({
            success: true,
            data: typeClientTypeComptes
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
        const typeClientTypeCompte = await TypeClientTypeCompte.findById(req.params.id);
        if (!typeClientTypeCompte) {
            return res.status(404).json({
                success: false,
                error: 'Liaison non trouvée'
            });
        }
        res.status(200).json({
            success: true,
            data: typeClientTypeCompte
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
        const typeClientTypeCompte = await TypeClientTypeCompte.delete(req.params.id);
        if (!typeClientTypeCompte) {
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

// Récupérer les types de compte par type de client
exports.getByTypeClient = async (req, res) => {
    try {
        const typesCompte = await TypeClientTypeCompte.findByTypeClient(req.params.typeClient);
        res.status(200).json({
            success: true,
            data: typesCompte
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};