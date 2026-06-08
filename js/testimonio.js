// Variables globales
let usuarioData = null;

// Verificar autenticación al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    usuarioData = JSON.parse(localStorage.getItem('usuario_monstruos'));
    
    if (!usuarioData) {
        window.location.href = 'index.php';
        return;
    }
    
    setupEventListeners();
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
    const testimonioId = document.getElementById('testimonio-id').value;
    
    if (contenido.length < 20) {
        mostrarMensaje('La respuesta debe tener al menos 20 caracteres', 'error');
        return;
    }
    
    // Deshabilitar botón mientras se envía
    const btnEnviar = document.getElementById('btn-enviar');
    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando...';
    
    // Crear FormData para enviar como POST
    const postData = new FormData();
    postData.append('testimonio_id', testimonioId);
    postData.append('nombre', usuarioData.nombre);
    postData.append('contenido', contenido);
    postData.append('es_anonimo', esAnonimo);
    
    try {
        const response = await fetch('guardar_respuesta.php', {
            method: 'POST',
            body: postData
        });
        
        const result = await response.json();
        
        if (result.ok) {
            // Limpiar formulario
            e.target.reset();
            updateContador();
            
            // Mostrar mensaje de éxito
            mostrarMensaje('¡Tu respuesta ha sido enviada exitosamente!', 'exito');
            
            // Agregar respuesta al DOM
            agregarRespuestaAlDOM({
                nombre: usuarioData.nombre,
                contenido: contenido,
                es_anonimo: esAnonimo,
                fecha_creacion: new Date().toISOString()
            });
            
        } else {
            mostrarMensaje('Error al enviar la respuesta: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al conectar con el servidor', 'error');
    } finally {
        // Rehabilitar botón
        btnEnviar.disabled = false;
        btnEnviar.textContent = 'Enviar respuesta';
    }
}

// Agregar respuesta al DOM sin recargar
function agregarRespuestaAlDOM(respuesta) {
    const seccionRespuestas = document.querySelector('.seccion-respuestas');
    const sinRespuestas = seccionRespuestas.querySelector('.sin-respuestas');
    
    // Remover mensaje "sin respuestas" si existe
    if (sinRespuestas) {
        sinRespuestas.remove();
    }
    
    // Crear elemento de respuesta
    const respuestaDiv = document.createElement('div');
    respuestaDiv.className = 'respuesta';
    
    const fecha = new Date(respuesta.fecha_creacion);
    const fechaFormateada = fecha.toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    respuestaDiv.innerHTML = `
        <div class="respuesta-header">
            <div class="respuesta-autor">
                ${respuesta.es_anonimo == '1' ? 'Anónimo' : respuesta.nombre}
            </div>
            <div class="respuesta-fecha">
                ${fechaFormateada}
            </div>
        </div>
        <div class="respuesta-contenido">
            ${respuesta.contenido.replace(/\n/g, '<br>')}
        </div>
    `;
    
    // Agregar al final de las respuestas
    const titulo = seccionRespuestas.querySelector('.seccion-titulo');
    seccionRespuestas.insertBefore(respuestaDiv, titulo.nextSibling);
    
    // Actualizar contador en el título
    const contadorActual = titulo.textContent.match(/\d+/);
    if (contadorActual) {
        const nuevoContador = parseInt(contadorActual[0]) + 1;
        titulo.textContent = `Respuestas (${nuevoContador})`;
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