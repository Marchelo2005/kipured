package com.kipured.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "catalogo_aps")
public class CatalogoAp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String marca;

    @Column(nullable = false, unique = true, length = 100)
    private String modelo;

    @Column(name = "estandar_wifi", nullable = false, length = 40)
    private String estandarWifi = "Wi-Fi 6 (802.11ax)";

    @Column(name = "potencia_tx_dbm", nullable = false, precision = 5, scale = 2)
    private BigDecimal potenciaTxDbm;

    @Column(name = "ganancia_antena_dbi", nullable = false, precision = 5, scale = 2)
    private BigDecimal gananciaAntenaDbi = new BigDecimal("0.00");

    @Column(name = "soporta_24ghz", nullable = false)
    private Boolean soporta24ghz = true;

    @Column(name = "soporta_5ghz", nullable = false)
    private Boolean soporta5ghz = true;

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

    public CatalogoAp() {}

    public Long getId() { return id; }

    public String getMarca() { return marca; }
    public void setMarca(String marca) { this.marca = marca; }

    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }

    public String getEstandarWifi() { return estandarWifi; }
    public void setEstandarWifi(String estandarWifi) { this.estandarWifi = estandarWifi; }

    public BigDecimal getPotenciaTxDbm() { return potenciaTxDbm; }
    public void setPotenciaTxDbm(BigDecimal potenciaTxDbm) { this.potenciaTxDbm = potenciaTxDbm; }

    public BigDecimal getGananciaAntenaDbi() { return gananciaAntenaDbi; }
    public void setGananciaAntenaDbi(BigDecimal gananciaAntenaDbi) { this.gananciaAntenaDbi = gananciaAntenaDbi; }

    public Boolean getSoporta24ghz() { return soporta24ghz; }
    public void setSoporta24ghz(Boolean soporta24ghz) { this.soporta24ghz = soporta24ghz; }

    public Boolean getSoporta5ghz() { return soporta5ghz; }
    public void setSoporta5ghz(Boolean soporta5ghz) { this.soporta5ghz = soporta5ghz; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }

    public Usuario getActualizadoPor() { return actualizadoPor; }
    public void setActualizadoPor(Usuario actualizadoPor) { this.actualizadoPor = actualizadoPor; }

    public LocalDateTime getActualizadoEn() { return actualizadoEn; }
}
