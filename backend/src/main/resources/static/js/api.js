/**
 * KipuRed v1.1 - Cliente HTTP base compartido (Fetch API con sesiones JSESSIONID)
 *
 * Funciones exportadas en window:
 *   - apiGet(url)
 *   - apiPost(url, body)
 *   - apiPut(url, body)
 *   - apiPatch(url, body)
 *   - apiDelete(url)
 *   - inicializarSesionCabecera(opciones)
 *   - cerrarSesion()
 */
(function (global) {
    "use strict";

    async function apiRequest(method, url, body) {
        const options = {
            method: method,
            credentials: "include",
            headers: {}
        };

        if (body !== undefined && body !== null) {
            if (body instanceof FormData) {
                options.body = body;
            } else {
                options.headers["Content-Type"] = "application/json";
                options.body = JSON.stringify(body);
            }
        }

        const response = await fetch(url, options);

        if (response.status === 401) {
            const enLogin = global.location.pathname.endsWith("/login.html")
                || global.location.pathname === "/";
            if (!enLogin) {
                global.location.href = "/login.html";
            }
            const errData = await intentarLeerJson(response);
            const error = new Error(errData?.error || "Sesión expirada o no autenticada");
            error.status = 401;
            throw error;
        }

        if (response.status === 204) {
            return null;
        }

        const data = await intentarLeerJson(response);

        if (!response.ok) {
            const error = new Error(
                (data && (data.error || data.message)) || `Error HTTP ${response.status}`
            );
            error.status = response.status;
            error.payload = data;
            throw error;
        }

        return data;
    }

    async function intentarLeerJson(response) {
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
            return null;
        }
        try {
            return await response.json();
        } catch (_) {
            return null;
        }
    }

    function apiGet(url) {
        return apiRequest("GET", url);
    }

    function apiPost(url, body) {
        return apiRequest("POST", url, body);
    }

    function apiPut(url, body) {
        return apiRequest("PUT", url, body);
    }

    function apiPatch(url, body) {
        return apiRequest("PATCH", url, body);
    }

    function apiDelete(url) {
        return apiRequest("DELETE", url);
    }

    async function cerrarSesion() {
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } finally {
            global.location.href = "/login.html";
        }
    }

    /**
     * Carga los datos del usuario autenticado desde /api/auth/me,
     * completa la cabecera común y conecta el botón de Cerrar Sesión.
     *
     * @param {{ rolRequerido?: "ADMIN" | "TECNICO" }} [opciones]
     * @returns {Promise<{id: number, nombre: string, email: string, rol: string} | null>}
     */
    async function inicializarSesionCabecera(opciones = {}) {
        const usuario = await apiGet("/api/auth/me");
        if (!usuario) {
            return null;
        }

        if (opciones.rolRequerido && usuario.rol !== opciones.rolRequerido) {
            global.location.href = "/proyectos.html";
            return null;
        }

        const elNombre = document.getElementById("header-user-name");
        const elRol = document.getElementById("header-user-role");
        const elLinkAdmin = document.getElementById("nav-admin-link");
        const btnLogout = document.getElementById("btn-logout");

        if (elNombre) {
            elNombre.textContent = usuario.nombre;
        }
        if (elRol) {
            elRol.textContent = usuario.rol;
            if (usuario.rol === "ADMIN") {
                elRol.classList.add("admin");
            }
        }
        if (elLinkAdmin && usuario.rol === "ADMIN") {
            elLinkAdmin.classList.remove("hidden");
        }
        if (btnLogout) {
            btnLogout.addEventListener("click", cerrarSesion);
        }

        return usuario;
    }

    global.apiGet = apiGet;
    global.apiPost = apiPost;
    global.apiPut = apiPut;
    global.apiPatch = apiPatch;
    global.apiDelete = apiDelete;
    global.cerrarSesion = cerrarSesion;
    global.inicializarSesionCabecera = inicializarSesionCabecera;
})(window);
