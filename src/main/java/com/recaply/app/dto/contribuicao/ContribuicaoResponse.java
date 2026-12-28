package com.recaply.app.dto.contribuicao;

import java.time.LocalDate;
import java.util.List;

public record ContribuicaoResponse(LocalDate inicio, LocalDate fim, long total, List<DiaContribuicao> dias) {}
