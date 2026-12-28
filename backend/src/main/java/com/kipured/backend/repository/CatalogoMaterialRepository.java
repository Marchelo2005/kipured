package com.kipured.backend.repository;

import com.kipured.backend.model.CatalogoMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CatalogoMaterialRepository extends JpaRepository<CatalogoMaterial, Long> {
    List<CatalogoMaterial> findByActivoTrue();
    Optional<CatalogoMaterial> findByNombreIgnoreCase(String nombre);
    boolean existsByNombreIgnoreCase(String nombre);
}
