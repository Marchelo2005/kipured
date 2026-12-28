package com.kipured.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "muros")
public class Muro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "plano_id", nullable = false)
    @JsonIgnore
    private Plano plano;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id", nullable = false)
    @JsonIgnore
    private CatalogoMaterial material;

    @Column(nullable = false)
    private Double x1;

    @Column(nullable = false)
    private Double y1;

    @Column(nullable = false)
    private Double x2;

    @Column(nullable = false)
    private Double y2;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @PrePersist
    protected void onCreate() {
        this.creadoEn = LocalDateTime.now();
    }

    public Muro() {}

    public Long getId() { return id; }

    public Plano getPlano() { return plano; }
    public void setPlano(Plano plano) { this.plano = plano; }

    public CatalogoMaterial getMaterial() { return material; }
    public void setMaterial(CatalogoMaterial material) { this.material = material; }

    public Double getX1() { return x1; }
    public void setX1(Double x1) { this.x1 = x1; }

    public Double getY1() { return y1; }
    public void setY1(Double y1) { this.y1 = y1; }

    public Double getX2() { return x2; }
    public void setX2(Double x2) { this.x2 = x2; }

    public Double getY2() { return y2; }
    public void setY2(Double y2) { this.y2 = y2; }

    public LocalDateTime getCreadoEn() { return creadoEn; }
}
