CREATE DATABASE IF NOT EXISTS dashboard_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE dashboard_system;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol ENUM('administrador', 'coordinador', 'visualizador') NOT NULL DEFAULT 'visualizador',
  modulo_asignado VARCHAR(50) NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Luego de crear la tabla, ejecuta: node seed.js para crear el usuario admin por defecto
