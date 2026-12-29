package com.recaply.app.rag;

import com.recaply.app.repository.ResumoRepository;
import com.recaply.app.repository.RevisaoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.concurrent.Executor;

// mantém a base do RAG igual ao banco, sem atrasar nem derrubar a ação do usuário
@Configuration
@EnableAsync
public class RagSincronizacao {
    private static final Logger log = LoggerFactory.getLogger(RagSincronizacao.class);

    private final ResumoRepository resumos;
    private final RevisaoRepository revisoes;
    private final RagClient rag;

    public RagSincronizacao(ResumoRepository resumos, RevisaoRepository revisoes, RagClient rag) {
        this.resumos = resumos;
        this.revisoes = revisoes;
        this.rag = rag;
    }

    // uma thread só: as atualizações chegam na ordem em que aconteceram
    @Bean
    public Executor ragExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(1);
        executor.setMaxPoolSize(1);
        executor.setThreadNamePrefix("rag-");
        return executor;
    }

    // só depois do commit; relê o banco para mandar o estado atual
    @Async("ragExecutor")
    @TransactionalEventListener(fallbackExecution = true)
    public void sincronizar(ResumoAlterado evento) {
        try {
            resumos.findByResumoIdAndUserUserId(evento.resumoId(), evento.userId()).ifPresentOrElse(
                    resumo -> rag.salvar(DocumentoResumo.de(evento.userId(), resumo,
                            revisoes.findByResumoResumoIdOrderByDataRevisaoAscRevisaoIdAsc(evento.resumoId()))),
                    () -> rag.remover(evento.userId(), evento.resumoId()));
        } catch (RuntimeException e) {
            // o próximo questionário deste resumo sincroniza de novo
            log.warn("Resumo {} não sincronizado com o RAG: {}", evento.resumoId(), e.getMessage());
        }
    }
}
