package com.recaply.app.dto.questionario;

import jakarta.validation.constraints.NotNull;

public record QuestionarioRequest(@NotNull Integer resumoId) {
}
