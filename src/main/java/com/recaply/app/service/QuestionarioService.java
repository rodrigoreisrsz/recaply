package com.recaply.app.service;

import com.recaply.app.dto.questionario.AvaliacaoRequest;
import com.recaply.app.dto.questionario.AvaliacaoResponse;
import com.recaply.app.dto.questionario.QuestionarioResponse;
import com.recaply.app.entity.Resumo;
import com.recaply.app.entity.User;
import com.recaply.app.exception.NotFoundException;
import com.recaply.app.rag.DocumentoResumo;
import com.recaply.app.rag.RagClient;
import com.recaply.app.repository.ResumoRepository;
import com.recaply.app.repository.RevisaoRepository;
import org.springframework.stereotype.Service;

@Service
public class QuestionarioService {
    private final ResumoRepository resumos;
    private final RevisaoRepository revisoes;
    private final RagClient rag;

    public QuestionarioService(ResumoRepository resumos, RevisaoRepository revisoes, RagClient rag) {
        this.resumos = resumos;
        this.revisoes = revisoes;
        this.rag = rag;
    }

    public QuestionarioResponse gerar(Integer resumoId, User user) {
        return rag.gerarQuestionario(documento(resumoId, user));
    }

    public AvaliacaoResponse avaliar(AvaliacaoRequest request, User user) {
        return rag.avaliar(documento(request.resumoId(), user), request.pergunta(), request.resposta());
    }

    private DocumentoResumo documento(Integer resumoId, User user) {
        Resumo resumo = resumos.findByResumoIdAndUserUserId(resumoId, user.getUserId())
                .orElseThrow(() -> new NotFoundException("Resumo não encontrado."));
        return DocumentoResumo.de(user.getUserId(), resumo,
                revisoes.findByResumoResumoIdOrderByDataRevisaoAscRevisaoIdAsc(resumoId));
    }
}
