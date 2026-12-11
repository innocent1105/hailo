<?php
require_once __DIR__ . '/config.php';

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        ensure_admin($pdo);
    }
    return $pdo;
}

function ensure_admin(PDO $pdo): void {
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute(['admin@hailo.local']);
    if (!$stmt->fetch()) {
        $hash = password_hash('Admin@12345', PASSWORD_DEFAULT);
        $ins = $pdo->prepare("INSERT INTO users (name,email,phone,password_hash,role,status) VALUES (?,?,?,?, 'admin','active')");
        $ins->execute(['System Admin','admin@hailo.local','0000000000',$hash]);
    }
}

function json_input(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '[]', true);
    return is_array($data) ? $data : [];
}

function respond($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function fail(string $message, int $status = 400, array $extra = []): void {
    respond(array_merge(['ok' => false, 'error' => $message], $extra), $status);
}

function ok(array $data = []): void {
    respond(array_merge(['ok' => true], $data));
}

function current_user(): ?array {
    if (empty($_SESSION['user_id'])) return null;
    $stmt = db()->prepare('SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function require_user(): array {
    $user = current_user();
    if (!$user) fail('Unauthorized', 401);
    if ($user['status'] !== 'active') fail('Account is not active', 403);
    return $user;
}

function require_role(array $roles): array {
    $user = require_user();
    if (!in_array($user['role'], $roles, true)) fail('Forbidden', 403);
    return $user;
}

function save_upload(string $field, array $allowedExt = ['jpg','jpeg','png','webp','pdf']): ?string {
    if (empty($_FILES[$field]) || ($_FILES[$field]['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) return null;
    $file = $_FILES[$field];
    if ($file['error'] !== UPLOAD_ERR_OK) fail('Upload failed for ' . $field);
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExt, true)) fail('Invalid file type for ' . $field);
    $name = bin2hex(random_bytes(8)) . '_' . time() . '.' . $ext;
    $dest = UPLOAD_DIR . '/' . $name;
    if (!move_uploaded_file($file['tmp_name'], $dest)) fail('Could not save upload');
    return UPLOAD_URL . '/' . $name;
}
