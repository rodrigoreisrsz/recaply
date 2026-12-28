package com.recaply.app.mapper;

import com.recaply.app.dto.resumo.ResumoRequest;
import com.recaply.app.dto.resumo.ResumoResponse;
import com.recaply.app.entity.Resumo;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ResumoMapper {
    @Mapping(target = "resumoId", ignore = true)
    @Mapping(target = "dataDeCriacao" , ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "revisoes", ignore = true)
    @Mapping(target = "notificadaPara", ignore = true)
    Resumo toEntity(ResumoRequest request);

    @Mapping(target = "resumo_id", source= "resumoId")
    ResumoResponse toResumoResponse(Resumo resumo);
}
