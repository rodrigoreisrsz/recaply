package com.recaply.app.dto.resumo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResumoRequest(
        @NotBlank(message = "Nome é obrigatório.")
        @Size(min=3, max = 100, message = "Nome deve ter entre 3 a 100 caracteres.")
        String name,

        @NotBlank(message = "Conteúdo do resumo é obrigatório.")
        @Size(min = 10, max = 600)
        String anotacao,

        @NotBlank(message = "Intervalo é obrigatório.")
        String intervalo




) {
}
