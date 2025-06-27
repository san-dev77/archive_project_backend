const Structure = require('../models/structures');

// Créer une nouvelle structure
exports.createStructure = async (req, res) => {
    try {
        const structure = await Structure.create(req.body);
        res.status(201).json({
            success: true,
            data: structure
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer toutes les structures
exports.getAllStructures = async (req, res) => {
    try {
        const structures = await Structure.findAll();
        res.status(200).json({
            success: true,
            data: structures
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer une structure par son ID
exports.getStructureById = async (req, res) => {
    try {
        const structure = await Structure.findById(req.params.id);
        if (!structure) {
            return res.status(404).json({
                success: false,
                error: 'Structure non trouvée'
            });
        }
        res.status(200).json({
            success: true,
            data: structure
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Mettre à jour une structure
exports.updateStructure = async (req, res) => {
    try {
        const structure = await Structure.update(req.params.id, req.body);
        if (!structure) {
            return res.status(404).json({
                success: false,
                error: 'Structure non trouvée'
            });
        }
        res.status(200).json({
            success: true,
            data: structure
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Supprimer une structure
exports.deleteStructure = async (req, res) => {
    try {
        const structure = await Structure.delete(req.params.id);
        if (!structure) {
            return res.status(404).json({
                success: false,
                error: 'Structure non trouvée'
            });
        }
        res.status(200).json({
            success: true,
            data: structure
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer les structures par type
exports.getStructuresByType = async (req, res) => {
    try {
        const structures = await Structure.findByType(req.params.type);
        res.status(200).json({
            success: true,
            data: structures
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer les structures enfants
exports.getChildStructures = async (req, res) => {
    try {
        const structures = await Structure.findChildren(req.params.parentId);
        res.status(200).json({
            success: true,
            data: structures
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.FindManagersLinked = async (req, res) => {
    try {
        const structures = await Structure.findGestionnaires();
        res.status(200).json({
            success: true,
            data: structures
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Récupérer les gestionnaires d'une structure
exports.getGestionnairesByAgence = async (req, res) => {
    try {
        const structureId = req.params.structureId;
        const gestionnaires = await Structure.findGestionnairesByAgenceId(structureId);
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

// Récupérer tous les gestionnaires avec les informations de leur structure
exports.getAllGestionnairesWithStructure = async (req, res) => {
    try {
        const gestionnaires = await Structure.findAllGestionnairesWithStructure();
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


// Récupérer les gestionnaires, clients et comptes par structure
exports.getGestionnairesClientsComptesByStructureId = async (req, res) => {
    try {
        const structureId = req.params.id;
        const data = await Structure.getGestionnairesClientsComptesByStructureId(structureId);
        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
