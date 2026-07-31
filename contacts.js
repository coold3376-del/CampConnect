document.addEventListener("DOMContentLoaded", () => {
    loadContactsAndOnlineUsers();
});

async function loadContactsAndOnlineUsers() {
    const contactsContainer = document.getElementById("contacts-container");
    const onlineListContainer = document.getElementById("online-users-list");
    const onlineCountBadge = document.getElementById("online-count");

    try {
        // Chargement des données réelles
        const response = await fetch("data.json");
        if (!response.ok) {
            throw new Error("Impossible de charger les données.");
        }

        const data = await response.json();

        // 1. Affichage de la liste des contacts
        renderContacts(data.contacts || [], contactsContainer);

        // 2. Affichage des utilisateurs connectés
        renderOnlineUsers(data.onlineUsers || [], onlineListContainer, onlineCountBadge);

    } catch (error) {
        console.error(error);
        if (contactsContainer) {
            contactsContainer.innerHTML = "<p>Erreur de chargement des contacts.</p>";
        }
        if (onlineListContainer) {
            onlineListContainer.innerHTML = "<li>Aucun utilisateur connecté</li>";
        }
    }
}

function renderContacts(contacts, container) {
    if (!container) return;

    if (contacts.length === 0) {
        container.innerHTML = "<p>Aucun contact trouvé.</p>";
        return;
    }

    container.innerHTML = contacts.map(contact => `
        <div class="contact-card">
            <div class="contact-info">
                <strong>${escapeHtml(contact.name)}</strong>
                <span>${escapeHtml(contact.phone)}</span>
            </div>
            <button onclick="window.location.href='dashboard.html?phone=${encodeURIComponent(contact.phone)}'">
                Écrire
            </button>
        </div>
    `).join("");
}

function renderOnlineUsers(users, container, badge) {
    if (!container || !badge) return;

    badge.textContent = users.length;

    if (users.length === 0) {
        container.innerHTML = "<li>Personne n'est connecté</li>";
        return;
    }

    container.innerHTML = users.map(user => `
        <li>
            <span class="status-dot"></span>
            ${escapeHtml(user.name)}
        </li>
    `).join("");
}

// Fonction de sécurité pour éviter l'injection XSS
function escapeHtml(text) {
    const div = document.createElement("div");
    div.innerText = text;
    return div.innerHTML;
}
document.addEventListener("DOMContentLoaded", () => {
    loadContactsAndOnlineUsers();
});

async function loadContactsAndOnlineUsers() {
    const contactsContainer = document.getElementById("contacts-container");
    const onlineListContainer = document.getElementById("online-users-list");
    const onlineCountBadge = document.getElementById("online-count");

    try {
        // Appels vers l'API PHP
        const response = await fetch("api.php?action=get_data");
        if (!response.ok) throw new Error("Erreur de chargement");

        const data = await response.json();

        // 1. Affichage des contacts
        renderContacts(data.contacts || [], contactsContainer);

        // 2. Affichage des utilisateurs connectés
        renderOnlineUsers(data.onlineUsers || [], onlineListContainer, onlineCountBadge);

    } catch (error) {
        console.error(error);
        if (contactsContainer) contactsContainer.innerHTML = "<p>Impossible de charger les contacts.</p>";
        if (onlineListContainer) onlineListContainer.innerHTML = "<li>Aucun utilisateur</li>";
    }
}

// Fonction pour ouvrir la discussion vers dashboard.html
function openChatWithUser(name, phone = '') {
    // Stocke les infos de l'interlocuteur pour la page dashboard.html
    localStorage.setItem("chat_recipient_name", name);
    if (phone) {
        localStorage.setItem("chat_recipient_phone", phone);
    } else {
        localStorage.removeItem("chat_recipient_phone");
    }
    
    // Redirige vers l'espace de messagerie
    window.location.href = "dashboard.html";
}

function renderContacts(contacts, container) {
    if (!container) return;

    if (contacts.length === 0) {
        container.innerHTML = "<p>Aucun contact trouvé.</p>";
        return;
    }

    container.innerHTML = contacts.map(contact => `
        <div class="contact-card clickable" onclick="openChatWithUser('${escapeJs(contact.name)}', '${escapeJs(contact.phone)}')">
            <div class="contact-info">
                <strong>${escapeHtml(contact.name)}</strong>
                <span>${escapeHtml(contact.phone)}</span>
            </div>
            <button class="btn-chat">Message</button>
        </div>
    `).join("");
}

function renderOnlineUsers(users, container, badge) {
    if (!container || !badge) return;

    badge.textContent = users.length;

    if (users.length === 0) {
        container.innerHTML = "<li>Personne n'est connecté</li>";
        return;
    }

    container.innerHTML = users.map(user => `
        <li class="online-user-item clickable" onclick="openChatWithUser('${escapeJs(user.name)}')">
            <span class="status-dot"></span>
            <span class="user-name">${escapeHtml(user.name)}</span>
        </li>
    `).join("");
}

// Fonctions de protection
function escapeHtml(text) {
    const div = document.createElement("div");
    div.innerText = text;
    return div.innerHTML;
}

function escapeJs(text) {
    return text.replace(/'/g, "\\'").replace(/"/g, '\\"');
}