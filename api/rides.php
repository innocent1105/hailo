<?php
require_once __DIR__ . '/db.php';
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

function ride_row($id) {
    $sql = "SELECT r.*,
            pu.name AS pickup_name, pu.lat AS pickup_lat, pu.lng AS pickup_lng,
            drp.name AS dropoff_name, drp.lat AS dropoff_lat, drp.lng AS dropoff_lng,
            u.name AS passenger_name, u.phone AS passenger_phone, u.email AS passenger_email,
            d.name AS driver_name, d.phone AS driver_phone
        FROM rides r
        JOIN stops pu ON pu.id = r.pickup_stop_id
        JOIN stops drp ON drp.id = r.dropoff_stop_id
        JOIN users u ON u.id = r.passenger_user_id
        LEFT JOIN users d ON d.id = r.driver_user_id
        WHERE r.id = ?";
    $s = db()->prepare($sql); $s->execute([$id]); return $s->fetch();
}

if ($method === 'POST' && $action === 'create') {
    $user = require_role(['passenger','admin']);
    $d = json_input();
    $pickup = (int)($d['pickup_stop_id'] ?? 0);
    $dropoff = (int)($d['dropoff_stop_id'] ?? 0);
    $count = max(1, (int)($d['passenger_count'] ?? 1));
    $bookedForName = trim($d['booked_for_name'] ?? '');
    $bookedForPhone = trim($d['booked_for_phone'] ?? '');
    $distance = isset($d['distance_km']) ? (float)$d['distance_km'] : null;
    $eta = isset($d['estimated_minutes']) ? (int)$d['estimated_minutes'] : null;
    if ($pickup <= 0 || $dropoff <= 0 || $pickup === $dropoff) fail('Select valid pickup and dropoff stops');
    $p = db()->prepare('SELECT price FROM route_prices WHERE pickup_stop_id=? AND dropoff_stop_id=? AND is_active=1');
    $p->execute([$pickup,$dropoff]);
    $priceRow = $p->fetch();
    if (!$priceRow) fail('No price configured for this route. Contact admin.');
    $fare = (float)$priceRow['price'];
    $total = $fare * $count;
    $stmt = db()->prepare('INSERT INTO rides (passenger_user_id,pickup_stop_id,dropoff_stop_id,passenger_count,booked_for_name,booked_for_phone,status,fare_per_person,total_fare,distance_km,estimated_minutes) VALUES (?,?,?,?,?,?,?, ?,?,?,?)');
    $stmt->execute([$user['id'],$pickup,$dropoff,$count,$bookedForName ?: null,$bookedForPhone ?: null,'requested',$fare,$total,$distance,$eta]);
    $id = (int)db()->lastInsertId();
    ok(['ride' => ride_row($id)]);
}

if ($method === 'GET' && $action === 'mine') {
    $user = require_role(['passenger','admin']);
    $s = db()->prepare("SELECT r.*, ps.name pickup_name, ps.lat pickup_lat, ps.lng pickup_lng,
        ds.name dropoff_name, ds.lat dropoff_lat, ds.lng dropoff_lng, d.name driver_name
        FROM rides r JOIN stops ps ON ps.id=r.pickup_stop_id JOIN stops ds ON ds.id=r.dropoff_stop_id
        LEFT JOIN users d ON d.id=r.driver_user_id
        WHERE r.passenger_user_id=? ORDER BY r.id DESC");
    $s->execute([$user['id']]);
    ok(['rides' => $s->fetchAll()]);
}

if ($method === 'GET' && $action === 'available') {
    $user = require_role(['driver','admin']);
    // only approved drivers
    if ($user['role'] === 'driver') {
        $ds = db()->prepare('SELECT approval_status FROM drivers WHERE user_id=?');
        $ds->execute([$user['id']]);
        $dr = $ds->fetch();
        if (!$dr || $dr['approval_status'] !== 'approved') fail('Driver not approved yet', 403);
    }
    $sql = "SELECT r.*, ps.name pickup_name, ps.lat pickup_lat, ps.lng pickup_lng, ds.name dropoff_name, ds.lat dropoff_lat, ds.lng dropoff_lng,
            u.name passenger_name, u.phone passenger_phone
        FROM rides r
        JOIN stops ps ON ps.id=r.pickup_stop_id JOIN stops ds ON ds.id=r.dropoff_stop_id
        JOIN users u ON u.id=r.passenger_user_id
        WHERE r.status='requested' OR (r.driver_user_id=? AND r.status IN ('assigned','boarding','in_progress','completed'))
        ORDER BY r.id DESC";
    $s = db()->prepare($sql); $s->execute([$user['id']]);
    ok(['rides' => $s->fetchAll()]);
}

if ($method === 'POST' && $action === 'accept') {
    $user = require_role(['driver']);
    $ds = db()->prepare('SELECT approval_status FROM drivers WHERE user_id=?');
    $ds->execute([$user['id']]); $dr = $ds->fetch();
    if (!$dr || $dr['approval_status'] !== 'approved') fail('Driver not approved yet', 403);
    $d = json_input(); $id = (int)($d['ride_id'] ?? 0);
    $s = db()->prepare("UPDATE rides SET driver_user_id=?, status='assigned' WHERE id=? AND status='requested' AND driver_user_id IS NULL");
    $s->execute([$user['id'],$id]);
    if ($s->rowCount() === 0) fail('Ride not available');
    ok(['ride' => ride_row($id)]);
}

if ($method === 'POST' && $action === 'status') {
    $user = require_role(['driver','admin']);
    $d = json_input(); $id = (int)($d['ride_id'] ?? 0); $status = $d['status'] ?? '';
    $allowed = ['assigned','boarding','in_progress','completed','cancelled'];
    if (!in_array($status, $allowed, true)) fail('Invalid status');
    // ownership check for drivers
    $ride = ride_row($id);
    if (!$ride) fail('Ride not found', 404);
    if ($user['role'] === 'driver' && (int)$ride['driver_user_id'] !== (int)$user['id']) fail('Forbidden', 403);
    $extra = '';
    $params = [$status];
    if ($status === 'in_progress') { $extra = ', started_at = COALESCE(started_at, NOW())'; }
    if ($status === 'completed') { $extra = ', completed_at = NOW(), driver_earnings = total_fare * 0.80'; }
    $params[] = $id;
    $s = db()->prepare("UPDATE rides SET status=? $extra WHERE id=?");
    $s->execute($params);
    ok(['ride' => ride_row($id)]);
}

if ($method === 'POST' && $action === 'pay_rate') {
    $user = require_role(['passenger','admin']);
    $d = json_input();
    $id = (int)($d['ride_id'] ?? 0);
    $rating = max(1, min(5, (int)($d['rating'] ?? 5)));
    $comment = trim($d['comment'] ?? '');
    $methodPay = trim($d['method'] ?? 'mobile_money');
    $ride = ride_row($id);
    if (!$ride) fail('Ride not found', 404);
    if ($user['role'] !== 'admin' && (int)$ride['passenger_user_id'] !== (int)$user['id']) fail('Forbidden', 403);
    if (!in_array($ride['status'], ['completed','paid'], true)) fail('Ride must be completed before payment');
    $s = db()->prepare("UPDATE rides SET payment_status='paid', status='paid', rating=?, rating_comment=?, paid_at=NOW() WHERE id=?");
    $s->execute([$rating,$comment,$id]);
    $p = db()->prepare("INSERT INTO payments (ride_id,amount,method,status) VALUES (?,?,?,'paid')");
    $p->execute([$id,$ride['total_fare'],$methodPay]);
    ok(['ride' => ride_row($id)]);
}

if ($method === 'GET' && $action === 'get') {
    $user = require_user();
    $id = (int)($_GET['id'] ?? 0);
    $ride = ride_row($id);
    if (!$ride) fail('Not found', 404);
    if ($user['role'] === 'passenger' && (int)$ride['passenger_user_id'] !== (int)$user['id']) fail('Forbidden', 403);
    if ($user['role'] === 'driver' && (int)$ride['driver_user_id'] !== (int)$user['id'] && $ride['status'] !== 'requested') fail('Forbidden', 403);
    ok(['ride' => $ride]);
}

if ($method === 'GET' && $action === 'all') {
    require_role(['admin']);
    $sql = "SELECT r.*, ps.name pickup_name, ps.lat pickup_lat, ps.lng pickup_lng,
        ds.name dropoff_name, ds.lat dropoff_lat, ds.lng dropoff_lng,
        u.name passenger_name, d.name driver_name
        FROM rides r JOIN stops ps ON ps.id=r.pickup_stop_id JOIN stops ds ON ds.id=r.dropoff_stop_id
        JOIN users u ON u.id=r.passenger_user_id LEFT JOIN users d ON d.id=r.driver_user_id
        ORDER BY r.id DESC LIMIT 500";
    ok(['rides' => db()->query($sql)->fetchAll()]);
}

fail('Not found', 404);
