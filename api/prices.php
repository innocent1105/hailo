<?php
require_once __DIR__ . '/db.php';
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'list') {
    // public: for booking fare lookup
    $sql = 'SELECT rp.id, rp.pickup_stop_id, rp.dropoff_stop_id, rp.price, rp.is_active,
                   ps.name as pickup_name, ds.name as dropoff_name
            FROM route_prices rp
            JOIN stops ps ON ps.id = rp.pickup_stop_id
            JOIN stops ds ON ds.id = rp.dropoff_stop_id
            WHERE rp.is_active = 1 AND ps.is_active = 1 AND ds.is_active = 1
            ORDER BY ps.sort_order, ds.sort_order';
    ok(['prices' => db()->query($sql)->fetchAll()]);
}

if ($method === 'GET' && $action === 'all') {
    require_role(['admin']);
    $sql = 'SELECT rp.*, ps.name as pickup_name, ds.name as dropoff_name
            FROM route_prices rp
            JOIN stops ps ON ps.id = rp.pickup_stop_id
            JOIN stops ds ON ds.id = rp.dropoff_stop_id
            ORDER BY ps.sort_order, ds.sort_order';
    ok(['prices' => db()->query($sql)->fetchAll()]);
}

if ($method === 'POST' && $action === 'save') {
    require_role(['admin']);
    $d = json_input();
    $pickup = (int)($d['pickup_stop_id'] ?? 0);
    $dropoff = (int)($d['dropoff_stop_id'] ?? 0);
    $price = (float)($d['price'] ?? 0);
    $active = !empty($d['is_active']) ? 1 : 0;
    if ($pickup <= 0 || $dropoff <= 0 || $pickup === $dropoff) fail('Valid pickup and dropoff stops required');
    if ($price <= 0) fail('Price must be greater than 0');
    // upsert both directions
    $stmt = db()->prepare('INSERT INTO route_prices (pickup_stop_id,dropoff_stop_id,price,is_active)
        VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE price=VALUES(price), is_active=VALUES(is_active)');
    $stmt->execute([$pickup,$dropoff,$price,$active]);
    $stmt->execute([$dropoff,$pickup,$price,$active]);
    ok();
}

if ($method === 'POST' && $action === 'delete') {
    require_role(['admin']);
    $d = json_input();
    $id = (int)($d['id'] ?? 0);
    // delete pair
    $row = db()->prepare('SELECT pickup_stop_id, dropoff_stop_id FROM route_prices WHERE id=?');
    $row->execute([$id]);
    $r = $row->fetch();
    if (!$r) fail('Not found', 404);
    $del = db()->prepare('DELETE FROM route_prices WHERE (pickup_stop_id=? AND dropoff_stop_id=?) OR (pickup_stop_id=? AND dropoff_stop_id=?)');
    $del->execute([$r['pickup_stop_id'],$r['dropoff_stop_id'],$r['dropoff_stop_id'],$r['pickup_stop_id']]);
    ok();
}

fail('Not found', 404);
