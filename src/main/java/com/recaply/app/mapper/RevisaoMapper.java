package com.recaply.app.mapper;
import com.recaply.app.dto.revisao.*;
import com.recaply.app.entity.Revisao;
import org.mapstruct.*;
@Mapper(componentModel = "spring")
public interface RevisaoMapper {
    @Mapping(target = "revisaoId", ignore = true)
    @Mapping(target = "dataRevisao", ignore = true)
    @Mapping(target = "resumo", ignore = true)
    Revisao toEntity(RevisaoRequest request);
    @Mapping(target = "revisao_id", source = "revisaoId")
    RevisaoResponse toRevisaoResponse(Revisao revisao);
}
