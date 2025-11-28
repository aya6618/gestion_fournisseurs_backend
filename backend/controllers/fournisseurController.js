const Fournisseur = require('../models/Fournisseur');

// GET tous les fournisseurs
exports.getAllFournisseurs = async (req, res) => {
    try {
        const fournisseurs = await Fournisseur.find().sort({ createdAt: -1 });
        res.json(fournisseurs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET un fournisseur par ID
exports.getFournisseurById = async (req, res) => {
    try {
        const fournisseur = await Fournisseur.findById(req.params.id);
        if (!fournisseur) {
            return res.status(404).json({ message: 'Fournisseur non trouvé' });
        }
        res.json(fournisseur);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE un nouveau fournisseur
exports.createFournisseur = async (req, res) => {
    try {
        const fournisseur = new Fournisseur(req.body);
        const nouveauFournisseur = await fournisseur.save();
        res.status(201).json(nouveauFournisseur);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// UPDATE un fournisseur
exports.updateFournisseur = async (req, res) => {
    try {
        const fournisseur = await Fournisseur.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!fournisseur) {
            return res.status(404).json({ message: 'Fournisseur non trouvé' });
        }
        res.json(fournisseur);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE un fournisseur
exports.deleteFournisseur = async (req, res) => {
    try {
        const fournisseur = await Fournisseur.findByIdAndDelete(req.params.id);
        if (!fournisseur) {
            return res.status(404).json({ message: 'Fournisseur non trouvé' });
        }
        res.json({ message: 'Fournisseur supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};