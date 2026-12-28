package com.kipured.backend.repository;

import com.kipured.backend.model.CatalogoAp;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CatalogoApRepository extends JpaRepository<CatalogoAp, Long> {
    List<CatalogoAp> findByActivoTrue();
    Optional<CatalogoAp> findByModeloIgnoreCase(String modelo);
    boolean existsByModeloIgnoreCase(String modelo);
}
