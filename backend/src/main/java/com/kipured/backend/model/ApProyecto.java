package com.kipured.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "aps_proyecto",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_aps_proyecto_etiqueta_plano",
        columnNames = {"plano_id", "etiqueta"}
    )
)
public class ApProyecto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "plano_id", nullable = false)
    @JsonIgnore
    private Plano plano;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ap_catalogo_id", nullable = false)
    @JsonIgnore
    private CatalogoAp apCatalogo;

    @Column(nullable = false, length = 50)
    private String etiqueta;

    @Column(nullable = false)
    private Double x;

    @Column(nullable = false)
    private Double y;

    @Column(name = "banda_activa", nullable = false, length = 10)
    private String bandaActiva = "2.4GHz"; // 2.4GHz o 5GHz

    @Column(name = "potencia_tx_custom_dbm", precision = 5, scale = 2)
    private BigDecimal potenciaTxCustomDbm;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @PrePersist
    protected void onCreate() {
        this.creadoEn = LocalDateTime.now();
    }

    public ApProyecto() {}

    public Long getId() { return id; }

    public Plano getPlano() { return plano; }
    public void setPlano(Plano plano) { this.plano = plano; }

    public CatalogoAp getApCatalogo() { return apCatalogo; }
    public void setApCatalogo(CatalogoAp apCatalogo) { this.apCatalogo = apCatalogo; }

    public String getEtiqueta() { return etiqueta; }
    public void setEtiqueta(String etiqueta) { this.etiqueta = etiqueta; }

    public Double getX() { return x; }
    public void setX(Double x) { this.x = x; }

    public Double getY() { return y; }
    public void setY(Double y) { this.y = y; }

    public String getBandaActiva() { return bandaActiva; }
    public void setBandaActiva(String bandaActiva) { this.bandaActiva = bandaActiva; }

    public BigDecimal getPotenciaTxCustomDbm() { return potenciaTxCustomDbm; }
    public void setPotenciaTxCustomDbm(BigDecimal potenciaTxCustomDbm) { this.potenciaTxCustomDbm = potenciaTxCustomDbm; }

    public LocalDateTime getCreadoEn() { return creadoEn; }
}
