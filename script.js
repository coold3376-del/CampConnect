document.addEventListener("DOMContentLoaded", () => {
    const phoneInput = document.getElementById("phone-input");
    const receivedInput = document.getElementById("received-input");
    const messageInput = document.getElementById("message-input");
    const sendButton = document.getElementById("send-button");
    const newThreadButton = document.getElementById("new-thread-button");
    const attachButton = document.getElementById("attach-button");
    const callButton = document.getElementById("call-button");
    const clearButton = document.getElementById("clear-button");
    const saveButton = document.getElementById("save-button");
    const sauvegardesInput = document.getElementById("sauvegardes-input");

    // S'assurer que nous sommes bien sur la page dashboard.html
    if (!sendButton) return;

    let attachedFile = null;
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.style.display = "none";
    document.body.appendChild(fileInput);

    // Charge les messages depuis messages.json
    const loadMessages = async () => {
        try {
            const response = await fetch("messages.json");
            if (!response.ok) {
                throw new Error("Impossible de charger les messages.");
            }
            const data = await response.json();
            updateReceivedArea(data.messages || []);
        } catch (error) {
            receivedInput.value = "Aucun message reçu ou impossible de charger le fichier JSON.";
            console.error(error);
        }
    };

    const updateReceivedArea = (messages) => {
        if (!messages.length) {
            receivedInput.value = "Ici s'affichent les messages reçus...";
            return;
        }

        receivedInput.value = messages
            .map((item) => {
                const fileLabel = item.file ? `\nFichier joint : ${item.file}` : "";
                return `[${item.date}] ${item.phone}: ${item.message}${fileLabel}`;
            })
            .join("\n\n");
    };

    const validateForm = () => {
        if (!phoneInput.value.trim()) {
            alert("Veuillez saisir le numéro de téléphone du destinataire.");
            phoneInput.focus();
            return false;
        }

        if (!messageInput.value.trim()) {
            alert("Veuillez écrire un message avant d'envoyer.");
            messageInput.focus();
            return false;
        }

        return true;
    };

    // Bouton ENVOYER
    sendButton.addEventListener("click", async () => {
        if (!validateForm()) return;

        const formData = new FormData();
        formData.append("action", "send");
        formData.append("phone", phoneInput.value.trim());
        formData.append("message", messageInput.value.trim());

        if (attachedFile) {
            formData.append("attachment", attachedFile);
        }

        try {
            const response = await fetch("send.php", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();
            if (!result.success) {
                throw new Error(result.error || "Erreur serveur inconnue.");
            }

            updateReceivedArea(result.messages || []);
            messageInput.value = "";
            attachedFile = null;
            alert("Message envoyé avec succès !");
        } catch (error) {
            console.error(error);
            // Mode hors-serveur / démo local
            alert("Envoi simulé : le fichier PHP/serveur n'est pas configuré.");
        }
    });

    // Bouton NOUVEAU FIL
    if (newThreadButton) {
        newThreadButton.addEventListener("click", () => {
            messageInput.value = "";
            attachedFile = null;
            receivedInput.value = "Nouveau fil créé. Vous pouvez écrire un nouveau message.";
            phoneInput.focus();
        });
    }

    // Bouton PIÈCE JOINTE
    attachButton.addEventListener("click", () => {
        attachedFile = null;
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        if (fileInput.files.length) {
            attachedFile = fileInput.files[0];
            alert(`Fichier sélectionné : ${attachedFile.name}`);
        }
    });

    // Bouton APPELER
    callButton.addEventListener("click", () => {
        const phone = phoneInput.value.trim();
        if (!phone) {
            alert("Veuillez entrer un numéro de téléphone pour appeler.");
            phoneInput.focus();
            return;
        }
        window.location.href = `tel:${encodeURIComponent(phone)}`;
    });

    // Bouton EFFACER
    clearButton.addEventListener("click", () => {
        phoneInput.value = "";
        messageInput.value = "";
        receivedInput.value = "Ici s'affichent les messages reçus...";
        attachedFile = null;
    });

    // Bouton SAUVEGARDER
    if (saveButton && sauvegardesInput) {
        saveButton.addEventListener("click", () => {
            if (!messageInput.value.trim() && !receivedInput.value.trim()) {
                alert("Rien à sauvegarder pour le moment !");
                return;
            }
            const date = new Date().toLocaleString("fr-FR");
            const entry = `--- Sauvegarde du ${date} ---\nDestinataire: ${phoneInput.value}\nMessage: ${messageInput.value}\n\n`;
            sauvegardesInput.value += entry;
            alert("Conversation sauvegardée dans la zone de sauvegarde !");
        });
    }

    loadMessages();
});