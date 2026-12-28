package com.kipured.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "simulaciones")
public class Simulacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "plano_id", nullable = false)
    @JsonIgnore
    private Plano plano;

    @Column(name = "banda_simulada", nullable = false, length = 10)
    private String bandaSimulada; // 2.4GHz o 5GHz

    @Column(name = "margen_seguridad_db", nullable = false, precision = 5, scale = 2)
    private BigDecimal margenSeguridadDb = new BigDecimal("0.00");

    @Column(name = "tamano_celda_px", nullable = false)
    private Short tamanoCeldaPx = 8;

    @Column(name = "umbral_optimo_dbm", nullable = false, precision = 5, scale = 2)
    private BigDecimal umbralOptimoDbm = new BigDecimal("-65.00");

    @Column(name = "umbral_medio_dbm", nullable = false, precision = 5, scale = 2)
    private BigDecimal umbralMedioDbm = new BigDecimal("-75.00");

    @Column(name = "pct_cobertura_optima", nullable = false, precision = 5, scale = 2)
    private BigDecimal pctCoberturaOptima;

    @Column(name = "pct_cobertura_media", nullable = false, precision = 5, scale = 2)
    private BigDecimal pctCoberturaMedia;

    @Column(name = "pct_zonas_muertas", nullable = false, precision = 5, scale = 2)
    private BigDecimal pctZonasMuertas;

    @Column(name = "total_aps", nullable = false)
    private Integer totalAps;

    @Column(name = "total_muros", nullable = false)
    private Integer totalMuros;

    @Column(name = "tiempo_calculo_ms", nullable = false)
    private Integer tiempoCalculoMs;

    @Column(name = "es_vigente", nullable = false)
    private Boolean esVigente = true;

    @Column(name = "ejecutado_en", nullable = false, updatable = false)
    private LocalDateTime ejecutadoEn;

    @PrePersist
    protected void onCreate() {
        this.ejecutadoEn = LocalDateTime.now();
    }

    public Simulacion() {}

    public Long getId() { return id; }

    public Plano getPlano() { return plano; }
    public void setPlano(Plano plano) { this.plano = plano; }

    public String getBandaSimulada() { return bandaSimulada; }
    public void setBandaSimulada(String bandaSimulada) { this.bandaSimulada = bandaSimulada; }

    public BigDecimal getMargenSeguridadDb() { return margenSeguridadDb; }
    public void setMargenSeguridadDb(BigDecimal margenSeguridadDb) { this.margenSeguridadDb = margenSeguridadDb; }

    public Short getTamanoCeldaPx() { return tamanoCeldaPx; }
    public void setTamanoCeldaPx(Short tamanoCeldaPx) { this.tamanoCeldaPx = tamanoCeldaPx; }

    public BigDecimal getUmbralOptimoDbm() { return umbralOptimoDbm; }
    public void setUmbralOptimoDbm(BigDecimal umbralOptimoDbm) { this.umbralOptimoDbm = umbralOptimoDbm; }

    public BigDecimal getUmbralMedioDbm() { return umbralMedioDbm; }
    public void setUmbralMedioDbm(BigDecimal umbralMedioDbm) { this.umbralMedioDbm = umbralMedioDbm; }

    public BigDecimal getPctCoberturaOptima() { return pctCoberturaOptima; }
    public void setPctCoberturaOptima(BigDecimal pctCoberturaOptima) { this.pctCoberturaOptima = pctCoberturaOptima; }

    public BigDecimal getPctCoberturaMedia() { return pctCoberturaMedia; }
    public void setPctCoberturaMedia(BigDecimal pctCoberturaMedia) { this.pctCoberturaMedia = pctCoberturaMedia; }

    public BigDecimal getPctZonasMuertas() { return pctZonasMuertas; }
    public void setPctZonasMuertas(BigDecimal pctZonasMuertas) { this.pctZonasMuertas = pctZonasMuertas; }

    public Integer getTotalAps() { return totalAps; }
    public void setTotalAps(Integer totalAps) { this.totalAps = totalAps; }

    public Integer getTotalMuros() { return totalMuros; }
    public void setTotalMuros(Integer totalMuros) { this.totalMuros = totalMuros; }

    public Integer getTiempoCalculoMs() { return tiempoCalculoMs; }
    public void setTiempoCalculoMs(Integer tiempoCalculoMs) { this.tiempoCalculoMs = tiempoCalculoMs; }

    public Boolean getEsVigente() { return esVigente; }
    public void setEsVigente(Boolean esVigente) { this.esVigente = esVigente; }

    public LocalDateTime getEjecutadoEn() { return ejecutadoEn; }
}
