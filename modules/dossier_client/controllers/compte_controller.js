const { TypeCompte, Compte } = require('../models/compte');

// Créer un nouveau type de compte
exports.createTypeCompte = async (req, res) => {
    try {
        console.log(req.body);

        const typeCompte = await TypeCompte.create(req.body);
        res.status(201).json(typeCompte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer tous les types de compte
exports.findAllTypeCompte = async (req, res) => {
    try {
        const typesCompte = await TypeCompte.findAll();
        res.status(200).json(typesCompte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer un type de compte par son ID
exports.findTypeCompteById = async (req, res) => {
    try {

        const typeCompte = await TypeCompte.findById(req.params.id);
        if (!typeCompte) {
            return res.status(404).json({ message: 'Type de compte non trouvé' });
        }
        res.status(200).json(typeCompte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// Récupérer tous les comptes liés à un type de compte
exports.findComptesByTypeId = async (req, res) => {
    try {
        console.log(req.params.id);


        const comptes = await TypeCompte.findComptesByTypeId(req.params.id);
        if (!comptes) {
            return res.status(404).json({ message: 'Comptes non trouvés' });
        }
        res.status(200).json(comptes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour un type de compte
exports.updateTypeCompte = async (req, res) => {
    try {
        const typeCompte = await TypeCompte.update(req.params.id, req.body);
        if (!typeCompte) {
            return res.status(404).json({ message: 'Type de compte non trouvé' });
        }
        res.status(200).json(typeCompte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un type de compte
exports.deleteTypeCompte = async (req, res) => {
    try {
        const typeCompte = await TypeCompte.delete(req.params.id);
        if (!typeCompte) {
            return res.status(404).json({ message: 'Type de compte non trouvé' });
        }
        res.status(200).json({ message: 'Type de compte supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les comptes par type
exports.findComptesByType = async (req, res) => {
    try {
        const comptes = await TypeCompte.findComptesByTypeId(req.params.typeId);
        res.status(200).json(comptes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Créer un nouveau compte
exports.create = async (req, res) => {
    try {
        const compte = await Compte.create(req.body);
        res.status(201).json(compte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer tous les comptes
exports.findAll = async (req, res) => {
    try {
        const comptes = await Compte.findAll();
        res.status(200).json(comptes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer un compte par son ID
exports.findById = async (req, res) => {
    try {
        const compte = await Compte.findById(req.params.id);
        if (!compte) {
            return res.status(404).json({ message: 'Compte non trouvé' });
        }
        res.status(200).json(compte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour un compte
exports.update = async (req, res) => {
    try {
        const compte = await Compte.update(req.params.id, req.body);
        if (!compte) {
            return res.status(404).json({ message: 'Compte non trouvé' });
        }
        res.status(200).json(compte);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un compte
exports.delete = async (req, res) => {
    try {
        const compte = await Compte.delete(req.params.id);
        if (!compte) {
            return res.status(404).json({ message: 'Compte non trouvé' });
        }
        res.status(200).json({ message: 'Compte supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Rechercher des comptes
exports.search = async (req, res) => {
    try {
        const comptes = await Compte.search(req.query);
        res.status(200).json(comptes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les comptes par client
exports.findByClient = async (req, res) => {
    try {
        const comptes = await Compte.findByClient(req.params.clientId);
        res.status(200).json(comptes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Récupérer la hiérarchie complète
exports.getHierarchy = async (req, res) => {
    try {
        const hierarchy = await Compte.getHierarchyByTypeCompteId(req.params.id);

        res.status(200).json(hierarchy);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Récupérer les types de compte par agence
exports.findTypesComptesByAgence = async (req, res) => {
    try {
        const typesComptes = await TypeCompte.findTypesComptesByAgenceId(req.params.agenceId);
        res.status(200).json(typesComptes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

