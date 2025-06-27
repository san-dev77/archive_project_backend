const express = require('express');
const router = express.Router();
const gestionnaireController = require('../controllers/gestionnaire_controller');

// Route pour créer un nouveau gestionnaire
router.post('/', gestionnaireController.create);



// Route pour récupérer tous les gestionnaires
router.get('/', gestionnaireController.findAll);

// Route pour récupérer les gestionnaires par agence
router.get('/agence/:agenceId', gestionnaireController.findByAgence);

// Route pour rechercher des gestionnaires
router.get('/search', gestionnaireController.search);

// Routes pour les gestionnaires (nouvelle version) - DOIT ÊTRE AVANT /:id
router.get('/n', gestionnaireController.getAll_new);
router.post('/new', gestionnaireController.create_new);
router.get('/new/:id', gestionnaireController.getById_new);
router.put('/new/:id', gestionnaireController.update_new);
router.delete('/new/:id', gestionnaireController.delete_new);

// Route pour récupérer un gestionnaire par son ID
router.get('/:id', gestionnaireController.findById);
// obtenir les clients et leur comptes par id gestionnaire ps: t'en fais pas on retourne juste 
// le nombre de compte par type
router.get('/client_compte/:id', gestionnaireController.getClientsComptesByGestionnaireId);

// Route pour mettre à jour un gestionnaire
router.put('/:id', gestionnaireController.update);

// Route pour supprimer un gestionnaire
router.delete('/:id', gestionnaireController.delete);

module.exports = router;
