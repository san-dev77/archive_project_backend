const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client_controller');

// Route pour créer un nouveau client
router.post('/', clientController.create);

// Route pour récupérer tous les clients
router.get('/', clientController.findAll);

// Route pour récupérer un client par son ID
router.get('/:id', clientController.findById);

// Route pour mettre à jour un client
router.put('/:id', clientController.update);

// Route pour supprimer un client
router.delete('/:id', clientController.delete);

// Route pour rechercher des clients
router.get('/search', clientController.search);

// Route pour récupérer les clients par gestionnaire
router.get('/gestionnaire/:gestionnaireId', clientController.findByGestionnaire);

module.exports = router;
