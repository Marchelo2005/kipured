/**
 * KipuRed v1.1 - Orquestador del Editor 2D y Simulador Multi-Wall
 * Territorio compartido:
 *   - MARCELO: Carga de plano PNG/JPG, calibración métrica, trazado de muros y colocación de APs.
 *   - JOSE:    Ejecución del modelo Multi-Wall (2.4/5 GHz), mapa de calor, métricas y exportación PDF.
 */
(function () {
    "use strict";

    let usuarioActual = null;
    let proyectoId = null;
    let visor = null;

    async function iniciar() {
        try {
            usuarioActual = await inicializarSesionCabecera();
            if (!usuarioActual) {
                return;
            }

            const params = new URLSearchParams(window.location.search);
            proyectoId = params.get("proyectoId");

            const elProyectoInfo = document.getElementById("editor-proyecto-info");
            if (elProyectoInfo) {
                elProyectoInfo.textContent = proyectoId
                    ? `Proyecto ID #${proyectoId}`
                    : "Modo sin proyectoId — abrir desde Proyectos para persistir cambios.";
            }

            visor = new Visor2D("canvas-plano");
            configurarSeguimientoCursor();

            // TODO (Marcelo): Cargar proyecto, plano, catálogos activos (/api/catalogos/materiales, /api/catalogos/aps), muros y APs.
            // TODO (Jose):    Cargar última simulación vigente (/api/planos/{planoId}/simulaciones/vigente) si existe.
        } catch (err) {
            console.error("[Editor] Error al inicializar:", err);
        }
    }

    function configurarSeguimientoCursor() {
        const canvas = document.getElementById("canvas-plano");
        const elCoords = document.getElementById("coords-cursor");
        if (!canvas || !elCoords || !visor) return;

        canvas.addEventListener("mousemove", function (event) {
            const pt = visor.obtenerCoordenadasEvento(event);
            elCoords.textContent = `x: ${Math.round(pt.x)} px, y: ${Math.round(pt.y)} px`;
        });
    }

    // ==================== SECCIÓN MARCELO (RF-02 a RF-05) ====================
    // TODO (Marcelo): Subir imagen PNG/JPG -> POST /api/proyectos/{proyectoId}/plano
    // TODO (Marcelo): Guardar calibración -> PUT /api/proyectos/{proyectoId}/plano/calibracion
    // TODO (Marcelo): Guardar muros -> PUT /api/planos/{planoId}/muros
    // TODO (Marcelo): Gestionar APs -> POST/PUT/DELETE /api/planos/{planoId}/aps

    // ==================== SECCIÓN JOSE (RF-06 y RF-07) ====================
    // TODO (Jose): Integrar motor Multi-Wall validado en poc/poc.js (FSPL + intersección segmento-segmento)
    // TODO (Jose): Persistir simulación -> POST /api/planos/{planoId}/simulaciones
    // TODO (Jose): Generar informe PDF con jsPDF + AutoTable y registrar auditoría -> POST /api/proyectos/{proyectoId}/informes

    document.addEventListener("DOMContentLoaded", iniciar);
})();
