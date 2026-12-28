package com.recaply.app.dto.revisao;
import java.time.LocalDate;
public record RevisaoResponse(Integer revisao_id, LocalDate dataRevisao, String anotacao) {}
