<?php
// Configuration des en-têtes pour retourner une réponse JSON claire au JavaScript
header('Content-Type: application/json; charset=utf-8');

// Fichier de stockage des messages
$jsonFile = 'messages.json';
// Dossier où stocker les fichiers joints
$uploadDir = 'uploads/';

// S'assurer que le dossier d'envoi existe
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Vérifier que la requête est bien de type POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Méthode non autorisée.']);
    exit;
}

// Récupération et nettoyage des données reçues
$action = $_POST['action'] ?? '';
$phone = trim($_POST['phone'] ?? '');
$messageText = trim($_POST['message'] ?? '');

// Validation simple des champs obligatoires
if ($action !== 'send' || empty($phone) || empty($messageText)) {
    echo json_encode(['success' => false, 'error' => 'Champs obligatoires manquants (numéro ou message).']);
    exit;
}

$uploadedFileName = null;

// Gestion de la pièce jointe (si présente)
if (isset($_FILES['attachment']) && $_FILES['attachment']['error'] === UPLOAD_ERR_OK) {
    $fileTmpPath = $_FILES['attachment']['tmp_name'];
    $originalName = basename($_FILES['attachment']['name']);
    
    // Nettoyage du nom de fichier pour éviter les erreurs de chemin
    $cleanFileName = time() . '_' . preg_replace('/[^a-zA-Z0-9_.-]/', '_', $originalName);
    $destPath = $uploadDir . $cleanFileName;

    // Déplacement du fichier vers le dossier uploads/
    if (move_uploaded_file($fileTmpPath, $destPath)) {
        $uploadedFileName = $cleanFileName;
    } else {
        echo json_encode(['success' => false, 'error' => 'Échec lors de l\'enregistrement de la pièce jointe.']);
        exit;
    }
}

// Lecture des messages existants
$existingMessages = [];
if (file_exists($jsonFile)) {
    $jsonContent = file_get_contents($jsonFile);
    $decodedData = json_decode($jsonContent, true);
    if (isset($decodedData['messages']) && is_array($decodedData['messages'])) {
        $existingMessages = $decodedData['messages'];
    }
}

// Création du nouveau message
$newMessage = [
    'date' => date('Y-m-d H:i'),
    'phone' => htmlspecialchars($phone, ENT_QUOTES, 'UTF-8'),
    'message' => htmlspecialchars($messageText, ENT_QUOTES, 'UTF-8'),
    'file' => $uploadedFileName
];

// Ajout du nouveau message au début de la liste
array_unshift($existingMessages, $newMessage);

// Sauvegarde dans le fichier messages.json
$dataToSave = ['messages' => $existingMessages];
if (file_put_contents($jsonFile, json_encode($dataToSave, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))) {
    // Réponse de succès envoyée au JS
    echo json_encode([
        'success' => true,
        'messages' => $existingMessages
    ]);
} else {
    echo json_encode(['success' => false, 'error' => 'Impossible d\'écrire dans le fichier JSON.']);
}