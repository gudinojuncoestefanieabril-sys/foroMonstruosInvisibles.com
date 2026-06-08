// Variables globales
let usuarioData = null;

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
    usuarioData = JSON.parse(localStorage.getItem('usuario_monstruos'));
    
    if (usuarioData) {
        // Verificar si ya vio el aviso informativo EN ESTA SESIÓN
        const avisoVistoSesion = sessionStorage.getItem('aviso_visto_sesion');
        if (!avisoVistoSesion) {
            mostrarModalInformativo();
        } else {
            mostrarForo();
        }
    } else {
        mostrarBienvenida();
    }
    
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    // Form de bienvenida
    document.getElementById('form-bienvenida').addEventListener('submit', handleBienvenida);
    
    // Form de testimonio
    document.getElementById('form-testimonio').addEventListener('submit', handleTestimonio);
    
    // Contador de caracteres
    document.getElementById('historia').addEventListener('input', updateContador);
    
    // Cerrar modal al hacer clic fuera
    document.getElementById('modal-testimonio').addEventListener('click', function(e) {
        if (e.target === this) {
            cerrarModal();
        }
    });
}

// Mostrar pantalla de bienvenida
function mostrarBienvenida() {
    document.getElementById('bienvenida').style.display = 'flex';
    document.getElementById('foro').style.display = 'none';
    document.getElementById('modal-informativo').style.display = 'none';
}

// Mostrar modal informativo
function mostrarModalInformativo() {
    document.getElementById('bienvenida').style.display = 'none';
    document.getElementById('foro').style.display = 'none';
    document.getElementById('modal-informativo').style.display = 'block';
}

// Cerrar modal informativo
function cerrarModalInformativo() {
    // Guardar que ya vio el aviso EN ESTA SESIÓN (se borra al cerrar el navegador)
    sessionStorage.setItem('aviso_visto_sesion', 'true');
    
    // Cerrar modal y mostrar foro
    document.getElementById('modal-informativo').style.display = 'none';
    mostrarForo();
}

// Rechazar participación
function rechazarParticipacion() {
    // Crear y mostrar mensaje de despedida personalizado
    const modalInformativo = document.getElementById('modal-informativo');
    const modalContenido = modalInformativo.querySelector('.modal-info-content');
    
    // Reemplazar contenido del modal con mensaje de despedida
    modalContenido.innerHTML = `
        <div class="despedida-contenido">
            <div class="despedida-icono">👋</div>
            <h2 class="despedida-titulo">Gracias por tu tiempo</h2>
            <p class="despedida-mensaje">
                Entendemos y respetamos completamente tu decisión de no participar en esta investigación académica.
            </p>
            <p class="despedida-submensaje">
                Tu privacidad es importante y valoramos que hayas considerado participar.
            </p>
            <div class="despedida-botones">
                <button class="btn-modal-rechazo" onclick="cerrarPagina()">Cerrar página</button>
                <button class="btn-secundario" onclick="volverAlModal()">Volver atrás</button>
            </div>
        </div>
    `;
}

// Cerrar página después del rechazo
function cerrarPagina() {
    // Limpiar localStorage y cerrar la página
    localStorage.removeItem('usuario_monstruos');
    sessionStorage.removeItem('aviso_visto_sesion');
    
    // Cerrar la ventana del navegador
    window.close();
    
    // Si window.close() no funciona (por restricciones del navegador),
    // redirigir a una página en blanco
    setTimeout(() => {
        window.location.href = 'about:blank';
    }, 1000);
}

// Volver al modal original (por si cambian de opinión)
function volverAlModal() {
    // Recargar la página para restaurar el modal original
    location.reload();
}

// Mostrar foro
function mostrarForo() {
    document.getElementById('bienvenida').style.display = 'none';
    document.getElementById('modal-informativo').style.display = 'none';
    document.getElementById('foro').style.display = 'block';
    
    if (usuarioData) {
        document.getElementById('saludo-usuario').textContent = `Hola, ${usuarioData.nombre}`;
    }
}

// Manejar form de bienvenida
function handleBienvenida(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        nombre: formData.get('nombre'),
        edad: parseInt(formData.get('edad')),
        genero: formData.get('genero')
    };
    
    // Validaciones
    if (!data.nombre.trim()) {
        alert('Por favor ingresa tu nombre');
        return;
    }
    
    if (data.edad < 18 || data.edad > 45) {
        alert('La edad debe estar entre 18 y 45 años');
        return;
    }
    
    if (!data.genero) {
        alert('Por favor selecciona tu género');
        return;
    }
    
    // Guardar en localStorage
    localStorage.setItem('usuario_monstruos', JSON.stringify(data));
    usuarioData = data;
    
    // Siempre mostrar modal informativo al iniciar sesión
    mostrarModalInformativo();
}

// Cerrar sesión
function cerrarSesion() {
    if (confirm('¿Estás seguro que deseas cerrar sesión?')) {
        localStorage.removeItem('usuario_monstruos');
        sessionStorage.removeItem('aviso_visto_sesion'); // Limpiar el aviso para que aparezca en la próxima sesión
        usuarioData = null;
        mostrarBienvenida();
    }
}

// Abrir modal
function abrirModal() {
    document.getElementById('modal-testimonio').style.display = 'block';
}

// Cerrar modal
function cerrarModal() {
    document.getElementById('modal-testimonio').style.display = 'none';
    document.getElementById('form-testimonio').reset();
    updateContador();
}

// Actualizar contador de caracteres
function updateContador() {
    const textarea = document.getElementById('historia');
    const contador = document.getElementById('contador');
    const count = textarea.value.length;
    
    contador.textContent = `${count} caracteres`;
    
    if (count < 50) {
        contador.style.color = '#C62828';
    } else {
        contador.style.color = '#2D5A2D';
    }
}

// Manejar form de testimonio
async function handleTestimonio(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const historia = formData.get('historia');
    const esAnonimo = formData.get('anonimato');
    
    if (historia.length < 50) {
        mostrarMensaje('La historia debe tener al menos 50 caracteres', 'error');
        return;
    }
    
    // Crear FormData para enviar como POST
    const postData = new FormData();
    postData.append('nombre', usuarioData.nombre);
    postData.append('edad', usuarioData.edad);
    postData.append('genero', usuarioData.genero);
    postData.append('contenido', historia);
    postData.append('es_anonimo', esAnonimo);
    
    try {
        const response = await fetch('guardar_testimonio.php', {
            method: 'POST',
            body: postData
        });
        
        const result = await response.json();
        
        if (result.ok) {
            cerrarModal();
            mostrarMensaje('¡Tu historia ha sido publicada exitosamente!', 'exito');
            // Recargar testimonios
            setTimeout(() => {
                location.reload();
            }, 2000);
        } else {
            mostrarMensaje('Error al publicar la historia: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al conectar con el servidor', 'error');
    }
}

// Mostrar mensajes
function mostrarMensaje(texto, tipo) {
    const mensajes = document.getElementById('mensajes');
    const div = document.createElement('div');
    div.className = tipo === 'exito' ? 'mensaje-exito' : 'mensaje-error';
    div.textContent = texto;
    
    mensajes.appendChild(div);
    
    // Remover mensaje después de 5 segundos
    setTimeout(() => {
        if (div.parentNode) {
            div.parentNode.removeChild(div);
        }
    }, 5000);
}