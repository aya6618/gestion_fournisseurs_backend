const express = require('express');
const router = express.Router();
const {
    getAllFournisseurs,
    getFournisseurById,
    createFournisseur,
    updateFournisseur,
    deleteFournisseur
} = require('../controllers/fournisseurController');

// Routes CRUD
router.get('/', getAllFournisseurs);
router.get('/:id', getFournisseurById);
router.post('/', createFournisseur);
router.put('/:id', updateFournisseur);
router.delete('/:id', deleteFournisseur);

module.exports = router;