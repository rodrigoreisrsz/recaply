package com.recaply.app.dto.contribuicao;

import java.time.LocalDate;

public record DiaContribuicao(LocalDate data, long total, long resumos, long revisoes) {}
