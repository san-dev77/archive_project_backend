const { Gestionnaire, Gestionnaires } = require('../models/gestionnaire');

// Créer un nouveau gestionnaire
exports.create = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaire.create(req.body);
        res.status(201).json(gestionnaire);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer tous les gestionnaires
exports.findAll = async (req, res) => {
    try {
        const gestionnaires = await Gestionnaire.findAll();
        res.status(200).json(gestionnaires);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer un gestionnaire par son ID
exports.findById = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaire.findById(req.params.id);
        if (!gestionnaire) {
            return res.status(404).json({ message: 'Gestionnaire non trouvé' });
        }
        res.status(200).json(gestionnaire);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour un gestionnaire
exports.update = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaire.update(req.params.id, req.body);
        if (!gestionnaire) {
            return res.status(404).json({ message: 'Gestionnaire non trouvé' });
        }
        res.status(200).json(gestionnaire);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un gestionnaire
exports.delete = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaire.delete(req.params.id);
        if (!gestionnaire) {
            return res.status(404).json({ message: 'Gestionnaire non trouvé' });
        }
        res.status(200).json({ message: 'Gestionnaire supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rechercher des gestionnaires
exports.search = async (req, res) => {
    try {
        const gestionnaires = await Gestionnaire.search(req.query);
        res.status(200).json(gestionnaires);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// obtenir les gestionnaires par agence
exports.findByAgence = async (req, res) => {
    try {
        const gestionnaires = await Gestionnaire.findByAgence(req.params.agenceId);
        res.status(200).json(gestionnaires);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

//--------------------------------------------------------------------------
// Créer un nouveau gestionnaire
exports.create_new = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaires.create(req.body);
        res.status(201).json({
            success: true,
            data: gestionnaire
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer tous les gestionnaires
exports.getAll_new = async (req, res) => {
    try {
        const gestionnaires = await Gestionnaires.findAllNew();
        res.status(200).json({
            success: true,
            data: gestionnaires
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer un gestionnaire par son ID
exports.getById_new = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaires.findById(req.params.id);
        if (!gestionnaire) {
            return res.status(404).json({
                success: false,
                error: 'Gestionnaire non trouvé'
            });
        }
        res.status(200).json({
            success: true,
            data: gestionnaire
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Mettre à jour un gestionnaire
exports.update_new = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaires.update(req.params.id, req.body);
        if (!gestionnaire) {
            return res.status(404).json({
                success: false,
                error: 'Gestionnaire non trouvé'
            });
        }
        res.status(200).json({
            success: true,
            data: gestionnaire
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Supprimer un gestionnaire
exports.delete_new = async (req, res) => {
    try {
        const gestionnaire = await Gestionnaires.delete(req.params.id);
        if (!gestionnaire) {
            return res.status(404).json({
                success: false,
                error: 'Gestionnaire non trouvé'
            });
        }
        res.status(200).json({
            success: true,
            data: gestionnaire
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }


};


// Contrôleur pour la méthode getClientsComptesByGestionnaireId de Gestionnaires
exports.getClientsComptesByGestionnaireId = async (req, res) => {
    try {
        const gestionnaireId = req.params.id;
        const clients = await Gestionnaires.getClientsComptesByGestionnaireId(gestionnaireId);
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


