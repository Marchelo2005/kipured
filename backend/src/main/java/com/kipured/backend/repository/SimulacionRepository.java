package com.kipured.backend.repository;

import com.kipured.backend.model.Simulacion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SimulacionRepository extends JpaRepository<Simulacion, Long> {
    List<Simulacion> findByPlanoId(Long planoId);
    List<Simulacion> findByPlanoIdOrderByEjecutadoEnDesc(Long planoId);
    Optional<Simulacion> findFirstByPlanoIdAndEsVigenteTrueOrderByEjecutadoEnDesc(Long planoId);
}
