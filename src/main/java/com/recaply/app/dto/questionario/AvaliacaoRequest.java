package com.recaply.app.dto.questionario;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AvaliacaoRequest(@NotNull Integer resumoId,
                               @NotBlank @Size(max = 500) String pergunta,
                               @NotBlank @Size(max = 1000) String resposta) {
}
