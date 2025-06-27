const express = require('express');
const router = express.Router();
const structureController = require('../controllers/structure_controller');

// Routes pour les structures
router.get('/', structureController.getAllStructures);
router.get('/all_managers', structureController.getAllGestionnairesWithStructure);
router.get('/type/:type', structureController.getStructuresByType);
router.get('/children/:parentId', structureController.getChildStructures);
router.get('/struct/:structureId', structureController.getGestionnairesByAgence);
router.get('/:id', structureController.getStructureById);
router.get('/details/:id', structureController.getGestionnairesClientsComptesByStructureId);
router.post('/', structureController.createStructure);
router.put('/:id', structureController.updateStructure);
router.delete('/:id', structureController.deleteStructure);

module.exports = router;
