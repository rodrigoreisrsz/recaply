package com.recaply.app.dto.resumo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ResumoRequest(
        @NotBlank(message = "Título é obrigatório.")
        @Size(min = 3, max = 100, message = "Título deve ter entre 3 a 100 caracteres.")
        String titulo,

        @NotBlank(message = "Conteúdo do resumo é obrigatório.")
        @Size(min = 10, max = 600, message = "Conteúdo deve ter entre 10 a 600 caracteres.")
        String conteudo,

        @NotNull(message = "Intervalo é obrigatório.")
        @Positive(message = "Intervalo deve ser maior que zero.")
        Integer intervaloEmDias,

        @NotNull(message = "Total de revisões é obrigatório.")
        @Positive(message = "Total de revisões deve ser maior que zero.")
        Integer totalDeRevisoes




) {
}
