-- api/schema.sql
CREATE DATABASE IF NOT EXISTS hailo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hailo;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(40) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('passenger','driver','admin') NOT NULL DEFAULT 'passenger',
  status ENUM('active','suspended','pending') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS drivers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  license_number VARCHAR(80) NOT NULL,
  nrc_number VARCHAR(80) NOT NULL,
  car_make VARCHAR(80) NOT NULL,
  car_model VARCHAR(80) NOT NULL,
  car_plate VARCHAR(40) NOT NULL,
  car_color VARCHAR(40) NULL,
  car_image_path VARCHAR(255) NULL,
  license_image_path VARCHAR(255) NULL,
  nrc_image_path VARCHAR(255) NULL,
  approval_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  approval_note VARCHAR(255) NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  zone VARCHAR(120) NULL,
  lat DECIMAL(10,7) NULL,
  lng DECIMAL(10,7) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS route_prices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pickup_stop_id INT NOT NULL,
  dropoff_stop_id INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_route (pickup_stop_id, dropoff_stop_id),
  FOREIGN KEY (pickup_stop_id) REFERENCES stops(id) ON DELETE CASCADE,
  FOREIGN KEY (dropoff_stop_id) REFERENCES stops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  passenger_user_id INT NOT NULL,
  driver_user_id INT NULL,
  pickup_stop_id INT NOT NULL,
  dropoff_stop_id INT NOT NULL,
  passenger_count INT NOT NULL DEFAULT 1,
  booked_for_name VARCHAR(120) NULL,
  booked_for_phone VARCHAR(40) NULL,
  status ENUM('requested','assigned','boarding','in_progress','completed','cancelled','paid') NOT NULL DEFAULT 'requested',
  fare_per_person DECIMAL(10,2) NOT NULL,
  total_fare DECIMAL(10,2) NOT NULL,
  distance_km DECIMAL(10,2) NULL,
  estimated_minutes INT NULL,
  driver_earnings DECIMAL(10,2) NULL,
  payment_status ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  rating TINYINT NULL,
  rating_comment VARCHAR(255) NULL,
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  paid_at TIMESTAMP NULL,
  FOREIGN KEY (passenger_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (driver_user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (pickup_stop_id) REFERENCES stops(id),
  FOREIGN KEY (dropoff_stop_id) REFERENCES stops(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ride_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method VARCHAR(40) NOT NULL DEFAULT 'mobile_money',
  status ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ride_id) REFERENCES rides(id) ON DELETE CASCADE
);

-- Admin account is auto-created by the PHP API on first connection:
--   Email: admin@hailo.local
--   Password: Admin@12345

INSERT INTO stops (name, zone, lat, lng, sort_order) VALUES
('UNZA Main Gate', 'Great East Road', -15.3920000, 28.3270000, 1),
('Manda Hill', 'Great East Road', -15.3985000, 28.3070000, 2),
('Arcades', 'Thabo Mbeki Road', -15.4055000, 28.3185000, 3),
('Kabulonga', 'Kabulonga Road', -15.4220000, 28.3390000, 4),
('Woodlands', 'Leopards Hill Road', -15.4380000, 28.3200000, 5),
('City Centre', 'Cairo Road', -15.4167000, 28.2833000, 6)
ON DUPLICATE KEY UPDATE zone=VALUES(zone), lat=VALUES(lat), lng=VALUES(lng), sort_order=VALUES(sort_order);

INSERT INTO route_prices (pickup_stop_id, dropoff_stop_id, price)
SELECT a.id, b.id, p.price FROM (
  SELECT 'UNZA Main Gate' pu,'Manda Hill' dr, 8.00 price UNION ALL
  SELECT 'UNZA Main Gate','Arcades',10.00 UNION ALL
  SELECT 'UNZA Main Gate','Kabulonga',12.00 UNION ALL
  SELECT 'UNZA Main Gate','Woodlands',14.00 UNION ALL
  SELECT 'UNZA Main Gate','City Centre',15.00 UNION ALL
  SELECT 'Manda Hill','Arcades',8.00 UNION ALL
  SELECT 'Manda Hill','Kabulonga',10.00 UNION ALL
  SELECT 'Manda Hill','Woodlands',12.00 UNION ALL
  SELECT 'Manda Hill','City Centre',10.00 UNION ALL
  SELECT 'Arcades','Kabulonga',8.00 UNION ALL
  SELECT 'Arcades','Woodlands',10.00 UNION ALL
  SELECT 'Arcades','City Centre',12.00 UNION ALL
  SELECT 'Kabulonga','Woodlands',8.00 UNION ALL
  SELECT 'Kabulonga','City Centre',15.00 UNION ALL
  SELECT 'Woodlands','City Centre',14.00
) p
JOIN stops a ON a.name=p.pu
JOIN stops b ON b.name=p.dr
ON DUPLICATE KEY UPDATE price=VALUES(price);

INSERT INTO route_prices (pickup_stop_id, dropoff_stop_id, price)
SELECT dropoff_stop_id, pickup_stop_id, price FROM route_prices
ON DUPLICATE KEY UPDATE price=VALUES(price);
