<?php
// Configuración de la base de datos
$host = 'localhost';
$usuario = 'root';
$contrasena = '';
$base_datos = 'tesisforowb';

// Conectar a la base de datos
try {
    $pdo = new PDO("mysql:host=$host;dbname=$base_datos;charset=utf8", $usuario, $contrasena);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Error de conexión: " . $e->getMessage());
}

// Obtener ID del testimonio de la URL
$testimonio_id = $_GET['id'] ?? '';

if (empty($testimonio_id)) {
    header('Location: index.php');
    exit;
}

// Consultar el testimonio
$stmt = $pdo->prepare("SELECT * FROM testimonios WHERE id = ?");
$stmt->execute([$testimonio_id]);
$testimonio = $stmt->fetch(PDO::FETCH_ASSOC);

// Consultar las respuestas
$stmt_respuestas = $pdo->prepare("SELECT * FROM respuestas WHERE testimonio_id = ? ORDER BY creado_en ASC");
$stmt_respuestas->execute([$testimonio_id]);
$respuestas = $stmt_respuestas->fetchAll(PDO::FETCH_ASSOC);
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Testimonio - Monstruos Invisibles</title>
    <link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/componentes.css">
</head>
<body>
    <div class="container">
        <!-- NAVEGACIÓN -->
        <div class="navegacion">
            <a href="index.php" class="btn-volver">
                ← Volver al foro
            </a>
        </div>

        <?php if (!$testimonio): ?>
            <!-- TESTIMONIO NO ENCONTRADO -->
            <div class="no-encontrado">
                <h2>Testimonio no encontrado</h2>
                <p>El testimonio que buscas no existe o ha sido eliminado.</p>
            </div>
        <?php else: ?>
            <!-- TESTIMONIO PRINCIPAL -->
            <div class="testimonio-principal">
                <div class="testimonio-header">
                    <h1 class="testimonio-titulo">
                        <?php echo $testimonio['es_anonimo'] ? 'Testimonio Anónimo' : 'Testimonio de ' . htmlspecialchars($testimonio['nombre']); ?>
                    </h1>
                    <div class="testimonio-meta">
                        <div class="meta-item">
                            <strong>Autor:</strong> <?php echo $testimonio['es_anonimo'] ? 'Anónimo' : htmlspecialchars($testimonio['nombre']); ?>
                        </div>
                        <div class="meta-item">
                            <strong>Edad:</strong> <?php echo $testimonio['edad']; ?> años
                        </div>
                        <div class="meta-item">
                            <strong>Género:</strong> <?php echo htmlspecialchars($testimonio['genero']); ?>
                        </div>
                        <div class="meta-item">
                            <strong>Fecha:</strong> <?php echo date('d/m/Y', strtotime($testimonio['creado_en'])); ?>
                        </div>
                    </div>
                </div>
                <div class="testimonio-contenido">
                    <?php echo nl2br(htmlspecialchars($testimonio['contenido'])); ?>
                </div>
            </div>

            <!-- SECCIÓN DE RESPUESTAS -->
            <div class="seccion-respuestas">
                <h2 class="seccion-titulo">Respuestas (<?php echo count($respuestas); ?>)</h2>
                
                <?php if (empty($respuestas)): ?>
                    <div class="sin-respuestas">
                        <h3>Sé el primero en responder.</h3>
                        <p>Comparte palabras de apoyo y comprensión.</p>
                    </div>
                <?php else: ?>
                    <?php foreach ($respuestas as $respuesta): ?>
                        <div class="respuesta">
                            <div class="respuesta-header">
                                <div class="respuesta-autor">
                                    <?php echo $respuesta['es_anonimo'] ? 'Anónimo' : htmlspecialchars($respuesta['nombre']); ?>
                                </div>
                                <div class="respuesta-fecha">
                                    <?php echo date('d/m/Y H:i', strtotime($respuesta['creado_en'])); ?>
                                </div>
                            </div>
                            <div class="respuesta-contenido">
                                <?php echo nl2br(htmlspecialchars($respuesta['contenido'])); ?>
                            </div>
                        </div>
                    <?php endforeach; ?>
                <?php endif; ?>
            </div>

            <!-- FORMULARIO PARA RESPONDER -->
            <div class="formulario-respuesta">
                <h2 class="seccion-titulo">Añadir una respuesta</h2>
                
                <div class="aviso">
                    <strong>Recuerda que este es un espacio de empatía.</strong> Solo comentarios de apoyo.
                </div>

                <div id="mensajes"></div>
                
                <form id="form-respuesta">
                    <input type="hidden" id="testimonio-id" value="<?php echo htmlspecialchars($testimonio['id']); ?>">
                    
                    <div class="opciones-anonimato">
                        <div class="opcion-radio">
                            <input type="radio" id="con-nombre" name="anonimato" value="0" checked>
                            <label for="con-nombre">Con mi nombre</label>
                        </div>
                        <div class="opcion-radio">
                            <input type="radio" id="anonimo" name="anonimato" value="1">
                            <label for="anonimo">Anónimo</label>
                        </div>
                    </div>
                    
                    <div class="textarea-container">
                        <textarea 
                            class="textarea-respuesta" 
                            id="respuesta" 
                            name="respuesta" 
                            placeholder="Escribe tu respuesta de apoyo aquí... (mínimo 20 caracteres)"
                            minlength="20"
                            required
                        ></textarea>
                        <div class="contador-caracteres" id="contador">0 caracteres</div>
                    </div>
                    
                    <button type="submit" class="btn-enviar" id="btn-enviar">Enviar respuesta</button>
                </form>
            </div>
        <?php endif; ?>
    </div>

    <script src="js/testimonio.js"></script>
</body>
</html>