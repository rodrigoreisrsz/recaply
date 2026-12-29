package com.recaply.app.service;
import com.recaply.app.dto.revisao.*;
import com.recaply.app.entity.*;
import com.recaply.app.entity.TipoAtividade;
import com.recaply.app.exception.BusinessException;
import com.recaply.app.exception.NotFoundException;
import com.recaply.app.mapper.RevisaoMapper;
import com.recaply.app.rag.ResumoAlterado;
import com.recaply.app.repository.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
@Service
public class RevisaoServiceImpl implements RevisaoService {
    private final RevisaoRepository repository;
    private final ResumoRepository resumoRepository;
    private final RevisaoMapper mapper;
    private final AtividadeService atividades;
    private final ApplicationEventPublisher eventos;

    public RevisaoServiceImpl(RevisaoRepository repository, ResumoRepository resumoRepository, RevisaoMapper mapper, AtividadeService atividades,
                              ApplicationEventPublisher eventos) {
        this.repository = repository; this.resumoRepository = resumoRepository; this.mapper = mapper;
        this.atividades = atividades;
        this.eventos = eventos;
    }
    @Override
    @Transactional
    public RevisaoResponse create(RevisaoRequest request, User user) {
        Resumo resumo = getResumoDoUsuario(request.resumoId(), user);
        if (resumo.isConcluido()) {
            throw new BusinessException("A sequência de revisões deste resumo já foi concluída.");
        }
        Revisao revisao = mapper.toEntity(request);
        revisao.setResumo(resumo);
        revisao.setDataRevisao(LocalDate.now());
        Revisao salva = repository.save(revisao);
        atividades.registrar(user, TipoAtividade.REVISAO_FEITA);
        eventos.publishEvent(new ResumoAlterado(user.getUserId(), request.resumoId()));
        return mapper.toRevisaoResponse(salva);
    }

    @Override
    public List<RevisaoResponse> listAll(Integer resumoId, User user) {
        getResumoDoUsuario(resumoId, user); // 404 se o resumo não for seu
        return repository.findByResumoResumoIdOrderByDataRevisaoAscRevisaoIdAsc(resumoId)
                .stream()
                .map(mapper::toRevisaoResponse)
                .toList();
    }

    @Override
    public RevisaoResponse update(Integer id, RevisaoRequest request, User user) {
        Revisao revisao = getRevisaoDoUsuario(id, user);
        // só a anotação muda: a data e o resumo da revisão ficam como estão
        revisao.setAnotacao(request.anotacao());
        RevisaoResponse resposta = mapper.toRevisaoResponse(repository.save(revisao));
        eventos.publishEvent(new ResumoAlterado(user.getUserId(), revisao.getResumo().getResumoId()));
        return resposta;
    }

    @Override
    public void delete(Integer id, User user) {
        Revisao revisao = getRevisaoDoUsuario(id, user);
        Integer resumoId = revisao.getResumo().getResumoId();
        repository.delete(revisao);
        eventos.publishEvent(new ResumoAlterado(user.getUserId(), resumoId));
    }

    private Resumo getResumoDoUsuario(Integer resumoId, User user) {
        return resumoRepository.findByResumoIdAndUserUserId(resumoId, user.getUserId())
                .orElseThrow(() -> new NotFoundException("Resumo não encontrado."));
    }

    private Revisao getRevisaoDoUsuario(Integer id, User user) {
        return repository.findByRevisaoIdAndResumoUserUserId(id, user.getUserId())
                .orElseThrow(() -> new NotFoundException("Revisão não encontrada."));
    }
    
}
