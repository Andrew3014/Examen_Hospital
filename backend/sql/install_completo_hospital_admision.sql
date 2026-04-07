-- =============================================================================
-- INSTALACIÓN COMPLETA — UNA SOLA EJECUCIÓN EN MYSQL WORKBENCH
-- Base: hospital_admision (esquema + catálogos + datos demo + usuarios login)
--
-- Contraseñas demo:  admin → admin123  |  recepcionista y doctor → 123456
--
-- Si la base ya existe y tiene tablas, CREATE TABLE dará error. Para empezar
-- de cero (BORRA TODO), ejecute antes:
--   DROP DATABASE IF EXISTS hospital_admision;
-- =============================================================================

CREATE DATABASE IF NOT EXISTS hospital_admision;
USE hospital_admision;

-- =====================================================
-- TABLAS DE APOYO
-- =====================================================

CREATE TABLE genero (
    id_genero INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE estado_civil (
    id_estado_civil INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE especialidad (
    id_especialidad INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255)
);

CREATE TABLE tipo_documento (
    id_tipo_documento INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE tipo_alerta (
    id_tipo_alerta INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    prioridad ENUM('Baja','Media','Alta','Crítica') NOT NULL
);

CREATE TABLE tipo_examen (
    id_tipo_examen INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255)
);

CREATE TABLE estado_cita (
    id_estado_cita INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE rol (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255)
);

-- =====================================================
-- PERSONAS
-- =====================================================

CREATE TABLE persona (
    id_persona INT AUTO_INCREMENT PRIMARY KEY,
    id_tipo_documento INT NOT NULL,
    numero_documento VARCHAR(30) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellido_paterno VARCHAR(100) NOT NULL,
    apellido_materno VARCHAR(100),
    fecha_nacimiento DATE NOT NULL,
    id_genero INT NOT NULL,
    id_estado_civil INT,
    direccion VARCHAR(255),
    telefono VARCHAR(30),
    correo VARCHAR(120),
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_persona_tipo_documento
        FOREIGN KEY (id_tipo_documento) REFERENCES tipo_documento(id_tipo_documento),

    CONSTRAINT fk_persona_genero
        FOREIGN KEY (id_genero) REFERENCES genero(id_genero),

    CONSTRAINT fk_persona_estado_civil
        FOREIGN KEY (id_estado_civil) REFERENCES estado_civil(id_estado_civil)
);

-- =====================================================
-- PACIENTES
-- =====================================================

CREATE TABLE paciente (
    id_paciente INT AUTO_INCREMENT PRIMARY KEY,
    id_persona INT NOT NULL UNIQUE,
    numero_historial VARCHAR(30) NOT NULL UNIQUE,
    grupo_sanguineo VARCHAR(5),
    factor_rh ENUM('+','-'),
    contacto_emergencia_nombre VARCHAR(150),
    contacto_emergencia_telefono VARCHAR(30),
    fecha_alta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_paciente_persona
        FOREIGN KEY (id_persona) REFERENCES persona(id_persona)
);

-- =====================================================
-- EMPLEADOS Y MÉDICOS
-- =====================================================

CREATE TABLE empleado (
    id_empleado INT AUTO_INCREMENT PRIMARY KEY,
    id_persona INT NOT NULL UNIQUE,
    codigo_empleado VARCHAR(20) NOT NULL UNIQUE,
    cargo VARCHAR(100) NOT NULL,
    fecha_ingreso DATE NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_empleado_persona
        FOREIGN KEY (id_persona) REFERENCES persona(id_persona)
);

CREATE TABLE medico (
    id_medico INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL UNIQUE,
    id_especialidad INT NOT NULL,
    matricula_profesional VARCHAR(50) NOT NULL UNIQUE,

    CONSTRAINT fk_medico_empleado
        FOREIGN KEY (id_empleado) REFERENCES empleado(id_empleado),

    CONSTRAINT fk_medico_especialidad
        FOREIGN KEY (id_especialidad) REFERENCES especialidad(id_especialidad)
);

CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL UNIQUE,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    ultimo_acceso DATETIME,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_usuario_empleado
        FOREIGN KEY (id_empleado) REFERENCES empleado(id_empleado)
);

CREATE TABLE usuario_rol (
    id_usuario INT NOT NULL,
    id_rol INT NOT NULL,
    PRIMARY KEY (id_usuario, id_rol),

    CONSTRAINT fk_usuario_rol_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),

    CONSTRAINT fk_usuario_rol_rol
        FOREIGN KEY (id_rol) REFERENCES rol(id_rol)
);

-- =====================================================
-- HISTORIAL Y ALERTAS MÉDICAS
-- =====================================================

CREATE TABLE historial_medico (
    id_historial INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    fecha_apertura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    observaciones_generales TEXT,

    CONSTRAINT fk_historial_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente)
);

CREATE TABLE alerta_medica (
    id_alerta INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_tipo_alerta INT NOT NULL,
    descripcion TEXT NOT NULL,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activa BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_alerta_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),

    CONSTRAINT fk_alerta_tipo
        FOREIGN KEY (id_tipo_alerta) REFERENCES tipo_alerta(id_tipo_alerta)
);

-- =====================================================
-- CITAS Y CONSULTAS
-- =====================================================

CREATE TABLE cita (
    id_cita INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_medico INT NOT NULL,
    id_estado_cita INT NOT NULL,
    fecha_cita DATE NOT NULL,
    hora_cita TIME NOT NULL,
    motivo VARCHAR(255),
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_cita_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),

    CONSTRAINT fk_cita_medico
        FOREIGN KEY (id_medico) REFERENCES medico(id_medico),

    CONSTRAINT fk_cita_estado
        FOREIGN KEY (id_estado_cita) REFERENCES estado_cita(id_estado_cita)
);

CREATE TABLE consulta_medica (
    id_consulta INT AUTO_INCREMENT PRIMARY KEY,
    id_cita INT NOT NULL UNIQUE,
    diagnostico TEXT NOT NULL,
    tratamiento TEXT,
    observaciones TEXT,
    fecha_consulta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_consulta_cita
        FOREIGN KEY (id_cita) REFERENCES cita(id_cita)
);

-- =====================================================
-- LABORATORIO
-- =====================================================

CREATE TABLE examen_laboratorio (
    id_examen INT AUTO_INCREMENT PRIMARY KEY,
    id_consulta INT NOT NULL,
    id_tipo_examen INT NOT NULL,
    fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_resultado DATETIME,
    resultado TEXT,
    responsable VARCHAR(150),

    CONSTRAINT fk_examen_consulta
        FOREIGN KEY (id_consulta) REFERENCES consulta_medica(id_consulta),

    CONSTRAINT fk_examen_tipo
        FOREIGN KEY (id_tipo_examen) REFERENCES tipo_examen(id_tipo_examen)
);

-- =====================================================
-- HOSPITALIZACIÓN
-- =====================================================

CREATE TABLE habitacion (
    id_habitacion INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(10) NOT NULL UNIQUE,
    piso INT NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    disponible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE hospitalizacion (
    id_hospitalizacion INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_habitacion INT NOT NULL,
    fecha_ingreso DATETIME NOT NULL,
    fecha_salida DATETIME,
    motivo TEXT,

    CONSTRAINT fk_hospitalizacion_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),

    CONSTRAINT fk_hospitalizacion_habitacion
        FOREIGN KEY (id_habitacion) REFERENCES habitacion(id_habitacion)
);

-- =====================================================
-- AUDITORÍA DE CAMBIOS
-- =====================================================

CREATE TABLE auditoria_paciente (
    id_auditoria INT AUTO_INCREMENT PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_usuario INT NOT NULL,
    campo_modificado VARCHAR(100) NOT NULL,
    valor_anterior TEXT,
    valor_nuevo TEXT,
    fecha_modificacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_auditoria_paciente
        FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),

    CONSTRAINT fk_auditoria_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
);

-- =====================================================
-- DATOS CATÁLOGO (base)
-- =====================================================

INSERT INTO genero(nombre) VALUES
('Masculino'),
('Femenino'),
('Otro');

INSERT INTO estado_civil(nombre) VALUES
('Soltero'),
('Casado'),
('Divorciado'),
('Viudo');

INSERT INTO tipo_documento(nombre) VALUES
('CI'),
('Pasaporte');

INSERT INTO estado_cita(nombre) VALUES
('Pendiente'),
('Confirmada'),
('Atendida'),
('Cancelada');

INSERT INTO rol(nombre, descripcion) VALUES
('Administrador', 'Control total del sistema'),
('Recepcionista', 'Registro y admisión de pacientes'),
('Médico', 'Consulta de historial y diagnóstico');

-- =====================================================
-- DATOS DEMO (especialidades, empleados, usuarios app)
-- =====================================================

INSERT INTO especialidad (nombre, descripcion) VALUES
('Cardiología', 'Enfermedades del corazón'),
('Medicina General', 'Atención primaria'),
('Pediatría', 'Atención infantil'),
('Dermatología', 'Piel y anexos')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO tipo_alerta (nombre, prioridad) VALUES
('Alergia medicamentosa', 'Alta'),
('Alergia alimentaria', 'Alta'),
('Condición crónica', 'Media')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO tipo_examen (nombre, descripcion) VALUES
('Hemograma completo', 'Serie roja y blanca'),
('Perfil lipídico', 'Colesterol y triglicéridos'),
('Glucemia en ayunas', 'Control metabólico')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO persona (id_tipo_documento, numero_documento, nombres, apellido_paterno, apellido_materno, fecha_nacimiento, id_genero, id_estado_civil, direccion, telefono, correo) VALUES
(1, 'SYS-ADM-001', 'Sistema', 'Administrador', NULL, '1980-01-01', 1, 1, 'Oficina central', '000000000', 'admin@hospital.local'),
(1, 'EMP-REC-001', 'María', 'García', 'López', '1990-03-15', 2, 2, 'Av. Principal 1', '777111222', 'maria@hospital.local'),
(1, 'EMP-MED-001', 'Carlos', 'López', 'Ruiz', '1975-07-20', 1, 2, 'Calle Salud 10', '777333444', 'carlos@hospital.local'),
(1, 'EMP-MED-002', 'Laura', 'Martínez', 'Soto', '1982-11-08', 2, 1, 'Calle Médicos 5', '777555666', 'laura@hospital.local')
ON DUPLICATE KEY UPDATE id_persona = id_persona;

INSERT INTO empleado (id_persona, codigo_empleado, cargo, fecha_ingreso, activo)
SELECT id_persona, 'ADM001', 'Administración de sistemas', '2020-01-01', 1 FROM persona WHERE numero_documento = 'SYS-ADM-001'
ON DUPLICATE KEY UPDATE id_empleado = id_empleado;

INSERT INTO empleado (id_persona, codigo_empleado, cargo, fecha_ingreso, activo)
SELECT id_persona, 'REC001', 'Recepcionista admisión', '2021-06-01', 1 FROM persona WHERE numero_documento = 'EMP-REC-001'
ON DUPLICATE KEY UPDATE id_empleado = id_empleado;

INSERT INTO empleado (id_persona, codigo_empleado, cargo, fecha_ingreso, activo)
SELECT id_persona, 'MED001', 'Médico especialista', '2019-03-10', 1 FROM persona WHERE numero_documento = 'EMP-MED-001'
ON DUPLICATE KEY UPDATE id_empleado = id_empleado;

INSERT INTO empleado (id_persona, codigo_empleado, cargo, fecha_ingreso, activo)
SELECT id_persona, 'MED002', 'Médico general', '2020-08-15', 1 FROM persona WHERE numero_documento = 'EMP-MED-002'
ON DUPLICATE KEY UPDATE id_empleado = id_empleado;

INSERT INTO medico (id_empleado, id_especialidad, matricula_profesional)
SELECT e.id_empleado, esp.id_especialidad, 'MAT-CARD-001'
FROM empleado e
INNER JOIN persona p ON e.id_persona = p.id_persona
CROSS JOIN (SELECT id_especialidad FROM especialidad WHERE nombre = 'Cardiología' LIMIT 1) esp
WHERE p.numero_documento = 'EMP-MED-001'
ON DUPLICATE KEY UPDATE id_medico = id_medico;

INSERT INTO medico (id_empleado, id_especialidad, matricula_profesional)
SELECT e.id_empleado, esp.id_especialidad, 'MAT-MG-002'
FROM empleado e
INNER JOIN persona p ON e.id_persona = p.id_persona
CROSS JOIN (SELECT id_especialidad FROM especialidad WHERE nombre = 'Medicina General' LIMIT 1) esp
WHERE p.numero_documento = 'EMP-MED-002'
ON DUPLICATE KEY UPDATE id_medico = id_medico;

INSERT INTO usuario (id_empleado, usuario, contrasena_hash, activo)
SELECT id_empleado, 'admin', '$2b$10$wes9zNU5yXgyMd8ARcBC7erZR5zzt15i57BaeQt89Fq.ksCPE3GtG', 1 FROM empleado WHERE codigo_empleado = 'ADM001'
ON DUPLICATE KEY UPDATE contrasena_hash = VALUES(contrasena_hash);

INSERT INTO usuario (id_empleado, usuario, contrasena_hash, activo)
SELECT id_empleado, 'recepcionista', '$2b$10$NqYEQvPCC0FQ1BzjNc1/6ucYwRIEi7EASlXrYXWJx6rngbYIU5Bbq', 1 FROM empleado WHERE codigo_empleado = 'REC001'
ON DUPLICATE KEY UPDATE contrasena_hash = VALUES(contrasena_hash);

INSERT INTO usuario (id_empleado, usuario, contrasena_hash, activo)
SELECT id_empleado, 'doctor', '$2b$10$NqYEQvPCC0FQ1BzjNc1/6ucYwRIEi7EASlXrYXWJx6rngbYIU5Bbq', 1 FROM empleado WHERE codigo_empleado = 'MED001'
ON DUPLICATE KEY UPDATE contrasena_hash = VALUES(contrasena_hash);

INSERT IGNORE INTO usuario_rol (id_usuario, id_rol)
SELECT u.id_usuario, 1 FROM usuario u WHERE u.usuario = 'admin';

INSERT IGNORE INTO usuario_rol (id_usuario, id_rol)
SELECT u.id_usuario, 2 FROM usuario u WHERE u.usuario = 'recepcionista';

INSERT IGNORE INTO usuario_rol (id_usuario, id_rol)
SELECT u.id_usuario, 3 FROM usuario u WHERE u.usuario = 'doctor';

UPDATE usuario SET contrasena_hash = '$2b$10$wes9zNU5yXgyMd8ARcBC7erZR5zzt15i57BaeQt89Fq.ksCPE3GtG' WHERE usuario = 'admin';
UPDATE usuario SET contrasena_hash = '$2b$10$NqYEQvPCC0FQ1BzjNc1/6ucYwRIEi7EASlXrYXWJx6rngbYIU5Bbq' WHERE usuario IN ('recepcionista', 'doctor');
