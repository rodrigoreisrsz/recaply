package com.recaply.app.dto.questionario;

import java.util.List;

// resultado: CORRETA, PARCIAL ou INCORRETA
public record AvaliacaoResponse(String resultado, String comentario, List<String> fontes) {
}
