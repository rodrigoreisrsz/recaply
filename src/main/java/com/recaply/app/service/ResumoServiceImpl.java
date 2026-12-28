package com.recaply.app.service;

import com.recaply.app.dto.resumo.ResumoRequest;
import com.recaply.app.dto.resumo.ResumoResponse;
import com.recaply.app.entity.Resumo;
import com.recaply.app.entity.TipoAtividade;
import com.recaply.app.entity.User;
import com.recaply.app.exception.NotFoundException;
import com.recaply.app.mapper.ResumoMapper;
import com.recaply.app.repository.ResumoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
public class ResumoServiceImpl implements ResumoService{
    private final ResumoRepository repository;
    private final ResumoMapper mapper;
    private final AtividadeService atividades;

    public ResumoServiceImpl(ResumoRepository repository, ResumoMapper mapper, AtividadeService atividades) {
        this.repository = repository;
        this.mapper = mapper;
        this.atividades = atividades;
    }
    @Override
    @Transactional // salva o resumo e o "commit" juntos, ou nenhum
    public ResumoResponse create(ResumoRequest request, User user){
        Resumo resumo = mapper.toEntity(request);
        resumo.setUser(user);
        resumo.setDataDeCriacao(LocalDate.now());
        Resumo salvo = repository.save(resumo);
        atividades.registrar(user, TipoAtividade.RESUMO_CRIADO);
        return mapper.toResumoResponse(salvo);
    }
    @Override
    public List<ResumoResponse> listAll(User user){
        return repository.findByUserUserId(user.getUserId())
                .stream()
                .map(mapper::toResumoResponse)
                // quem vence primeiro aparece no topo; concluídos vão para o fim
                .sorted(Comparator.comparing(ResumoResponse::proximaRevisao,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }

    @Override
    public void delete(Integer id, User user) {
        repository.delete(getResumoDoUsuario(id, user));
    }

    @Override
    public ResumoResponse update(Integer id, ResumoRequest request, User user) {
        Resumo resumo = getResumoDoUsuario(id, user);
        resumo.setTitulo(request.titulo());
        resumo.setConteudo(request.conteudo());
        resumo.setIntervaloEmDias(request.intervaloEmDias());
        resumo.setTotalDeRevisoes(request.totalDeRevisoes());
        return mapper.toResumoResponse(repository.save(resumo));
    }

    private Resumo getResumoDoUsuario(Integer id, User user) {
        return repository.findByResumoIdAndUserUserId(id, user.getUserId())
                .orElseThrow(() -> new NotFoundException("Resumo não encontrado."));
    }


}
