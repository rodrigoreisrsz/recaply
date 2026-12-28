package com.recaply.app.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;

import com.recaply.app.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.recaply.app.dto.revisao.RevisaoRequest;
import com.recaply.app.dto.revisao.RevisaoResponse;
import com.recaply.app.entity.User;
import com.recaply.app.service.RevisaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/revisoes")
public class RevisaoController {
    private final RevisaoService service;

    public RevisaoController(RevisaoService service) {
        this.service = service;
    }
    @PostMapping("/create")
    @ResponseStatus(HttpStatus.CREATED)
    public RevisaoResponse create(@Valid @RequestBody RevisaoRequest request, @AuthenticationPrincipal User user){
        return service.create(request, user);
    }

    @GetMapping
    public List<RevisaoResponse> findAll(@RequestParam Integer resumoId, @AuthenticationPrincipal User user){
        return service.listAll(resumoId, user);
    }

    @PutMapping("/{id}")
    public RevisaoResponse update(@PathVariable Integer id, @Valid @RequestBody RevisaoRequest request, @AuthenticationPrincipal User user){
        return service.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id, @AuthenticationPrincipal User user){
        service.delete(id, user);
    }
}
