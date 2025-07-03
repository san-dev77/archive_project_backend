const express = require('express');
const router = express.Router();
const clientsController = require('../controllers/clients_controller');

// Routes pour les clients
router.post('/', clientsController.createClient);
router.get('/manager/:gestionnaireId', clientsController.getClientsByGestionnaire);
router.get('/comptes', clientsController.getClientsByGestionnaireWithComptes);
router.get('/', clientsController.getAllClients);
router.get('/:id', clientsController.getClientById);
router.put('/:id', clientsController.updateClient);
router.delete('/:id', clientsController.deleteClient);

module.exports = router;
