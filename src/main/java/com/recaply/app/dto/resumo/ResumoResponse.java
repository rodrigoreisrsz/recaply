package com.recaply.app.dto.resumo;

import com.recaply.app.entity.Situacao;
import java.time.LocalDate;

public record ResumoResponse (
        Integer resumo_id, String titulo, String conteudo,
        LocalDate dataDeCriacao, Integer intervaloEmDias, Integer totalDeRevisoes,
        Integer revisoesFeitas, LocalDate proximaRevisao, Situacao situacao
){}
