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
    
    // Cargar testimonios desde Firebase
    cargarTestimonios();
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

// Cargar testimonios desde Firebase
async function cargarTestimonios() {
    const container = document.getElementById('testimonios-container');
    
    try {
        const snapshot = await testimoniosRef.orderBy('creado_en', 'desc').get();
        
        if (snapshot.empty) {
            container.innerHTML = `
                <div class="sin-testimonios">
                    <h3>Sé el primero en compartir tu historia.</h3>
                    <p>Tu experiencia puede ayudar a otros que están pasando por situaciones similares.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        for (const doc of snapshot.docs) {
            const testimonio = doc.data();
            const testimonioId = doc.id;
            
            // Contar respuestas
            const respuestasSnapshot = await respuestasRef.where('testimonio_id', '==', testimonioId).get();
            const numRespuestas = respuestasSnapshot.size;
            
            // Crear extracto
            const extracto = testimonio.contenido.length > 200 
                ? testimonio.contenido.substring(0, 200) + '...' 
                : testimonio.contenido;
            
            const card = document.createElement('div');
            card.className = 'testimonio-card';
            card.innerHTML = `
                <div class="testimonio-header">
                    <div>
                        <div class="testimonio-autor">
                            ${testimonio.es_anonimo ? 'Anónimo' : testimonio.nombre}
                        </div>
                        <div class="testimonio-info">
                            ${testimonio.edad} años, ${testimonio.genero}
                        </div>
                    </div>
                </div>
                
                <div class="testimonio-extracto">
                    ${extracto.replace(/\n/g, '<br>')}
                </div>
                
                <div class="testimonio-footer">
                    <span class="respuestas-count">${numRespuestas} respuesta(s)</span>
                    <a href="testimonio.html?id=${testimonioId}" class="btn-leer">Leer historia completa</a>
                </div>
            `;
            
            container.appendChild(card);
        }
    } catch (error) {
        console.error('Error al cargar testimonios:', error);
        container.innerHTML = `
            <div class="sin-testimonios">
                <h3>Error al cargar testimonios</h3>
                <p>Por favor, intenta recargar la página.</p>
            </div>
        `;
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
    
    try {
        // Guardar en Firebase
        await testimoniosRef.add({
            nombre: usuarioData.nombre,
            edad: usuarioData.edad,
            genero: usuarioData.genero,
            contenido: historia,
            es_anonimo: esAnonimo === '1',
            creado_en: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        cerrarModal();
        mostrarMensaje('¡Tu historia ha sido publicada exitosamente!', 'exito');
        
        // Recargar testimonios
        setTimeout(() => {
            cargarTestimonios();
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al publicar la historia', 'error');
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