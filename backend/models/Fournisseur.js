const mongoose = require('mongoose');

const fournisseurSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true,
        trim: true
    },
    contact: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    telephone: {
        type: String,
        required: true
    },
    adresse: {
        rue: String,
        ville: String,
        codePostal: String,
        pays: String
    },
    specialite: {
        type: String,
        required: true
    },
    note: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    actif: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Fournisseur', fournisseurSchema);