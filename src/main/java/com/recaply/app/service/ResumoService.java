package com.recaply.app.service;

import com.recaply.app.dto.resumo.ResumoRequest;
import com.recaply.app.dto.resumo.ResumoResponse;
import com.recaply.app.entity.User;

import java.util.List;


public interface ResumoService {
    ResumoResponse create(ResumoRequest request, User user);
    List<ResumoResponse> listAll(User user, String busca);
    void delete(Integer id, User user);
    ResumoResponse update(Integer id, ResumoRequest request, User user);

}
