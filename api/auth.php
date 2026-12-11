<?php
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'POST' && $action === 'signup') {
    $data = json_input();
    $name = trim($data['name'] ?? '');
    $email = strtolower(trim($data['email'] ?? ''));
    $phone = trim($data['phone'] ?? '');
    $password = $data['password'] ?? '';
    $role = $data['role'] ?? 'passenger';
    if (!in_array($role, ['passenger','driver'], true)) $role = 'passenger';
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
        fail('Name, valid email, and password (min 6 chars) are required');
    }
    $exists = db()->prepare('SELECT id FROM users WHERE email = ?');
    $exists->execute([$email]);
    if ($exists->fetch()) fail('Email already registered', 409);
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = db()->prepare('INSERT INTO users (name,email,phone,password_hash,role,status) VALUES (?,?,?,?,?,?)');
    // drivers start as active users but driver profile pending approval
    $stmt->execute([$name,$email,$phone,$hash,$role,'active']);
    $id = (int)db()->lastInsertId();
    $_SESSION['user_id'] = $id;
    $user = current_user();
    ok(['user' => $user]);
}

if ($method === 'POST' && $action === 'login') {
    $data = json_input();
    $email = strtolower(trim($data['email'] ?? ''));
    $password = $data['password'] ?? '';
    $stmt = db()->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user || !password_verify($password, $user['password_hash'])) fail('Invalid email or password', 401);
    if ($user['status'] !== 'active') fail('Account is not active', 403);
    $_SESSION['user_id'] = (int)$user['id'];
    unset($user['password_hash']);
    ok(['user' => $user]);
}

if ($method === 'POST' && $action === 'logout') {
    session_destroy();
    ok();
}

if ($method === 'GET' && $action === 'me') {
    $user = current_user();
    if (!$user) ok(['user' => null]);
    // attach driver profile if any
    $driver = null;
    if ($user['role'] === 'driver') {
        $s = db()->prepare('SELECT * FROM drivers WHERE user_id = ?');
        $s->execute([$user['id']]);
        $driver = $s->fetch() ?: null;
    }
    ok(['user' => $user, 'driver' => $driver]);
}

fail('Not found', 404);
