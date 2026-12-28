package com.kipured.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "planos")
public class Plano {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "proyecto_id", nullable = false, unique = true)
    @JsonIgnore
    private Proyecto proyecto;

    @Column(name = "nombre_archivo", nullable = false, length = 255)
    private String nombreArchivo;

    @Column(nullable = false, length = 10)
    private String formato; // PNG, JPG, JPEG

    @Column(name = "ruta_imagen", nullable = false, length = 500)
    private String rutaImagen;

    @Column(name = "tamano_bytes", nullable = false)
    private Long tamanoBytes;

    @Column(name = "ancho_px", nullable = false)
    private Integer anchoPx;

    @Column(name = "alto_px", nullable = false)
    private Integer altoPx;

    @Column(name = "opacidad_fondo", nullable = false, precision = 3, scale = 2)
    private BigDecimal opacidadFondo = new BigDecimal("1.00");

    @Column(nullable = false)
    private Boolean calibrado = false;

    @Column(name = "cal_x1")
    private Double calX1;

    @Column(name = "cal_y1")
    private Double calY1;

    @Column(name = "cal_x2")
    private Double calX2;

    @Column(name = "cal_y2")
    private Double calY2;

    @Column(name = "cal_longitud_m")
    private Double calLongitudM;

    @Column(name = "pixeles_por_metro")
    private Double pixelesPorMetro;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @Column(name = "actualizado_en", nullable = false)
    private LocalDateTime actualizadoEn;

    @PrePersist
    protected void onCreate() {
        LocalDateTime ahora = LocalDateTime.now();
        this.creadoEn = ahora;
        this.actualizadoEn = ahora;
    }

    @PreUpdate
    protected void onUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }

    public Plano() {}

    public Long getId() { return id; }

    public Proyecto getProyecto() { return proyecto; }
    public void setProyecto(Proyecto proyecto) { this.proyecto = proyecto; }

    public String getNombreArchivo() { return nombreArchivo; }
    public void setNombreArchivo(String nombreArchivo) { this.nombreArchivo = nombreArchivo; }

    public String getFormato() { return formato; }
    public void setFormato(String formato) { this.formato = formato; }

    public String getRutaImagen() { return rutaImagen; }
    public void setRutaImagen(String rutaImagen) { this.rutaImagen = rutaImagen; }

    public Long getTamanoBytes() { return tamanoBytes; }
    public void setTamanoBytes(Long tamanoBytes) { this.tamanoBytes = tamanoBytes; }

    public Integer getAnchoPx() { return anchoPx; }
    public void setAnchoPx(Integer anchoPx) { this.anchoPx = anchoPx; }

    public Integer getAltoPx() { return altoPx; }
    public void setAltoPx(Integer altoPx) { this.altoPx = altoPx; }

    public BigDecimal getOpacidadFondo() { return opacidadFondo; }
    public void setOpacidadFondo(BigDecimal opacidadFondo) { this.opacidadFondo = opacidadFondo; }

    public Boolean getCalibrado() { return calibrado; }
    public void setCalibrado(Boolean calibrado) { this.calibrado = calibrado; }

    public Double getCalX1() { return calX1; }
    public void setCalX1(Double calX1) { this.calX1 = calX1; }

    public Double getCalY1() { return calY1; }
    public void setCalY1(Double calY1) { this.calY1 = calY1; }

    public Double getCalX2() { return calX2; }
    public void setCalX2(Double calX2) { this.calX2 = calX2; }

    public Double getCalY2() { return calY2; }
    public void setCalY2(Double calY2) { this.calY2 = calY2; }

    public Double getCalLongitudM() { return calLongitudM; }
    public void setCalLongitudM(Double calLongitudM) { this.calLongitudM = calLongitudM; }

    public Double getPixelesPorMetro() { return pixelesPorMetro; }
    public void setPixelesPorMetro(Double pixelesPorMetro) { this.pixelesPorMetro = pixelesPorMetro; }

    public LocalDateTime getCreadoEn() { return creadoEn; }

    public LocalDateTime getActualizadoEn() { return actualizadoEn; }
}
