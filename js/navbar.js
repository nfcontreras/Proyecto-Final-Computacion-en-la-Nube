// Función para cargar el menú
async function cargarMenu() {
    try {
        const response = await fetch('menu.html');
        const menuHTML = await response.text();
        
        // Crear contenedor si no existe
        let menuContainer = document.getElementById('menu-container');
        if (!menuContainer) {
            menuContainer = document.createElement('div');
            menuContainer.id = 'menu-container';
            document.body.insertBefore(menuContainer, document.body.firstChild);
        }
        
        menuContainer.innerHTML = menuHTML;
        
        // Inicializar funcionalidades del menú
        inicializarMenu();
        marcarPaginaActiva();
        
    } catch (error) {
        console.error('Error al cargar el menú:', error);
    }
}

// Función para inicializar el menú
function inicializarMenu() {
    const navbarToggle = document.getElementById('navbar-toggle');
    const navbarMenu = document.getElementById('navbar-menu');
    
    if (navbarToggle && navbarMenu) {
        navbarToggle.addEventListener('click', function() {
            navbarMenu.classList.toggle('active');
            navbarToggle.classList.toggle('active');
        });
        
        // Cerrar menú al hacer click en un enlace (móvil)
        const navbarLinks = document.querySelectorAll('.navbar-link');
        navbarLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 768) {
                    navbarMenu.classList.remove('active');
                    navbarToggle.classList.remove('active');
                }
            });
        });
        
        // Cerrar menú al redimensionar ventana
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                navbarMenu.classList.remove('active');
                navbarToggle.classList.remove('active');
            }
        });
    }
}

// Función para marcar la página activa
function marcarPaginaActiva() {
    const currentPage = window.location.pathname.split('/').pop();
    const navbarLinks = document.querySelectorAll('.navbar-link');
    
    navbarLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes(currentPage)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Función para cerrar sesión
function cerrarSesion() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
        // Limpiar localStorage
        localStorage.removeItem('medico');
        localStorage.removeItem('paciente');
        localStorage.removeItem('usuario');
        
        // Redireccionar
        window.location.href = 'principal.html';
    }
}

// Función para actualizar el menú según el tipo de usuario
function actualizarMenuSegunUsuario() {
    const medico = localStorage.getItem('medico');
    const paciente = localStorage.getItem('paciente');
    
    const navbarMenu = document.getElementById('navbar-menu');
    if (!navbarMenu) return;
    
    if (medico) {
        // Menú para médicos - SOLO páginas que existen
        navbarMenu.innerHTML = `
            <li><a href="menu_medico.html" class="navbar-link">🏠 Inicio</a></li>
            <li><a href="citas_asignadas.html" class="navbar-link">📅 Citas Asignadas</a></li>
            <li><a href="lista_pacientes.html" class="navbar-link">👥 Pacientes</a></li>
            <li><a href="perfil_medico.html" class="navbar-link">👤 Perfil</a></li>
            <li><a href="#" onclick="cerrarSesion()" class="navbar-link logout">🚪 Cerrar Sesión</a></li>
        `;
    } else if (paciente) {
        // Menú para pacientes - SOLO páginas que existen
        navbarMenu.innerHTML = `
            <li><a href="menu_paciente.html" class="navbar-link">🏠 Inicio</a></li>
            <li><a href="agendar_cita.html" class="navbar-link">📅 Agendar Cita</a></li>
            <li><a href="consultar_citas.html" class="navbar-link">📋 Mis Citas</a></li>
            <li><a href="perfil_paciente.html" class="navbar-link">👤 Mi Perfil</a></li>
            <li><a href="#" onclick="cerrarSesion()" class="navbar-link logout">🚪 Cerrar Sesión</a></li>
        `;
    }
    
    marcarPaginaActiva();
}

// Hacer funciones globales
window.cerrarSesion = cerrarSesion;
window.cargarMenu = cargarMenu;
window.actualizarMenuSegunUsuario = actualizarMenuSegunUsuario;