<?php
require_once __DIR__ . '/db.php';
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'POST' && $action === 'register') {
    $user = require_role(['driver']);
    // multipart form
    $license = trim($_POST['license_number'] ?? '');
    $nrc = trim($_POST['nrc_number'] ?? '');
    $make = trim($_POST['car_make'] ?? '');
    $model = trim($_POST['car_model'] ?? '');
    $plate = trim($_POST['car_plate'] ?? '');
    $color = trim($_POST['car_color'] ?? '');
    if ($license==='' || $nrc==='' || $make==='' || $model==='' || $plate==='') fail('All driver and vehicle fields are required');

    $carImg = save_upload('car_image', ['jpg','jpeg','png','webp']);
    $licImg = save_upload('license_image', ['jpg','jpeg','png','webp','pdf']);
    $nrcImg = save_upload('nrc_image', ['jpg','jpeg','png','webp','pdf']);
    if (!$carImg || !$licImg || !$nrcImg) fail('Car image, driver license image, and NRC image are required');

    $existing = db()->prepare('SELECT id FROM drivers WHERE user_id=?');
    $existing->execute([$user['id']]);
    if ($existing->fetch()) {
        $s = db()->prepare("UPDATE drivers SET license_number=?,nrc_number=?,car_make=?,car_model=?,car_plate=?,car_color=?,car_image_path=?,license_image_path=?,nrc_image_path=?,approval_status='pending',approval_note=NULL WHERE user_id=?");
        $s->execute([$license,$nrc,$make,$model,$plate,$color,$carImg,$licImg,$nrcImg,$user['id']]);
    } else {
        $s = db()->prepare("INSERT INTO drivers (user_id,license_number,nrc_number,car_make,car_model,car_plate,car_color,car_image_path,license_image_path,nrc_image_path,approval_status) VALUES (?,?,?,?,?,?,?,?,?,?,'pending')");
        $s->execute([$user['id'],$license,$nrc,$make,$model,$plate,$color,$carImg,$licImg,$nrcImg]);
    }
    $d = db()->prepare('SELECT * FROM drivers WHERE user_id=?'); $d->execute([$user['id']]);
    ok(['driver' => $d->fetch()]);
}

if ($method === 'GET' && $action === 'me') {
    $user = require_role(['driver']);
    $d = db()->prepare('SELECT * FROM drivers WHERE user_id=?'); $d->execute([$user['id']]);
    ok(['driver' => $d->fetch() ?: null]);
}

if ($method === 'GET' && $action === 'list') {
    require_role(['admin']);
    $sql = "SELECT d.*, u.name, u.email, u.phone, u.status as user_status,
            (SELECT COUNT(*) FROM rides r WHERE r.driver_user_id=u.id AND r.status IN ('completed','paid')) as completed_trips,
            (SELECT COALESCE(SUM(driver_earnings),0) FROM rides r WHERE r.driver_user_id=u.id AND r.status IN ('completed','paid')) as total_earnings,
            (SELECT ROUND(AVG(rating),2) FROM rides r WHERE r.driver_user_id=u.id AND r.rating IS NOT NULL) as avg_rating
        FROM drivers d JOIN users u ON u.id=d.user_id ORDER BY d.id DESC";
    ok(['drivers' => db()->query($sql)->fetchAll()]);
}

if ($method === 'POST' && $action === 'approve') {
    require_role(['admin']);
    $d = json_input();
    $id = (int)($d['driver_id'] ?? 0);
    $status = $d['status'] ?? 'approved';
    $note = trim($d['note'] ?? '');
    if (!in_array($status, ['approved','rejected','pending'], true)) fail('Invalid status');
    $s = db()->prepare('UPDATE drivers SET approval_status=?, approval_note=? WHERE id=?');
    $s->execute([$status,$note,$id]);
    ok();
}

if ($method === 'GET' && $action === 'report') {
    $user = require_role(['driver','admin']);
    $driverUserId = $user['role'] === 'admin' ? (int)($_GET['user_id'] ?? 0) : (int)$user['id'];
    if ($driverUserId <= 0) fail('user_id required');
    $s = db()->prepare("SELECT r.*, ps.name pickup_name, ps.lat pickup_lat, ps.lng pickup_lng,
        ds.name dropoff_name, ds.lat dropoff_lat, ds.lng dropoff_lng, u.name passenger_name
        FROM rides r JOIN stops ps ON ps.id=r.pickup_stop_id JOIN stops ds ON ds.id=r.dropoff_stop_id
        JOIN users u ON u.id=r.passenger_user_id
        WHERE r.driver_user_id=? ORDER BY r.id DESC LIMIT 200");
    $s->execute([$driverUserId]);
    $rides = $s->fetchAll();
    $sum = db()->prepare("SELECT COUNT(*) trips, COALESCE(SUM(total_fare),0) gross, COALESCE(SUM(driver_earnings),0) earnings,
        COALESCE(SUM(passenger_count),0) passengers, ROUND(AVG(rating),2) avg_rating
        FROM rides WHERE driver_user_id=? AND status IN ('completed','paid')");
    $sum->execute([$driverUserId]);
    ok(['summary' => $sum->fetch(), 'rides' => $rides]);
}

fail('Not found', 404);
