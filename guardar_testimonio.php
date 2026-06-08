<?php
header('Content-Type: application/json');

// Configuración de la base de datos
$host = 'localhost';
$usuario = 'root';
$contrasena = '';
$base_datos = 'tesisforowb';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$base_datos;charset=utf8", $usuario, $contrasena);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    echo json_encode(['ok' => false, 'error' => 'Error de conexión: ' . $e->getMessage()]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['ok' => false, 'error' => 'Método no permitido']);
    exit;
}

// Obtener datos POST
$nombre = $_POST['nombre'] ?? '';
$es_anonimo = $_POST['es_anonimo'] ?? '';
$edad = $_POST['edad'] ?? '';
$genero = $_POST['genero'] ?? '';
$contenido = $_POST['contenido'] ?? '';

// Validar edad
if (!is_numeric($edad) || $edad < 18 || $edad > 45) {
    echo json_encode(['ok' => false, 'error' => 'La edad debe estar entre 18 y 45 años']);
    exit;
}

// Validar género
if (empty(trim($genero))) {
    echo json_encode(['ok' => false, 'error' => 'El género es obligatorio']);
    exit;
}

// Validar contenido
if (empty(trim($contenido))) {
    echo json_encode(['ok' => false, 'error' => 'El contenido es obligatorio']);
    exit;
}

// Generar ID único
$id = uniqid();

// Preparar datos para insertar
$nombre = trim($nombre);
$edad = (int)$edad;
$genero = trim($genero);
$contenido = trim($contenido);
$es_anonimo = (int)$es_anonimo;

try {
    // Insertar testimonio
    $stmt = $pdo->prepare("INSERT INTO testimonios (id, nombre, edad, genero, contenido, es_anonimo, creado_en) VALUES (?, ?, ?, ?, ?, ?, NOW())");
    $stmt->execute([$id, $nombre, $edad, $genero, $contenido, $es_anonimo]);
    
    echo json_encode(['ok' => true]);
    
} catch(PDOException $e) {
    echo json_encode(['ok' => false, 'error' => 'Error al guardar: ' . $e->getMessage()]);
}
?>