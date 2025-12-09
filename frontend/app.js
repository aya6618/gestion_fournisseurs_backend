const API_URL = 'http://localhost:5000/api/fournisseurs';
let allFournisseurs = [];
let fournisseurEnEdition = null;
let currentSection = 'accueil';

// Charger les fournisseurs au démarrage
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    updatePreviewStats(); // Mettre à jour les stats rapides sur l'accueil
    afficherSection('accueil'); // Afficher l'accueil par défaut
    
    // Précharger les fournisseurs mais ne pas les afficher tant qu'on n'est pas dans la section liste
    loadFournisseurs();
});

function setupEventListeners() {
    // Gestion du formulaire d'ajout
    document.getElementById('fournisseurForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (fournisseurEnEdition) {
            await modifierFournisseur();
        } else {
            await addFournisseur();
        }
    });

    // Recherche et filtres
    const searchInput = document.getElementById('searchInput');
    const filterSpecialite = document.getElementById('filterSpecialite');
    const filterNote = document.getElementById('filterNote');
    
    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
    if (filterSpecialite) {
        filterSpecialite.addEventListener('change', applyFilters);
    }
    if (filterNote) {
        filterNote.addEventListener('change', applyFilters);
    }
}

// FONCTION PRINCIPALE DE NAVIGATION
function afficherSection(sectionId) {
    // Masquer toutes les sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Afficher la section demandée
    const sectionToShow = document.getElementById(sectionId);
    if (sectionToShow) {
        sectionToShow.classList.add('active');
        currentSection = sectionId;
        
        // Mettre à jour les boutons de navigation (optionnel - pour feedback visuel)
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Si c'est la section liste, recharger les fournisseurs
        if (sectionId === 'liste') {
            loadFournisseurs();
            // Mettre le focus sur le champ de recherche
            setTimeout(() => {
                const searchInput = document.getElementById('searchInput');
                if (searchInput) searchInput.focus();
            }, 100);
        }
        
        // Si c'est la section tableau de bord, mettre à jour les stats
        if (sectionId === 'tableau-bord') {
            updateStats(allFournisseurs);
        }
        
        // Si c'est la section formulaire, réinitialiser si on n'est pas en mode édition
        if (sectionId === 'ajout' && !fournisseurEnEdition) {
            document.getElementById('fournisseurForm').reset();
        }
        
        // Mettre à jour les stats rapides sur l'accueil
        if (sectionId === 'accueil') {
            updatePreviewStats();
        }
    }
}

// Fonction pour charger tous les fournisseurs
async function loadFournisseurs() {
    try {
        const loadingElement = document.getElementById('loading');
        if (loadingElement) {
            loadingElement.style.display = 'block';
            loadingElement.textContent = 'Chargement...';
        }
        
        const response = await fetch(API_URL);
        const fournisseurs = await response.json();
        allFournisseurs = fournisseurs;
        
        // Afficher les fournisseurs seulement si on est dans la section liste
        if (currentSection === 'liste') {
            displayFournisseurs(fournisseurs);
        }
        
        updateStats(fournisseurs);
        updatePreviewStats();
        initFilters(fournisseurs);
        
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors du chargement des fournisseurs');
        
        const loadingElement = document.getElementById('loading');
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
    }
}

// Fonction pour afficher les fournisseurs
function displayFournisseurs(fournisseurs) {
    const container = document.getElementById('fournisseursList');
    const loading = document.getElementById('loading');
    
    if (loading) {
        loading.style.display = 'none';
    }
    
    if (!container) return;
    
    if (fournisseurs.length === 0) {
        container.innerHTML = '<div class="no-data"><p>Aucun fournisseur trouvé.</p></div>';
        return;
    }

    container.innerHTML = fournisseurs.map(fournisseur => `
        <div class="fournisseur-card">
            <div class="card-header">
                <h3>${fournisseur.nom}</h3>
                <span class="note-badge">${fournisseur.note}/5</span>
            </div>
            <div class="card-content">
                <p><strong>👤 Contact:</strong> ${fournisseur.contact}</p>
                <p><strong>📧 Email:</strong> ${fournisseur.email}</p>
                <p><strong>📞 Téléphone:</strong> ${fournisseur.telephone}</p>
                <p><strong>🏷️ Spécialité:</strong> ${fournisseur.specialite}</p>
                <p><strong>⭐ Note:</strong> ${'⭐'.repeat(Math.round(fournisseur.note))} ${fournisseur.note}/5</p>
                ${fournisseur.adresse ? `<p><strong>📍 Adresse:</strong> ${fournisseur.adresse}</p>` : ''}
                <p class="date-info"><small>Ajouté le: ${new Date(fournisseur.createdAt).toLocaleDateString()}</small></p>
            </div>
            <div class="fournisseur-actions">
                <button class="btn-edit" onclick="editFournisseur('${fournisseur._id}')">✏️ Modifier</button>
                <button class="btn-email" onclick="envoyerEmail('${fournisseur.email}', '${fournisseur.nom}')">📧 Email</button>
                <button class="btn-delete" onclick="deleteFournisseur('${fournisseur._id}')">🗑️ Supprimer</button>
            </div>
        </div>
    `).join('');
}

// Mettre à jour les statistiques rapides sur l'accueil
function updatePreviewStats() {
    const previewTotal = document.getElementById('preview-total');
    const previewNote = document.getElementById('preview-note');
    
    if (previewTotal) {
        previewTotal.textContent = allFournisseurs.length;
    }
    
    if (previewNote && allFournisseurs.length > 0) {
        const moyenne = allFournisseurs.reduce((sum, f) => sum + f.note, 0) / allFournisseurs.length;
        previewNote.textContent = moyenne.toFixed(1);
    }
}

// FONCTIONS DU TABLEAU DE BORD
function updateStats(fournisseurs) {
    const totalElement = document.getElementById('totalFournisseurs');
    const noteElement = document.getElementById('noteMoyenne');
    const topSpecialiteElement = document.getElementById('topSpecialite');
    
    if (totalElement) {
        totalElement.textContent = fournisseurs.length;
    }
    
    if (noteElement) {
        if (fournisseurs.length > 0) {
            const moyenne = fournisseurs.reduce((sum, f) => sum + f.note, 0) / fournisseurs.length;
            noteElement.textContent = moyenne.toFixed(1);
        } else {
            noteElement.textContent = '0';
        }
    }
    
    if (topSpecialiteElement) {
        if (fournisseurs.length > 0) {
            const specialites = fournisseurs.map(f => f.specialite);
            const topSpecialite = mostFrequent(specialites);
            topSpecialiteElement.textContent = topSpecialite;
        } else {
            topSpecialiteElement.textContent = '-';
        }
    }
}

function mostFrequent(arr) {
    if (arr.length === 0) return '-';
    return arr.sort((a,b) =>
        arr.filter(v => v === a).length - arr.filter(v => v === b).length
    ).pop();
}

// FONCTIONS DES FILTRES
function initFilters(fournisseurs) {
    const specialites = [...new Set(fournisseurs.map(f => f.specialite))];
    const filterSelect = document.getElementById('filterSpecialite');
    
    if (!filterSelect) return;
    
    // Vider et remplir les options
    filterSelect.innerHTML = '<option value="">Toutes les spécialités</option>';
    specialites.forEach(specialite => {
        const option = document.createElement('option');
        option.value = specialite;
        option.textContent = specialite;
        filterSelect.appendChild(option);
    });
}

function applyFilters() {
    const searchInput = document.getElementById('searchInput');
    const filterSpecialite = document.getElementById('filterSpecialite');
    const filterNote = document.getElementById('filterNote');
    
    if (!searchInput || !filterSpecialite || !filterNote) return;
    
    const searchTerm = searchInput.value.toLowerCase();
    const specialiteFilter = filterSpecialite.value;
    const noteFilter = filterNote.value;
    
    let filtered = allFournisseurs.filter(fournisseur => {
        const matchSearch = 
            fournisseur.nom.toLowerCase().includes(searchTerm) ||
            fournisseur.contact.toLowerCase().includes(searchTerm) ||
            fournisseur.email.toLowerCase().includes(searchTerm) ||
            fournisseur.specialite.toLowerCase().includes(searchTerm);
        
        const matchSpecialite = !specialiteFilter || fournisseur.specialite === specialiteFilter;
        const matchNote = !noteFilter || fournisseur.note >= parseFloat(noteFilter);
        
        return matchSearch && matchSpecialite && matchNote;
    });
    
    if (currentSection === 'liste') {
        displayFournisseurs(filtered);
    }
    updateStats(filtered);
}

function resetFilters() {
    const searchInput = document.getElementById('searchInput');
    const filterSpecialite = document.getElementById('filterSpecialite');
    const filterNote = document.getElementById('filterNote');
    
    if (searchInput) searchInput.value = '';
    if (filterSpecialite) filterSpecialite.value = '';
    if (filterNote) filterNote.value = '';
    applyFilters();
}

// FONCTION D'ENVOI D'EMAIL
function envoyerEmail(email, nom) {
    const sujet = encodeURIComponent("Communication importante");
    const corps = encodeURIComponent(`Bonjour ${nom},\n\nJe vous contacte concernant...\n\nCordialement`);
    window.open(`mailto:${email}?subject=${sujet}&body=${corps}`);
}

// FONCTION DE GÉNÉRATION PDF - VERSION SIMPLIFIÉE ET CORRECTE
function genererRapportPDF() {
    try {
        // Vérifier si jsPDF est disponible
        if (typeof jspdf === 'undefined') {
            showError('La bibliothèque PDF n\'est pas disponible. Veuillez recharger la page.');
            return;
        }

        const doc = new jspdf.jsPDF();
        
        // Configuration de base
        const pageWidth = doc.internal.pageSize.width;
        let yPosition = 20;
        
        // Titre principal
        doc.setFontSize(18);
        doc.setTextColor(0, 0, 128);
        doc.text("RAPPORT DES FOURNISSEURS", pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 15;
        
        // Informations de base
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 20, yPosition);
        yPosition += 8;
        doc.text(`Total: ${allFournisseurs.length} fournisseurs`, 20, yPosition);
        yPosition += 15;
        
        // Vérifier s'il y a des fournisseurs
        if (allFournisseurs.length === 0) {
            doc.text("Aucun fournisseur à afficher.", 20, yPosition);
            doc.save('rapport-fournisseurs-vide.pdf');
            showMessage('Rapport PDF généré (vide)', 'success');
            return;
        }
        
        // Statistiques
        const moyenne = allFournisseurs.reduce((sum, f) => sum + f.note, 0) / allFournisseurs.length;
        const specialites = [...new Set(allFournisseurs.map(f => f.specialite))];
        
        doc.setFontSize(14);
        doc.text("Statistiques:", 20, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.text(`• Note moyenne: ${moyenne.toFixed(2)}/5`, 25, yPosition);
        yPosition += 6;
        doc.text(`• Nombre de spécialités: ${specialites.length}`, 25, yPosition);
        yPosition += 10;
        
        // Liste des fournisseurs
        doc.setFontSize(16);
        doc.text("Liste des fournisseurs:", 20, yPosition);
        yPosition += 15;
        
        // Parcourir tous les fournisseurs
        allFournisseurs.forEach((fournisseur, index) => {
            // Vérifier si on dépasse la page
            if (yPosition > 270) {
                doc.addPage();
                yPosition = 20;
            }
            
            // Numéro et nom
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text(`${index + 1}. ${fournisseur.nom}`, 20, yPosition);
            doc.setFont(undefined, 'normal');
            yPosition += 7;
            
            // Détails
            doc.setFontSize(9);
            doc.text(`   Contact: ${fournisseur.contact}`, 25, yPosition);
            yPosition += 5;
            doc.text(`   Email: ${fournisseur.email}`, 25, yPosition);
            yPosition += 5;
            doc.text(`   Téléphone: ${fournisseur.telephone}`, 25, yPosition);
            yPosition += 5;
            doc.text(`   Spécialité: ${fournisseur.specialite}`, 25, yPosition);
            yPosition += 5;
            doc.text(`   Note: ${fournisseur.note}/5`, 25, yPosition);
            yPosition += 5;
            
            if (fournisseur.adresse) {
                // Gérer les adresses longues
                const adresseLines = doc.splitTextToSize(`   Adresse: ${fournisseur.adresse}`, pageWidth - 40);
                adresseLines.forEach(line => {
                    if (yPosition > 270) {
                        doc.addPage();
                        yPosition = 20;
                    }
                    doc.text(line, 25, yPosition);
                    yPosition += 5;
                });
            }
            
            // Ligne de séparation
            if (yPosition > 270) {
                doc.addPage();
                yPosition = 20;
            } else {
                doc.line(20, yPosition, pageWidth - 20, yPosition);
                yPosition += 10;
            }
        });
        
        // Générer un nom de fichier avec timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `rapport-fournisseurs-${timestamp}.pdf`;
        
        // Sauvegarder le PDF
        doc.save(filename);
        showMessage('Rapport PDF généré avec succès!', 'success');
        
    } catch (error) {
        console.error('Erreur détaillée:', error);
        showError('Erreur lors de la génération du PDF: ' + error.message);
    }
}

// FONCTIONS CRUD
async function addFournisseur() {
    const formData = {
        nom: document.getElementById('nom').value,
        contact: document.getElementById('contact').value,
        email: document.getElementById('email').value,
        telephone: document.getElementById('telephone').value,
        specialite: document.getElementById('specialite').value,
        note: parseFloat(document.getElementById('note').value) || 0,
        adresse: document.getElementById('adresse').value
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            document.getElementById('fournisseurForm').reset();
            loadFournisseurs();
            showMessage('Fournisseur ajouté avec succès!', 'success');
            afficherSection('liste'); // Rediriger vers la liste après ajout
        } else {
            throw new Error('Erreur lors de l\'ajout');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de l\'ajout du fournisseur');
    }
}

function editFournisseur(id) {
    fournisseurEnEdition = id;
    
    fetch(`${API_URL}/${id}`)
        .then(response => response.json())
        .then(fournisseur => {
            document.getElementById('nom').value = fournisseur.nom;
            document.getElementById('contact').value = fournisseur.contact;
            document.getElementById('email').value = fournisseur.email;
            document.getElementById('telephone').value = fournisseur.telephone;
            document.getElementById('specialite').value = fournisseur.specialite;
            document.getElementById('note').value = fournisseur.note;
            document.getElementById('adresse').value = fournisseur.adresse || '';
            
            // Aller à la section d'ajout/modification
            afficherSection('ajout');
            
            // Changer le texte du bouton
            const bouton = document.querySelector('#fournisseurForm .submit-btn');
            if (bouton) {
                bouton.textContent = '💾 Modifier le fournisseur';
                bouton.style.background = '#f39c12';
            }
            
            ajouterBoutonAnnuler();
        })
        .catch(error => {
            console.error('Erreur:', error);
            showError('Erreur lors du chargement des données');
        });
}

async function modifierFournisseur() {
    const formData = {
        nom: document.getElementById('nom').value,
        contact: document.getElementById('contact').value,
        email: document.getElementById('email').value,
        telephone: document.getElementById('telephone').value,
        specialite: document.getElementById('specialite').value,
        note: parseFloat(document.getElementById('note').value) || 0,
        adresse: document.getElementById('adresse').value
    };

    try {
        const response = await fetch(`${API_URL}/${fournisseurEnEdition}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            document.getElementById('fournisseurForm').reset();
            fournisseurEnEdition = null;
            
            const bouton = document.querySelector('#fournisseurForm .submit-btn');
            if (bouton) {
                bouton.textContent = '➕ Ajouter le fournisseur';
                bouton.style.background = '#3498db';
            }
            
            const boutonAnnuler = document.querySelector('#fournisseurForm .cancel-btn');
            if (boutonAnnuler) boutonAnnuler.remove();
            
            loadFournisseurs();
            showMessage('Fournisseur modifié avec succès!', 'success');
            afficherSection('liste'); // Rediriger vers la liste après modification
        } else {
            throw new Error('Erreur lors de la modification');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de la modification du fournisseur');
    }
}

function ajouterBoutonAnnuler() {
    const ancienBouton = document.querySelector('#fournisseurForm .cancel-btn');
    if (ancienBouton) ancienBouton.remove();

    const boutonAnnuler = document.createElement('button');
    boutonAnnuler.textContent = '❌ Annuler';
    boutonAnnuler.type = 'button';
    boutonAnnuler.className = 'cancel-btn';
    boutonAnnuler.onclick = annulerEdition;
    
    document.querySelector('#fournisseurForm .form-actions').appendChild(boutonAnnuler);
}

function annulerEdition() {
    document.getElementById('fournisseurForm').reset();
    fournisseurEnEdition = null;
    
    const bouton = document.querySelector('#fournisseurForm .submit-btn');
    if (bouton) {
        bouton.textContent = '➕ Ajouter le fournisseur';
        bouton.style.background = '#3498db';
    }
    
    const boutonAnnuler = document.querySelector('#fournisseurForm .cancel-btn');
    if (boutonAnnuler) boutonAnnuler.remove();
    
    afficherSection('liste'); // Rediriger vers la liste après annulation
}

async function deleteFournisseur(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadFournisseurs();
                showMessage('Fournisseur supprimé avec succès!', 'success');
            } else {
                throw new Error('Erreur lors de la suppression');
            }
        } catch (error) {
            console.error('Erreur:', error);
            showError('Erreur lors de la suppression');
        }
    }
}

// FONCTIONS DE NOTIFICATION
function showMessage(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
        <span class="notification-text">${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

function showError(message) {
    showMessage(message, 'error');
}

// Fonction pour retourner à la section précédente (utile pour la navigation)
function retourAccueil() {
    afficherSection('accueil');
}