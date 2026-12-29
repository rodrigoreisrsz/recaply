package com.recaply.app.rag;

import com.recaply.app.entity.Resumo;
import com.recaply.app.entity.Revisao;

import java.time.LocalDate;
import java.util.List;

// o que o serviço RAG recebe sobre um resumo
public record DocumentoResumo(Long usuario, Integer resumoId, String titulo, String conteudo,
                              List<Anotacao> anotacoes) {

    public record Anotacao(LocalDate data, String texto) {
    }

    public static DocumentoResumo de(Long userId, Resumo resumo, List<Revisao> revisoes) {
        return new DocumentoResumo(userId, resumo.getResumoId(), resumo.getTitulo(), resumo.getConteudo(),
                revisoes.stream().map(r -> new Anotacao(r.getDataRevisao(), r.getAnotacao())).toList());
    }
}
