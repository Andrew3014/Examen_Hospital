-- Script mínimo para el módulo de Pacientes
CREATE DATABASE IF NOT EXISTS hospital_admision CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hospital_admision;

-- Tabla persona (información demográfica)
CREATE TABLE IF NOT EXISTS persona (
  id_persona INT AUTO_INCREMENT PRIMARY KEY,
  id_tipo_documento INT DEFAULT 1,
  numero_documento VARCHAR(50) UNIQUE NOT NULL,
  nombres VARCHAR(150) NOT NULL,
  apellido_paterno VARCHAR(100) NOT NULL,
  apellido_materno VARCHAR(100),
  fecha_nacimiento DATE,
  id_genero INT,
  id_estado_civil INT,
  direccion VARCHAR(250),
  telefono VARCHAR(50),
  correo VARCHAR(150),
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla paciente (datos clínicos/administrativos)
CREATE TABLE IF NOT EXISTS paciente (
  id_paciente INT AUTO_INCREMENT PRIMARY KEY,
  id_persona INT NOT NULL,
  numero_historial VARCHAR(50) UNIQUE NOT NULL,
  grupo_sanguineo VARCHAR(5),
  factor_rh VARCHAR(3),
  contacto_emergencia_nombre VARCHAR(150),
  contacto_emergencia_telefono VARCHAR(50),
  activo TINYINT(1) DEFAULT 1,
  fecha_alta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_persona) REFERENCES persona(id_persona) ON DELETE CASCADE
);

-- Tabla historial_medico (mínima)
CREATE TABLE IF NOT EXISTS historial_medico (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente INT NOT NULL,
  fecha_apertura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  observaciones_generales TEXT,
  FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente) ON DELETE CASCADE
);

-- Inserción de ejemplo
INSERT INTO persona (id_tipo_documento, numero_documento, nombres, apellido_paterno, apellido_materno, fecha_nacimiento, telefono, correo)
VALUES (1, '12345678', 'Juan', 'Pérez', 'Gómez', '1990-05-10', '+59171234567', 'juan.perez@example.com');

INSERT INTO paciente (id_persona, numero_historial, grupo_sanguineo, factor_rh, contacto_emergencia_nombre, contacto_emergencia_telefono)
VALUES (LAST_INSERT_ID(), 'HC-000001', 'O+', '+', 'María Pérez', '+59179876543');
