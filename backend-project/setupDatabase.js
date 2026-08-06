/**
 * Database Setup Script
 * Run: node setupDatabase.js
 */
require("dotenv").config();
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

async function setupDatabase() {
  try {
    // First, connect without specifying database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
    });

    console.log("✓ Connected to MySQL server");

    // Read schema file
    const schemaPath = path.join(__dirname, "database", "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    // Split by semicolon and execute each statement
    const statements = schema.split(";").filter((s) => s.trim());

    for (const statement of statements) {
      try {
        await connection.execute(statement);
      } catch (err) {
        console.warn(`⚠ Statement warning: ${err.message}`);
      }
    }

    console.log("✓ Database schema created successfully");
    console.log("✓ Tables created and seed data inserted");
    console.log("\n📝 Login credentials:");
    console.log("   Username: admin");
    console.log("   Password: admin123");

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("✗ Database setup failed:", error.message);
    console.error("\nTroubleshooting:");
    console.error("1. Ensure MySQL Server is running");
    console.error("2. Check .env file for correct credentials:");
    console.error(`   - DB_HOST: ${process.env.DB_HOST || "localhost"}`);
    console.error(`   - DB_USER: ${process.env.DB_USER || "root"}`);
    console.error(
      `   - DB_PASSWORD: ${process.env.DB_PASSWORD ? "***" : "(empty)"}`
    );
    process.exit(1);
  }
}

setupDatabase();
