package com.recaply.app.service;

import com.recaply.app.dto.contribuicao.ContribuicaoResponse;
import com.recaply.app.dto.contribuicao.DiaContribuicao;
import com.recaply.app.entity.Atividade;
import com.recaply.app.entity.TipoAtividade;
import com.recaply.app.entity.User;
import com.recaply.app.repository.AtividadeRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.TreeMap;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class AtividadeService {
    private final AtividadeRepository repository;

    public AtividadeService(AtividadeRepository repository) {
        this.repository = repository;
    }

    public void registrar(User user, TipoAtividade tipo) {
        repository.save(new Atividade(user, tipo, LocalDate.now()));
    }

    // último ano, só com os dias em que houve atividade
    public ContribuicaoResponse contribuicoes(User user) {
        LocalDate fim = LocalDate.now();
        LocalDate inicio = fim.minusDays(364);

        // TreeMap deixa os dias em ordem
        List<DiaContribuicao> dias = repository
                .findByUserUserIdAndDataBetween(user.getUserId(), inicio, fim).stream()
                .collect(Collectors.groupingBy(Atividade::getData, TreeMap::new, Collectors.toList()))
                .entrySet().stream()
                .map(dia -> {
                    long total = dia.getValue().size();
                    long resumos = dia.getValue().stream()
                            .filter(a -> a.getTipo() == TipoAtividade.RESUMO_CRIADO)
                            .count();
                    return new DiaContribuicao(dia.getKey(), total, resumos, total - resumos);
                })
                .toList();

        long total = dias.stream().mapToLong(DiaContribuicao::total).sum();
        return new ContribuicaoResponse(inicio, fim, total, dias);
    }
}
