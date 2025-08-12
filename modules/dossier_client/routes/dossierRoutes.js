const express = require('express');
const router = express.Router();
const dossierController = require('../controllers/dossierController');

// Routes pour la gestion des dossiers
router.post('/', dossierController.create);
router.get('/', dossierController.findAll);
router.get('/:id', dossierController.findByClientId);
router.post('/linked_pieces/:id', dossierController.getPiecesByTypeDocument);
router.put('/set_piece_disponible/:id', dossierController.setPieceDisponible);

router.put('/:id', dossierController.update);
router.delete('/:id', dossierController.delete);
router.get('/search', dossierController.search);

module.exports = router;