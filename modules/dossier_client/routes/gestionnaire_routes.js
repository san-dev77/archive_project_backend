const express = require('express');
const router = express.Router();
const gestionnaireController = require('../controllers/gestionnaire_controller');

// Route pour créer un nouveau gestionnaire
router.post('/', gestionnaireController.create);

// Route pour récupérer tous les gestionnaires
router.get('/', gestionnaireController.findAll);

// Route pour récupérer les gestionnaires par agence
router.get('/agence/:agenceId', gestionnaireController.findByAgence);

// Route pour rechercher des gestionnaires
router.get('/search', gestionnaireController.search);

// Route pour récupérer un gestionnaire par son ID
router.get('/:id', gestionnaireController.findById);

// Route pour mettre à jour un gestionnaire
router.put('/:id', gestionnaireController.update);

// Route pour supprimer un gestionnaire
router.delete('/:id', gestionnaireController.delete);

module.exports = router;
