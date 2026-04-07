# Sistema de Gestión Hospitalaria - Módulo de Pacientes

Examen Final - Sistemas de Información II | Universidad Privada Domingo Savio

## 📋 Descripción

Sistema web para gestión de admisión y registro de pacientes. Implementa un módulo funcional con frontend interactivo, backend con validación transaccional y base de datos relacional.

## 🚀 Cómo Arrancar

### Requisitos Previos
- Node.js v20+
- MySQL/MariaDB
- XAMPP (recomendado)

### Instalación Rápida

```bash
# 1. Backend
cd backend
npm install
# Editar .env: DB_PASSWORD=(tu contraseña o vacío)
npm run dev

# 2. Frontend (en otra terminal)
npm install
npm run dev
```

**URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

### Base de Datos

Ejecutar en MySQL Workbench:
```sql
USE mysql;
SOURCE backend/sql/module_paciente.sql;
```

## 🛠️ Tecnologías

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express + MySQL
- **Base de Datos:** MySQL/MariaDB (3 tablas relacionadas)

## ✅ Objetivos Cumplidos

- ✓ Historia de usuario con criterios de aceptación
- ✓ Modelo C4 arquitectónico
- ✓ Base de datos relacional (persona → paciente → historial_medico)
- ✓ Formulario de registro con validación
- ✓ Búsqueda y actualización de pacientes
- ✓ Endpoints backend con transacciones
- ✓ Generación automática de historial (HC-XXXXXX)
- ✓ Integración completa Frontend ↔ Backend ↔ BD

## 📁 Archivos Clave

- `EXAMEN_FINAL_COMPLETO.md` - Informe detallado del examen
- `INFORME_EXAMEN_FORMAL.md` - Informe formal para presentación
- `backend/routes/pacientes.js` - Lógica CRUD
- `src/pages/RegisterPatient.jsx` - Formulario de registro
- `sql/module_paciente.sql` - Script de BD

## 👨‍🎓 Información

**Estudiante:** Andrew Elliot Aguila Vocal  
**Materia:** Sistemas de Información II  
**Docente:** Vladimir Wilmar Rojas Condori  
**Fecha:** Abril 2026
| Recepcionista | recepcionista | 123456 |
| Doctor | doctor | 123456 |

## 📁 Estructura del Proyecto

```
hospitalPROY/
├── src/                  # Frontend React
│   ├── components/       # Componentes reutilizables
│   ├── context/          # Context API (Auth)
│   ├── pages/            # Páginas principales
│   └── services/         # Cliente HTTP
├── backend/              # Express API
│   ├── routes/           # Endpoints
│   ├── sql/              # Scripts de BD
│   ├── .env.example      # Template de env vars
│   └── package.json
└── package.json
```

## 🛠️ Scripts Disponibles

**Frontend:**
- `npm run dev` - Inicia servidor desarrollo Vite
- `npm run build` - Compilar producción
- `npm run preview` - Vista previa compilado

**Backend:**
- `npm run dev` - Inicia servidor con nodemon (hot-reload)
- `npm start` - Inicia server (producción)

## 🔑 Variables de Entorno Requeridas

Ver `backend/.env.example` para template completo:
- `DB_HOST` - Servidor MySQL (default: 127.0.0.1)
- `DB_USER` - Usuario MySQL (default: root)
- `DB_PASSWORD` - Contraseña MySQL
- `DB_DATABASE` - Nombre BD (default: hospital_admision)
- `DB_PORT` - Puerto MySQL (default: 3306)
- `API_PORT` - Puerto Express (default: 4000)

## 🐛 Troubleshooting

**Error: ECONNREFUSED en backend**
- Verificar MySQL está corriendo
- Confirmar credenciales en `.env`
- 127.0.0.1 es recomendado para Windows en lugar de localhost

**Error: Port 5173 already in use**
```bash
npm run dev -- --port 3001
```

**Error: Port 4000 already in use**
- Editar `backend/.env`: `API_PORT=4001`

## 📦 Tech Stack

**Frontend:** React 18, Vite 5, Tailwind CSS, Axios
**Backend:** Express 4, MySQL2, bcryptjs
**State:** React Context API
**Routing:** React Router 6

---

**Última actualización:** Enero 2025
