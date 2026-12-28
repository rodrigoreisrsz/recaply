package com.recaply.app.controller;

import com.recaply.app.dto.resumo.ResumoRequest;
import com.recaply.app.dto.resumo.ResumoResponse;
import com.recaply.app.entity.User;
import com.recaply.app.service.ResumoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/resumos")
public class ResumoController {

    private final ResumoService service;

    public ResumoController(ResumoService service) {
        this.service = service;
    }
    @PostMapping("/create")
    @ResponseStatus(HttpStatus.CREATED)
    public ResumoResponse create(@Valid @RequestBody ResumoRequest request,@AuthenticationPrincipal User user){
        return service.create(request, user);
    }
    @GetMapping()
    //@ResponseStatus(HttpStatus.ACCEPTED)
    public List<ResumoResponse> findAll(@RequestParam(required = false) String busca, @AuthenticationPrincipal User user){
        return service.listAll(user, busca);
    }

    @PutMapping("/{id}")
    public ResumoResponse update(@PathVariable Integer id, @Valid @RequestBody ResumoRequest request, @AuthenticationPrincipal User user){
        return service.update(id, request, user);
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id, @AuthenticationPrincipal User user){
        service.delete(id, user);
    }
}
