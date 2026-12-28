package com.kipured.backend.repository;

import com.kipured.backend.model.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProyectoRepository extends JpaRepository<Proyecto, Long> {
    List<Proyecto> findByUsuarioId(Long usuarioId);
    List<Proyecto> findByUsuarioIdOrderByActualizadoEnDesc(Long usuarioId);
    Optional<Proyecto> findByIdAndUsuarioId(Long id, Long usuarioId);
}
