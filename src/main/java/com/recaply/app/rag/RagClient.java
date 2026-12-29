package com.recaply.app.rag;

import com.recaply.app.dto.questionario.AvaliacaoResponse;
import com.recaply.app.dto.questionario.QuestionarioResponse;
import com.recaply.app.exception.ServicoIndisponivelException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;
import java.util.Map;

// chamadas ao serviço Node da pasta rag/
@Component
public class RagClient {
    private static final Logger log = LoggerFactory.getLogger(RagClient.class);

    private final RestClient http;

    public RagClient(@Value("${rag.url}") String url) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(3));
        fabrica.setReadTimeout(Duration.ofSeconds(90)); // o modelo pode demorar
        this.http = RestClient.builder().baseUrl(url).requestFactory(fabrica).build();
    }

    public void salvar(DocumentoResumo documento) {
        enviar("/documentos", documento, Map.class);
    }

    public void remover(Long usuario, Integer resumoId) {
        enviar("/documentos/remover", Map.of("usuario", usuario, "resumoId", resumoId), Map.class);
    }

    public QuestionarioResponse gerarQuestionario(DocumentoResumo documento) {
        return enviar("/questionario", documento, QuestionarioResponse.class);
    }

    public AvaliacaoResponse avaliar(DocumentoResumo d, String pergunta, String resposta) {
        Map<String, Object> corpo = Map.of("usuario", d.usuario(), "resumoId", d.resumoId(),
                "titulo", d.titulo(), "conteudo", d.conteudo(), "anotacoes", d.anotacoes(),
                "pergunta", pergunta, "resposta", resposta);
        return enviar("/avaliar", corpo, AvaliacaoResponse.class);
    }

    private <T> T enviar(String rota, Object corpo, Class<T> tipo) {
        try {
            return http.post().uri(rota).contentType(MediaType.APPLICATION_JSON).body(corpo)
                    .retrieve().body(tipo);
        } catch (RestClientException e) {
            log.warn("Falha no serviço RAG ({}): {}", rota, e.getMessage());
            throw new ServicoIndisponivelException("A IA não está disponível agora. Tente de novo em instantes.");
        }
    }
}
