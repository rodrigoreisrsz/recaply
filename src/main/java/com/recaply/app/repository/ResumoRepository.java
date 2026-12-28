package com.recaply.app.repository;

import com.recaply.app.entity.Resumo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;

public interface ResumoRepository extends JpaRepository<Resumo, Integer> {
    Optional<Resumo> findByTitulo(String titulo);
    Optional<Resumo> findByConteudo(String conteudo);
    Optional<Resumo> findByResumoIdAndUserUserId(Integer resumoId, Long userId);
    // usado pela notificação: traz revisões e dono junto
    @EntityGraph(attributePaths = {"revisoes", "user"})
    List<Resumo> findAllByOrderByResumoIdAsc();

    // traz as revisões junto, em uma consulta só
    @EntityGraph(attributePaths = "revisoes")
    List<Resumo> findByUserUserId(Long userId);

}
