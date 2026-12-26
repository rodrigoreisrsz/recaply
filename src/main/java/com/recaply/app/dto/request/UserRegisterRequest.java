package com.recaply.app.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserRegisterRequest(
        @NotBlank(message = "Nome é obrigatório.")
        @Size(min=3, max = 100, message = "Nome deve ter entre 3 a 100 caracteres.")
        String name,

        @NotBlank(message = "E-mail é obrigatório.")
        @Email(message = "Informe um e-mail válido com @ e domínio (ex: nome@exemplo.com).")
        @Size(max = 255)
        String email,

        @NotBlank(message = "Senha é obrigatória.")
        @Size(min = 6, max = 255, message = "Senha deve ter entre 6 a 255 caracteres.")
        String password
) {}
