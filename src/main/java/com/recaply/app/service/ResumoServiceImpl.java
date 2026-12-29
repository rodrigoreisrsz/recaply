package com.recaply.app.service;

import com.recaply.app.dto.resumo.ResumoRequest;
import com.recaply.app.dto.resumo.ResumoResponse;
import com.recaply.app.entity.Resumo;
import com.recaply.app.entity.TipoAtividade;
import com.recaply.app.entity.User;
import com.recaply.app.exception.NotFoundException;
import com.recaply.app.mapper.ResumoMapper;
import com.recaply.app.rag.ResumoAlterado;
import com.recaply.app.repository.ResumoRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Comparator;
import java.util.List;

@Service
public class ResumoServiceImpl implements ResumoService{
    private final ResumoRepository repository;
    private final ResumoMapper mapper;
    private final AtividadeService atividades;

    private final ApplicationEventPublisher eventos;

    public ResumoServiceImpl(ResumoRepository repository, ResumoMapper mapper, AtividadeService atividades,
                             ApplicationEventPublisher eventos) {
        this.repository = repository;
        this.mapper = mapper;
        this.atividades = atividades;
        this.eventos = eventos;
    }
    @Override
    @Transactional // salva o resumo e o "commit" juntos, ou nenhum
    public ResumoResponse create(ResumoRequest request, User user){
        Resumo resumo = mapper.toEntity(request);
        resumo.setUser(user);
        resumo.setDataDeCriacao(LocalDate.now());
        Resumo salvo = repository.save(resumo);
        atividades.registrar(user, TipoAtividade.RESUMO_CRIADO);
        eventos.publishEvent(new ResumoAlterado(user.getUserId(), salvo.getResumoId()));
        return mapper.toResumoResponse(salvo);
    }
    @Override
    public List<ResumoResponse> listAll(User user, String busca){
        String termo = normalizar(busca);
        return repository.findByUserUserId(user.getUserId())
                .stream()
                // sem busca, o termo é "" e todo texto contém ""
                .filter(r -> normalizar(r.getTitulo()).contains(termo)
                        || normalizar(r.getConteudo()).contains(termo))
                .map(mapper::toResumoResponse)
                // quem vence primeiro aparece no topo; concluídos vão para o fim
                .sorted(Comparator.comparing(ResumoResponse::proximaRevisao,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }

    @Override
    public void delete(Integer id, User user) {
        repository.delete(getResumoDoUsuario(id, user));
        eventos.publishEvent(new ResumoAlterado(user.getUserId(), id));
    }

    @Override
    public ResumoResponse update(Integer id, ResumoRequest request, User user) {
        Resumo resumo = getResumoDoUsuario(id, user);
        resumo.setTitulo(request.titulo());
        resumo.setConteudo(request.conteudo());
        resumo.setIntervaloEmDias(request.intervaloEmDias());
        resumo.setTotalDeRevisoes(request.totalDeRevisoes());
        ResumoResponse resposta = mapper.toResumoResponse(repository.save(resumo));
        eventos.publishEvent(new ResumoAlterado(user.getUserId(), id));
        return resposta;
    }

    // "  Básico " vira "basico": a busca ignora acento, maiúscula e espaço nas pontas
    private String normalizar(String texto) {
        if (texto == null) {
            return "";
        }
        return Normalizer.normalize(texto.strip(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }

    private Resumo getResumoDoUsuario(Integer id, User user) {
        return repository.findByResumoIdAndUserUserId(id, user.getUserId())
                .orElseThrow(() -> new NotFoundException("Resumo não encontrado."));
    }


}
