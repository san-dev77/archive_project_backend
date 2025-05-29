const express = require('express');
const router = express.Router();
const agenceController = require('../controllers/agence_controller');

// Route pour récupérer toutes les agences
router.get('/', agenceController.getAllAgences);

// Route pour récupérer une agence par son ID
router.get('/:id', agenceController.getAgenceById);

// Route pour créer une nouvelle agence
router.post('/', agenceController.createAgence);

// Route pour mettre à jour une agence
router.put('/:id', agenceController.updateAgence);

// Route pour supprimer une agence
router.delete('/:id', agenceController.deleteAgence);

// Route pour rechercher des agences
router.get('/search', agenceController.searchAgences);

module.exports = router;
