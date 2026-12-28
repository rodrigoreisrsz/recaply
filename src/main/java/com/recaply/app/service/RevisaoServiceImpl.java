package com.recaply.app.service;
import com.recaply.app.dto.revisao.*;
import com.recaply.app.entity.*;
import com.recaply.app.entity.TipoAtividade;
import com.recaply.app.exception.BusinessException;
import com.recaply.app.exception.NotFoundException;
import com.recaply.app.mapper.RevisaoMapper;
import com.recaply.app.repository.*;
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
    public RevisaoServiceImpl(RevisaoRepository repository, ResumoRepository resumoRepository, RevisaoMapper mapper, AtividadeService atividades) {
        this.repository = repository; this.resumoRepository = resumoRepository; this.mapper = mapper;
        this.atividades = atividades;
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
        return mapper.toRevisaoResponse(repository.save(revisao));
    }

    @Override
    public void delete(Integer id, User user) {
        repository.delete(getRevisaoDoUsuario(id, user));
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
