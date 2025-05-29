const express = require('express');
const router = express.Router();
const metadataController = require('../controllers/metadataController');

// Routes pour les metadata
router.post('/', metadataController.create);
router.get('/', metadataController.findAll);
router.get('/search', metadataController.search);
router.get('/type/:typeId', metadataController.findByType);
router.get('/:id', metadataController.findById);
router.put('/:id', metadataController.update);
router.delete('/:id', metadataController.delete);

module.exports = router;
