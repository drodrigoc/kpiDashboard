import bcrypt from "bcryptjs";
import pool from "./db.js";
import dotenv from "dotenv";

dotenv.config();

async function seed() {
  const hash = await bcrypt.hash("Admin1234", 10);

  await pool.query(
    `INSERT INTO users (nombre, email, password, rol)
     VALUES (?, ?, ?, 'administrador')
     ON DUPLICATE KEY UPDATE id = id`,
    ["Administrador", "admin@dashboard.com", hash]
  );

  console.log("Seed completado.");
  console.log("  Email:    admin@dashboard.com");
  console.log("  Password: Admin1234");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Error en seed:", err.message);
  process.exit(1);
});
