const express = require('express');
const router = express.Router();
const { searchClientsByStructure, getComptesParTypeEtDocumentsController, searchClientsController, getComptesParTypeEtDossiersAvecDataController } = require('../controllers/searchController');

router.post('/query/', searchClientsController);
router.get('/structure/:structureId/clients', searchClientsByStructure);
router.get('/client/:clientId/compte', getComptesParTypeEtDocumentsController);
router.get('/client/:clientId/compte/dossier', getComptesParTypeEtDossiersAvecDataController);

module.exports = router;