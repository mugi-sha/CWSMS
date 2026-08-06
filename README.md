# SmartPark CWSMS — Local Setup Guide

**Car Washing Sales Management System** for SmartPark.

## Prerequisites

- Node.js 18+ (https://nodejs.org)
- MySQL 8+ (https://dev.mysql.com/downloads/mysql/)

---

## Step 1 — Set up the MySQL database

Open MySQL terminal and run:

```bash
mysql -u root -p < backend-project/database/schema.sql
```

This creates the `CWSMS` database, all tables, and seeds:
- Admin user: `admin` / `admin123`
- 3 packages: Basic Wash (5,000 RWF), Classic Wash (10,000 RWF), Premium Wash (20,000 RWF)
- 3 sample cars and sample records

---

## Step 2 — Configure the backend

Edit `backend-project/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD   ← change this
DB_NAME=CWSMS
JWT_SECRET=smartpark-cwsms-secret-2025
PORT=5000
```

---

## Step 3 — Start the backend

```bash
cd backend-project
npm install
npm run dev        # or: npm start
```

Backend runs at http://localhost:5000

---

## Step 4 — Start the frontend

Open a **second** terminal:

```bash
cd frontend-project
npm install
npm run dev
```

Frontend runs at http://localhost:5173

---

## Login

- URL: http://localhost:5173/login
- Username: **admin**
- Password: **admin123**

---

## Features

| Page            | Operations |
|-----------------|------------|
| Cars            | Register cars (INSERT) |
| Packages        | Add packages (INSERT) |
| Service Records | Full CRUD — Create, Read, Update, Delete |
| Payments        | Record payment (INSERT) |
| Reports         | Daily report by date, Individual bill per service |
| Dashboard       | Live stats overview |

---

## Database Schema

```
Car         (PlateNumber PK, CarType, CarSize, DriverName, PhoneNumber)
Package     (PackageNumber PK, PackageName, PackageDescription, PackagePrice)
ServicePackage (RecordNumber PK, ServiceDate, PlateNumber FK, PackageNumber FK)
Payment     (PaymentNumber PK, AmountPaid, PaymentDate, RecordNumber FK)
Users       (id PK, username, password)
```

---

## Troubleshooting

**Cannot connect to MySQL?**
- Check that MySQL is running: `mysql -u root -p`
- Verify `DB_PASSWORD` in `.env` matches your MySQL root password

**Port already in use?**
- Change `PORT=5000` in `.env` for backend
- For frontend: `npm run dev -- --port 3000`

**CORS errors?**
- Make sure the backend is running before the frontend
