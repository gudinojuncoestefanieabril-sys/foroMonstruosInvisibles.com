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
$testimonio_id = $_POST['testimonio_id'] ?? '';
$nombre = $_POST['nombre'] ?? '';
$es_anonimo = $_POST['es_anonimo'] ?? '';
$contenido = $_POST['contenido'] ?? '';

// Validar contenido
if (empty(trim($contenido))) {
    echo json_encode(['ok' => false, 'error' => 'El contenido es obligatorio']);
    exit;
}

// Generar ID único
$id = uniqid();

// Preparar datos para insertar
$testimonio_id = trim($testimonio_id);
$nombre = trim($nombre);
$contenido = trim($contenido);
$es_anonimo = (int)$es_anonimo;

try {
    // Insertar respuesta
    $stmt = $pdo->prepare("INSERT INTO respuestas (id, testimonio_id, nombre, contenido, es_anonimo, creado_en) VALUES (?, ?, ?, ?, ?, NOW())");
    $stmt->execute([$id, $testimonio_id, $nombre, $contenido, $es_anonimo]);
    
    echo json_encode(['ok' => true]);
    
} catch(PDOException $e) {
    echo json_encode(['ok' => false, 'error' => 'Error al guardar: ' . $e->getMessage()]);
}
?>