/**
 * KipuRed v1.1 - Panel de Administración de Catálogos Técnicos (RF-08)
 * Territorio de KAREN (Frontend: admin.html + js/admin.js | Backend: AdminCatalogoController.java)
 */
(function () {
    "use strict";

    let adminActual = null;

    async function iniciar() {
        try {
            adminActual = await inicializarSesionCabecera({ rolRequerido: "ADMIN" });
            if (!adminActual) {
                return;
            }
            configurarEventos();
            // TODO (Karen): Llamar a cargarMateriales() y cargarAps() cuando implementes /api/admin/**
        } catch (err) {
            console.error("[Admin] Error al inicializar sesión:", err);
        }
    }

    function configurarEventos() {
        const btnMaterial = document.getElementById("btn-nuevo-material");
        const btnAp = document.getElementById("btn-nuevo-ap");

        if (btnMaterial) {
            btnMaterial.addEventListener("click", function () {
                // TODO (Karen): Abrir formulario de alta/edición de material
                mostrarMensaje("Pendiente de implementación por Karen (POST /api/admin/materiales).");
            });
        }
        if (btnAp) {
            btnAp.addEventListener("click", function () {
                // TODO (Karen): Abrir formulario de alta/edición de AP
                mostrarMensaje("Pendiente de implementación por Karen (POST /api/admin/aps).");
            });
        }
    }

    function mostrarMensaje(texto) {
        const box = document.getElementById("admin-feedback");
        if (!box) return;
        box.textContent = texto;
        box.classList.remove("hidden");
    }

    // TODO (Karen): Implementar CRUD Materiales -> GET/POST/PUT /api/admin/materiales y PATCH /api/admin/materiales/{id}/estado
    // TODO (Karen): Implementar CRUD APs -> GET/POST/PUT /api/admin/aps y PATCH /api/admin/aps/{id}/estado

    document.addEventListener("DOMContentLoaded", iniciar);
})();
