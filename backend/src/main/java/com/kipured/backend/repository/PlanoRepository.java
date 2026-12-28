package com.kipured.backend.repository;

import com.kipured.backend.model.Plano;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PlanoRepository extends JpaRepository<Plano, Long> {
    Optional<Plano> findByProyectoId(Long proyectoId);
    boolean existsByProyectoId(Long proyectoId);
}
