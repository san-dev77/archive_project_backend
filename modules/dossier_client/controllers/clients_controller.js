const Clients = require('../models/clients');

// Créer un nouveau client
exports.createClient = async (req, res) => {
    try {
        const client = await Clients.create(req.body);
        res.status(201).json({
            success: true,
            data: client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer tous les clients
exports.getAllClients = async (req, res) => {
    try {
        const clients = await Clients.findAll();
        res.status(200).json({
            success: true,
            data: clients
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer un client par son ID
exports.getClientById = async (req, res) => {
    try {
        const client = await Clients.findById(req.params.id);
        if (!client) {
            return res.status(404).json({
                success: false,
                error: 'Client non trouvé'
            });
        }
        res.status(200).json({
            success: true,
            data: client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Mettre à jour un client
exports.updateClient = async (req, res) => {
    try {
        const client = await Clients.update(req.params.id, req.body);
        if (!client) {
            return res.status(404).json({
                success: false,
                error: 'Client non trouvé'
            });
        }
        res.status(200).json({
            success: true,
            data: client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Supprimer un client
exports.deleteClient = async (req, res) => {
    try {
        const client = await Clients.delete(req.params.id);
        if (!client) {
            return res.status(404).json({
                success: false,
                error: 'Client non trouvé'
            });
        }
        res.status(200).json({
            success: true,
            data: client
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Nouvelle méthode : récupérer les clients par gestionnaire
exports.getClientsByGestionnaire = async (req, res) => {
    try {
        const { gestionnaireId } = req.params;
        if (!gestionnaireId) {
            return res.status(400).json({
                success: false,
                error: "L'identifiant du gestionnaire est requis"
            });
        }
        const clients = await Clients.findByGestionnaire(gestionnaireId);
        res.status(200).json({
            success: true,
            data: clients
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer tous les clients avec leurs comptes par types de comptes
exports.getClientsByGestionnaireWithComptes = async (req, res) => {
    try {
        const clients = await Clients.findByGestionnaireWithComptes();
        res.status(200).json({
            success: true,
            data: clients
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

