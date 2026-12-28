package com.kipured.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "catalogo_materiales")
public class CatalogoMaterial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String nombre;

    @Column(name = "color_hex", nullable = false, length = 7)
    private String colorHex = "#374151";

    @Column(name = "grosor_visual_px", nullable = false)
    private Short grosorVisualPx = 3;

    @Column(name = "atenuacion_24ghz_db", nullable = false, precision = 5, scale = 2)
    private BigDecimal atenuacion24ghzDb;

    @Column(name = "atenuacion_5ghz_db", nullable = false, precision = 5, scale = 2)
    private BigDecimal atenuacion5ghzDb;

    @Column(nullable = false)
    private Boolean activo = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actualizado_por")
    @JsonIgnore
    private Usuario actualizadoPor;

    @Column(name = "actualizado_en", nullable = false)
    private LocalDateTime actualizadoEn;

    @PrePersist
    protected void onCreate() {
        this.actualizadoEn = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }

    public CatalogoMaterial() {}

    public Long getId() { return id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getColorHex() { return colorHex; }
    public void setColorHex(String colorHex) { this.colorHex = colorHex; }

    public Short getGrosorVisualPx() { return grosorVisualPx; }
    public void setGrosorVisualPx(Short grosorVisualPx) { this.grosorVisualPx = grosorVisualPx; }

    public BigDecimal getAtenuacion24ghzDb() { return atenuacion24ghzDb; }
    public void setAtenuacion24ghzDb(BigDecimal atenuacion24ghzDb) { this.atenuacion24ghzDb = atenuacion24ghzDb; }

    public BigDecimal getAtenuacion5ghzDb() { return atenuacion5ghzDb; }
    public void setAtenuacion5ghzDb(BigDecimal atenuacion5ghzDb) { this.atenuacion5ghzDb = atenuacion5ghzDb; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }

    public Usuario getActualizadoPor() { return actualizadoPor; }
    public void setActualizadoPor(Usuario actualizadoPor) { this.actualizadoPor = actualizadoPor; }

    public LocalDateTime getActualizadoEn() { return actualizadoEn; }
}
