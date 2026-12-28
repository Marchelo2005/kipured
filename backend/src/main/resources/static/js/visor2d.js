/**
 * KipuRed v1.1 - Gestor base del Canvas 2D por capas
 * Territorio compartido entre MARCELO (plano, calibración, muros, APs) y JOSE (capa heatmap).
 *
 * Capas de renderizado (en orden de dibujo):
 *   1. Imagen del plano de fondo (con opacidad configurable)
 *   2. Mapa de calor Multi-Wall (ImageData / canvas offscreen - Jose)
 *   3. Línea de calibración métrica (Marcelo)
 *   4. Segmentos de muros por material (Marcelo)
 *   5. Puntos de Acceso y etiquetas (Marcelo)
 */
(function (global) {
    "use strict";

    class Visor2D {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
            this.imagenPlano = null;
            this.opacidadFondo = 1.0;
            this.heatmapCanvas = null;
            this.calibracion = null;
            this.muros = [];
            this.aps = [];

            this.render();
        }

        setImagenPlano(img) {
            this.imagenPlano = img;
            if (img && this.canvas) {
                this.canvas.width = img.naturalWidth || img.width;
                this.canvas.height = img.naturalHeight || img.height;
            }
            this.render();
        }

        setOpacidadFondo(opacidad) {
            this.opacidadFondo = Math.min(1.0, Math.max(0.1, Number(opacidad) || 1.0));
            this.render();
        }

        setHeatmapCanvas(offscreenCanvas) {
            this.heatmapCanvas = offscreenCanvas;
            this.render();
        }

        setCalibracion(calibracion) {
            this.calibracion = calibracion;
            this.render();
        }

        setMuros(muros) {
            this.muros = Array.isArray(muros) ? muros : [];
            this.render();
        }

        setAps(aps) {
            this.aps = Array.isArray(aps) ? aps : [];
            this.render();
        }

        obtenerCoordenadasEvento(event) {
            const rect = this.canvas.getBoundingClientRect();
            const escalaX = this.canvas.width / rect.width;
            const escalaY = this.canvas.height / rect.height;
            return {
                x: Math.max(0, (event.clientX - rect.left) * escalaX),
                y: Math.max(0, (event.clientY - rect.top) * escalaY)
            };
        }

        render() {
            if (!this.ctx || !this.canvas) return;
            const ctx = this.ctx;
            const w = this.canvas.width;
            const h = this.canvas.height;

            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);

            if (!this.imagenPlano) {
                this.dibujarPlaceholder(ctx, w, h);
            } else {
                ctx.save();
                ctx.globalAlpha = this.opacidadFondo;
                ctx.drawImage(this.imagenPlano, 0, 0, w, h);
                ctx.restore();
            }

            // Capa 2 (Jose): Mapa de calor Multi-Wall
            if (this.heatmapCanvas) {
                ctx.drawImage(this.heatmapCanvas, 0, 0, w, h);
            }

            // Capa 3 (Marcelo): Segmento de calibración
            if (this.calibracion) {
                this.dibujarCalibracion(ctx, this.calibracion);
            }

            // Capa 4 (Marcelo): Muros
            for (const muro of this.muros) {
                ctx.save();
                ctx.strokeStyle = muro.colorHex || "#374151";
                ctx.lineWidth = muro.grosorVisualPx || 3;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(muro.x1, muro.y1);
                ctx.lineTo(muro.x2, muro.y2);
                ctx.stroke();
                ctx.restore();
            }

            // Capa 5 (Marcelo): Puntos de Acceso
            for (const ap of this.aps) {
                ctx.save();
                ctx.fillStyle = "#2563eb";
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(ap.x, ap.y, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = "#0f172a";
                ctx.font = "bold 12px Segoe UI, sans-serif";
                ctx.fillText(ap.etiqueta || "AP", ap.x + 10, ap.y + 4);
                ctx.restore();
            }
        }

        dibujarCalibracion(ctx, cal) {
            ctx.save();
            ctx.strokeStyle = "#0ea5e9";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(cal.x1, cal.y1);
            ctx.lineTo(cal.x2, cal.y2);
            ctx.stroke();
            ctx.restore();
        }

        dibujarPlaceholder(ctx, w, h) {
            ctx.save();
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 1;
            const paso = 30;
            for (let x = paso; x < w; x += paso) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
                ctx.stroke();
            }
            for (let y = paso; y < h; y += paso) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }
            ctx.fillStyle = "#64748b";
            ctx.font = "600 15px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("Lienzo 2D listo — Cargar plano PNG/JPG para iniciar", w / 2, h / 2);
            ctx.restore();
        }
    }

    global.Visor2D = Visor2D;
})(window);
