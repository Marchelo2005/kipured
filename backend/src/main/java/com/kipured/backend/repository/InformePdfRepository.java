package com.kipured.backend.repository;

import com.kipured.backend.model.InformePdf;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InformePdfRepository extends JpaRepository<InformePdf, Long> {
    List<InformePdf> findByProyectoId(Long proyectoId);
    List<InformePdf> findByUsuarioId(Long usuarioId);
    List<InformePdf> findByProyectoIdOrderByGeneradoEnDesc(Long proyectoId);
}
