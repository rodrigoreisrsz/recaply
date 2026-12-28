package com.recaply.app.controller;

import com.recaply.app.dto.contribuicao.ContribuicaoResponse;
import com.recaply.app.entity.User;
import com.recaply.app.service.AtividadeService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/contribuicoes")
public class ContribuicaoController {
    private final AtividadeService service;

    public ContribuicaoController(AtividadeService service) {
        this.service = service;
    }

    @GetMapping
    public ContribuicaoResponse find(@AuthenticationPrincipal User user) {
        return service.contribuicoes(user);
    }
}
