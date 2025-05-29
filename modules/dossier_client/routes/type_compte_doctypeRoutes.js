const express = require('express');
const router = express.Router();
const compteTypeDocController = require('../controllers/type_compte_doctypeController');

// Routes pour la gestion des liaisons type compte-type document
router.get('/:id', compteTypeDocController.getById);
router.get('/', compteTypeDocController.getAll);
router.post('/', compteTypeDocController.create);
router.delete('/:id', compteTypeDocController.delete);
router.get('/type-compte/:typeCompteId', compteTypeDocController.getByTypeCompteId);

module.exports = router;
