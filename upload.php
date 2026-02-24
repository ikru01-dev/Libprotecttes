<?php
header('Content-Type: application/json');

if (!isset($_FILES['libso']) || $_FILES['libso']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'No file uploaded']);
    exit;
}

$file = $_FILES['libso'];
if (pathinfo($file['name'], PATHINFO_EXTENSION) !== 'so') {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid file type. Only .so files allowed']);
    exit;
}

if ($file['size'] > 10 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(['error' => 'File too large']);
    exit;
}

// Create directories
$uploadDir = 'uploads/';
$protectedDir = 'protected/';
foreach ([$uploadDir, $protectedDir] as $dir) {
    if (!is_dir($dir)) mkdir($dir, 0755, true);
}

$filename = 'lib_' . time() . '_' . bin2hex(random_bytes(8)) . '.so';
$uploadPath = $uploadDir . $filename;

if (move_uploaded_file($file['tmp_name'], $uploadPath)) {
    echo json_encode(['success' => true, 'filename' => $filename]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to save file']);
}
?>