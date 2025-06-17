const loginModel = require('../models/login');

exports.login = async (req, res) => {
    try {
        const { codeGestionnaire } = req.body;

        if (!codeGestionnaire) {
            return res.status(400).json({
                success: false,
                message: 'Le code gestionnaire est requis'
            });
        }

        const result = await loginModel.checkGestionnaire(codeGestionnaire);

        if (!result.success) {
            return res.status(404).json({
                success: false,
                message: result.message
            });
        }

        res.status(200).json({
            success: true,
            message: 'Connexion réussie',
            data: result.data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Erreur lors de la connexion: ${error.message}`
        });
    }
};

exports.getGestionnaireClients = async (req, res) => {
    try {
        const { gestionnaireId } = req.params;

        if (!gestionnaireId) {
            return res.status(400).json({
                success: false,
                message: 'L\'identifiant du gestionnaire est requis'
            });
        }

        const result = await loginModel.getGestionnaireClients(gestionnaireId);

        if (!result.success) {
            return res.status(404).json({
                success: false,
                message: result.message
            });
        }

        res.status(200).json({
            success: true,
            message: 'Données récupérées avec succès',
            data: result.data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: `Erreur lors de la récupération des données: ${error.message}`
        });
    }
};