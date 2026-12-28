package com.recaply.app.repository;

import com.recaply.app.entity.Atividade;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AtividadeRepository extends JpaRepository<Atividade, Long> {
    List<Atividade> findByUserUserIdAndDataBetween(Long userId, LocalDate inicio, LocalDate fim);
}
