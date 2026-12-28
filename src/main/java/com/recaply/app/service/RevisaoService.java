package com.recaply.app.service;

import java.util.List;
import com.recaply.app.dto.revisao.*;
import com.recaply.app.entity.User;
public interface RevisaoService {
    RevisaoResponse create(RevisaoRequest request, User user);
    List<RevisaoResponse> listAll(Integer resumoId, User user);
    void delete(Integer id, User user);
    RevisaoResponse update(Integer id, RevisaoRequest request, User user);
}
