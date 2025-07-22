const express = require('express');
const router = express.Router();
const piecesController = require('../controllers/piecesController');



router.get('/expiring', piecesController.getAllExpiringPieces);
router.get('/expiring/:pieceId/files', piecesController.getFilesToRenewByPieceId);
// Routes pour les pièces
router.post('/', piecesController.create);
router.get('/', piecesController.findAll);

router.get('/search', piecesController.search);
router.get('/:id', piecesController.findById);
router.put('/:id', piecesController.update);
router.delete('/:id', piecesController.delete);

// Routes pour les métadonnées
router.get('/:pieceId/metadata', piecesController.getPieceMetadataByPieceId);
router.get('/metadata/:id', piecesController.getPieceMetadataById);
router.put('/metadata/:id', piecesController.updatePieceMetadata);
router.delete('/metadata/:id', piecesController.deletePieceMetadata);
router.get('/:pieceId/metadata/count', piecesController.countPieceMetadataByPieceId);

// Routes pour les liens entre pièces et types de document
router.post('/links', piecesController.createLink);
router.get('/links', piecesController.findAllLinks);
router.get('/links/:id', piecesController.findLinkById);
router.delete('/links/:id', piecesController.deleteLink);
router.get('/:pieceId/types', piecesController.findTypesByPieceId);


// Routes pour ExpiringPieceManager (gestion des pièces expirables)

router.post('/expiring/file', piecesController.addPieceFile);
router.put('/expiring/file/:fileId/expire', piecesController.updateFileExpireStatus);

module.exports = router;