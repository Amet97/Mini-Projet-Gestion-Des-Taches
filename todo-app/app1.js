// Récupération de l'ID d'application (pour la clé localStorage)
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- Définition des classes UML (implémentées en JS) ---

/**
 * Représente une seule Tâche.
 * Correspond au Diagramme de Classes 'Tache'.
 */
class Tache {
    constructor(titre, description = '') {
        // idTache: Number (id) - Utilise un timestamp unique pour l'ID
        this.idTache = Date.now();
        // titre: String
        this.titre = titre;
        // description: String (facultative)
        this.description = description;
        // estTerminee: Boolean
        this.estTerminee = false;
    }

    /**
     * basculerEtatTache(): Boolean
     * Bascule l'état de la tâche entre 'fait' et 'à faire'.
     */
    basculerEtatTache() {
        this.estTerminee = !this.estTerminee;
    }
}

/**
 * Gère la collection de tâches et la persistance.
 * Correspond au Diagramme de Classes 'GestionTache'.
 */
class GestionTache {
    constructor() {
        // listeTache: Array<Tache>
        this.listeTache = [];
        this.currentFilter = 'all'; // 'all', 'todo', 'done'
    }

    /**
     * ajouterTache(nouvelleTache): Ajoute une nouvelle tâche à la liste.
     * Déclenche la mise à jour de l'affichage (étape 6 du Diagramme de Séquence).
     * @param {Tache} nouvelleTache
     */
    ajouterTache(nouvelleTache) {
        this.listeTache.push(nouvelleTache);
        this.sauvegarderEtActualiser();
    }

    /**
     * supprimerTache(idTache): Supprime une tâche par son ID.
     * @param {number} idTache
     */
    supprimerTache(idTache) {
        this.listeTache = this.listeTache.filter(t => t.idTache !== idTache);
        this.sauvegarderEtActualiser();
    }

    /**
     * basculerTache(idTache): Bascule l'état d'une tâche (faite/à faire).
     * @param {number} idTache
     */
    basculerTache(idTache) {
        const tache = this.listeTache.find(t => t.idTache === idTache);
        if (tache) {
            tache.basculerEtatTache();
            this.sauvegarderEtActualiser();
        }
    }
    
    /**
     * afficherTaches(): Retourne la liste des tâches filtrées.
     * (Implémentation de l'Extension 1: Filtrer les tâches)
     * @returns {Tache[]}
     */
    afficherTaches() {
        if (this.currentFilter === 'todo') {
            return this.listeTache.filter(t => !t.estTerminee);
        } else if (this.currentFilter === 'done') {
            return this.listeTache.filter(t => t.estTerminee);
        }
        return this.listeTache; // 'all'
    }

    /**
     * Sauvegarde la liste dans le localStorage (Extension 2) et met à jour l'affichage.
     */
    sauvegarderEtActualiser() {
        // Sauvegarde dans le localStorage
        localStorage.setItem(appId + '_tasks', JSON.stringify(this.listeTache));
        // Appel à actualiserAffichage() (étape 6 du Diagramme de Séquence)
        this.actualiserAffichage();
    }
    
    /**
     * Charge les tâches depuis le localStorage au démarrage.
     */
    chargerTaches() {
        const data = localStorage.getItem(appId + '_tasks');
        if (data) {
            // Reconstitution des tâches (nécessaire après JSON.parse)
            const rawTasks = JSON.parse(data);
            this.listeTache = rawTasks.map(taskData => {
                const tache = new Tache(taskData.titre, taskData.description);
                tache.idTache = taskData.idTache;
                tache.estTerminee = taskData.estTerminee;
                return tache;
            });
        }
        this.actualiserAffichage();
    }


    /**
     * actualiserAffichage(): Met à jour l'affichage de la liste des tâches dans le DOM.
     * (Implémentation de l'Exigence Fonctionnelle 5)
     */
    actualiserAffichage() {
        const taskListElement = document.getElementById('taskList');
        // Trier pour mettre les tâches à faire en premier
        const filteredTasks = this.afficherTaches().sort((a, b) => a.estTerminee - b.estTerminee);
        
        taskListElement.innerHTML = ''; // Nettoyer l'ancienne liste
        
        if (filteredTasks.length === 0) {
            const message = this.currentFilter === 'all' 
                ? 'Ajoutez votre première tâche ci-dessus !' 
                : (this.currentFilter === 'todo' ? 'Toutes les tâches sont terminées. Bravo !' : 'Aucune tâche terminée.');
                
            taskListElement.innerHTML = `<p id="noTasksMessage" class="text-center text-gray-500 italic p-8">${message}</p>`;
        } else {
            filteredTasks.forEach(tache => {
                taskListElement.appendChild(this.creerElementTache(tache));
            });
        }
        
        this.actualiserCompteur();
        this.actualiserBoutonsFiltre();
    }
    
    /**
     * Met à jour le compteur de tâches restantes (Extension 4).
     */
    actualiserCompteur() {
        const total = this.listeTache.length;
        const restantes = this.listeTache.filter(t => !t.estTerminee).length;
        const faites = total - restantes;
        const counterElement = document.getElementById('taskCounter');
        
        counterElement.textContent = `Total: ${total} • À Faire: ${restantes} • Terminées: ${faites}`;
    }
    
    /**
     * Met en évidence le bouton de filtre actif.
     */
    actualiserBoutonsFiltre() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            if (btn.dataset.filter === this.currentFilter) {
                // Classes de style actif
                btn.classList.add('bg-blue-600', 'text-white', 'shadow-md');
                btn.classList.remove('hover:bg-white', 'text-gray-700');
            } else {
                // Classes de style inactif
                btn.classList.remove('bg-blue-600', 'text-white', 'shadow-md');
                btn.classList.add('hover:bg-white', 'text-gray-700');
            }
        });
    }

    /**
     * Crée l'élément DOM (<li>) pour une seule tâche.
     * @param {Tache} tache
     * @returns {HTMLElement}
     */
    creerElementTache(tache) {
        const li = document.createElement('li');
        li.setAttribute('data-id', tache.idTache);
        
        const statusClass = tache.estTerminee ? 'task-done' : 'task-todo';
        
        li.className = `task-item flex items-center justify-between p-4 rounded-xl ${statusClass}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'flex-grow mr-4 min-w-0';
        
        // Titre de la tâche
        const titleP = document.createElement('p');
        titleP.className = 'text-lg font-semibold truncate';
        titleP.textContent = tache.titre;
        contentDiv.appendChild(titleP);

        // Description de la tâche (si elle existe)
        if (tache.description) {
            const descP = document.createElement('p');
            descP.className = 'text-sm text-gray-500 truncate';
            descP.textContent = tache.description;
            contentDiv.appendChild(descP);
        }

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'flex space-x-2 flex-shrink-0';

        // Bouton pour basculer l'état (Marquer comme Fait/À Faire - Exigence 3)
        const toggleBtn = document.createElement('button');
        toggleBtn.className = `icon-btn p-2 rounded-full ${tache.estTerminee ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'} text-white`;
        toggleBtn.innerHTML = tache.estTerminee 
            ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>` 
            : `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM8 11V9h4v2H8z"/></svg>`;
        
        toggleBtn.addEventListener('click', () => gestionnaire.basculerTache(tache.idTache));
        actionsDiv.appendChild(toggleBtn);

        // Bouton de suppression (Exigence 4)
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'icon-btn p-2 rounded-full bg-red-500 hover:bg-red-600 text-white';
        deleteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>`;
        
        deleteBtn.addEventListener('click', () => gestionnaire.supprimerTache(tache.idTache));
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(contentDiv);
        li.appendChild(actionsDiv);
        
        return li;
    }
}

// --- Logique d'initialisation et de gestion des événements ---

// Instanciation du gestionnaire de tâches
const gestionnaire = new GestionTache();

// 1. Gestion de l'ajout d'une tâche (Exigence 1)
document.getElementById('addTaskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Étape 1: saisirTache(titre, descr) - l'événement submit
    const titleInput = document.getElementById('taskTitle');
    const descriptionInput = document.getElementById('taskDescription');
    
    const titre = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    
    if (!titre) {
        // Remplacer alert() par un log ou une notification dans un vrai environnement
        console.error("Le titre de la tâche est obligatoire !");
        return;
    }
    
    // Étape 2: ajouterTache() via l'interface vers GestionTache
    // Étape 3: <<create>> Tache(titre, descr) 
    const nouvelleTache = new Tache(titre, description);
    
    // Ajout et actualisation (Étapes 4, 5, 6)
    gestionnaire.ajouterTache(nouvelleTache); 
    
    // Réinitialisation du formulaire
    titleInput.value = '';
    descriptionInput.value = '';
    titleInput.focus();
});

// 2. Gestion des filtres (Extension 1)
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        gestionnaire.currentFilter = btn.dataset.filter;
        gestionnaire.actualiserAffichage();
    });
});

// 3. Chargement initial des tâches au démarrage de l'application
document.addEventListener('DOMContentLoaded', () => {
    gestionnaire.chargerTaches();
});