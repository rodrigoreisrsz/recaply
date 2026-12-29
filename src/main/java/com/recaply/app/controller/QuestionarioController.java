package com.recaply.app.controller;

import com.recaply.app.dto.questionario.AvaliacaoRequest;
import com.recaply.app.dto.questionario.AvaliacaoResponse;
import com.recaply.app.dto.questionario.QuestionarioRequest;
import com.recaply.app.dto.questionario.QuestionarioResponse;
import com.recaply.app.entity.User;
import com.recaply.app.service.QuestionarioService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/questionarios")
public class QuestionarioController {
    private final QuestionarioService service;

    public QuestionarioController(QuestionarioService service) {
        this.service = service;
    }

    @PostMapping
    public QuestionarioResponse gerar(@Valid @RequestBody QuestionarioRequest request, @AuthenticationPrincipal User user) {
        return service.gerar(request.resumoId(), user);
    }

    @PostMapping("/avaliar")
    public AvaliacaoResponse avaliar(@Valid @RequestBody AvaliacaoRequest request, @AuthenticationPrincipal User user) {
        return service.avaliar(request, user);
    }
}
