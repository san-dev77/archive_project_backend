const express = require('express');
const router = express.Router();
const typeDocumentController = require('../controllers/type_documentController');

// Routes pour les types de document
router.post('/', typeDocumentController.create);
router.get('/', typeDocumentController.findAll);
router.get('/search', typeDocumentController.search);
router.get('/:id', typeDocumentController.findById);
router.put('/:id', typeDocumentController.update);
router.delete('/:id', typeDocumentController.delete);

module.exports = router;
