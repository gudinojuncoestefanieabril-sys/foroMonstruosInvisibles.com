// Variables globales
let usuarioData = null;
let testimonioId = null;

// Verificar autenticación al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    usuarioData = JSON.parse(localStorage.getItem('usuario_monstruos'));
    
    if (!usuarioData) {
        window.location.href = 'index.html';
        return;
    }
    
    // Obtener ID del testimonio de la URL
    const urlParams = new URLSearchParams(window.location.search);
    testimonioId = urlParams.get('id');
    
    if (!testimonioId) {
        window.location.href = 'index.html';
        return;
    }
    
    setupEventListeners();
    cargarTestimonio();
});

// Configurar event listeners
function setupEventListeners() {
    const formRespuesta = document.getElementById('form-respuesta');
    const textareaRespuesta = document.getElementById('respuesta');
    
    if (formRespuesta) {
        formRespuesta.addEventListener('submit', handleRespuesta);
    }
    
    if (textareaRespuesta) {
        textareaRespuesta.addEventListener('input', updateContador);
    }
}

// Cargar testimonio y respuestas desde Firebase
async function cargarTestimonio() {
    const contenedor = document.getElementById('contenido-testimonio');
    
    try {
        console.log('Cargando testimonio con ID:', testimonioId);
        
        // Obtener testimonio
        const testimonioDoc = await testimoniosRef.doc(testimonioId).get();
        
        console.log('Testimonio existe:', testimonioDoc.exists);
        
        if (!testimonioDoc.exists) {
            contenedor.innerHTML = `
                <div class="no-encontrado">
                    <h2>Testimonio no encontrado</h2>
                    <p>El testimonio que buscas no existe o ha sido eliminado.</p>
                    <p>ID buscado: ${testimonioId}</p>
                </div>
            `;
            return;
        }
        
        const testimonio = testimonioDoc.data();
        console.log('Datos del testimonio:', testimonio);
        
        // Obtener respuestas
        const respuestasSnapshot = await respuestasRef
            .where('testimonio_id', '==', testimonioId)
            .get();
        
        console.log('Número de respuestas:', respuestasSnapshot.size);
        
        // Ordenar respuestas manualmente por fecha
        const respuestas = respuestasSnapshot.docs
            .map(doc => doc.data())
            .sort((a, b) => {
                if (!a.creado_en || !b.creado_en) return 0;
                const fechaA = a.creado_en.toDate ? a.creado_en.toDate() : new Date(a.creado_en);
                const fechaB = b.creado_en.toDate ? b.creado_en.toDate() : new Date(b.creado_en);
                return fechaA - fechaB;
            });
        
        // Renderizar testimonio
        renderizarTestimonio(testimonio, respuestas);
        
    } catch (error) {
        console.error('Error detallado al cargar testimonio:', error);
        console.error('Nombre del error:', error.name);
        console.error('Mensaje del error:', error.message);
        console.error('Stack del error:', error.stack);
        contenedor.innerHTML = `
            <div class="no-encontrado">
                <h2>Error al cargar el testimonio</h2>
                <p>Por favor, intenta recargar la página.</p>
                <p style="font-size: 12px; color: #666;">Error: ${error.message}</p>
            </div>
        `;
    }
}

// Renderizar testimonio y respuestas
function renderizarTestimonio(testimonio, respuestas) {
    const contenedor = document.getElementById('contenido-testimonio');
    
    // Formatear fecha
    let fechaFormateada = 'Fecha no disponible';
    if (testimonio.creado_en) {
        const fecha = testimonio.creado_en.toDate ? testimonio.creado_en.toDate() : new Date(testimonio.creado_en);
        fechaFormateada = fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }
    
    let html = `
        <!-- TESTIMONIO PRINCIPAL -->
        <div class="testimonio-principal">
            <div class="testimonio-header">
                <h1 class="testimonio-titulo">
                    ${testimonio.es_anonimo ? 'Testimonio Anónimo' : 'Testimonio de ' + testimonio.nombre}
                </h1>
                <div class="testimonio-meta">
                    <div class="meta-item">
                        <strong>Autor:</strong> ${testimonio.es_anonimo ? 'Anónimo' : testimonio.nombre}
                    </div>
                    <div class="meta-item">
                        <strong>Edad:</strong> ${testimonio.edad} años
                    </div>
                    <div class="meta-item">
                        <strong>Género:</strong> ${testimonio.genero}
                    </div>
                    <div class="meta-item">
                        <strong>Fecha:</strong> ${fechaFormateada}
                    </div>
                </div>
            </div>
            <div class="testimonio-contenido">
                ${testimonio.contenido.replace(/\n/g, '<br>')}
            </div>
        </div>

        <!-- SECCIÓN DE RESPUESTAS -->
        <div class="seccion-respuestas">
            <h2 class="seccion-titulo">Respuestas (${respuestas.length})</h2>
            
            ${respuestas.length === 0 ? `
                <div class="sin-respuestas">
                    <h3>Sé el primero en responder.</h3>
                    <p>Comparte palabras de apoyo y comprensión.</p>
                </div>
            ` : respuestas.map(respuesta => {
                let fechaRespuesta = 'Fecha no disponible';
                if (respuesta.creado_en) {
                    const fecha = respuesta.creado_en.toDate ? respuesta.creado_en.toDate() : new Date(respuesta.creado_en);
                    fechaRespuesta = fecha.toLocaleString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                }
                
                return `
                    <div class="respuesta">
                        <div class="respuesta-header">
                            <div class="respuesta-autor">
                                ${respuesta.es_anonimo ? 'Anónimo' : respuesta.nombre}
                            </div>
                            <div class="respuesta-fecha">
                                ${fechaRespuesta}
                            </div>
                        </div>
                        <div class="respuesta-contenido">
                            ${respuesta.contenido.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>

        <!-- FORMULARIO PARA RESPONDER -->
        <div class="formulario-respuesta">
            <h2 class="seccion-titulo">Añadir una respuesta</h2>
            
            <div class="aviso">
                <strong>Recuerda que este es un espacio de empatía.</strong> Solo comentarios de apoyo.
            </div>

            <div id="mensajes"></div>
            
            <form id="form-respuesta">
                <input type="hidden" id="testimonio-id" value="${testimonioId}">
                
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
    `;
    
    contenedor.innerHTML = html;
    
    // Reconectar event listeners después de renderizar
    setupEventListeners();
}

// Actualizar contador de caracteres
function updateContador() {
    const textarea = document.getElementById('respuesta');
    const contador = document.getElementById('contador');
    
    if (!textarea || !contador) return;
    
    const count = textarea.value.length;
    contador.textContent = `${count} caracteres`;
    
    if (count < 20) {
        contador.style.color = '#C62828';
    } else {
        contador.style.color = '#2D5A2D';
    }
}

// Manejar form de respuesta
async function handleRespuesta(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contenido = formData.get('respuesta');
    const esAnonimo = formData.get('anonimato');
    
    if (contenido.length < 20) {
        mostrarMensaje('La respuesta debe tener al menos 20 caracteres', 'error');
        return;
    }
    
    // Deshabilitar botón mientras se envía
    const btnEnviar = document.getElementById('btn-enviar');
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando...';
    
    try {
        // Guardar en Firebase
        await respuestasRef.add({
            testimonio_id: testimonioId,
            nombre: usuarioData.nombre,
            contenido: contenido,
            es_anonimo: esAnonimo === '1',
            creado_en: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Limpiar formulario
        e.target.reset();
        updateContador();
        
        // Mostrar mensaje de éxito
        mostrarMensaje('¡Tu respuesta ha sido enviada exitosamente!', 'exito');
        
        // Recargar testimonio con las respuestas
        setTimeout(() => {
            cargarTestimonio();
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al enviar la respuesta', 'error');
    } finally {
        // Rehabilitar botón
        btnEnviar.disabled = false;
        btnEnviar.textContent = 'Enviar respuesta';
    }
}

// Mostrar mensajes
function mostrarMensaje(texto, tipo) {
    const mensajes = document.getElementById('mensajes');
    const div = document.createElement('div');
    div.className = tipo === 'exito' ? 'mensaje-exito' : 'mensaje-error';
    div.textContent = texto;
    
    mensajes.appendChild(div);
    
    // Scroll suave hacia el mensaje
    div.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Remover mensaje después de 5 segundos
    setTimeout(() => {
        if (div.parentNode) {
            div.parentNode.removeChild(div);
        }
    }, 5000);
}
