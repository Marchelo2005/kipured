package com.kipured.backend.repository;

import com.kipured.backend.model.Muro;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MuroRepository extends JpaRepository<Muro, Long> {
    List<Muro> findByPlanoId(Long planoId);
    void deleteByPlanoId(Long planoId);
    long countByPlanoId(Long planoId);
}
