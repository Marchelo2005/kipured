package com.kipured.backend.controller;

import com.kipured.backend.repository.ProyectoRepository;
import com.kipured.backend.repository.UsuarioRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Territorio de CARLOS — Gestión de Proyectos Wi-Fi 2D (RF-01).
 *
 * Todos los endpoints requieren sesión autenticada (rol TECNICO o ADMIN)
 * y deben validar que el proyecto pertenezca al usuario autenticado
 * (o permitir consulta según política definida para ADMIN).
 *
 * Ver especificación detallada de payloads en docs/API_CONTRACT.md.
 */
@RestController
@RequestMapping("/api/proyectos")
public class ProyectoController {

    private final ProyectoRepository proyectoRepository;
    private final UsuarioRepository usuarioRepository;

    public ProyectoController(
            ProyectoRepository proyectoRepository,
            UsuarioRepository usuarioRepository) {
        this.proyectoRepository = proyectoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // TODO (Carlos - RF-01): GET /api/proyectos
    //   Listar proyectos del usuario autenticado ordenados por actualizadoEn DESC.

    // TODO (Carlos - RF-01): GET /api/proyectos/{id}
    //   Obtener detalle de un proyecto específico (incluyendo estado de plano/calibración si existe).

    // TODO (Carlos - RF-01): POST /api/proyectos
    //   Crear nuevo proyecto Wi-Fi (nombre, cliente, tipoInmueble [OFICINA|CLINICA|HOTEL|EDIFICIO|OTRO], ubicacion, descripcion).

    // TODO (Carlos - RF-01): PUT /api/proyectos/{id}
    //   Editar metadatos de un proyecto existente del usuario autenticado.

    // TODO (Carlos - RF-01): POST /api/proyectos/{id}/duplicar
    //   Duplicar un proyecto existente (referenciando proyecto_origen_id y clonando plano, muros y APs).

    // TODO (Carlos - RF-01): DELETE /api/proyectos/{id}
    //   Eliminar proyecto del usuario autenticado (PostgreSQL hace CASCADE sobre plano, muros, aps_proyecto, simulaciones e informes_pdf).
}
