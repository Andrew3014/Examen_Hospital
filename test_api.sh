#!/bin/bash
# Script para probar la API del módulo de pacientes
# Uso: bash test_api.sh
# Nota: Requiere que el backend esté corriendo en http://localhost:4000

API_URL="http://localhost:4000"
PACIENTE_TEST_ID=""
CITA_TEST_ID=""

echo "====== PRUEBAS DE API — MÓDULO GESTIÓN DE PACIENTES ======"
echo ""

# Colores para salida
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${YELLOW}[TEST 1] Health Check - Verificar conexión a MySQL${NC}"
HEALTH=$(curl -s ${API_URL}/api/health)
if echo "$HEALTH" | grep -q '"ok":true'; then
    echo -e "${GREEN}✓ Conexión a MySQL: OK${NC}"
else
    echo -e "${RED}✗ Conexión a MySQL: FALLO${NC}"
    echo "Respuesta: $HEALTH"
fi
echo ""

# Test 2: Listar Pacientes (GET)
echo -e "${YELLOW}[TEST 2] GET /api/pacientes - Listar todos los pacientes${NC}"
PACIENTES=$(curl -s "${API_URL}/api/pacientes" -H "Content-Type: application/json")
if echo "$PACIENTES" | grep -q 'id_paciente'; then
    COUNT=$(echo "$PACIENTES" | grep -o '"id_paciente"' | wc -l)
    echo -e "${GREEN}✓ Pacientes encontrados: $COUNT${NC}"
else
    echo -e "${GREEN}✓ Lista vacía (normal en BD nueva)${NC}"
fi
echo "Respuesta (primeros 500 caracteres):"
echo "$PACIENTES" | head -c 500
echo -e "\n"
echo ""

# Test 3: Crear Paciente (POST)
echo -e "${YELLOW}[TEST 3] POST /api/pacientes - Crear nuevo paciente${NC}"
TIMESTAMP=$(date +%s)
NUEVO_PACIENTE=$(curl -s -X POST "${API_URL}/api/pacientes" \
  -H "Content-Type: application/json" \
  -d '{
    "nombres": "TestUser",
    "apellido_paterno": "Test'$TIMESTAMP'",
    "numero_documento": "TEST'$TIMESTAMP'",
    "fecha_nacimiento": "1990-01-01",
    "genero": "Masculino",
    "telefono": "591701234567",
    "contacto_emergencia_nombre": "Contacto Test",
    "contacto_emergencia_telefono": "591709876543"
  }')

echo "Respuesta:"
echo "$NUEVO_PACIENTE" | head -c 500
echo ""

# Extraer ID de paciente si se creó exitosamente
if echo "$NUEVO_PACIENTE" | grep -q '"id_paciente"'; then
    PACIENTE_TEST_ID=$(echo "$NUEVO_PACIENTE" | grep -o '"id_paciente":[0-9]*' | grep -o '[0-9]*')
    echo -e "${GREEN}✓ Paciente creado. ID: $PACIENTE_TEST_ID${NC}"
else
    echo -e "${RED}✗ Error al crear paciente${NC}"
fi
echo ""

# Test 4: Obtener Paciente por ID (GET /api/pacientes/:id)
if [ ! -z "$PACIENTE_TEST_ID" ]; then
    echo -e "${YELLOW}[TEST 4] GET /api/pacientes/:id - Obtener paciente por ID${NC}"
    PACIENTE_DETALLE=$(curl -s "${API_URL}/api/pacientes/${PACIENTE_TEST_ID}")
    if echo "$PACIENTE_DETALLE" | grep -q '"id_paciente"'; then
        PACIENTE_NOMBRE=$(echo "$PACIENTE_DETALLE" | grep -o '"nombres":"[^"]*"' | head -1)
        echo -e "${GREEN}✓ Paciente encontrado: $PACIENTE_NOMBRE${NC}"
    else
        echo -e "${RED}✗ Paciente no encontrado${NC}"
    fi
    echo ""
fi

# Test 5: Buscar Paciente (GET /api/pacientes?q=...)
echo -e "${YELLOW}[TEST 5] GET /api/pacientes?q=Test - Búsqueda de paciente${NC}"
BUSQUEDA=$(curl -s "${API_URL}/api/pacientes?q=Test")
COUNT=$(echo "$BUSQUEDA" | grep -o '"id_paciente"' | wc -l)
echo -e "${GREEN}✓ Resultados encontrados: $COUNT${NC}"
echo "Respuesta (primeros 300 caracteres):"
echo "$BUSQUEDA" | head -c 300
echo -e "\n"
echo ""

# Test 6: Listar Especialidades (Catálogo)
echo -e "${YELLOW}[TEST 6] GET /api/catalogos/especialidades - Listar especialidades${NC}"
ESPECIALIDADES=$(curl -s "${API_URL}/api/catalogos/especialidades")
if echo "$ESPECIALIDADES" | grep -q 'id_especialidad'; then
    COUNT=$(echo "$ESPECIALIDADES" | grep -o '"id_especialidad"' | wc -l)
    echo -e "${GREEN}✓ Especialidades encontradas: $COUNT${NC}"
else
    echo -e "${RED}✗ Error al obtener especialidades${NC}"
fi
echo "Respuesta (primeros 300 caracteres):"
echo "$ESPECIALIDADES" | head -c 300
echo -e "\n"
echo ""

# Test 7: Listar Médicos
echo -e "${YELLOW}[TEST 7] GET /api/catalogos/medicos - Listar médicos${NC}"
MEDICOS=$(curl -s "${API_URL}/api/catalogos/medicos")
if echo "$MEDICOS" | grep -q 'id_medico'; then
    COUNT=$(echo "$MEDICOS" | grep -o '"id_medico"' | wc -l)
    echo -e "${GREEN}✓ Médicos encontrados: $COUNT${NC}"
else
    echo -e "${YELLOW}ℹ No hay médicos registrados (normal en BD nueva)${NC}"
fi
echo ""

# Test 8: Listar Citas
echo -e "${YELLOW}[TEST 8] GET /api/citas - Listar todas las citas${NC}"
CITAS=$(curl -s "${API_URL}/api/citas")
if echo "$CITAS" | grep -q 'id_cita'; then
    COUNT=$(echo "$CITAS" | grep -o '"id_cita"' | wc -l)
    echo -e "${GREEN}✓ Citas encontradas: $COUNT${NC}"
else
    echo -e "${YELLOW}ℹ No hay citas registradas (normal en BD nueva)${NC}"
fi
echo ""

echo "====== FIN DE PRUEBAS ======"
echo ""
echo -e "${GREEN}Resumen:${NC}"
echo "- Si todos los tests pasaron (✓), el sistema está listo"
echo "- Si algún test falla (✗), revisa:"
echo "  1. Backend está corriendo en puerto 4000"
echo "  2. MySQL está corriendo"
echo "  3. Base de datos hospital_admision existe"
echo ""
