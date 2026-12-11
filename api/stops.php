<?php
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'list') {
    $stmt = db()->query('SELECT id, name, zone, lat, lng, is_active, sort_order FROM stops WHERE is_active = 1 ORDER BY sort_order, name');
    ok(['stops' => $stmt->fetchAll()]);
}

if ($method === 'GET' && $action === 'all') {
    require_role(['admin']);
    $stmt = db()->query('SELECT * FROM stops ORDER BY sort_order, name');
    ok(['stops' => $stmt->fetchAll()]);
}

if ($method === 'POST' && $action === 'save') {
    require_role(['admin']);
    $d = json_input();
    $id = isset($d['id']) ? (int)$d['id'] : 0;
    $name = trim($d['name'] ?? '');
    $zone = trim($d['zone'] ?? '');
    $lat = $d['lat'] !== '' && $d['lat'] !== null ? (float)$d['lat'] : null;
    $lng = $d['lng'] !== '' && $d['lng'] !== null ? (float)$d['lng'] : null;
    $sort = (int)($d['sort_order'] ?? 0);
    $active = !empty($d['is_active']) ? 1 : 0;
    if ($name === '') fail('Stop name required');
    if ($id > 0) {
        $s = db()->prepare('UPDATE stops SET name=?, zone=?, lat=?, lng=?, sort_order=?, is_active=? WHERE id=?');
        $s->execute([$name,$zone,$lat,$lng,$sort,$active,$id]);
    } else {
        $s = db()->prepare('INSERT INTO stops (name,zone,lat,lng,sort_order,is_active) VALUES (?,?,?,?,?,?)');
        $s->execute([$name,$zone,$lat,$lng,$sort,$active]);
        $id = (int)db()->lastInsertId();
    }
    ok(['id' => $id]);
}

if ($method === 'POST' && $action === 'delete') {
    require_role(['admin']);
    $d = json_input();
    $id = (int)($d['id'] ?? 0);
    if ($id <= 0) fail('Invalid id');
    db()->prepare('DELETE FROM stops WHERE id=?')->execute([$id]);
    ok();
}

fail('Not found', 404);
