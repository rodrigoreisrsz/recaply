package com.recaply.app.repository;

import com.recaply.app.entity.Resumo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResumoRepository extends JpaRepository<Resumo, Integer> {
    Optional<Resumo> findByTitulo(String titulo);
    Optional<Resumo> findByConteudo(String conteudo);

}
