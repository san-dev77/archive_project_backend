const express = require('express');
const router = express.Router();
const compteController = require('../controllers/compte_controller');

// Routes pour les types de compte
router.post('/types', compteController.createTypeCompte);
router.get('/types', compteController.findAllTypeCompte);
router.get('/types/:agenceId', compteController.findTypesComptesByAgence);
router.get('/types/:id', compteController.findComptesByTypeId);
router.put('/types/:id', compteController.updateTypeCompte);

router.delete('/types/:id', compteController.deleteTypeCompte);

// Routes pour les comptes
router.post('/', compteController.create);
router.get('/typeCompte_detail/:id', compteController.getHierarchy);

router.get('/', compteController.findAll);
router.get('/search', compteController.search);
router.get('/client/:clientId', compteController.findByClient);
router.get('/:id', compteController.findById);
router.put('/:id', compteController.update);
router.delete('/:id', compteController.delete);

module.exports = router;
