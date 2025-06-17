const express = require('express');
const router = express.Router();
const agenceController = require('../controllers/agence_controller');

// Route pour récupérer toutes les agences
router.get('/', agenceController.getAllAgences);

// Route pour récupérer une agence par son ID
router.get('/:id', agenceController.getAgenceById);

// Route pour récupérer les dossiers d'un client
router.get('/client/:clientId/dossiers', agenceController.getDossierByClientId);

// Route pour récupérer les pièces liées à un type de compte
router.get('/compte/:compteId/pieces', agenceController.getTypePiecesLinked);

// Route pour récupérer les types de documents liés à un type de compte
router.get('/compte/:compteId/doctypes', agenceController.getTypeCompteDocType);

// Route pour récupérer les documents requis pour un type de compte
router.get('/compte/:compteId/documents', agenceController.getTypeCompteDocuments);

// Route pour récupérer les détails d'une agence (clients, gestionnaires, comptes)
router.get('/:id/details', agenceController.getAgenceDetails);

// Route pour créer une nouvelle agence
router.post('/', agenceController.createAgence);

// Route pour mettre à jour une agence
router.put('/:id', agenceController.updateAgence);

// Route pour supprimer une agence
router.delete('/:id', agenceController.deleteAgence);

// Route pour rechercher des agences
router.get('/search', agenceController.searchAgences);

module.exports = router;
