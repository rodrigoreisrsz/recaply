package com.recaply.app.dto.revisao;
import jakarta.validation.constraints.*;
public record RevisaoRequest(@NotNull Integer resumoId, @NotBlank @Size(max = 600) String anotacao) {}
