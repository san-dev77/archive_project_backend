const express = require('express');
const router = express.Router();
const typeClientTypeCompteController = require('../controllers/type_client_typeCompteController');

// Routes pour la gestion des liaisons type client-type compte
router.get('/:id', typeClientTypeCompteController.getById);
router.get('/', typeClientTypeCompteController.getAll);
router.post('/', typeClientTypeCompteController.create);
router.delete('/:id', typeClientTypeCompteController.delete);
router.get('/type-client/:typeClient', typeClientTypeCompteController.getByTypeClient);

module.exports = router;