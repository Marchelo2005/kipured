package com.kipured.backend.repository;

import com.kipured.backend.model.ApProyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApProyectoRepository extends JpaRepository<ApProyecto, Long> {
    List<ApProyecto> findByPlanoId(Long planoId);
    boolean existsByPlanoIdAndEtiqueta(Long planoId, String etiqueta);
    void deleteByPlanoId(Long planoId);
    long countByPlanoId(Long planoId);
}
