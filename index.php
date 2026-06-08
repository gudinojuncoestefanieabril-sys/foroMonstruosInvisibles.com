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

// Obtener testimonios
$stmt = $pdo->query("SELECT id, nombre, edad, genero, contenido, es_anonimo, creado_en, 
                     (SELECT COUNT(*) FROM respuestas WHERE testimonio_id = testimonios.id) as num_respuestas 
                     FROM testimonios ORDER BY creado_en DESC");
$testimonios = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Monstruos Invisibles - Un espacio seguro</title>
    <link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/componentes.css">
</head>
<body>
    <!-- PANTALLA DE BIENVENIDA -->
    <div id="bienvenida" class="bienvenida">
        <div class="bienvenida-contenido">
            <h1>Monstruos Invisibles</h1>
            <p class="subtitulo">Un espacio seguro para compartir tu historia</p>
            
            <form id="form-bienvenida">
                <div class="form-grupo">
                    <label for="nombre">Nombre *</label>
                    <input type="text" id="nombre" name="nombre" required>
                </div>
                
                <div class="form-grupo">
                    <label for="edad">Edad *</label>
                    <input type="number" id="edad" name="edad" min="18" max="45" required>
                </div>
                
                <div class="form-grupo">
                    <label for="genero">Género</label>
                    <select id="genero" name="genero" required>
                        <option value="">Selecciona una opción</option>
                        <option value="Hombre">Hombre</option>
                        <option value="Mujer">Mujer</option>
                        <option value="No binario">No binario</option>
                        <option value="Otro">Otro</option>
                    </select>
                </div>
                
                <button type="submit" class="btn-principal">Entrar al foro</button>
            </form>
        </div>
    </div>

    <!-- FORO PRINCIPAL -->
    <div id="foro" class="foro">
        <div class="header">
            <h1>Monstruos Invisibles</h1>
            <p class="subtitulo">Un espacio seguro para compartir tu historia</p>
        </div>

        <div class="usuario-info">
            <div class="saludo" id="saludo-usuario">Hola, Usuario</div>
            <button class="btn-secundario" onclick="cerrarSesion()">Cerrar sesión</button>
        </div>

        <div class="acciones">
            <button class="btn-compartir" onclick="abrirModal()">Compartir mi historia</button>
        </div>

        <div id="mensajes"></div>

        <div class="testimonios-grid" id="testimonios-container">
            <?php if (empty($testimonios)): ?>
                <div class="sin-testimonios">
                    <h3>Sé el primero en compartir tu historia.</h3>
                    <p>Tu experiencia puede ayudar a otros que están pasando por situaciones similares.</p>
                </div>
            <?php else: ?>
                <?php foreach ($testimonios as $testimonio): ?>
                    <div class="testimonio-card">
                        <div class="testimonio-header">
                            <div>
                                <div class="testimonio-autor">
                                    <?php echo $testimonio['es_anonimo'] ? 'Anónimo' : htmlspecialchars($testimonio['nombre']); ?>
                                </div>
                                <div class="testimonio-info">
                                    <?php echo $testimonio['edad']; ?> años, <?php echo htmlspecialchars($testimonio['genero']); ?>
                                </div>
                            </div>
                        </div>
                        
                        <div class="testimonio-extracto">
                            <?php 
                                $extracto = strlen($testimonio['contenido']) > 200 ? 
                                    substr($testimonio['contenido'], 0, 200) . '...' : 
                                    $testimonio['contenido'];
                                echo nl2br(htmlspecialchars($extracto));
                            ?>
                        </div>
                        
                        <div class="testimonio-footer">
                            <span class="respuestas-count"><?php echo $testimonio['num_respuestas']; ?> respuesta(s)</span>
                            <a href="testimonio.php?id=<?php echo $testimonio['id']; ?>" class="btn-leer">Leer historia completa</a>
                        </div>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
    </div>

    <!-- MODAL INFORMATIVO -->
    <div id="modal-informativo" class="modal">
        <div class="modal-contenido modal-informativo">
            <div class="modal-header">
                <h2 class="modal-titulo">¿Qué historias compartimos aquí?</h2>
            </div>
            
            <div class="modal-info-content">
                <div class="info-contenido">
                    <h3>💭 ¿Qué historias buscamos?</h3>
                    <p>Este foro es un espacio para compartir experiencias de la infancia relacionadas con problemas intrafamiliares, como violencia, conflictos entre padres, abandono, negligencia o cualquier situación difícil que hayas vivido en casa durante tu niñez, y cómo crees que eso ha afectado tus relaciones en la adultez.</p>
                </div>
                
                <p class="mensaje-empatico"><strong>No hay respuestas correctas ni incorrectas. Solo tu historia, contada desde tu experiencia.</strong></p>
                
                <div class="info-academica">
                    <h3>📚 Información Académica</h3>
                    <p>Este foro es con <strong>fines académicos</strong>. Los testimonios serán analizados para la creación de una tesis llamada <em>"Monstruos Invisibles: Cómo los problemas intrafamiliares afectan las relaciones interpersonales en la adultez"</em>.</p>
                </div>
                
                <div class="info-autores">
                    <h3>👥 Autores</h3>
                    <p>Tanto esta página como la tesis están siendo desarrolladas por <strong>Estefanie Abril Gudiño Junco</strong> y <strong>Rodríguez Pliego Christopher</strong>.</p>
                </div>
                
                <div class="consentimiento-info">
                    <h3>📋 Consentimiento</h3>
                    <p>Si estás de acuerdo con que tus experiencias sean utilizadas para esta investigación académica, haz clic en <strong>"Quiero participar"</strong>.</p>
                    <p>Si <strong>NO</strong> deseas que tus experiencias sean utilizadas para fines académicos, haz clic en <strong>"No quiero participar"</strong> y la página se cerrará automáticamente.</p>
                </div>
                
                <div class="botones-modal">
                    <button class="btn-principal btn-modal-acepto" onclick="cerrarModalInformativo()">🚀 Quiero participar</button>
                    <button class="btn-modal-rechazo" onclick="rechazarParticipacion()">❌ No quiero participar</button>
                </div>
            </div>
        </div>
    </div>

    <!-- MODAL PARA PUBLICAR TESTIMONIO -->
    <div id="modal-testimonio" class="modal">
        <div class="modal-contenido">
            <div class="modal-header">
                <h2 class="modal-titulo">Compartir mi historia</h2>
                <button class="btn-cerrar" onclick="cerrarModal()">&times;</button>
            </div>
            
            <div class="aviso">
                <strong>Este es un espacio de respeto y empatía.</strong> Aquí no se toleran juicios ni críticas. Al publicar, aceptas este compromiso.
            </div>
            
            <form id="form-testimonio">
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
                        class="textarea-historia" 
                        id="historia" 
                        name="historia" 
                        placeholder="Comparte tu historia aquí... (mínimo 50 caracteres)"
                        minlength="50"
                        required
                    ></textarea>
                    <div class="contador-caracteres" id="contador">0 caracteres</div>
                </div>
                
                <button type="submit" class="btn-principal">Publicar mi historia</button>
            </form>
        </div>
    </div>

    <script src="js/index.js"></script>
</body>
</html>