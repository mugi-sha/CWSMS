-- ============================================================
--  CWSMS Database Schema & Seed Data
--  Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS CWSMS;
USE CWSMS;

-- Users
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Car
CREATE TABLE IF NOT EXISTS Car (
  PlateNumber VARCHAR(20) PRIMARY KEY,
  CarType VARCHAR(50) NOT NULL,
  CarSize VARCHAR(30) NOT NULL,
  DriverName VARCHAR(100) NOT NULL,
  PhoneNumber VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Package
CREATE TABLE IF NOT EXISTS Package (
  PackageNumber INT AUTO_INCREMENT PRIMARY KEY,
  PackageName VARCHAR(100) NOT NULL,
  PackageDescription TEXT NOT NULL,
  PackagePrice DECIMAL(10,2) NOT NULL
);

-- ServicePackage
CREATE TABLE IF NOT EXISTS ServicePackage (
  RecordNumber INT AUTO_INCREMENT PRIMARY KEY,
  ServiceDate DATE NOT NULL,
  PlateNumber VARCHAR(20) NOT NULL,
  PackageNumber INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber) ON DELETE CASCADE,
  FOREIGN KEY (PackageNumber) REFERENCES Package(PackageNumber) ON DELETE CASCADE
);

-- Payment
CREATE TABLE IF NOT EXISTS Payment (
  PaymentNumber INT AUTO_INCREMENT PRIMARY KEY,
  AmountPaid DECIMAL(10,2) NOT NULL,
  PaymentDate DATE NOT NULL,
  RecordNumber INT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (RecordNumber) REFERENCES ServicePackage(RecordNumber) ON DELETE CASCADE
);

-- ============================================================
--  Seed Data
--  Admin password: admin123
-- ============================================================

INSERT INTO Users (username, password) VALUES
('admin', '$2b$10$mpAGYD8oyauiqaPHQPj1u.XVGbnKmiXufiMXuMIsk59r42mdJtdsO')
ON DUPLICATE KEY UPDATE username = username;

INSERT INTO Package (PackageName, PackageDescription, PackagePrice) VALUES
('Basic Wash',   'Exterior hand wash',              5000.00),
('Classic Wash', 'Interior hand wash',              10000.00),
('Premium Wash', 'Exterior and Interior hand wash', 20000.00)
ON DUPLICATE KEY UPDATE PackageName = PackageName;

INSERT IGNORE INTO Car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber) VALUES
('RAB 123A', 'Sedan',     'Medium', 'Jean Baptiste',     '0788123456'),
('RAC 456B', 'SUV',       'Large',  'Marie Claire',       '0789234567'),
('RAD 789C', 'Hatchback', 'Small',  'Pierre Nkurunziza', '0790345678');

INSERT IGNORE INTO ServicePackage (ServiceDate, PlateNumber, PackageNumber) VALUES
(CURDATE(), 'RAB 123A', 1),
(CURDATE(), 'RAC 456B', 3),
(DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'RAD 789C', 2);

INSERT IGNORE INTO Payment (AmountPaid, PaymentDate, RecordNumber) VALUES
(5000.00,  CURDATE(), 1),
(20000.00, CURDATE(), 2);
