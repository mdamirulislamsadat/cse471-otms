# OTMS - Online Tuition Management System

CSE471 Group 05. Node.js + Express + Sequelize + MySQL (XAMPP), MVC structure.

## How to run

1. Open **XAMPP Control Panel** and click **Start** next to **MySQL**.
2. Open this folder in a terminal and install the packages (first time only):
   ```
   npm install
   ```
3. Copy `.env.example` to `.env` (first time only) and put your Daily.co API key in `DAILY_API_KEY`.
4. Start the server:
   ```
   npm start
   ```
   It prints `Server running on http://127.0.0.1:1606`. The database `otms_a03_db` and all tables are created automatically.

## Folder structure

```
config/db.js          MySQL connection (Sequelize)
models/               one file per table, index.js joins them
controllers/          logic for each feature
routes/               URLs for each feature
services/             external APIs (Daily.co)
server.js             starts the app
```

## API endpoints

| Feature | Method | URL |
|---|---|---|
| Group Batch with Waitlist | POST | /api/batches |
| | GET | /api/batches |
| | GET | /api/batches/:id |
| | PUT | /api/batches/:id |
| | DELETE | /api/batches/:id?tutorId= |
| | POST | /api/batches/:id/join |
| | DELETE | /api/batches/:id/members/:studentId |
| | DELETE | /api/batches/:id/waitlist/:studentId |
| Online Live Class & Attendance | POST | /api/live-classes |
| | GET | /api/live-classes |
| | POST | /api/live-classes/:id/join |
| | PUT | /api/live-classes/:id/end |
| | GET | /api/live-classes/:id/attendance |
| | GET | /api/batches/:id/attendance-summary |
| Users (for testing) | POST / GET | /api/users |
