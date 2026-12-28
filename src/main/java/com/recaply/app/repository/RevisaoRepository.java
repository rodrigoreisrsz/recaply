package com.recaply.app.repository;

import java.util.List;
import java.util.Optional;

import com.recaply.app.entity.Revisao;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RevisaoRepository extends JpaRepository<Revisao, Integer> {
    List<Revisao> findByResumoResumoIdOrderByDataRevisaoAscRevisaoIdAsc(Integer resumoId);
    // revisão -> resumo -> user: só acha se for do usuário
    Optional<Revisao> findByRevisaoIdAndResumoUserUserId(Integer revisaoId, Long userId);
}
