const express = require('express');
const router = express.Router();
const loginController = require('../controllers/login_controller');

router.post('/login', loginController.login);

router.get('/gestionnaire/:gestionnaireId/clients', loginController.getGestionnaireClients);

module.exports = router;