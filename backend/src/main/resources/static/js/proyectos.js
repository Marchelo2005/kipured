/**
 * KipuRed v1.1 - Módulo de Gestión de Proyectos Wi-Fi (RF-01)
 * Territorio de CARLOS (Frontend: proyectos.html + js/proyectos.js | Backend: ProyectoController.java)
 */
(function () {
    "use strict";

    let usuarioActual = null;

    async function iniciar() {
        try {
            usuarioActual = await inicializarSesionCabecera();
            if (!usuarioActual) {
                return;
            }
            configurarEventos();
            // TODO (Carlos): Llamar a cargarProyectos() una vez implementado GET /api/proyectos
        } catch (err) {
            console.error("[Proyectos] Error al inicializar sesión:", err);
        }
    }

    function configurarEventos() {
        const btnNuevo = document.getElementById("btn-nuevo-proyecto");
        if (btnNuevo) {
            btnNuevo.addEventListener("click", function () {
                // TODO (Carlos): Abrir modal/formulario de creación de proyecto
                mostrarMensaje("Pendiente de implementación por Carlos (POST /api/proyectos).");
            });
        }
    }

    function mostrarMensaje(texto) {
        const box = document.getElementById("proyectos-feedback");
        if (!box) return;
        box.textContent = texto;
        box.classList.remove("hidden");
    }

    // TODO (Carlos): Implementar cargarProyectos() -> apiGet("/api/proyectos")
    // TODO (Carlos): Implementar crearProyecto(payload) -> apiPost("/api/proyectos", payload)
    // TODO (Carlos): Implementar editarProyecto(id, payload) -> apiPut(`/api/proyectos/${id}`, payload)
    // TODO (Carlos): Implementar duplicarProyecto(id) -> apiPost(`/api/proyectos/${id}/duplicar`)
    // TODO (Carlos): Implementar eliminarProyecto(id) -> apiDelete(`/api/proyectos/${id}`)

    document.addEventListener("DOMContentLoaded", iniciar);
})();
