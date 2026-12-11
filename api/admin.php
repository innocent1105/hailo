<?php
require_once __DIR__ . '/db.php';
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET' && $action === 'stats') {
    require_role(['admin']);
    $pdo = db();
    $counts = [
        'users' => (int)$pdo->query("SELECT COUNT(*) c FROM users WHERE role='passenger'")->fetch()['c'],
        'drivers' => (int)$pdo->query("SELECT COUNT(*) c FROM drivers")->fetch()['c'],
        'approved_drivers' => (int)$pdo->query("SELECT COUNT(*) c FROM drivers WHERE approval_status='approved'")->fetch()['c'],
        'pending_drivers' => (int)$pdo->query("SELECT COUNT(*) c FROM drivers WHERE approval_status='pending'")->fetch()['c'],
        'rides' => (int)$pdo->query("SELECT COUNT(*) c FROM rides")->fetch()['c'],
        'completed_rides' => (int)$pdo->query("SELECT COUNT(*) c FROM rides WHERE status IN ('completed','paid')")->fetch()['c'],
        'active_rides' => (int)$pdo->query("SELECT COUNT(*) c FROM rides WHERE status IN ('requested','assigned','boarding','in_progress')")->fetch()['c'],
        'revenue' => (float)$pdo->query("SELECT COALESCE(SUM(total_fare),0) s FROM rides WHERE payment_status='paid'")->fetch()['s'],
        'today_revenue' => (float)$pdo->query("SELECT COALESCE(SUM(total_fare),0) s FROM rides WHERE payment_status='paid' AND DATE(paid_at)=CURDATE()")->fetch()['s'],
        'passengers_moved' => (int)$pdo->query("SELECT COALESCE(SUM(passenger_count),0) s FROM rides WHERE status IN ('completed','paid')")->fetch()['s'],
    ];

    $weekly = $pdo->query("SELECT DATE(COALESCE(paid_at, requested_at)) as day,
            COUNT(*) as rides,
            COALESCE(SUM(total_fare),0) as revenue,
            COALESCE(SUM(passenger_count),0) as passengers
        FROM rides
        WHERE COALESCE(paid_at, requested_at) >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY DATE(COALESCE(paid_at, requested_at))
        ORDER BY day")->fetchAll();

    $monthly = $pdo->query("SELECT DATE_FORMAT(COALESCE(paid_at, requested_at), '%Y-%m') as month,
            COUNT(*) as rides,
            COALESCE(SUM(total_fare),0) as revenue,
            COALESCE(SUM(passenger_count),0) as passengers
        FROM rides
        WHERE COALESCE(paid_at, requested_at) >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(COALESCE(paid_at, requested_at), '%Y-%m')
        ORDER BY month")->fetchAll();

    $statusBreakdown = $pdo->query("SELECT status, COUNT(*) count FROM rides GROUP BY status")->fetchAll();
    $topRoutes = $pdo->query("SELECT CONCAT(ps.name,' → ',ds.name) route, COUNT(*) trips, COALESCE(SUM(r.total_fare),0) revenue
        FROM rides r JOIN stops ps ON ps.id=r.pickup_stop_id JOIN stops ds ON ds.id=r.dropoff_stop_id
        GROUP BY r.pickup_stop_id, r.dropoff_stop_id ORDER BY trips DESC LIMIT 6")->fetchAll();

    ok(['counts'=>$counts,'weekly'=>$weekly,'monthly'=>$monthly,'statusBreakdown'=>$statusBreakdown,'topRoutes'=>$topRoutes]);
}

if ($method === 'GET' && $action === 'users') {
    require_role(['admin']);
    $users = db()->query("SELECT u.id,u.name,u.email,u.phone,u.role,u.status,u.created_at,
        (SELECT COUNT(*) FROM rides r WHERE r.passenger_user_id=u.id) as ride_count
        FROM users u ORDER BY u.id DESC LIMIT 500")->fetchAll();
    ok(['users'=>$users]);
}

if ($method === 'POST' && $action === 'user_status') {
    require_role(['admin']);
    $d = json_input();
    $id = (int)($d['id'] ?? 0);
    $status = $d['status'] ?? 'active';
    if (!in_array($status,['active','suspended','pending'],true)) fail('Invalid status');
    if ($id === (int)($_SESSION['user_id'] ?? 0)) fail('Cannot change your own status');
    db()->prepare('UPDATE users SET status=? WHERE id=?')->execute([$status,$id]);
    ok();
}

fail('Not found', 404);
