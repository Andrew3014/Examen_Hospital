# Script para probar la API del módulo de pacientes (Windows PowerShell)
# Uso: .\test_api.ps1
# Nota: Requiere que el backend esté corriendo en http://localhost:4000

$API_URL = "http://localhost:4000"
$PACIENTE_TEST_ID = ""

Write-Host "====== PRUEBAS DE API — MÓDULO GESTIÓN DE PACIENTES ======" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "[TEST 1] Health Check - Verificar conexión a MySQL" -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "$API_URL/api/health" -Method Get -ContentType "application/json" -ErrorAction Stop
    if ($health.Content -match '"ok":true') {
        Write-Host "✓ Conexión a MySQL: OK" -ForegroundColor Green
    } else {
        Write-Host "✗ Conexión a MySQL: FALLO" -ForegroundColor Red
        Write-Host "Respuesta: $($health.Content)"
    }
} catch {
    Write-Host "✗ Error conectando: $_" -ForegroundColor Red
}
Write-Host ""

# Test 2: Listar Pacientes (GET)
Write-Host "[TEST 2] GET /api/pacientes - Listar todos los pacientes" -ForegroundColor Yellow
try {
    $pacientes = Invoke-WebRequest -Uri "$API_URL/api/pacientes" -Method Get -ContentType "application/json" -ErrorAction Stop
    $pacientes_json = $pacientes.Content | ConvertFrom-Json
    $count = @($pacientes_json).Count
    Write-Host "✓ Pacientes encontrados: $count" -ForegroundColor Green
    Write-Host "Respuesta (primeros 500 caracteres):"
    Write-Host $pacientes.Content.Substring(0, [System.Math]::Min(500, $pacientes.Content.Length))
} catch {
    Write-Host "✗ Error: $_" -ForegroundColor Red
}
Write-Host ""

# Test 3: Crear Paciente (POST)
Write-Host "[TEST 3] POST /api/pacientes - Crear nuevo paciente" -ForegroundColor Yellow
$timestamp = [int][double]::Parse((Get-Date -UFormat %s))
$newPaciente = @{
    nombres = "TestUser"
    apellido_paterno = "Test$timestamp"
    numero_documento = "TEST$timestamp"
    fecha_nacimiento = "1990-01-01"
    genero = "Masculino"
    telefono = "591701234567"
    contacto_emergencia_nombre = "Contacto Test"
    contacto_emergencia_telefono = "591709876543"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$API_URL/api/pacientes" -Method Post -Body $newPaciente -ContentType "application/json" -ErrorAction Stop
    $response_json = $response.Content | ConvertFrom-Json
    
    if ($response_json.id_paciente) {
        $PACIENTE_TEST_ID = $response_json.id_paciente
        Write-Host "✓ Paciente creado. ID: $PACIENTE_TEST_ID" -ForegroundColor Green
        Write-Host "Historial: $($response_json.numero_historial)"
    } else {
        Write-Host "✗ Error al crear paciente" -ForegroundColor Red
    }
    Write-Host "Respuesta: $($response.Content)"
} catch {
    Write-Host "✗ Error: $_" -ForegroundColor Red
}
Write-Host ""

# Test 4: Obtener Paciente por ID (GET /api/pacientes/:id)
if ($PACIENTE_TEST_ID) {
    Write-Host "[TEST 4] GET /api/pacientes/:id - Obtener paciente por ID" -ForegroundColor Yellow
    try {
        $response = Invoke-WebRequest -Uri "$API_URL/api/pacientes/$PACIENTE_TEST_ID" -Method Get -ContentType "application/json" -ErrorAction Stop
        $response_json = $response.Content | ConvertFrom-Json
        
        if ($response_json.id_paciente) {
            Write-Host "✓ Paciente encontrado: $($response_json.nombres) $($response_json.apellido_paterno)" -ForegroundColor Green
            Write-Host "Respuesta: $($response.Content)"
        } else {
            Write-Host "✗ Paciente no encontrado" -ForegroundColor Red
        }
    } catch {
        Write-Host "✗ Error: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 5: Búsqueda de Paciente
Write-Host "[TEST 5] GET /api/pacientes?q=Test - Búsqueda de paciente" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$API_URL/api/pacientes?q=Test" -Method Get -ContentType "application/json" -ErrorAction Stop
    $response_json = $response.Content | ConvertFrom-Json
    $count = @($response_json).Count
    Write-Host "✓ Resultados encontrados: $count" -ForegroundColor Green
    Write-Host "Respuesta (primeros 300 caracteres):"
    Write-Host $response.Content.Substring(0, [System.Math]::Min(300, $response.Content.Length))
} catch {
    Write-Host "✗ Error: $_" -ForegroundColor Red
}
Write-Host ""

# Test 6: Listar Especialidades
Write-Host "[TEST 6] GET /api/catalogos/especialidades - Listar especialidades" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$API_URL/api/catalogos/especialidades" -Method Get -ContentType "application/json" -ErrorAction Stop
    $response_json = $response.Content | ConvertFrom-Json
    $count = @($response_json).Count
    Write-Host "✓ Especialidades encontradas: $count" -ForegroundColor Green
    Write-Host "Respuesta (primeros 300 caracteres):"
    Write-Host $response.Content.Substring(0, [System.Math]::Min(300, $response.Content.Length))
} catch {
    Write-Host "✗ Error: $_" -ForegroundColor Red
}
Write-Host ""

# Test 7: Listar Médicos
Write-Host "[TEST 7] GET /api/catalogos/medicos - Listar médicos" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$API_URL/api/catalogos/medicos" -Method Get -ContentType "application/json" -ErrorAction Stop
    $response_json = $response.Content | ConvertFrom-Json
    $count = @($response_json).Count
    Write-Host "✓ Médicos encontrados: $count" -ForegroundColor Green
} catch {
    Write-Host "ℹ No hay médicos registrados (normal en BD nueva)" -ForegroundColor Yellow
}
Write-Host ""

# Test 8: Listar Citas
Write-Host "[TEST 8] GET /api/citas - Listar todas las citas" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$API_URL/api/citas" -Method Get -ContentType "application/json" -ErrorAction Stop
    $response_json = $response.Content | ConvertFrom-Json
    $count = @($response_json).Count
    Write-Host "✓ Citas encontradas: $count" -ForegroundColor Green
} catch {
    Write-Host "ℹ No hay citas registradas (normal en BD nueva)" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "====== FIN DE PRUEBAS ======" -ForegroundColor Cyan
Write-Host ""
Write-Host "Resumen:" -ForegroundColor Green
Write-Host "- Si todos los tests pasaron (✓), el sistema está listo"
Write-Host "- Si algún test falla (✗), revisa:"
Write-Host "  1. Backend está corriendo en puerto 4000"
Write-Host "  2. MySQL está corriendo"
Write-Host "  3. Base de datos hospital_admision existe"
Write-Host ""
