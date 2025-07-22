const express = require('express');
const router = express.Router();
const { searchClientsByStructure, getComptesParTypeEtDocumentsController, searchClientsController } = require('../controllers/searchController');

router.post('/query/', searchClientsController);
router.get('/structure/:structureId/clients', searchClientsByStructure);
router.get('/client/:clientId/compte', getComptesParTypeEtDocumentsController);

module.exports = router;