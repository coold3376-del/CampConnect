<?php
// En-têtes pour retourner des réponses JSON UTF-8
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');

// Chemins des fichiers de données et du dossier d'envoi
$dataJsonFile = 'data.json';
$messagesJsonFile = 'messages.json';
$uploadDir = 'uploads/';

// S'assurer que le dossier uploads existe
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Récupération de l'action demandée
$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    // ------------------------------------------------------------------
    // 1. Obtenir la liste des contacts et utilisateurs connectés
    // ------------------------------------------------------------------
    case 'get_data':
        if (file_exists($dataJsonFile)) {
            $content = file_get_contents($dataJsonFile);
            echo $content;
        } else {
            // Structure par défaut si le fichier n'existe pas encore
            $defaultData = [
                'contacts' => [
                    ['id' => 1, 'name' => 'Alex Dupont', 'phone' => '+33 6 12 34 56 78'],
                    ['id' => 2, 'name' => 'Sam Martin', 'phone' => '+33 6 98 76 54 32'],
                    ['id' => 3, 'name' => 'Poste de Garde', 'phone' => '+33 7 11 22 33 44']
                ],
                'onlineUsers' => [
                    ['id' => 1, 'name' => 'Alex Dupont'],
                    ['id' => 2, 'name' => 'Sam Martin'],
                    ['id' => 3, 'name' => 'Poste de Garde']
                ]
            ];
            file_put_contents($dataJsonFile, json_encode($defaultData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            echo json_encode($defaultData);
        }
        break;

    // ------------------------------------------------------------------
    // 2. Obtenir la liste des messages reçus
    // ------------------------------------------------------------------
    case 'get_messages':
        if (file_exists($messagesJsonFile)) {
            echo file_get_contents($messagesJsonFile);
        } else {
            $defaultMessages = ['messages' => []];
            echo json_encode($defaultMessages);
        }
        break;

    // ------------------------------------------------------------------
    // 3. Envoyer un message + pièce jointe
    // ------------------------------------------------------------------
    case 'send_message':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode(['success' => false, 'error' => 'Requête non autorisée.']);
            exit;
        }

        $phone = trim($_POST['phone'] ?? '');
        $messageText = trim($_POST['message'] ?? '');

        if (empty($phone) || empty($messageText)) {
            echo json_encode(['success' => false, 'error' => 'Numéro et message requis.']);
            exit;
        }

        $uploadedFileName = null;

        // Gestion du fichier joint s'il y en a un
        if (isset($_FILES['attachment']) && $_FILES['attachment']['error'] === UPLOAD_ERR_OK) {
            $fileTmpPath = $_FILES['attachment']['tmp_name'];
            $originalName = basename($_FILES['attachment']['name']);
            
            // Sécurisation du nom de fichier
            $cleanFileName = time() . '_' . preg_replace('/[^a-zA-Z0-9_.-]/', '_', $originalName);
            $destPath = $uploadDir . $cleanFileName;

            if (move_uploaded_file($fileTmpPath, $destPath)) {
                $uploadedFileName = $cleanFileName;
            }
        }

        // Charger les messages existants
        $existingMessages = [];
        if (file_exists($messagesJsonFile)) {
            $decoded = json_decode(file_get_contents($messagesJsonFile), true);
            if (isset($decoded['messages']) && is_array($decoded['messages'])) {
                $existingMessages = $decoded['messages'];
            }
        }

        // Créer le nouveau message
        $newMessage = [
            'date' => date('d/m/Y H:i'),
            'phone' => htmlspecialchars($phone, ENT_QUOTES, 'UTF-8'),
            'message' => htmlspecialchars($messageText, ENT_QUOTES, 'UTF-8'),
            'file' => $uploadedFileName
        ];

        // Ajouter en haut de liste
        array_unshift($existingMessages, $newMessage);

        // Sauvegarder dans messages.json
        $toSave = ['messages' => $existingMessages];
        if (file_put_contents($messagesJsonFile, json_encode($toSave, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))) {
            echo json_encode(['success' => true, 'messages' => $existingMessages]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Erreur lors de l\'écriture du fichier.']);
        }
        break;

    // ------------------------------------------------------------------
    // Action inconnue
    // ------------------------------------------------------------------
    default:
        echo json_encode(['success' => false, 'error' => 'Action non reconnue.']);
        break;
}