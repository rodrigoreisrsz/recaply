package com.recaply.app.service;

import com.recaply.app.dto.resumo.ResumoRequest;
import com.recaply.app.dto.resumo.ResumoResponse;
import com.recaply.app.entity.Resumo;
import com.recaply.app.entity.User;
import com.recaply.app.mapper.ResumoMapper;
import com.recaply.app.repository.ResumoRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ResumoServiceImpl implements ResumoService{
    private final ResumoRepository repository;
    private final ResumoMapper mapper;

    public ResumoServiceImpl(ResumoRepository repository, ResumoMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }
    @Override
    public ResumoResponse create(ResumoRequest request, User user){
        Resumo resumo = mapper.toEntity(request);
        resumo.setUser(user);
        resumo.setDataDeCriacao(LocalDate.now());
        return mapper.toResumoResponse(repository.save(resumo));

    }
    @Override
    public List<ResumoResponse> listAll(User user){
        return repository.findByUserUserId(user.getUserId())
                .stream()
                .map(mapper::toResumoResponse)
                .toList();
    }



}
