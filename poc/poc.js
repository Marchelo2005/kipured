/**
 * KipuRed v1.1 - Prueba de Concepto Aislada (R-04)
 *
 * Alcance técnico validado:
 *  1. Carga estricta de planos PNG / JPG (extensión, MIME y magic bytes).
 *  2. Calibración métrica (píxeles por metro).
 *  3. Trazado de muros 2D por material (atenuación diferenciada en 2.4 y 5 GHz).
 *  4. Ubicación de Puntos de Acceso con potencia Tx (dBm) y ganancia de antena (dBi).
 *  5. Algoritmo exacto de intersección segmento-segmento con filtro AABB.
 *  6. Modelo Multi-Wall (FSPL + sumatoria de pérdidas de muros + margen de seguridad)
 *     sobre cuadrícula discreta con medición exacta de tiempo en ms.
 *  7. Exportación de informe técnico en PDF con jsPDF + jsPDF-AutoTable (vía CDN).
 */
(function () {
    "use strict";

    // ==================== Catálogos semilla alineados con database/seed.sql ====================

    const MATERIALES = [
        { id: 1, nombre: "Vidrio",           colorHex: "#38BDF8", grosor: 2, att24: 2.0,  att5: 3.0  },
        { id: 2, nombre: "Madera / Drywall", colorHex: "#D97706", grosor: 3, att24: 3.0,  att5: 4.0  },
        { id: 3, nombre: "Ladrillo",         colorHex: "#B91C1C", grosor: 4, att24: 8.0,  att5: 10.0 },
        { id: 4, nombre: "Hormigón armado",  colorHex: "#374151", grosor: 5, att24: 12.0, att5: 15.0 }
    ];

    const CATALOGO_APS = [
        { id: 1, marca: "TP-Link",  modelo: "Omada EAP225",    estandar: "Wi-Fi 5 (802.11ac)", txDbm: 20.0, gananciaDbi: 4.0, soporta24: true, soporta5: true },
        { id: 2, marca: "TP-Link",  modelo: "Omada EAP610",    estandar: "Wi-Fi 6 (802.11ax)", txDbm: 20.0, gananciaDbi: 4.0, soporta24: true, soporta5: true },
        { id: 3, marca: "Ubiquiti", modelo: "UniFi U6-Lite",   estandar: "Wi-Fi 6 (802.11ax)", txDbm: 23.0, gananciaDbi: 2.8, soporta24: true, soporta5: true },
        { id: 4, marca: "Ubiquiti", modelo: "UniFi U6-Pro",    estandar: "Wi-Fi 6 (802.11ax)", txDbm: 22.0, gananciaDbi: 4.0, soporta24: true, soporta5: true },
        { id: 5, marca: "Aruba",    modelo: "Instant On AP22", estandar: "Wi-Fi 6 (802.11ax)", txDbm: 21.0, gananciaDbi: 4.3, soporta24: true, soporta5: true }
    ];

    const FRECUENCIA_MHZ = {
        "2.4GHz": 2437,
        "5GHz": 5200
    };

    const DISTANCIA_MIN_M = 0.5;
    const EPS = 1e-9;

    // ==================== Estado de la aplicación ====================

    const state = {
        herramienta: "muro", // "calibrar" | "muro" | "ap"
        imagenPlano: null,
        nombreArchivoPlano: "Sin plano cargado",
        opacidadFondo: 1.0,

        calibracion: null, // { x1, y1, x2, y2, longitudM, pixelesPorMetro }
        puntoInicioTemp: null,
        cursorTemp: null,

        muros: [], // { id, x1, y1, x2, y2, material }
        aps: [],   // { id, etiqueta, x, y, modelo, txDbm }
        secuenciaMuro: 1,
        secuenciaAp: 1,

        heatmapCanvas: null,
        ultimaSimulacion: null // { banda, freqMHz, tamanoCeldaPx, margenDb, umbralOpt, umbralMed, cols, rows, gridRssi, gridBestAp, pctOptima, pctMedia, pctMuerta, tiempoMs, totalCeldas }
    };

    // ==================== Referencias DOM ====================

    const canvas = document.getElementById("poc-canvas");
    const ctx = canvas.getContext("2d");

    const inputPlano = document.getElementById("input-plano");
    const btnDemoPlano = document.getElementById("btn-demo-plano");
    const btnDemoEscenario = document.getElementById("btn-demo-escenario");
    const inputOpacidad = document.getElementById("input-opacidad");
    const lblOpacidad = document.getElementById("lbl-opacidad");
    const msgPlano = document.getElementById("msg-plano");

    const btnToolCalibrar = document.getElementById("tool-calibrar");
    const btnToolMuro = document.getElementById("tool-muro");
    const btnToolAp = document.getElementById("tool-ap");
    const inputCalMetros = document.getElementById("input-cal-metros");
    const infoEscala = document.getElementById("info-escala");
    const lblInstruccion = document.getElementById("lbl-instruccion");

    const selectMaterial = document.getElementById("select-material");
    const btnUndoMuro = document.getElementById("btn-undo-muro");
    const btnClearMuros = document.getElementById("btn-clear-muros");
    const listaMuros = document.getElementById("lista-muros");
    const countMuros = document.getElementById("count-muros");

    const selectApModelo = document.getElementById("select-ap-modelo");
    const inputTxCustom = document.getElementById("input-tx-custom");
    const btnClearAps = document.getElementById("btn-clear-aps");
    const listaAps = document.getElementById("lista-aps");
    const countAps = document.getElementById("count-aps");

    const selectBanda = document.getElementById("select-banda");
    const selectCelda = document.getElementById("select-celda");
    const inputMargen = document.getElementById("input-margen");
    const inputUmbralOpt = document.getElementById("input-umbral-opt");
    const inputUmbralMed = document.getElementById("input-umbral-med");
    const btnSimular = document.getElementById("btn-simular");
    const btnExportPdf = document.getElementById("btn-export-pdf");
    const msgSim = document.getElementById("msg-sim");

    const valOpt = document.getElementById("val-opt");
    const valMed = document.getElementById("val-med");
    const valDead = document.getElementById("val-dead");
    const simMeta = document.getElementById("sim-meta");
    const probePos = document.getElementById("probe-pos");
    const probeRssi = document.getElementById("probe-rssi");

    // ==================== Utilidades UI ====================

    function mostrarMensaje(el, tipo, texto) {
        el.className = `status-msg show ${tipo}`;
        el.textContent = texto;
    }

    function ocultarMensaje(el) {
        el.className = "status-msg";
        el.textContent = "";
    }

    function poblarSelectores() {
        selectMaterial.innerHTML = "";
        for (const mat of MATERIALES) {
            const opt = document.createElement("option");
            opt.value = String(mat.id);
            opt.textContent = `${mat.nombre} (${mat.att24} dB @ 2.4G / ${mat.att5} dB @ 5G)`;
            selectMaterial.appendChild(opt);
        }
        selectMaterial.value = "3"; // Ladrillo por defecto

        selectApModelo.innerHTML = "";
        for (const ap of CATALOGO_APS) {
            const opt = document.createElement("option");
            opt.value = String(ap.id);
            opt.textContent = `${ap.marca} ${ap.modelo} (${ap.txDbm} dBm, +${ap.gananciaDbi} dBi)`;
            selectApModelo.appendChild(opt);
        }
    }

    function seleccionarHerramienta(modo) {
        state.herramienta = modo;
        state.puntoInicioTemp = null;
        state.cursorTemp = null;

        btnToolCalibrar.classList.toggle("active", modo === "calibrar");
        btnToolMuro.classList.toggle("active", modo === "muro");
        btnToolAp.classList.toggle("active", modo === "ap");

        if (modo === "calibrar") {
            lblInstruccion.textContent = "Modo Calibrar: haga clic en el punto inicial y final de una distancia real conocida (ESC cancela).";
        } else if (modo === "muro") {
            lblInstruccion.textContent = "Modo Trazar Muro: clic en punto inicial y clic en punto final (ESC cancela).";
        } else {
            lblInstruccion.textContent = "Modo Colocar AP: haga clic en la ubicación deseada del plano.";
        }
        renderCanvas();
    }

    function invalidarSimulacion() {
        state.heatmapCanvas = null;
        state.ultimaSimulacion = null;
        btnExportPdf.disabled = true;
        valOpt.textContent = "--%";
        valMed.textContent = "--%";
        valDead.textContent = "--%";
        simMeta.textContent = "Tiempo de cálculo: -- ms | Celdas: --";
        probeRssi.textContent = "Señal estimada: ejecute la simulación para inspeccionar RSSI (dBm)";
    }

    // ==================== 1. Validación estricta PNG / JPG (R-04) ====================

    async function validarArchivoPngJpg(file) {
        if (!file) {
            return { valido: false, error: "No se seleccionó ningún archivo." };
        }

        const nombre = file.name.toLowerCase();
        const extValida = nombre.endsWith(".png") || nombre.endsWith(".jpg") || nombre.endsWith(".jpeg");
        const mimeValido = file.type === "image/png" || file.type === "image/jpeg";

        if (!extValida || !mimeValido) {
            return {
                valido: false,
                error: "Formato rechazado: solo se permiten imágenes PNG o JPG/JPEG (no PDF, SVG, WebP ni GIF)."
            };
        }

        // Verificación estricta de magic bytes (firma binaria)
        const headerBytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
        const esPng = headerBytes.length >= 4
            && headerBytes[0] === 0x89
            && headerBytes[1] === 0x50
            && headerBytes[2] === 0x4E
            && headerBytes[3] === 0x47;
        const esJpg = headerBytes.length >= 3
            && headerBytes[0] === 0xFF
            && headerBytes[1] === 0xD8
            && headerBytes[2] === 0xFF;

        if (!esPng && !esJpg) {
            return {
                valido: false,
                error: "Firma binaria inválida: el archivo no corresponde a una imagen PNG o JPEG auténtica."
            };
        }

        return { valido: true, formato: esPng ? "PNG" : "JPEG" };
    }

    function cargarImagenEnCanvas(src, nombreArchivo, mantenerEscala) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = function () {
                state.imagenPlano = img;
                state.nombreArchivoPlano = nombreArchivo;

                // Ajustar tamaño del canvas preservando relación de aspecto (máx 1000px ancho)
                const maxAncho = 1000;
                const escala = img.naturalWidth > maxAncho ? maxAncho / img.naturalWidth : 1;
                canvas.width = Math.round(img.naturalWidth * escala);
                canvas.height = Math.round(img.naturalHeight * escala);

                if (!mantenerEscala) {
                    state.calibracion = null;
                    state.muros = [];
                    state.aps = [];
                    state.secuenciaMuro = 1;
                    state.secuenciaAp = 1;
                    actualizarInfoEscala();
                    actualizarListasUI();
                }

                invalidarSimulacion();
                renderCanvas();
                resolve(img);
            };
            img.onerror = function () {
                reject(new Error("No se pudo decodificar la imagen seleccionada."));
            };
            img.src = src;
        });
    }

    async function manejarArchivoPlano(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        const validacion = await validarArchivoPngJpg(file);
        if (!validacion.valido) {
            mostrarMensaje(msgPlano, "error", validacion.error);
            inputPlano.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = async function (e) {
            try {
                await cargarImagenEnCanvas(e.target.result, file.name, false);
                mostrarMensaje(
                    msgPlano,
                    "ok",
                    `Plano ${validacion.formato} cargado (${canvas.width}×${canvas.height} px). Calibre la escala para simular.`
                );
            } catch (err) {
                mostrarMensaje(msgPlano, "error", err.message);
            }
        };
        reader.readAsDataURL(file);
    }

    function generarPlanoMuestraDataUrl() {
        const off = document.createElement("canvas");
        off.width = 840;
        off.height = 540;
        const c = off.getContext("2d");

        c.fillStyle = "#ffffff";
        c.fillRect(0, 0, off.width, off.height);

        // Cuadrícula arquitectónica sutil (40 px = 1 metro -> 21 m x 13.5 m)
        c.strokeStyle = "#f1f5f9";
        c.lineWidth = 1;
        for (let x = 0; x <= off.width; x += 40) {
            c.beginPath(); c.moveTo(x, 0); c.lineTo(x, off.height); c.stroke();
        }
        for (let y = 0; y <= off.height; y += 40) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(off.width, y); c.stroke();
        }

        // Contorno base de oficina 20m x 12m (desde x=20..820, y=30..510)
        c.strokeStyle = "#94a3b8";
        c.lineWidth = 3;
        c.strokeRect(20, 30, 800, 480);

        // Divisiones de referencia en gris claro
        c.strokeStyle = "#cbd5e1";
        c.lineWidth = 2;
        c.strokeRect(20, 30, 260, 220);   // Recepción
        c.strokeRect(280, 30, 260, 220);  // Sala de Reuniones
        c.strokeRect(540, 30, 280, 220);  // Oficina Gerencia
        c.strokeRect(20, 310, 400, 200);  // Área Operativa
        c.strokeRect(420, 310, 400, 200); // Laboratorio / TI

        c.fillStyle = "#64748b";
        c.font = "600 13px Segoe UI, sans-serif";
        c.fillText("RECEPCIÓN", 105, 145);
        c.fillText("SALA REUNIONES", 355, 145);
        c.fillText("GERENCIA", 645, 145);
        c.fillText("PASILLO CENTRAL", 360, 285);
        c.fillText("ÁREA OPERATIVA", 160, 415);
        c.fillText("LABORATORIO TI", 570, 415);

        return off.toDataURL("image/png");
    }

    async function cargarOficinaMuestra(conEscenarioCompleto) {
        const dataUrl = generarPlanoMuestraDataUrl();
        await cargarImagenEnCanvas(dataUrl, "oficina_muestra_20x12m.png", false);

        // Calibración exacta: 400 px = 10 m => 40 px/m
        state.calibracion = {
            x1: 20, y1: 525,
            x2: 420, y2: 525,
            longitudM: 10.0,
            pixelesPorMetro: 40.0
        };
        actualizarInfoEscala();

        if (conEscenarioCompleto) {
            const vidrio = MATERIALES[0];
            const drywall = MATERIALES[1];
            const ladrillo = MATERIALES[2];
            const hormigon = MATERIALES[3];

            const murosDemo = [
                // Perímetro de hormigón armado
                { x1: 20,  y1: 30,  x2: 820, y2: 30,  material: hormigon },
                { x1: 820, y1: 30,  x2: 820, y2: 510, material: hormigon },
                { x1: 820, y1: 510, x2: 20,  y2: 510, material: hormigon },
                { x1: 20,  y1: 510, x2: 20,  y2: 30,  material: hormigon },
                // Divisiones internas de ladrillo, vidrio y drywall
                { x1: 280, y1: 30,  x2: 280, y2: 250, material: vidrio },
                { x1: 540, y1: 30,  x2: 540, y2: 250, material: ladrillo },
                { x1: 20,  y1: 250, x2: 240, y2: 250, material: drywall },
                { x1: 300, y1: 250, x2: 520, y2: 250, material: vidrio },
                { x1: 560, y1: 250, x2: 820, y2: 250, material: ladrillo },
                { x1: 20,  y1: 310, x2: 390, y2: 310, material: drywall },
                { x1: 440, y1: 310, x2: 820, y2: 310, material: ladrillo },
                { x1: 420, y1: 310, x2: 420, y2: 510, material: hormigon }
            ];

            for (const m of murosDemo) {
                state.muros.push({ id: state.secuenciaMuro++, ...m });
            }

            const modeloEap610 = CATALOGO_APS[1];
            const modeloU6Pro = CATALOGO_APS[3];
            state.aps.push(
                { id: state.secuenciaAp++, etiqueta: "AP-01", x: 180, y: 280, modelo: modeloEap610, txDbm: modeloEap610.txDbm },
                { id: state.secuenciaAp++, etiqueta: "AP-02", x: 640, y: 280, modelo: modeloU6Pro,  txDbm: modeloU6Pro.txDbm }
            );
            actualizarListasUI();
            mostrarMensaje(msgPlano, "ok", "Escenario completo cargado (20m × 12m, 12 muros y 2 APs). Listo para simular.");
            ejecutarSimulacion();
        } else {
            mostrarMensaje(msgPlano, "ok", "Plano de muestra cargado y calibrado (40.00 px/m). Trace muros y coloque APs.");
            renderCanvas();
        }
    }

    // ==================== 2. Intersección segmento-segmento (2D exacto) ====================

    /**
     * Determina si el segmento AB intersecta al segmento CD.
     * Incluye rechazo rápido por cajas delimitadoras (AABB) y prueba paramétrica por producto cruz.
     */
    function segmentosSeIntersectan(ax, ay, bx, by, cx, cy, dx, dy) {
        // Filtro rápido AABB
        if (Math.max(ax, bx) < Math.min(cx, dx) - EPS ||
            Math.max(cx, dx) < Math.min(ax, bx) - EPS ||
            Math.max(ay, by) < Math.min(cy, dy) - EPS ||
            Math.max(cy, dy) < Math.min(ay, by) - EPS) {
            return false;
        }

        const rx = bx - ax;
        const ry = by - ay;
        const sx = dx - cx;
        const sy = dy - cy;

        const denom = rx * sy - ry * sx;
        const qpx = cx - ax;
        const qpy = cy - ay;

        if (Math.abs(denom) <= EPS) {
            // Paralelos o colineales: no cuentan como cruce transversal
            return false;
        }

        const t = (qpx * sy - qpy * sx) / denom;
        const u = (qpx * ry - qpy * rx) / denom;

        return t > EPS && t <= 1.0 + EPS && u >= -EPS && u <= 1.0 + EPS;
    }

    // ==================== 3. Motor Multi-Wall (FSPL + pérdidas de muros) ====================

    function ejecutarSimulacion() {
        ocultarMensaje(msgSim);

        if (!state.calibracion || !state.calibracion.pixelesPorMetro) {
            mostrarMensaje(msgSim, "error", "Debe calibrar la escala métrica del plano antes de simular.");
            return;
        }
        if (state.aps.length === 0) {
            mostrarMensaje(msgSim, "error", "Coloque al menos un Punto de Acceso en el plano.");
            return;
        }

        const banda = selectBanda.value;
        const freqMHz = FRECUENCIA_MHZ[banda] || 2437;
        const tamanoCeldaPx = parseInt(selectCelda.value, 10) || 8;
        const margenDb = Math.max(0, Math.min(20, parseFloat(inputMargen.value) || 0));
        const umbralOpt = parseFloat(inputUmbralOpt.value);
        const umbralMed = parseFloat(inputUmbralMed.value);

        if (Number.isNaN(umbralOpt) || Number.isNaN(umbralMed) || umbralOpt <= umbralMed) {
            mostrarMensaje(msgSim, "error", "El umbral óptimo debe ser estrictamente mayor al umbral medio (ej. -65 > -75 dBm).");
            return;
        }

        const t0 = performance.now();

        const width = canvas.width;
        const height = canvas.height;
        const pxPerM = state.calibracion.pixelesPorMetro;
        const cols = Math.ceil(width / tamanoCeldaPx);
        const rows = Math.ceil(height / tamanoCeldaPx);
        const totalCeldas = cols * rows;

        // Precalcular constantes para rendimiento óptimo
        const fsplConst = 20 * Math.log10(freqMHz) - 27.55;
        const murosActivos = state.muros.map((m) => ({
            x1: m.x1,
            y1: m.y1,
            x2: m.x2,
            y2: m.y2,
            minX: Math.min(m.x1, m.x2),
            maxX: Math.max(m.x1, m.x2),
            minY: Math.min(m.y1, m.y2),
            maxY: Math.max(m.y1, m.y2),
            perdidaDb: banda === "5GHz" ? m.material.att5 : m.material.att24
        }));

        const apsActivos = state.aps.map((ap) => ({
            etiqueta: ap.etiqueta,
            x: ap.x,
            y: ap.y,
            eirpDbm: ap.txDbm + ap.modelo.gananciaDbi
        }));

        const gridRssi = new Float32Array(totalCeldas);
        const gridBestAp = new Int16Array(totalCeldas);

        // Offscreen canvas de resolución (cols × rows) para renderizado ultrarrápido vía ImageData
        const heatCanvas = document.createElement("canvas");
        heatCanvas.width = cols;
        heatCanvas.height = rows;
        const heatCtx = heatCanvas.getContext("2d");
        const imgData = heatCtx.createImageData(cols, rows);
        const data = imgData.data;

        let cntOptima = 0;
        let cntMedia = 0;
        let cntMuerta = 0;

        for (let row = 0; row < rows; row++) {
            const cy = Math.min(height - 0.5, row * tamanoCeldaPx + tamanoCeldaPx * 0.5);

            for (let col = 0; col < cols; col++) {
                const cx = Math.min(width - 0.5, col * tamanoCeldaPx + tamanoCeldaPx * 0.5);
                let mejorRssi = -Infinity;
                let mejorApIdx = -1;

                for (let k = 0; k < apsActivos.length; k++) {
                    const ap = apsActivos[k];
                    const dx = cx - ap.x;
                    const dy = cy - ap.y;
                    const distM = Math.max(DISTANCIA_MIN_M, Math.hypot(dx, dy) / pxPerM);
                    const fspl = 20 * Math.log10(distM) + fsplConst;

                    let perdidaMuros = 0;
                    const rayMinX = cx < ap.x ? cx : ap.x;
                    const rayMaxX = cx > ap.x ? cx : ap.x;
                    const rayMinY = cy < ap.y ? cy : ap.y;
                    const rayMaxY = cy > ap.y ? cy : ap.y;

                    for (let m = 0; m < murosActivos.length; m++) {
                        const muro = murosActivos[m];
                        if (rayMaxX < muro.minX || rayMinX > muro.maxX ||
                            rayMaxY < muro.minY || rayMinY > muro.maxY) {
                            continue;
                        }
                        if (segmentosSeIntersectan(ap.x, ap.y, cx, cy, muro.x1, muro.y1, muro.x2, muro.y2)) {
                            perdidaMuros += muro.perdidaDb;
                        }
                    }

                    const rssi = ap.eirpDbm - fspl - perdidaMuros - margenDb;
                    if (rssi > mejorRssi) {
                        mejorRssi = rssi;
                        mejorApIdx = k;
                    }
                }

                const cellIdx = row * cols + col;
                gridRssi[cellIdx] = mejorRssi;
                gridBestAp[cellIdx] = mejorApIdx;

                const pxIdx = cellIdx * 4;
                if (mejorRssi >= umbralOpt) {
                    cntOptima++;
                    // Verde con intensidad proporcional
                    const factor = Math.min(1, Math.max(0, (mejorRssi - umbralOpt) / 25));
                    data[pxIdx]     = Math.round(34 - 12 * factor);
                    data[pxIdx + 1] = Math.round(197 - 20 * (1 - factor));
                    data[pxIdx + 2] = Math.round(94 - 20 * factor);
                    data[pxIdx + 3] = 140;
                } else if (mejorRssi >= umbralMed) {
                    cntMedia++;
                    // Amarillo / Ámbar
                    data[pxIdx]     = 234;
                    data[pxIdx + 1] = 179;
                    data[pxIdx + 2] = 8;
                    data[pxIdx + 3] = 140;
                } else {
                    cntMuerta++;
                    // Rojo
                    data[pxIdx]     = 239;
                    data[pxIdx + 1] = 68;
                    data[pxIdx + 2] = 68;
                    data[pxIdx + 3] = 145;
                }
            }
        }

        heatCtx.putImageData(imgData, 0, 0);
        const tiempoMs = Math.max(1, Math.round(performance.now() - t0));

        // Porcentajes normalizados para sumar exactamente 100.00%
        const pctOptima = Number(((cntOptima / totalCeldas) * 100).toFixed(2));
        const pctMedia = Number(((cntMedia / totalCeldas) * 100).toFixed(2));
        const pctMuerta = Number(Math.max(0, 100 - pctOptima - pctMedia).toFixed(2));

        state.heatmapCanvas = heatCanvas;
        state.ultimaSimulacion = {
            banda,
            freqMHz,
            tamanoCeldaPx,
            margenDb,
            umbralOpt,
            umbralMed,
            cols,
            rows,
            gridRssi,
            gridBestAp,
            apsEtiquetas: apsActivos.map((a) => a.etiqueta),
            pctOptima,
            pctMedia,
            pctMuerta,
            tiempoMs,
            totalCeldas
        };

        valOpt.textContent = `${pctOptima.toFixed(2)}%`;
        valMed.textContent = `${pctMedia.toFixed(2)}%`;
        valDead.textContent = `${pctMuerta.toFixed(2)}%`;
        simMeta.textContent = `Tiempo de cálculo: ${tiempoMs} ms | Celdas: ${totalCeldas.toLocaleString("es-ES")} (${cols}×${rows})`;
        btnExportPdf.disabled = false;

        mostrarMensaje(
            msgSim,
            "ok",
            `Simulación Multi-Wall (${banda}) completada en ${tiempoMs} ms.`
        );

        renderCanvas();
    }

    // ==================== 4. Exportación de Informe Técnico PDF (jsPDF + AutoTable) ====================

    function exportarInformePdf() {
        const sim = state.ultimaSimulacion;
        if (!sim) {
            mostrarMensaje(msgSim, "error", "Ejecute primero la simulación antes de exportar el PDF.");
            return;
        }
        if (!window.jspdf || !window.jspdf.jsPDF) {
            mostrarMensaje(msgSim, "error", "No se pudo cargar jsPDF desde CDN. Verifique su conexión a Internet.");
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageWidth = doc.internal.pageSize.getWidth();
        const fecha = new Date();
        const fechaStr = fecha.toLocaleString("es-EC");

        // Encabezado técnico
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageWidth, 26, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("KipuRed v1.1 — Informe Técnico de Cobertura Wi-Fi 2D", 14, 12);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text(`Prueba de Concepto Multi-Wall (R-04) | Generado: ${fechaStr}`, 14, 19);

        // Parámetros generales
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.text("1. Parámetros de Simulación", 14, 34);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        const pxPerM = state.calibracion.pixelesPorMetro;
        const anchoM = (canvas.width / pxPerM).toFixed(2);
        const altoM = (canvas.height / pxPerM).toFixed(2);
        const lineasParam = [
            `Plano analizado: ${state.nombreArchivoPlano} (${anchoM} m × ${altoM} m | ${pxPerM.toFixed(2)} px/m)`,
            `Banda simulada: ${sim.banda} (${sim.freqMHz} MHz) | Modelo: Multi-Wall (FSPL + atenuación de muros)`,
            `Tamaño de celda: ${sim.tamanoCeldaPx} px (${sim.totalCeldas} celdas) | Margen seguridad: ${sim.margenDb.toFixed(2)} dB | Tiempo: ${sim.tiempoMs} ms`
        ];
        doc.text(lineasParam, 14, 40);

        // Captura del mapa de calor 2D compuesto
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.text("2. Mapa de Calor de Cobertura Wi-Fi", 14, 57);

        const imgDataUrl = canvas.toDataURL("image/png");
        const maxImgW = pageWidth - 28;
        const maxImgH = 88;
        const ratio = Math.min(maxImgW / canvas.width, maxImgH / canvas.height);
        const drawW = canvas.width * ratio;
        const drawH = canvas.height * ratio;
        const offsetX = (pageWidth - drawW) / 2;

        doc.setDrawColor(148, 163, 184);
        doc.rect(offsetX - 0.5, 60.5, drawW + 1, drawH + 1);
        doc.addImage(imgDataUrl, "PNG", offsetX, 61, drawW, drawH);

        let yCursor = 61 + drawH + 7;

        // Leyenda de umbrales
        doc.setFontSize(8.5);
        doc.setFillColor(34, 197, 94);  doc.rect(14, yCursor - 3, 4, 3.5, "F");
        doc.text(`Óptima (>= ${sim.umbralOpt} dBm): ${sim.pctOptima.toFixed(2)}%`, 20, yCursor);

        doc.setFillColor(234, 179, 8);  doc.rect(76, yCursor - 3, 4, 3.5, "F");
        doc.text(`Media (${sim.umbralMed} a ${sim.umbralOpt} dBm): ${sim.pctMedia.toFixed(2)}%`, 82, yCursor);

        doc.setFillColor(239, 68, 68);  doc.rect(146, yCursor - 3, 4, 3.5, "F");
        doc.text(`Zona muerta (< ${sim.umbralMed} dBm): ${sim.pctMuerta.toFixed(2)}%`, 152, yCursor);

        yCursor += 8;

        // Tabla 1: Resumen de cobertura
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.text("3. Resumen de Cobertura Estimada", 14, yCursor);

        doc.autoTable({
            startY: yCursor + 2.5,
            head: [["Categoría de Señal", "Rango RSSI (dBm)", "Cobertura (%)", "Estado"]],
            body: [
                ["Cobertura Óptima", `>= ${sim.umbralOpt.toFixed(1)} dBm`, `${sim.pctOptima.toFixed(2)} %`, "Adecuada para voz/video HD"],
                ["Cobertura Media", `${sim.umbralMed.toFixed(1)} a ${sim.umbralOpt.toFixed(1)} dBm`, `${sim.pctMedia.toFixed(2)} %`, "Navegación estándar"],
                ["Zonas Muertas", `< ${sim.umbralMed.toFixed(1)} dBm`, `${sim.pctMuerta.toFixed(2)} %`, "Requiere ajuste o AP adicional"]
            ],
            theme: "grid",
            headStyles: { fillColor: [30, 41, 59], fontSize: 8.5 },
            styles: { fontSize: 8.5, cellPadding: 2.2 }
        });

        // Tabla 2: Inventario técnico de APs
        const yTablaAps = doc.lastAutoTable.finalY + 7;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.text(`4. Puntos de Acceso Ubicados (${state.aps.length})`, 14, yTablaAps);

        const filasAps = state.aps.map((ap) => [
            ap.etiqueta,
            `${ap.modelo.marca} ${ap.modelo.modelo}`,
            ap.modelo.estandar,
            `${ap.txDbm.toFixed(1)} dBm`,
            `${ap.modelo.gananciaDbi.toFixed(1)} dBi`,
            `(${(ap.x / pxPerM).toFixed(2)} m, ${(ap.y / pxPerM).toFixed(2)} m)`
        ]);

        doc.autoTable({
            startY: yTablaAps + 2.5,
            head: [["Etiqueta", "Modelo", "Estándar", "Tx (dBm)", "Ganancia", "Coordenadas (m)"]],
            body: filasAps,
            theme: "striped",
            headStyles: { fillColor: [37, 99, 235], fontSize: 8.5 },
            styles: { fontSize: 8, cellPadding: 2 }
        });

        // Tabla 3: Resumen de muros por material
        const yTablaMuros = doc.lastAutoTable.finalY + 7;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.text(`5. Resumen de Muros Trazados (${state.muros.length})`, 14, yTablaMuros);

        const agrupado = new Map();
        for (const m of state.muros) {
            const lenM = Math.hypot(m.x2 - m.x1, m.y2 - m.y1) / pxPerM;
            const entry = agrupado.get(m.material.id) || {
                material: m.material,
                cantidad: 0,
                longitudM: 0
            };
            entry.cantidad++;
            entry.longitudM += lenM;
            agrupado.set(m.material.id, entry);
        }

        const filasMuros = agrupado.size > 0
            ? Array.from(agrupado.values()).map((g) => [
                g.material.nombre,
                String(g.cantidad),
                `${g.longitudM.toFixed(2)} m`,
                `${g.material.att24.toFixed(1)} dB`,
                `${g.material.att5.toFixed(1)} dB`
            ])
            : [["Sin muros trazados", "0", "0.00 m", "-", "-"]];

        doc.autoTable({
            startY: yTablaMuros + 2.5,
            head: [["Material", "Segmentos", "Longitud Total", "Atenuación 2.4 GHz", "Atenuación 5 GHz"]],
            body: filasMuros,
            theme: "striped",
            headStyles: { fillColor: [55, 65, 81], fontSize: 8.5 },
            styles: { fontSize: 8, cellPadding: 2 }
        });

        // Pie de página de alcance
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            doc.text(
                `KipuRed v1.1 (SRS v1.1) — Simulación RF Wi-Fi 2D | Página ${i} de ${pageCount}`,
                14,
                doc.internal.pageSize.getHeight() - 8
            );
        }

        const stamp = fecha.toISOString().slice(0, 10);
        const nombrePdf = `KipuRed_PoC_${sim.banda}_${stamp}.pdf`;
        doc.save(nombrePdf);
        mostrarMensaje(msgSim, "ok", `Informe técnico exportado: ${nombrePdf}`);
    }

    // ==================== 5. Renderizado Canvas 2D ====================

    function renderCanvas() {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);

        // Capa 1: Plano de fondo
        if (state.imagenPlano) {
            ctx.save();
            ctx.globalAlpha = state.opacidadFondo;
            ctx.drawImage(state.imagenPlano, 0, 0, w, h);
            ctx.restore();
        } else {
            dibujarCuadriculaVacia(w, h);
        }

        // Capa 2: Mapa de calor Multi-Wall
        if (state.heatmapCanvas) {
            ctx.save();
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(state.heatmapCanvas, 0, 0, w, h);
            ctx.restore();
        }

        // Capa 3: Línea de calibración
        if (state.calibracion) {
            const cal = state.calibracion;
            ctx.save();
            ctx.strokeStyle = "#0284c7";
            ctx.lineWidth = 2.5;
            ctx.setLineDash([7, 4]);
            ctx.beginPath();
            ctx.moveTo(cal.x1, cal.y1);
            ctx.lineTo(cal.x2, cal.y2);
            ctx.stroke();
            ctx.setLineDash([]);

            dibujarMarcadorPunto(cal.x1, cal.y1, "#0284c7");
            dibujarMarcadorPunto(cal.x2, cal.y2, "#0284c7");

            const mx = (cal.x1 + cal.x2) / 2;
            const my = (cal.y1 + cal.y2) / 2;
            ctx.fillStyle = "#0369a1";
            ctx.font = "bold 11px Segoe UI, sans-serif";
            ctx.fillText(`${cal.longitudM.toFixed(2)} m`, mx + 6, my - 6);
            ctx.restore();
        }

        // Capa 4: Muros
        for (const m of state.muros) {
            ctx.save();
            ctx.strokeStyle = m.material.colorHex;
            ctx.lineWidth = m.material.grosor;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(m.x1, m.y1);
            ctx.lineTo(m.x2, m.y2);
            ctx.stroke();
            ctx.restore();
        }

        // Vista previa de trazo en curso (muro o calibración)
        if (state.puntoInicioTemp && state.cursorTemp) {
            ctx.save();
            const esCal = state.herramienta === "calibrar";
            ctx.strokeStyle = esCal ? "#0ea5e9" : obtenerMaterialSeleccionado().colorHex;
            ctx.lineWidth = esCal ? 2 : obtenerMaterialSeleccionado().grosor;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(state.puntoInicioTemp.x, state.puntoInicioTemp.y);
            ctx.lineTo(state.cursorTemp.x, state.cursorTemp.y);
            ctx.stroke();
            ctx.setLineDash([]);

            const distPx = Math.hypot(
                state.cursorTemp.x - state.puntoInicioTemp.x,
                state.cursorTemp.y - state.puntoInicioTemp.y
            );
            const textoDist = state.calibracion
                ? `${(distPx / state.calibracion.pixelesPorMetro).toFixed(2)} m`
                : `${Math.round(distPx)} px`;
            ctx.fillStyle = "#0f172a";
            ctx.font = "bold 11px Consolas, monospace";
            ctx.fillText(textoDist, state.cursorTemp.x + 10, state.cursorTemp.y - 8);
            ctx.restore();
        }

        // Capa 5: Puntos de Acceso
        for (const ap of state.aps) {
            ctx.save();
            // Halo de antena
            ctx.fillStyle = "rgba(37, 99, 235, 0.22)";
            ctx.beginPath();
            ctx.arc(ap.x, ap.y, 14, 0, Math.PI * 2);
            ctx.fill();

            // Punto central
            ctx.fillStyle = "#1d4ed8";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(ap.x, ap.y, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Etiqueta legible
            ctx.font = "bold 11px Segoe UI, sans-serif";
            const label = `${ap.etiqueta} (${ap.txDbm} dBm)`;
            const textW = ctx.measureText(label).width;
            ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
            ctx.fillRect(ap.x + 10, ap.y - 10, textW + 8, 17);
            ctx.fillStyle = "#ffffff";
            ctx.fillText(label, ap.x + 14, ap.y + 2);
            ctx.restore();
        }
    }

    function dibujarMarcadorPunto(x, y, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    function dibujarCuadriculaVacia(w, h) {
        ctx.save();
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        for (let x = 40; x < w; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 40; y < h; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        ctx.fillStyle = "#64748b";
        ctx.font = "600 15px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Cargue un plano PNG/JPG o pulse 'Cargar escenario completo' para probar la PoC", w / 2, h / 2);
        ctx.restore();
    }

    // ==================== 6. Interacción sobre Canvas y Listas ====================

    function obtenerMaterialSeleccionado() {
        const id = parseInt(selectMaterial.value, 10);
        return MATERIALES.find((m) => m.id === id) || MATERIALES[0];
    }

    function obtenerModeloApSeleccionado() {
        const id = parseInt(selectApModelo.value, 10);
        return CATALOGO_APS.find((a) => a.id === id) || CATALOGO_APS[0];
    }

    function coordenadasCanvas(event) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * (canvas.width / rect.width))),
            y: Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * (canvas.height / rect.height)))
        };
    }

    function actualizarInfoEscala() {
        if (!state.calibracion) {
            infoEscala.textContent = "Escala: sin calibrar (use 'Calibrar escala' y marque 2 puntos)";
        } else {
            const c = state.calibracion;
            infoEscala.textContent = `Escala calibrada: ${c.pixelesPorMetro.toFixed(2)} px/m (ref. ${c.longitudM.toFixed(2)} m)`;
        }
    }

    function actualizarListasUI() {
        countMuros.textContent = String(state.muros.length);
        countAps.textContent = String(state.aps.length);

        if (state.muros.length === 0) {
            listaMuros.textContent = "Sin muros trazados.";
        } else {
            listaMuros.innerHTML = "";
            state.muros.forEach((m, idx) => {
                const distPx = Math.hypot(m.x2 - m.x1, m.y2 - m.y1);
                const lenStr = state.calibracion
                    ? `${(distPx / state.calibracion.pixelesPorMetro).toFixed(2)} m`
                    : `${Math.round(distPx)} px`;
                const row = document.createElement("div");
                row.className = "item-row";
                row.innerHTML = `<span><span class="swatch" style="background:${m.material.colorHex}"></span>#${idx + 1} ${m.material.nombre} (${lenStr})</span>`;
                const btn = document.createElement("button");
                btn.className = "item-del";
                btn.title = "Eliminar muro";
                btn.textContent = "×";
                btn.addEventListener("click", () => {
                    state.muros = state.muros.filter((item) => item.id !== m.id);
                    invalidarSimulacion();
                    actualizarListasUI();
                    renderCanvas();
                });
                row.appendChild(btn);
                listaMuros.appendChild(row);
            });
        }

        if (state.aps.length === 0) {
            listaAps.textContent = "Sin APs ubicados.";
        } else {
            listaAps.innerHTML = "";
            state.aps.forEach((ap) => {
                const posStr = state.calibracion
                    ? `${(ap.x / state.calibracion.pixelesPorMetro).toFixed(1)}m, ${(ap.y / state.calibracion.pixelesPorMetro).toFixed(1)}m`
                    : `${Math.round(ap.x)}px, ${Math.round(ap.y)}px`;
                const row = document.createElement("div");
                row.className = "item-row";
                row.innerHTML = `<span><strong>${ap.etiqueta}</strong> ${ap.modelo.modelo} (${ap.txDbm} dBm | ${posStr})</span>`;
                const btn = document.createElement("button");
                btn.className = "item-del";
                btn.title = "Eliminar AP";
                btn.textContent = "×";
                btn.addEventListener("click", () => {
                    state.aps = state.aps.filter((item) => item.id !== ap.id);
                    invalidarSimulacion();
                    actualizarListasUI();
                    renderCanvas();
                });
                row.appendChild(btn);
                listaAps.appendChild(row);
            });
        }
    }

    canvas.addEventListener("click", function (event) {
        const pt = coordenadasCanvas(event);

        if (state.herramienta === "ap") {
            const modelo = obtenerModeloApSeleccionado();
            const customVal = parseFloat(inputTxCustom.value);
            const txDbm = (!Number.isNaN(customVal) && customVal >= 1 && customVal <= 36)
                ? customVal
                : modelo.txDbm;

            const numero = String(state.secuenciaAp++).padStart(2, "0");
            state.aps.push({
                id: state.secuenciaAp,
                etiqueta: `AP-${numero}`,
                x: pt.x,
                y: pt.y,
                modelo,
                txDbm
            });
            invalidarSimulacion();
            actualizarListasUI();
            renderCanvas();
            return;
        }

        // Modo calibrar o trazar muro (2 clics)
        if (!state.puntoInicioTemp) {
            state.puntoInicioTemp = pt;
            state.cursorTemp = pt;
            renderCanvas();
            return;
        }

        const p1 = state.puntoInicioTemp;
        const distPx = Math.hypot(pt.x - p1.x, pt.y - p1.y);
        state.puntoInicioTemp = null;
        state.cursorTemp = null;

        if (distPx < 2) {
            renderCanvas();
            return;
        }

        if (state.herramienta === "calibrar") {
            const metros = parseFloat(inputCalMetros.value);
            if (Number.isNaN(metros) || metros <= 0) {
                mostrarMensaje(msgPlano, "error", "Ingrese una longitud real válida (> 0 metros) para calibrar.");
                renderCanvas();
                return;
            }
            state.calibracion = {
                x1: p1.x,
                y1: p1.y,
                x2: pt.x,
                y2: pt.y,
                longitudM: metros,
                pixelesPorMetro: distPx / metros
            };
            invalidarSimulacion();
            actualizarInfoEscala();
            actualizarListasUI();
            mostrarMensaje(
                msgPlano,
                "ok",
                `Escala calibrada correctamente: ${state.calibracion.pixelesPorMetro.toFixed(2)} px/m.`
            );
            renderCanvas();
            return;
        }

        if (state.herramienta === "muro") {
            state.muros.push({
                id: state.secuenciaMuro++,
                x1: p1.x,
                y1: p1.y,
                x2: pt.x,
                y2: pt.y,
                material: obtenerMaterialSeleccionado()
            });
            invalidarSimulacion();
            actualizarListasUI();
            renderCanvas();
        }
    });

    canvas.addEventListener("mousemove", function (event) {
        const pt = coordenadasCanvas(event);

        if (state.calibracion) {
            const xm = (pt.x / state.calibracion.pixelesPorMetro).toFixed(2);
            const ym = (pt.y / state.calibracion.pixelesPorMetro).toFixed(2);
            probePos.textContent = `Posición: (${xm} m, ${ym} m) | (${Math.round(pt.x)} px, ${Math.round(pt.y)} px)`;
        } else {
            probePos.textContent = `Posición: (${Math.round(pt.x)} px, ${Math.round(pt.y)} px) — sin calibrar`;
        }

        if (state.ultimaSimulacion) {
            const sim = state.ultimaSimulacion;
            const col = Math.min(sim.cols - 1, Math.floor(pt.x / sim.tamanoCeldaPx));
            const row = Math.min(sim.rows - 1, Math.floor(pt.y / sim.tamanoCeldaPx));
            const idx = row * sim.cols + col;
            const rssi = sim.gridRssi[idx];
            const apIdx = sim.gridBestAp[idx];
            const bestAp = apIdx >= 0 ? sim.apsEtiquetas[apIdx] : "N/A";
            const calidad = rssi >= sim.umbralOpt ? "Óptima" : (rssi >= sim.umbralMed ? "Media" : "Zona muerta");
            probeRssi.textContent = `RSSI (${sim.banda}): ${rssi.toFixed(1)} dBm [${calidad}] | Mejor AP: ${bestAp}`;
        }

        if (state.puntoInicioTemp) {
            state.cursorTemp = pt;
            renderCanvas();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && state.puntoInicioTemp) {
            state.puntoInicioTemp = null;
            state.cursorTemp = null;
            renderCanvas();
        }
    });

    // ==================== 7. Eventos de controles ====================

    inputPlano.addEventListener("change", manejarArchivoPlano);
    btnDemoPlano.addEventListener("click", () => cargarOficinaMuestra(false));
    btnDemoEscenario.addEventListener("click", () => cargarOficinaMuestra(true));

    inputOpacidad.addEventListener("input", function () {
        state.opacidadFondo = parseFloat(inputOpacidad.value) || 1.0;
        lblOpacidad.textContent = state.opacidadFondo.toFixed(2);
        renderCanvas();
    });

    btnToolCalibrar.addEventListener("click", () => seleccionarHerramienta("calibrar"));
    btnToolMuro.addEventListener("click", () => seleccionarHerramienta("muro"));
    btnToolAp.addEventListener("click", () => seleccionarHerramienta("ap"));

    btnUndoMuro.addEventListener("click", function () {
        if (state.muros.length > 0) {
            state.muros.pop();
            invalidarSimulacion();
            actualizarListasUI();
            renderCanvas();
        }
    });

    btnClearMuros.addEventListener("click", function () {
        state.muros = [];
        invalidarSimulacion();
        actualizarListasUI();
        renderCanvas();
    });

    btnClearAps.addEventListener("click", function () {
        state.aps = [];
        state.secuenciaAp = 1;
        invalidarSimulacion();
        actualizarListasUI();
        renderCanvas();
    });

    btnSimular.addEventListener("click", ejecutarSimulacion);
    btnExportPdf.addEventListener("click", exportarInformePdf);

    // Inicialización
    poblarSelectores();
    seleccionarHerramienta("muro");
    actualizarListasUI();
    renderCanvas();
})();
