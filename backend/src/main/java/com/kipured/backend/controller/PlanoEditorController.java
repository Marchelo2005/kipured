package com.kipured.backend.controller;

import com.kipured.backend.repository.ApProyectoRepository;
import com.kipured.backend.repository.CatalogoApRepository;
import com.kipured.backend.repository.CatalogoMaterialRepository;
import com.kipured.backend.repository.InformePdfRepository;
import com.kipured.backend.repository.MuroRepository;
import com.kipured.backend.repository.PlanoRepository;
import com.kipured.backend.repository.ProyectoRepository;
import com.kipured.backend.repository.SimulacionRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Territorio de MARCELO (Planos, Calibración, Muros y APs)
 * con puntos de integración definidos para JOSE (Persistencia de Simulaciones e Informes PDF).
 *
 * Todas las rutas requieren sesión autenticada (TECNICO o ADMIN).
 * Ver especificación detallada de payloads en docs/API_CONTRACT.md.
 */
@RestController
@RequestMapping("/api")
public class PlanoEditorController {

    private final ProyectoRepository proyectoRepository;
    private final PlanoRepository planoRepository;
    private final MuroRepository muroRepository;
    private final ApProyectoRepository apProyectoRepository;
    private final CatalogoMaterialRepository catalogoMaterialRepository;
    private final CatalogoApRepository catalogoApRepository;
    private final SimulacionRepository simulacionRepository;
    private final InformePdfRepository informePdfRepository;

    public PlanoEditorController(
            ProyectoRepository proyectoRepository,
            PlanoRepository planoRepository,
            MuroRepository muroRepository,
            ApProyectoRepository apProyectoRepository,
            CatalogoMaterialRepository catalogoMaterialRepository,
            CatalogoApRepository catalogoApRepository,
            SimulacionRepository simulacionRepository,
            InformePdfRepository informePdfRepository) {
        this.proyectoRepository = proyectoRepository;
        this.planoRepository = planoRepository;
        this.muroRepository = muroRepository;
        this.apProyectoRepository = apProyectoRepository;
        this.catalogoMaterialRepository = catalogoMaterialRepository;
        this.catalogoApRepository = catalogoApRepository;
        this.simulacionRepository = simulacionRepository;
        this.informePdfRepository = informePdfRepository;
    }

    // ==================== PLANO Y CALIBRACIÓN (Marcelo - RF-02, RF-03) ====================

    // TODO (Marcelo - RF-02): GET /api/proyectos/{proyectoId}/plano
    //   Obtener metadatos del plano asociado al proyecto (incluyendo calibración, opacidad, muros y APs).

    // TODO (Marcelo - RF-02): POST /api/proyectos/{proyectoId}/plano
    //   Subir imagen de plano (multipart/form-data). Validar estrictamente PNG/JPG/JPEG (extensión + magic bytes),
    //   guardar en carpeta local uploads/ y registrar dimensiones anchoPx/altoPx y tamanoBytes.

    // TODO (Marcelo - RF-02): GET /api/planos/{planoId}/imagen
    //   Servir el binario PNG/JPG del plano al canvas 2D verificando permisos del usuario autenticado.

    // TODO (Marcelo - RF-03): PUT /api/proyectos/{proyectoId}/plano/calibracion
    //   Guardar segmento de calibración (calX1, calY1, calX2, calY2), calLongitudM (> 0),
    //   calcular pixelesPorMetro y marcar calibrado = true. Invalidar simulaciones vigentes previas.

    // TODO (Marcelo - RF-02): PUT /api/proyectos/{proyectoId}/plano/opacidad
    //   Actualizar opacidadFondo (rango 0.10 .. 1.00).

    // ==================== MUROS 2D (Marcelo - RF-04) ====================

    // TODO (Marcelo - RF-04): GET /api/planos/{planoId}/muros
    //   Listar muros trazados sobre el plano con los datos de su material.

    // TODO (Marcelo - RF-04): PUT /api/planos/{planoId}/muros
    //   Guardar/reemplazar el conjunto de muros del plano en una transacción (validar coordenadas >= 0 y longitud > 0).
    //   Al modificar muros, marcar esVigente = false en simulaciones previas del plano.

    // ==================== PUNTOS DE ACCESO EN PLANO (Marcelo - RF-05) ====================

    // TODO (Marcelo - RF-05): GET /api/planos/{planoId}/aps
    //   Listar APs ubicados en el plano con sus parámetros del catálogo.

    // TODO (Marcelo - RF-05): POST /api/planos/{planoId}/aps
    //   Agregar un AP al plano (etiqueta única por plano, x, y, apCatalogoId, bandaActiva, potenciaTxCustomDbm opcional).

    // TODO (Marcelo - RF-05): PUT /api/planos/{planoId}/aps/{apId}
    //   Mover o editar un AP ubicado en el plano.

    // TODO (Marcelo - RF-05): DELETE /api/planos/{planoId}/aps/{apId}
    //   Eliminar un AP del plano y marcar simulaciones vigentes como no vigentes.

    // ==================== SIMULACIONES E INFORMES PDF (Jose - RF-06, RF-07) ====================

    // TODO (Jose - RF-06): POST /api/planos/{planoId}/simulaciones
    //   Persistir métricas de la simulación Multi-Wall ejecutada (bandaSimulada, margenSeguridadDb, tamanoCeldaPx,
    //   umbrales, pctCoberturaOptima, pctCoberturaMedia, pctZonasMuertas, totalAps, totalMuros, tiempoCalculoMs)
    //   marcando esVigente = true (y false en anteriores del mismo plano).

    // TODO (Jose - RF-06): GET /api/planos/{planoId}/simulaciones/vigente
    //   Consultar la última simulación vigente del plano (findFirstByPlanoIdAndEsVigenteTrueOrderByEjecutadoEnDesc).

    // TODO (Jose - RF-07): POST /api/proyectos/{proyectoId}/informes
    //   Registrar auditoría de un informe PDF exportado en la tabla informes_pdf (proyectoId, simulacionId, nombreArchivo).

    // TODO (Jose - RF-07): GET /api/proyectos/{proyectoId}/informes
    //   Listar historial de informes PDF generados para el proyecto.
}
