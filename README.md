# Hailo Mobility

A full-stack shared-ride booking system (Vite + React frontend, plain PHP API, MySQL database).

## Features
- Passenger signup/login, book stop-to-stop rides, choose number of passengers, book on behalf of someone else
- Fixed route fares controlled by admin (per pickup/dropoff stop pair)
- Driver signup, driver onboarding (license number, NRC number, car details, car/license/NRC image uploads)
- Admin approval workflow for drivers before they can accept rides
- Ride lifecycle: requested -> assigned -> boarding -> in_progress -> completed -> paid/rated
- Passenger payment prompt + driver rating after trip completion
- Driver trip report (earnings, trips, ratings)
- Admin dashboard: overview stats, rides, drivers, users, stops, route prices, weekly/monthly charts & reports
- Leaflet + OpenStreetMap map with OSRM road routing and ETA estimate

## Project structure
- `src/` - Vite React frontend
- `api/` - plain PHP JSON API endpoints
- `api/schema.sql` - MySQL schema + seed stops/prices
- `uploads/` - uploaded driver/car documents (created at runtime)

## Local setup

### 1) Database
Create a MySQL database and import the schema:

```sql
SOURCE api/schema.sql;
```

This creates the `hailo` database, tables, seed stops, and seed route prices.
The admin account is auto-created by the API on first DB connection:
- **Email:** `admin@hailo.local`
- **Password:** `Admin@12345`

### 2) PHP API
Configure DB credentials via environment variables (optional). Defaults:
- `DB_HOST=127.0.0.1`
- `DB_NAME=hailo`
- `DB_USER=root`
- `DB_PASS=` (empty)

Run the PHP built-in server from the project root (so `/api` and `/uploads` are served):

```bash
php -S 127.0.0.1:8000
```

### 3) Frontend (Vite)
Install deps and run dev server:

```bash
npm install
npm run dev
```

Vite runs on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://127.0.0.1:8000` (see `vite.config.ts`).

## Production notes
- Serve `api/` with PHP (Apache/Nginx+PHP-FPM) and the built frontend (`npm run build`, `dist/`) as static files.
- Point `/api` and `/uploads` to the PHP app/root with write access to `uploads/`.
- Change the default admin password after first login.
- For real payments integrate a mobile money provider; the current payment step is a recorded confirmation flow.

## Main API endpoints
- `api/auth.php?action=signup|login|logout|me`
- `api/stops.php?action=list|all|save|delete`
- `api/prices.php?action=list|all|save|delete`
- `api/rides.php?action=create|mine|available|accept|status|pay_rate|all|get`
- `api/drivers.php?action=register|me|list|approve|report`
- `api/admin.php?action=stats|users|user_status`
