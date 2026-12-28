package com.kipured.backend.controller;

import com.kipured.backend.repository.CatalogoApRepository;
import com.kipured.backend.repository.CatalogoMaterialRepository;
import com.kipured.backend.repository.UsuarioRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Territorio de KAREN — Administración de Catálogos Técnicos (RF-08).
 *
 * Alcance congelado (SRS v1.1): únicamente parámetros físicos y radioeléctricos
 * (atenuación dB en 2.4/5 GHz, potencia Tx dBm, ganancia antena dBi, soporte de bandas).
 * Prohibido incluir precios, costos, cableado o racks.
 *
 * Seguridad:
 *  - /api/admin/**      -> exclusivo rol ADMIN (CRUD de catálogos).
 *  - /api/catalogos/**  -> lectura para TECNICO y ADMIN (consumido desde el editor 2D).
 *
 * Ver especificación detallada de payloads en docs/API_CONTRACT.md.
 */
@RestController
@RequestMapping("/api")
public class AdminCatalogoController {

    private final CatalogoMaterialRepository catalogoMaterialRepository;
    private final CatalogoApRepository catalogoApRepository;
    private final UsuarioRepository usuarioRepository;

    public AdminCatalogoController(
            CatalogoMaterialRepository catalogoMaterialRepository,
            CatalogoApRepository catalogoApRepository,
            UsuarioRepository usuarioRepository) {
        this.catalogoMaterialRepository = catalogoMaterialRepository;
        this.catalogoApRepository = catalogoApRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // ==================== LECTURA PARA EDITOR (TECNICO y ADMIN) ====================

    // TODO (Karen - RF-04/RF-08): GET /api/catalogos/materiales
    //   Devolver lista de materiales activos (findByActivoTrue) para el selector de muros del editor.

    // TODO (Karen - RF-05/RF-08): GET /api/catalogos/aps
    //   Devolver lista de modelos de AP activos (findByActivoTrue) para el editor.

    // ==================== CRUD MATERIALES DE MUROS (SOLO ADMIN) ====================

    // TODO (Karen - RF-08): GET /api/admin/materiales
    //   Listar todos los materiales (activos e inactivos).

    // TODO (Karen - RF-08): POST /api/admin/materiales
    //   Crear material validando nombre único, colorHex (#RRGGBB), grosorVisualPx (1..12) y atenuaciones (0..60 dB).

    // TODO (Karen - RF-08): PUT /api/admin/materiales/{id}
    //   Actualizar material y registrar actualizadoPor con el ADMIN autenticado.

    // TODO (Karen - RF-08): PATCH /api/admin/materiales/{id}/estado
    //   Activar o desactivar lógicamente un material (activo = true/false) sin romper muros históricos.

    // ==================== CRUD PUNTOS DE ACCESO (SOLO ADMIN) ====================

    // TODO (Karen - RF-08): GET /api/admin/aps
    //   Listar todos los modelos de AP (activos e inactivos).

    // TODO (Karen - RF-08): POST /api/admin/aps
    //   Crear modelo de AP validando modelo único, potenciaTxDbm (1..36), gananciaAntenaDbi (0..20) y al menos una banda activa.

    // TODO (Karen - RF-08): PUT /api/admin/aps/{id}
    //   Actualizar parámetros radioeléctricos y registrar actualizadoPor con el ADMIN autenticado.

    // TODO (Karen - RF-08): PATCH /api/admin/aps/{id}/estado
    //   Activar o desactivar lógicamente un modelo de AP (activo = true/false).
}
