const Client = require('../models/client');

// Créer un nouveau client
exports.create = async (req, res) => {
    try {
        const client = await Client.create(req.body);
        res.status(201).json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer tous les clients
exports.findAll = async (req, res) => {
    try {
        const clients = await Client.findAll();
        res.status(200).json(clients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer un client par son ID
exports.findById = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);
        if (!client) {
            return res.status(404).json({ message: 'Client non trouvé' });
        }
        res.status(200).json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour un client
exports.update = async (req, res) => {
    try {
        const client = await Client.update(req.params.id, req.body);
        if (!client) {
            return res.status(404).json({ message: 'Client non trouvé' });
        }
        res.status(200).json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un client
exports.delete = async (req, res) => {
    try {
        const client = await Client.delete(req.params.id);
        if (!client) {
            return res.status(404).json({ message: 'Client non trouvé' });
        }
        res.status(200).json({ message: 'Client supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rechercher des clients
exports.search = async (req, res) => {
    try {
        const clients = await Client.search(req.query);
        res.status(200).json(clients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les clients par gestionnaire
exports.findByGestionnaire = async (req, res) => {
    try {
        const clients = await Client.findByGestionnaire(req.params.gestionnaireId);
        res.status(200).json(clients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
